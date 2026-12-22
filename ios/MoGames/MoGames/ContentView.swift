import SwiftUI

/// Shows the Mo Games web view edge to edge, with the status bar hidden, the home indicator
/// auto-hidden and the bottom-edge system gesture deferred so kids don't swipe out by accident.
struct ContentView: View {
    var body: some View {
        GameWebView()
            .ignoresSafeArea()
            .background(Color("LaunchBackground").ignoresSafeArea())
            .statusBarHidden(true)
            .persistentSystemOverlays(.hidden)
            .defersSystemGestures(on: .bottom)
    }
}

#Preview {
    ContentView()
}
