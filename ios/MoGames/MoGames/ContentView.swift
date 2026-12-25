import SwiftUI

/// Shows the Mo Games web view edge to edge, with the status bar hidden, the home indicator
/// auto-hidden and the top and bottom edge system gestures deferred (a first swipe only shows a tab), so kids
/// don't swipe out of a game or pull down Notification Center or Control Center by accident.
struct ContentView: View {
    var body: some View {
        GameWebView()
            .ignoresSafeArea()
            .background(Color("LaunchBackground").ignoresSafeArea())
            .statusBarHidden(true)
            .persistentSystemOverlays(.hidden)
            .defersSystemGestures(on: [.top, .bottom])
    }
}

#Preview {
    ContentView()
}
