import UIKit
import WebKit

// serves the game's files from inside the app, under one fixed address, so saves always belong to the same place
final class Files: NSObject, WKURLSchemeHandler {
    let types = ["html": "text/html", "js": "text/javascript", "png": "image/png", "woff2": "font/woff2", "webmanifest": "application/json", "css": "text/css"]
    func webView(_ v: WKWebView, start t: WKURLSchemeTask) {
        guard let url = t.request.url else { return }
        var p = url.path; if p.isEmpty || p.hasSuffix("/") { p += "index.html" }
        let f = Bundle.main.bundleURL.appendingPathComponent("www" + p)
        guard let d = try? Data(contentsOf: f) else {
            t.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: nil, headerFields: nil)!); t.didFinish(); return }
        let h = ["Content-Type": types[f.pathExtension] ?? "application/octet-stream", "Content-Length": "\(d.count)", "Cache-Control": "no-cache"]
        t.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: h)!); t.didReceive(d); t.didFinish()
    }
    func webView(_ v: WKWebView, stop t: WKURLSchemeTask) {}
}

final class Page: UIViewController, WKScriptMessageHandler {
    let t0 = Date()
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom] }
    override func loadView() {
        let c = WKWebViewConfiguration(); c.setURLSchemeHandler(Files(), forURLScheme: "game"); c.userContentController.add(self, name: "log")
        if let s = ProcessInfo.processInfo.environment["TRY_JS"] { c.userContentController.addUserScript(WKUserScript(source: s, injectionTime: .atDocumentEnd, forMainFrameOnly: true)) }
        c.userContentController.addUserScript(WKUserScript(source: "addEventListener('error',e=>webkit.messageHandlers.log.postMessage('error '+e.message+' '+e.lineno));", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let v = WKWebView(frame: .zero, configuration: c)
        v.isOpaque = false; v.backgroundColor = UIColor(red: 0.235, green: 0.153, blue: 0.271, alpha: 1)
        v.scrollView.contentInsetAdjustmentBehavior = .never; v.scrollView.bounces = false
        if #available(iOS 16.4, *) { v.isInspectable = true }
        view = v
        v.load(URLRequest(url: URL(string: "game://app/" + (ProcessInfo.processInfo.environment["TRY_Q"] ?? ""))!))
    }
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { print("PAGE \(Int(Date().timeIntervalSince(t0) * 1000))ms \(m.body)"); fflush(stdout) }
}

final class App: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds); window!.rootViewController = Page(); window!.makeKeyAndVisible(); return true }
}
UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(App.self))
