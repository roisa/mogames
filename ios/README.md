# Mo Games iOS

Start with **`XCODE.md`**: project setup and the prompt for Claude in Xcode. Files here:
- `MoStore.swift`: the "Unlock all levels" purchase (StoreKit 2)
- `MoGames.storekit`: StoreKit test file (same product, $7.99, Family Sharing on)
- `PrivacyInfo.xcprivacy`: privacy manifest (no tracking, no data collected)

## The "Unlock all levels" purchase

1. Drag `MoStore.swift` (this folder) into the Xcode project (tick "Copy items if needed" and the app target).
2. Where the `WKWebViewConfiguration` is created, before the `WKWebView`, add:
   `MoStore.install(on: configuration)`
3. Target → Signing & Capabilities → + Capability → In-App Purchase.
4. In App Store Connect create the Non-Consumable product `id.babymo.mogames.unlockall`
   (all fields: https://roisa.github.io/mogames/store-kit/#iap). If you use another ID, change `productID` in the Swift file.
5. The games ask for the purchase only when the handler `moStore` exists, so the website is unchanged.
   Every game opens for free. A game with levels calls `MoStore.paid(level, free)` before it starts a level;
   `free` is how many levels are free in that game (half of them).

How the two sides talk:
- web → app: `{cmd: "state" | "buy" | "restore"}`
- app → web: `MoStore.set({owned, price})`, `MoStore.fail("cancel" | "pending" | "none" | "error")`

Try the web side without an iPhone: open the home page with `?store=demo` (a pretend store; nothing is charged).

Not yet built or tested on a device: compile in Xcode and test with a StoreKit configuration file or a Sandbox account
(buy, cancel, restore on a fresh install, Ask to Buy).
