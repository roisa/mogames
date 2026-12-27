import SafariServices
import SwiftUI
import UIKit
import WebKit

/// The WKWebView that runs the bundled Mo Games website from `mogames://app/index.html`.
struct GameWebView: UIViewRepresentable {
    /// Brand orange #FF6A00, shown behind the page while it loads.
    static let orange = UIColor(red: 1, green: 106 / 255, blue: 0, alpha: 1)

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(WebSchemeHandler(), forURLScheme: WebSchemeHandler.scheme)
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.websiteDataStore = .default() // keeps localStorage (game progress) between launches
        // The app is already full screen. Web full screen on iPad adds a system X button and a "typing while in full screen" warning.
        configuration.preferences.isElementFullscreenEnabled = false

        let contentController = configuration.userContentController
        contentController.addUserScript(WKUserScript(
            source: Self.bridgeScript,
            injectionTime: .atDocumentStart,
            forMainFrameOnly: false
        ))
        contentController.add(HapticsHandler(), name: HapticsHandler.name)

        // The "Unlock all levels" purchase; must be installed before the web view is created.
        MoStore.install(on: configuration)
        // "Use my location" for the prayer times (home page Settings, behind the parent question).
        MoLocation.install(on: configuration)

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = Self.orange
        webView.scrollView.backgroundColor = Self.orange
        // On: the home, About, Support and Privacy pages and the Mo Pipe menu scroll. Game pages lock
        // themselves (overflow hidden, from mo-full.js), and bounces stay off so nothing rubber-bands.
        webView.scrollView.isScrollEnabled = true
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        #if DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        #endif
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator

        webView.load(URLRequest(url: WebSchemeHandler.homeURL))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    // MARK: - Script injected into every page and frame

    private static var bridgeScript: String {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        let versionJSON = (try? JSONSerialization.data(withJSONObject: [version]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        return """
        (function () {
          // (a) Tell the website it runs inside the iOS app.
          window.MoGamesApp = { platform: "ios", version: \(versionJSON)[0] };

          // (b) No service workers for custom schemes: a stub so offline-cache code never throws.
          if (typeof navigator.serviceWorker === "undefined") {
            var stub = {
              controller: null,
              ready: new Promise(function () {}),
              register: function () { return Promise.reject(new Error("Service workers are not available in the Mo Games app")); },
              getRegistration: function () { return Promise.resolve(undefined); },
              getRegistrations: function () { return Promise.resolve([]); },
              addEventListener: function () {},
              removeEventListener: function () {}
            };
            try { Object.defineProperty(navigator, "serviceWorker", { value: stub, configurable: true }); } catch (e) {}
          }

          // (c) navigator.vibrate(ms) → native haptics.
          var vibrate = function (pattern) {
            var ms = Array.isArray(pattern) ? Number(pattern[0]) || 0 : Number(pattern) || 0;
            if (ms > 0 && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.haptics) {
              window.webkit.messageHandlers.haptics.postMessage(ms);
            }
            return true;
          };
          try { Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true }); } catch (e) {}
        })();
        """
    }

    // MARK: - Navigation and UI delegate

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {

        func webView(_ webView: WKWebView,
                     decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else { return decisionHandler(.cancel) }
            switch url.scheme?.lowercased() {
            case WebSchemeHandler.scheme:
                decisionHandler(.allow)
            case "about" where url.absoluteString == "about:blank":
                decisionHandler(.allow)
            case "http", "https":
                // Only the Privacy Policy and Terms links (behind the parent question) lead out.
                decisionHandler(.cancel)
                presentSafari(url, from: webView)
            case "mailto":
                decisionHandler(.cancel)
                UIApplication.shared.open(url)
            default:
                decisionHandler(.cancel)
            }
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            if webView.url == nil {
                webView.load(URLRequest(url: WebSchemeHandler.homeURL))
            } else {
                webView.reload()
            }
        }

        /// target="_blank" and window.open().
        func webView(_ webView: WKWebView,
                     createWebViewWith configuration: WKWebViewConfiguration,
                     for navigationAction: WKNavigationAction,
                     windowFeatures: WKWindowFeatures) -> WKWebView? {
            guard let url = navigationAction.request.url else { return nil }
            switch url.scheme?.lowercased() {
            case WebSchemeHandler.scheme:
                webView.load(navigationAction.request)
            case "http", "https":
                presentSafari(url, from: webView)
            default:
                break
            }
            return nil
        }

        // MARK: JavaScript alert / confirm / prompt

        func webView(_ webView: WKWebView,
                     runJavaScriptAlertPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo,
                     completionHandler: @escaping @MainActor () -> Void) {
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            guard present(alert, from: webView) else { return completionHandler() }
        }

        func webView(_ webView: WKWebView,
                     runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo,
                     completionHandler: @escaping @MainActor (Bool) -> Void) {
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            guard present(alert, from: webView) else { return completionHandler(false) }
        }

        func webView(_ webView: WKWebView,
                     runJavaScriptTextInputPanelWithPrompt prompt: String,
                     defaultText: String?,
                     initiatedByFrame frame: WKFrameInfo,
                     completionHandler: @escaping @MainActor (String?) -> Void) {
            let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
            alert.addTextField { $0.text = defaultText }
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { [weak alert] _ in
                completionHandler(alert?.textFields?.first?.text)
            })
            guard present(alert, from: webView) else { return completionHandler(nil) }
        }

        // MARK: Presenting

        private func presentSafari(_ url: URL, from webView: WKWebView) {
            let safari = SFSafariViewController(url: url)
            safari.dismissButtonStyle = .close
            present(safari, from: webView)
        }

        /// Presents on the top-most view controller. Returns false if there is nowhere to present.
        @discardableResult
        private func present(_ controller: UIViewController, from webView: WKWebView) -> Bool {
            guard var top = webView.window?.rootViewController else { return false }
            while let presented = top.presentedViewController { top = presented }
            top.present(controller, animated: true)
            return true
        }
    }
}

/// Turns `navigator.vibrate(ms)` from the games into a light (< 30 ms) or medium haptic tap.
final class HapticsHandler: NSObject, WKScriptMessageHandler {
    static let name = "haptics"

    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.name else { return }
        let ms = (message.body as? NSNumber)?.doubleValue ?? 0
        let generator = ms < 30 ? light : medium
        generator.impactOccurred()
        generator.prepare()
    }
}
