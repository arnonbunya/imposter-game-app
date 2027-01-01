import SwiftUI

@main
struct CrumbluffApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .background(Color("Sun").ignoresSafeArea())
        }
    }
}
