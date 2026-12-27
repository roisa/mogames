# Mo Games in Xcode

The iOS app is a native SwiftUI shell around the games in this repo. The games are copied **into the app** at
build time, so the app works offline and is not "just a website" (App Review Guideline 4.2).

## 1. Do this yourself first (5 minutes)

1. On your Mac: `git clone https://github.com/roisa/mogames.git` and open the folder.
2. Xcode → File → New → Project → iOS → **App** → Next.
   - Product Name: `MoGames`
   - Team: your Apple Developer team
   - Organization Identifier: `id.babymo` (so the Bundle Identifier becomes `id.babymo.mogames`)
   - Interface: **SwiftUI** · Language: **Swift** · Testing System: None · Storage: None
3. Save it inside the repo's **`ios/`** folder. Untick "Create Git repository" (the repo already is one).
   You should now have `mogames/ios/MoGames/MoGames.xcodeproj`.
4. Open Xcode's Claude panel (Xcode 26: Intelligence → Claude, signed in), then paste the prompt below.

## 2. Prompt for Claude in Xcode (copy everything in the box)

```text
You are working in the Xcode project MoGames (iOS, SwiftUI). The project file is at <repo>/ios/MoGames/MoGames.xcodeproj,
and the repo root (two folders up from the .xcodeproj, i.e. $(SRCROOT)/../..) is a static website: a collection of
25 HTML5 games for Muslim kids called "Mo Games". Turn this project into the Mo Games iOS app. Read
<repo>/ios/README.md, <repo>/ios/MoStore.swift and <repo>/CLAUDE.md before you start.

GOAL
A full-screen app that shows the Mo Games home page (<repo>/index.html) from files bundled inside the app, with the
existing "Unlock all levels" In-App Purchase working through ios/MoStore.swift. No network needed.

1. TARGET SETTINGS
- Display Name "Mo Games", Bundle Identifier id.babymo.mogames, version 1.0, build 1.
- Minimum deployment iOS 16.0. Destinations: iPhone and iPad (not Mac, not Vision).
- All four orientations on iPad, Portrait + Landscape Left/Right on iPhone. Requires full screen = YES.
- Status bar hidden, and hide the home indicator automatically (prefersHomeIndicatorAutoHidden) with
  deferred system gestures on the bottom edge so kids don't swipe out by accident.
- Info.plist: ITSAppUsesNonExemptEncryption = NO; UIStatusBarHidden = YES; UIViewControllerBasedStatusBarAppearance = NO;
  CFBundleLocalizations = [en, id]; CFBundleDevelopmentRegion = en. No camera, mic or tracking keys.
  Location (added later, ios/MoLocation.swift): NSLocationWhenInUseUsageDescription (Indonesian in MoGames/InfoPlist.xcstrings)
  and NSLocationDefaultAccuracyReduced = YES, used only by Settings → Prayer city → "Use my location".
- Signing & Capabilities: add In-App Purchase.
- Build Settings: ENABLE_USER_SCRIPT_SANDBOXING = NO (the copy script below reads the repo folder).

2. ADD THE REPO FILES THAT ALREADY EXIST (add to the app target, do not copy into the project folder unless needed)
- ../MoStore.swift (the purchase class; do not change its product ID id.babymo.mogames.unlockall)
- ../PrivacyInfo.xcprivacy (privacy manifest)
- ../MoGames.storekit (StoreKit test file). Select it in Product → Scheme → Edit Scheme → Run → Options →
  StoreKit Configuration.
- App icon: in Assets.xcassets → AppIcon (Single Size, iOS), use ../../store/app-icon-1024.png for Any Appearance,
  ../../store/app-icon-1024-dark.png for Dark and ../../store/app-icon-1024-tinted.png for Tinted.
- Launch screen: background color #FF6A00 (a Color asset "LaunchBackground") via Info.plist UILaunchScreen.

3. BUNDLE THE GAMES (Run Script build phase named "Copy Web Files", placed after "Copy Bundle Resources")
Use rsync to copy the repo root into "$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/Web/":
  REPO="$SRCROOT/../.."
  rsync -a --delete --delete-excluded \
    --exclude '.git' --exclude '.github' --exclude '/ios/' --exclude '/docs/' --exclude '/tools/' \
    --exclude '/store/' --exclude '/store-kit/' --exclude '/brand/app-icon.html' \
    --exclude 'NurConnect/ios/' --exclude 'NurConnect/store/' --exclude 'NurConnect/store-kit/' --exclude 'NurConnect/tools/' \
    --exclude 'NurConnect/about/' --exclude 'NurConnect/voice/compare/' --exclude 'NurConnect/voice/compare.html' \
    --exclude 'NurConnect/voice/rekam.html' --exclude '/about/' --exclude '/v1/' --exclude 'NurConnect/v1/' \
    --exclude '/MoFashionShow/' --exclude '/MoOceanExplorer/' \
    --exclude '*.md' --exclude 'CNAME' --exclude '.nojekyll' --exclude '.DS_Store' \
    "$REPO/" "$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/Web/"
Turn off "Based on dependency analysis" so it runs every build. Fail the build if Web/index.html is missing.

4. SERVE THE FILES THROUGH A CUSTOM SCHEME (not file://, because the games use fetch() and <audio>)
Create WebSchemeHandler.swift: a WKURLSchemeHandler for the scheme "mogames" with host "app"
(so the home page is mogames://app/index.html). It must:
- map the URL path to Bundle.main/Web/<path>; a path ending in "/" means "<path>index.html"; strip query strings
  (the games use ?v=1 cache busters); refuse paths that escape the Web folder (no "..").
- set Content-Type from the extension (html, js, mjs, css, json, webmanifest, png, jpg, jpeg, webp, gif, svg, ico,
  mp3, m4a, wav, ogg, woff, woff2, ttf, otf, glb, gltf, bin, txt) and charset=utf-8 for text types.
- support HTTP Range requests (Accept-Ranges: bytes, 206 Partial Content with Content-Range) because <audio>
  needs them for the voice clips; answer 404 for missing files; track active tasks and ignore stopped ones.
- include "Access-Control-Allow-Origin: *" and "Cache-Control: no-cache" headers.

5. THE WEB VIEW (GameWebView.swift, a UIViewRepresentable, plus ContentView that shows it edge to edge)
- WKWebViewConfiguration: setURLSchemeHandler(WebSchemeHandler(), forURLScheme: "mogames");
  allowsInlineMediaPlayback = true; mediaTypesRequiringUserActionForPlayback = []; websiteDataStore = .default()
  (so localStorage progress persists); preferences.isElementFullscreenEnabled = false (the app is already full screen);
  call MoStore.install(on: configuration) BEFORE creating the WKWebView.
- Add a WKUserScript at document start, all frames, that:
  (a) sets window.MoGamesApp = { platform: "ios", version: "<CFBundleShortVersionString>" };
  (b) if navigator.serviceWorker is undefined, defines a stub whose register() returns a rejected Promise, so the
      games' offline-cache code never throws;
  (c) maps navigator.vibrate(ms) to a message handler "haptics" (light impact for < 30 ms, medium otherwise).
  Implement the "haptics" WKScriptMessageHandler with UIImpactFeedbackGenerator.
- webView.isOpaque = false, backgroundColor = #FF6A00; scrollView.isScrollEnabled = true (home and info pages scroll; games lock themselves via mo-full.js); bounces = false;
  contentInsetAdjustmentBehavior = .never; disable link previews and allowsBackForwardNavigationGestures = false;
  isInspectable = true only in DEBUG.
- Load mogames://app/index.html.
- WKNavigationDelegate: allow mogames:// and about:blank. For http/https links (only the Privacy Policy and Terms
  links in the purchase card, which are already behind a parent question) open them in SFSafariViewController.
  mailto: links go to UIApplication.shared.open. Block every other scheme.
- WKUIDelegate: createWebViewWith (target=_blank) → if mogames:// load it in the same web view, if http(s) use
  SFSafariViewController. Implement JavaScript alert/confirm/prompt panels with UIAlertController.
- If the web content process terminates (webViewWebContentProcessDidTerminate), reload.
- Audio: set AVAudioSession category .playback (no options), mode .default, at launch, so game music
  plays with the silent switch on like other kids' games. Pause nothing manually; WebKit handles it.

6. APP LIFECYCLE
- No background modes: WebKit pauses the games itself when the app goes to the background.
- Keep the screen awake while the app is active (UIApplication.shared.isIdleTimerDisabled = true), off in background.

7. CHECK YOUR WORK
- Build for an iPhone 16 Pro simulator and an iPad Pro 13" simulator with no warnings in the new Swift files.
- Explain how to test: home page appears with game cards; open Nur Connect, Mo Snake, Baby Mo Music (sound and
  voice clips play), Mo Fishing (3D loads); rotate; go back with the orange controller button.
- Purchase test with MoGames.storekit: Settings (gear) → Unlock all levels → answer the parent multiplication →
  price shows $7.99 → buy → levels open; then Debug → StoreKit → Manage Transactions → delete → Restore purchase.
- Do not change any file outside ios/ except to add files to the target. Do not edit the games' HTML/JS.
Show me the list of files you created or changed and anything I still have to click by hand.
```

## 3. After Claude finishes

- Run on a real iPhone once: sound with the silent switch on and off, voices, prayer pause (pick a city whose next
  prayer is a few minutes away), play time limit, full screen, both languages.
- Product → Archive → Distribute App → App Store Connect → Upload.
- Then follow the checklist on the App Store kit page: https://roisa.github.io/mogames/store-kit/#checklist
