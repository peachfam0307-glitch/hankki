import Foundation
import Capacitor
import WidgetKit

/// 🧺🍎 웹앱 ↔ 홈 화면 위젯 다리 (2026-12-30) — 웹의 src/widget.js 가 부른다. 갤럭시의 postMessage 자리다.
///   sync({json}) = 지금 목록을 위젯에 주고, 위젯에서 한 일(체크)을 돌려받는다 · take() = 위젯에서 한 일만 · widgetOpen = 위젯의 링크로 열렸다
@objc(HankkiWidgetPlugin)
public class HankkiWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HankkiWidgetPlugin"
    public let jsName = "HankkiWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "take", returnType: CAPPluginReturnPromise),
    ]
    private let line = DispatchQueue(label: "kr.hankki.widget")

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(onOpenURL(_:)), name: .capacitorOpenURL, object: nil)
    }

    @objc private func onOpenURL(_ n: NSNotification) {
        guard let o = n.object as? [String: Any], let url = o["url"] as? URL, url.scheme == "hankki", url.host == "widget" else { return }
        let go = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "go" }?.value ?? ""
        notifyListeners("widgetOpen", data: ["go": go], retainUntilConsumed: true)
    }

    @objc func sync(_ call: CAPPluginCall) {
        guard let json = call.getString("json"), json.utf8.count < 60000 else { call.reject("json"); return }
        line.async {
            let ok = WidgetBox.receive(json)
            if ok { WidgetCenter.shared.reloadTimelines(ofKind: "HankkiMemo") }
            call.resolve(["ok": ok, "ops": WidgetBox.opsJSON()])
        }
    }

    /// n = 홈 화면에 붙여 둔 한끼 위젯 수(애플 WidgetCenter.getCurrentConfigurations). 못 알아내면 안 보낸다
    @objc func take(_ call: CAPPluginCall) {
        WidgetCenter.shared.getCurrentConfigurations { r in
            let n = (try? r.get())?.filter { $0.kind == "HankkiMemo" }.count
            self.line.async { call.resolve(n.map { ["ops": WidgetBox.opsJSON(), "n": $0] } ?? ["ops": WidgetBox.opsJSON()]) }
        }
    }
}
