import Foundation
import ImageIO

// 🍳 이번 주 레시피와 이달의 테마 — 갤럭시와 같은 파일(widget/week.json)을 우리 사이트에서 받는다. 하루 한 번쯤만.
struct WWeek: Codable { struct Item: Codable, Hashable { var id: String; var t: String; var img: String }
    var from: String; var title: String; var items: [Item] }
struct WTheme: Codable { var from: String; var img: String; var img1: String?; var img2: String?; var base: String }
struct WWeeks: Codable { var v: Int; var weeks: [WWeek]; var themes: [WTheme]? }

enum WidgetWeek {
    static let home = "https://peachfam0307-glitch.github.io/hankki/"

    private static func path(_ name: String) -> URL? { WidgetBox.folder?.appendingPathComponent("week-" + name.replacingOccurrences(of: "[^A-Za-z0-9._-]", with: "_", options: .regularExpression)) }
    private static func all() -> WWeeks? { path("week.json").flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode(WWeeks.self, from: $0) } }

    static func now(_ day: String) -> WWeek? { all()?.weeks.filter { $0.from <= day }.max { $0.from < $1.from } }
    /// 그림이 두 장(장보기 · 나머지 장) 든 것만 — 139판까지의 옛 테마는 안 그린다
    static func theme(_ day: String) -> WTheme? { all()?.themes?.filter { $0.from <= day && $0.img1 != nil }.max { $0.from < $1.from } }

    /// 작은 그림으로 줄여 읽는다 — 위젯은 쓸 수 있는 메모리가 작다
    static func picture(_ img: String, side: Int = 240) -> CGImage? {
        guard !img.isEmpty, let f = path(img), let s = CGImageSourceCreateWithURL(f as CFURL, nil) else { return nil }
        return CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: side] as CFDictionary)
    }

    /// 받아 온다. 하나라도 실패하면 가진 것을 그대로 쓴다.
    static func refresh(day: String, next: String) async {
        guard let dir = WidgetBox.folder, let list = path("week.json"), let mark = path("at") else { return }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let last = (try? String(contentsOf: mark, encoding: .utf8)).flatMap(Double.init) ?? 0
        if abs(Date().timeIntervalSince1970 - last) > 20 * 3600, let d = await get("widget/week.json"), let w = try? JSONDecoder().decode(WWeeks.self, from: d), w.v == 1 {
            try? d.write(to: list, options: .atomic)
            try? String(Date().timeIntervalSince1970).write(to: mark, atomically: true, encoding: .utf8)
        }
        // 내일 것도 미리 — 월요일 0시에 새 주로 넘어갈 때 그림이 아직 없으면 꼬르곰 얼굴로 나온다
        let want = [day, next].flatMap { d in (now(d)?.items.prefix(4).map(\.img) ?? []) + [theme(d)?.img, theme(d)?.img1, theme(d)?.img2].compactMap { $0 } }
        for img in want where !img.isEmpty {
            guard let f = path(img), !FileManager.default.fileExists(atPath: f.path), let d = await get(img) else { continue }
            try? d.write(to: f, options: .atomic)
        }
        // 지난 주 그림은 지운다 — 안 지우면 해마다 쌓인다
        let keep = Set((want + ["week.json", "at"]).compactMap { path($0)?.lastPathComponent })
        for f in (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? [] where f.lastPathComponent.hasPrefix("week-") && !keep.contains(f.lastPathComponent) {
            try? FileManager.default.removeItem(at: f)
        }
    }

    private static func get(_ p: String) async -> Data? {
        guard let u = URL(string: home + p) else { return nil }
        let r = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 6)
        guard let (d, s) = try? await URLSession.shared.data(for: r), (s as? HTTPURLResponse)?.statusCode == 200, d.count < 1_500_000 else { return nil }
        return d
    }
}
