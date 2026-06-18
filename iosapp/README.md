# Skiny iOS App — SwiftUI

## Overview

Package the existing Skiny Next.js web app as a native iOS application using SwiftUI + WKWebView. The entire web experience runs inside a native shell, giving you App Store distribution, native navigation gestures, push notifications, and a home screen presence — without rebuilding the UI.

## Approach

| Option | Effort | Result |
|--------|--------|--------|
| **WKWebView shell** (chosen) | ~1 day | Full web app in a native frame |
| React Native rewrite | ~months | Native-feeling, but full rebuild |
| Native SwiftUI from scratch | ~months | Best UX, but rebuilds everything |

The WKWebView approach keeps the existing codebase as the single source of truth. Updates ship instantly (no App Store review for web changes). Native capabilities are added incrementally via JavaScript bridge.

---

## Prerequisites

- macOS with Xcode 15+
- Apple Developer account ($99/year)
- Skiny deployed to a public HTTPS URL (required for WKWebView)
- Existing Supabase project (already configured)

---

## Project Structure

```
iosapp/
  skiny-ios/
    skiny-ios.xcodeproj
    skiny-ios/
      App/
        SkinyApp.swift           # App entry point
        ContentView.swift        # Root view with WKWebView
        AppDelegate.swift        # Push notifications, URL handling
      WebView/
        WebViewContainer.swift   # WKWebView wrapped in UIViewRepresentable
        WebViewCoordinator.swift # WKNavigationDelegate, script handlers
      Bridge/
        NativeBridge.swift       # JS → Swift message handlers
        AuthBridge.swift         # Supabase auth token bridge
      Features/
        PushNotifications.swift  # APNs registration + handling
        DeepLinks.swift          # Universal links / URL schemes
        BiometricAuth.swift      # Face ID / Touch ID lock
      Resources/
        Assets.xcassets/         # App icon, launch screen
        Info.plist               # Permissions, URL schemes
      skiny-iosTests/
      skiny-iosUITests/
```

---

## Step-by-Step Implementation

### 1. Create Xcode Project

```
File → New → Project → iOS → App
Product Name: Skiny
Interface: SwiftUI
Language: Swift
Minimum Deployment: iOS 16.0
```

### 2. WKWebView in SwiftUI

**WebViewContainer.swift**

```swift
import SwiftUI
import WebKit

struct WebViewContainer: UIViewRepresentable {
    let url: URL
    let onNavigationChange: ((URL) -> Void)?

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true

        // Bridge: receive messages from JavaScript
        let contentController = WKUserContentController()
        contentController.add(context.coordinator, name: "skinyBridge")
        config.userContentController = contentController

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never

        // Make the webview feel native
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.988, green: 0.992, blue: 0.996, alpha: 1.0) // #FCFDFE
        webView.scrollView.backgroundColor = .clear

        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        let request = URLRequest(url: url, cachePolicy: .returnCacheDataElseLoad)
        webView.load(request)
    }

    class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        let parent: WebViewContainer

        init(_ parent: WebViewContainer) {
            self.parent = parent
        }

        // Detect URL changes for deep linking
        func webView(_ webView: WKWebView,
                     decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let url = navigationAction.request.url {
                parent.onNavigationChange?(url)
            }
            decisionHandler(.allow)
        }

        // Handle messages from JS bridge
        func userContentController(_ userContentController: WKUserContentController,
                                   didReceive message: WKScriptMessage) {
            guard message.name == "skinyBridge",
                  let body = message.body as? [String: Any],
                  let action = body["action"] as? String else { return }

            switch action {
            case "requestNotificationPermission":
                NotificationHandler.shared.requestPermission()
            case "getDeviceToken":
                if let token = NotificationHandler.shared.deviceToken {
                    message.webView?.evaluateJavaScript(
                        "window.__skinyDeviceToken = '\(token)';"
                    )
                }
            default:
                break
            }
        }
    }
}
```

### 3. App Entry Point

**SkinyApp.swift**

```swift
import SwiftUI

@main
struct SkinyApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

**ContentView.swift**

```swift
import SwiftUI

struct ContentView: View {
    // Replace with your deployed HTTPS URL
    private let appURL = URL(string: "https://skiny.app")!

    var body: some View {
        WebViewContainer(url: appURL) { url in
            // Handle URL changes (e.g., detect /dashboard for Face ID)
        }
        .ignoresSafeArea(.all, edges: .bottom)
        .statusBarHidden(false)
    }
}
```

### 4. Push Notifications (AppDelegate)

**AppDelegate.swift**

```swift
import UIKit
import UserNotifications

class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func application(_ application: UIApplication,
                     didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        let token = deviceToken.map { String(format: "%02.2hhx", $0) }.joined()
        NotificationHandler.shared.deviceToken = token
    }

    func application(_ application: UIApplication,
                     didFailToRegisterForRemoteNotificationsWithError error: Error) {
        print("Failed to register: \(error)")
    }
}

class NotificationHandler {
    static let shared = NotificationHandler()
    var deviceToken: String?

    func requestPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) { granted, _ in
            if granted {
                DispatchQueue.main.async {
                    UIApplication.shared.registerForRemoteNotifications()
                }
            }
        }
    }
}
```

### 5. Native Auth Bridge

**AuthBridge.swift**

```swift
import WebKit

// Inject Supabase session from native keychain into WKWebView cookies
func injectSupabaseSession(into webView: WKWebView) {
    guard let accessToken = KeychainHelper.shared.read(key: "supabaseAccessToken"),
          let refreshToken = KeychainHelper.shared.read(key: "supabaseRefreshToken") else { return }

    let js = """
    (async () => {
        await supabase.auth.setSession({
            access_token: '\(accessToken)',
            refresh_token: '\(refreshToken)'
        });
    })();
    """

    webView.evaluateJavaScript(js)
}
```

### 6. Info.plist Configuration

```xml
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <false/>
    <key>NSExceptionDomains</key>
    <dict>
        <key>skiny.app</key>
        <dict>
            <key>NSExceptionAllowsInsecureHTTPLoads</key>
            <false/>
            <key>NSIncludesSubdomains</key>
            <true/>
        </dict>
    </dict>
</dict>

<key>UIBackgroundModes</key>
<array>
    <string>remote-notification</string>
</array>
```

### 7. App Icon

- Create a 1024×1024 PNG icon
- Add to `Assets.xcassets` → AppIcon
- Xcode auto-generates all required sizes

---

## JavaScript Bridge (Web Side)

Add to your Next.js layout so the web app can talk to native features:

```typescript
// lib/native-bridge.ts
declare global {
  interface Window {
    webkit?: {
      messageHandlers: {
        skinyBridge: {
          postMessage: (message: unknown) => void
        }
      }
    }
    __skinyDeviceToken?: string
  }
}

export function isNativeApp(): boolean {
  return typeof window !== "undefined" && !!window.webkit?.messageHandlers?.skinyBridge
}

export function requestNotificationPermission(): void {
  window.webkit?.messageHandlers?.skinyBridge?.postMessage({
    action: "requestNotificationPermission",
  })
}

export function getDeviceToken(): string | null {
  return window.__skinyDeviceToken ?? null
}
```

Usage in your web app:

```tsx
// In reminder settings or profile page
if (isNativeApp()) {
  requestNotificationPermission()
}
```

---

## Feature Roadmap

| Phase | Feature | Effort |
|-------|---------|--------|
| 1 | WKWebView shell, App Store submission | 1 day |
| 2 | Push notifications via APNs bridge | 1 day |
| 3 | Face ID / Touch ID lock screen | 0.5 day |
| 4 | Native share sheet (share routine) | 0.5 day |
| 5 | Widget: "Today's routine" on home screen | 1 day |
| 6 | Siri shortcuts ("Start my morning routine") | 1 day |

---

## Deployment

1. **Deploy web app**: Ensure Skiny is live at a public HTTPS URL
2. **Archive in Xcode**: Product → Archive
3. **Submit to App Store**: Xcode Organizer → Distribute App
4. **TestFlight**: Upload for TestFlight beta testing first

### Important Notes

- Web changes deploy instantly; no App Store review needed for UI/feature changes
- App Store review is only needed when updating native code (Swift changes)
- The `WKWebView` shell is a one-time submit; iterate the web app freely
- Minimum iOS 16.0 covers 95%+ of active devices as of 2026

---

## Testing Checklist

- [ ] App launches and loads the web app
- [ ] Auth (email/password + Google) works inside WKWebView
- [ ] Questionnaire navigation is smooth
- [ ] Routine generation and save flows work
- [ ] Dashboard loads saved routines
- [ ] Swipe-back gesture works (web navigation)
- [ ] App rotates correctly on iPad
- [ ] Push notification permission dialog appears
- [ ] Deep links open the app (universal links)
- [ ] Status bar matches app theme
