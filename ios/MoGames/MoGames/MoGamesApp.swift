import AVFoundation
import SwiftUI
import UIKit

@main
struct MoGamesApp: App {
    @Environment(\.scenePhase) private var scenePhase

    init() {
        // Game music and voices play even with the silent switch on, like other kids' games.
        // WebKit activates and pauses the session itself.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [])
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .onChange(of: scenePhase) { phase in
            // Keep the screen awake only while a game is on screen.
            UIApplication.shared.isIdleTimerDisabled = (phase == .active)
        }
    }
}
