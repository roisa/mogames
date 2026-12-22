import Foundation
import UniformTypeIdentifiers
import WebKit

/// Serves the bundled website (Bundle.main/Web) under `mogames://app/…`.
///
/// A custom scheme is used instead of file:// because the games use fetch() and <audio>,
/// which need real HTTP-like responses (Content-Type, Range requests, CORS).
final class WebSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "mogames"
    static let host = "app"
    static let homeURL = URL(string: "mogames://app/index.html")!

    /// Root folder of the website inside the app bundle.
    private let root: URL
    /// Tasks WebKit has started and not yet stopped; responses for stopped tasks are dropped.
    private var activeTasks = Set<ObjectIdentifier>()

    override init() {
        root = (Bundle.main.resourceURL ?? Bundle.main.bundleURL)
            .appendingPathComponent("Web", isDirectory: true)
            .standardizedFileURL
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: any WKURLSchemeTask) {
        let id = ObjectIdentifier(urlSchemeTask)
        activeTasks.insert(id)

        let request = urlSchemeTask.request
        guard let url = request.url, let fileURL = fileURL(for: url) else {
            send(.notFound, to: urlSchemeTask, id: id, url: request.url ?? Self.homeURL)
            return
        }
        let range = request.value(forHTTPHeaderField: "Range")

        // Read the file off the main thread (some audio and 3D files are several MB),
        // then answer WebKit on the main thread.
        Task {
            let reply = await Task.detached(priority: .userInitiated) {
                WebSchemeHandler.read(fileURL, range: range)
            }.value
            send(reply, to: urlSchemeTask, id: id, url: url)
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: any WKURLSchemeTask) {
        activeTasks.remove(ObjectIdentifier(urlSchemeTask))
    }

    // MARK: - URL → file

    /// Maps `mogames://app/<path>` to `Web/<path>`. Query strings are ignored (the games use `?v=1`
    /// cache busters). Returns nil for other hosts and for paths that try to leave the Web folder.
    private func fileURL(for url: URL) -> URL? {
        guard url.scheme?.lowercased() == Self.scheme,
              url.host?.lowercased() == Self.host,
              // percentEncodedPath keeps a trailing "/" (URL.path drops it) and excludes the query.
              let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
              var path = components.percentEncodedPath.removingPercentEncoding
        else { return nil }

        if path.isEmpty || path.hasSuffix("/") { path += "index.html" }
        let parts = path.split(separator: "/", omittingEmptySubsequences: true)
        guard !parts.contains(where: { $0 == ".." || $0 == "." }) else { return nil }

        var file = root
        for part in parts { file.appendPathComponent(String(part)) }
        file = file.standardizedFileURL
        guard file.path.hasPrefix(root.path + "/") else { return nil }

        // A folder requested without its trailing slash: serve its index.html.
        var isDirectory: ObjCBool = false
        if FileManager.default.fileExists(atPath: file.path, isDirectory: &isDirectory), isDirectory.boolValue {
            file.appendPathComponent("index.html")
        }
        return file
    }

    // MARK: - Reading

    /// What to send back for one request.
    nonisolated struct Reply: Sendable {
        var status: Int
        var headers: [String: String]
        var body: Data

        static let notFound = Reply(
            status: 404,
            headers: ["Content-Type": "text/plain; charset=utf-8"],
            body: Data("Not found".utf8)
        )
    }

    /// Reads the whole file, or only the requested byte range (`Range: bytes=…`) for <audio>/<video>.
    nonisolated private static func read(_ file: URL, range: String?) -> Reply {
        guard let handle = try? FileHandle(forReadingFrom: file) else { return .notFound }
        defer { try? handle.close() }

        let size: UInt64
        do { size = try handle.seekToEnd() } catch { return .notFound }

        var headers = ["Content-Type": contentType(for: file), "Accept-Ranges": "bytes"]

        guard let range else {
            do {
                try handle.seek(toOffset: 0)
                let data = try handle.readToEnd() ?? Data()
                return Reply(status: 200, headers: headers, body: data)
            } catch { return .notFound }
        }

        guard let (start, end) = parseRange(range, size: size) else {
            headers["Content-Range"] = "bytes */\(size)"
            return Reply(status: 416, headers: headers, body: Data())
        }
        do {
            try handle.seek(toOffset: start)
            let data = try handle.read(upToCount: Int(end - start + 1)) ?? Data()
            guard !data.isEmpty else {
                headers["Content-Range"] = "bytes */\(size)"
                return Reply(status: 416, headers: headers, body: Data())
            }
            headers["Content-Range"] = "bytes \(start)-\(start + UInt64(data.count) - 1)/\(size)"
            return Reply(status: 206, headers: headers, body: data)
        } catch { return .notFound }
    }

    /// Parses a single range: `bytes=a-b`, `bytes=a-` or `bytes=-n` (last n bytes).
    /// Returns inclusive offsets, or nil when the range can't be satisfied.
    nonisolated private static func parseRange(_ header: String, size: UInt64) -> (UInt64, UInt64)? {
        let value = header.trimmingCharacters(in: .whitespaces)
        guard size > 0, value.lowercased().hasPrefix("bytes=") else { return nil }
        // Only the first range is served if several are asked for.
        let first = value.dropFirst("bytes=".count).split(separator: ",").first ?? ""
        let bounds = first.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
            .map { $0.trimmingCharacters(in: .whitespaces) }
        guard bounds.count == 2 else { return nil }

        if bounds[0].isEmpty {
            guard let suffix = UInt64(bounds[1]), suffix > 0 else { return nil }
            return (size - min(suffix, size), size - 1)
        }
        guard let start = UInt64(bounds[0]), start < size else { return nil }
        if bounds[1].isEmpty { return (start, size - 1) }
        guard let end = UInt64(bounds[1]), end >= start else { return nil }
        return (start, min(end, size - 1))
    }

    nonisolated private static let mimeTypes: [String: String] = [
        "html": "text/html", "htm": "text/html",
        "js": "text/javascript", "mjs": "text/javascript",
        "css": "text/css",
        "json": "application/json", "webmanifest": "application/manifest+json",
        "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp",
        "gif": "image/gif", "svg": "image/svg+xml", "ico": "image/x-icon",
        "mp3": "audio/mpeg", "m4a": "audio/mp4", "wav": "audio/wav", "ogg": "audio/ogg",
        "woff": "font/woff", "woff2": "font/woff2", "ttf": "font/ttf", "otf": "font/otf",
        "glb": "model/gltf-binary", "gltf": "model/gltf+json", "bin": "application/octet-stream",
        "txt": "text/plain",
    ]

    /// Content-Type from the file extension; text types get `charset=utf-8`.
    nonisolated private static func contentType(for file: URL) -> String {
        let ext = file.pathExtension.lowercased()
        let mime = mimeTypes[ext]
            ?? UTType(filenameExtension: ext)?.preferredMIMEType
            ?? "application/octet-stream"
        let isText = mime.hasPrefix("text/")
            || ["application/json", "application/manifest+json", "model/gltf+json", "image/svg+xml"].contains(mime)
        return isText ? "\(mime); charset=utf-8" : mime
    }

    // MARK: - Answering WebKit

    private func send(_ reply: Reply, to task: any WKURLSchemeTask, id: ObjectIdentifier, url: URL) {
        // WebKit throws if a stopped task is answered, so drop replies for stopped tasks.
        guard activeTasks.remove(id) != nil else { return }

        var headers = reply.headers
        headers["Content-Length"] = String(reply.body.count)
        headers["Access-Control-Allow-Origin"] = "*"
        headers["Cache-Control"] = "no-cache"

        guard let response = HTTPURLResponse(url: url, statusCode: reply.status,
                                             httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.cannotParseResponse))
            return
        }
        task.didReceive(response)
        if !reply.body.isEmpty { task.didReceive(reply.body) }
        task.didFinish()
    }
}
