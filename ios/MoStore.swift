// MoStore.swift — Mo Games
//
// The "Unlock all levels" purchase (one non-consumable In-App Purchase), using StoreKit 2 (iOS 15 or later).
// The home page (index.html + mo-store.js) talks to this class through the message handler "moStore":
//   web → app:  { cmd: "state" | "buy" | "restore" }
//   app → web:  MoStore.set({ owned: true|false, price: "Rp 79.000" })   and   MoStore.fail("cancel" | "pending" | "none" | "error")
// The games ask for the purchase only when this handler exists, so the website stays free.
//
// Setup (one line): where the WKWebViewConfiguration is created, before the WKWebView is made:
//     MoStore.install(on: configuration)
// Xcode: target → Signing & Capabilities → + Capability → In-App Purchase.
// The product ID below must be exactly the one typed in App Store Connect.

import Foundation
import StoreKit
import WebKit

@MainActor
final class MoStore: NSObject, WKScriptMessageHandler {
    static let shared = MoStore()
    static let handlerName = "moStore"
    static let productID = "id.babymo.mogames.unlockall"

    private weak var webView: WKWebView?
    private var product: Product?
    private var updates: Task<Void, Never>?

    static func install(on configuration: WKWebViewConfiguration) {
        configuration.userContentController.add(shared, name: handlerName)
        shared.listenForUpdates()
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.handlerName,
              let body = message.body as? [String: Any],
              let cmd = body["cmd"] as? String else { return }
        webView = message.webView
        Task {
            switch cmd {
            case "state": await sendState()
            case "buy": await buy()
            case "restore": await restore()
            default: break
            }
        }
    }

    // Purchases approved later (Ask to Buy), made on another device or shared by the family arrive here.
    private func listenForUpdates() {
        updates?.cancel()
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                    await self?.sendState()
                }
            }
        }
    }

    /// Returns nil when the App Store has no such product for this build (the in-app purchase is not set up or
    /// not yet available in App Store Connect, the Paid Apps Agreement is not active) or cannot be reached.
    /// A nil result is not cached, so the next "state" asks again.
    private func loadProduct() async -> Product? {
        if let product { return product }
        do {
            product = try await Product.products(for: [Self.productID]).first
            #if DEBUG
            if product == nil { print("MoStore: the App Store returned no product for \(Self.productID)") }
            #endif
        } catch {
            #if DEBUG
            print("MoStore: loading the product failed: \(error)")
            #endif
        }
        return product
    }

    private func isOwned() async -> Bool {
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result,
               transaction.productID == Self.productID,
               transaction.revocationDate == nil { return true }
        }
        return false
    }

    private func sendState() async {
        let owned = await isOwned()
        let product = await loadProduct()
        // "available": false tells the page to stop showing "Loading the price…" and offer "Try again".
        call("MoStore.set", ["owned": owned, "price": product?.displayPrice ?? "", "available": product != nil])
    }

    private func buy() async {
        guard let product = await loadProduct() else { return fail("error") }
        do {
            switch try await product.purchase() {
            case .success(let verification):
                guard case .verified(let transaction) = verification else { return fail("error") }
                await transaction.finish()
                await sendState()
            case .pending: fail("pending")
            case .userCancelled: fail("cancel")
            @unknown default: fail("error")
            }
        } catch { fail("error") }
    }

    private func restore() async {
        try? await AppStore.sync()
        if await isOwned() { await sendState() } else { fail("none") }
    }

    private func fail(_ why: String) {
        webView?.evaluateJavaScript("window.MoStore&&MoStore.fail('\(why)')", completionHandler: nil)
    }

    private func call(_ function: String, _ payload: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: payload),
              let json = String(data: data, encoding: .utf8) else { return }
        webView?.evaluateJavaScript("window.MoStore&&\(function)(\(json))", completionHandler: nil)
    }
}
