// MoLocation.swift — Mo Games
//
// "Use my location" for the prayer times. The home page Settings (index.html) talks to this class through the
// message handler "moLocation":
//   web → app:  { cmd: "get" }      after the parent question; may show the iOS permission prompt
//               { cmd: "refresh" }  when the app opens, only if location was allowed before; never shows a prompt
//   app → web:  MoLocation.done({ lat, lng, quiet })   and   MoLocation.fail("denied" | "error")
//
// Privacy: approximate location only (kCLLocationAccuracyReduced, and NSLocationDefaultAccuracyReduced in Info.plist),
// rounded to two decimals (about 1 km). The coordinates stay on the device: the page saves them in nur:settings and
// every game works out the prayer times from them. Nothing is sent anywhere.
//
// Setup (one line): where the WKWebViewConfiguration is created, before the WKWebView is made:
//     MoLocation.install(on: configuration)

import CoreLocation
import WebKit

@MainActor
final class MoLocation: NSObject, WKScriptMessageHandler, CLLocationManagerDelegate {
    static let shared = MoLocation()
    static let handlerName = "moLocation"

    private let manager = CLLocationManager()
    private weak var webView: WKWebView?
    /// True while a request is in progress, so late or repeated callbacks are ignored.
    private var waiting = false
    /// A quiet refresh never prompts and never reports failures to the page.
    private var quiet = false

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyReduced
    }

    static func install(on configuration: WKWebViewConfiguration) {
        configuration.userContentController.add(shared, name: handlerName)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.handlerName,
              let body = message.body as? [String: Any],
              let cmd = body["cmd"] as? String else { return }
        webView = message.webView
        switch cmd {
        case "get": start(quiet: false)
        case "refresh": start(quiet: true)
        default: break
        }
    }

    private func start(quiet: Bool) {
        if waiting { return }
        self.quiet = quiet
        switch manager.authorizationStatus {
        case .notDetermined:
            guard !quiet else { return }
            waiting = true
            manager.requestWhenInUseAuthorization() // the answer arrives in locationManagerDidChangeAuthorization
        case .authorizedWhenInUse, .authorizedAlways:
            waiting = true
            manager.requestLocation()
        default: // denied or restricted (for example by Screen Time)
            if !quiet { fail("denied") }
        }
    }

    // MARK: CLLocationManagerDelegate (called on the main thread, where the manager was made)

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in self.authorizationChanged(status) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let coordinate = locations.last?.coordinate else { return }
        let lat = coordinate.latitude, lng = coordinate.longitude
        Task { @MainActor in self.found(lat: lat, lng: lng) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in self.failed() }
    }

    private func authorizationChanged(_ status: CLAuthorizationStatus) {
        guard waiting else { return }
        switch status {
        case .authorizedWhenInUse, .authorizedAlways: manager.requestLocation()
        case .notDetermined: break // the prompt is still showing
        default:
            waiting = false
            if !quiet { fail("denied") }
        }
    }

    private func found(lat: Double, lng: Double) {
        guard waiting else { return }
        waiting = false
        let round = { (v: Double) in (v * 100).rounded() / 100 }
        call("MoLocation.done", ["lat": round(lat), "lng": round(lng), "quiet": quiet])
    }

    private func failed() {
        guard waiting else { return }
        waiting = false
        if !quiet { fail("error") }
    }

    private func fail(_ why: String) {
        webView?.evaluateJavaScript("window.MoLocation&&MoLocation.fail('\(why)')", completionHandler: nil)
    }

    private func call(_ function: String, _ payload: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: payload),
              let json = String(data: data, encoding: .utf8) else { return }
        webView?.evaluateJavaScript("window.MoLocation&&\(function)(\(json))", completionHandler: nil)
    }
}
