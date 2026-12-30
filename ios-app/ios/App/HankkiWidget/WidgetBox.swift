import Foundation

// 🧺🍎 위젯과 앱이 같이 쓰는 저장칸 (2026-12-30) — App Group 폴더의 파일 하나. 앱과 위젯 «두 타깃»에 같이 들어간다.
//   · 앱(웹) → 위젯 = {v:1, items, costs, m, w, ack}  ·  위젯 → 앱 = ops(위젯에서 체크한 일 · 번호 k 로 한 번만)
//   · 모양과 뜻은 갤럭시 WidgetStore.java 와 같다. 아이폰 위젯에서 바로 되는 일은 «체크»뿐이다(글 쓰는 창을 못 띄운다).
//   ⛔ 서버로 나가는 것은 없다.
struct WItem: Codable, Hashable { var i: String; var n: String; var d: Bool? }
struct WCost: Codable, Hashable { var i: String; var d: String; var n: String; var w: Int }
struct WOp: Codable, Hashable { var k: String; var t: String; var i: String; var d: Bool }
struct WBox: Codable {
    var items: [WItem] = []
    var costs: [WCost] = []
    var m = ""
    var w = 0
    var ops: [WOp] = []
    var tab = 0
}

enum WidgetBox {
    static let group = "group.kr.hankki.app"
    /// 시험(맥에서 그림 뽑기)에서는 다른 폴더를 넣는다
    static var folder: URL? = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)?.appendingPathComponent("widget", isDirectory: true)

    private static var file: URL? { folder?.appendingPathComponent("box.json") }

    static func read() -> WBox {
        guard let f = file, let d = try? Data(contentsOf: f), let b = try? JSONDecoder().decode(WBox.self, from: d) else { return WBox() }
        return b
    }

    @discardableResult static func write(_ b: WBox) -> Bool {
        guard let dir = folder, let f = file, let d = try? JSONEncoder().encode(b) else { return false }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        // 잠긴 화면에서도 위젯이 읽을 수 있게(첫 잠금 해제 뒤부터)
        #if os(iOS)
        return (try? d.write(to: f, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])) != nil
        #else
        return (try? d.write(to: f, options: .atomic)) != nil
        #endif
    }

    /// 웹앱이 보낸 것. 모양이 틀리면 아무것도 안 바꾼다. 아직 앱이 못 받은 체크는 새 목록 위에 다시 얹는다.
    @discardableResult static func receive(_ json: String) -> Bool {
        guard let o = (try? JSONSerialization.jsonObject(with: Data(json.utf8))) as? [String: Any], (o["v"] as? Int) == 1,
              let items = o["items"] as? [[String: Any]] else { return false }
        var b = read()
        b.items = items.prefix(100).compactMap { x in
            guard let i = x["i"] as? String, let n = x["n"] as? String, !i.isEmpty, !n.isEmpty else { return nil }
            return WItem(i: i, n: String(n.prefix(40)), d: x["d"] as? Bool ?? false)
        }
        b.costs = ((o["costs"] as? [[String: Any]]) ?? []).prefix(60).compactMap { x in
            guard let d = x["d"] as? String, d.count == 10, let w = (x["w"] as? NSNumber)?.intValue, w > 0 else { return nil }
            return WCost(i: x["i"] as? String ?? "", d: d, n: String((x["n"] as? String ?? "").prefix(40)), w: w)
        }
        b.m = o["m"] as? String ?? ""
        b.w = max(0, (o["w"] as? NSNumber)?.intValue ?? 0)
        let ack = Set((o["ack"] as? [String]) ?? [])
        b.ops.removeAll { ack.contains($0.k) }
        for op in b.ops { if let at = b.items.firstIndex(where: { $0.i == op.i }) { b.items[at].d = op.d } }
        return write(b)
    }

    static func toggle(_ id: String) {
        var b = read()
        guard let at = b.items.firstIndex(where: { $0.i == id }) else { return }
        let done = !(b.items[at].d ?? false)
        b.items[at].d = done
        b.ops.removeAll { $0.i == id }   // 껐다 켰다 해도 마지막 것만
        b.ops.append(WOp(k: UUID().uuidString, t: "check", i: id, d: done))
        write(b)
    }

    static func turn(_ tab: Int) { var b = read(); b.tab = tab; write(b) }

    static func opsJSON() -> String {
        guard let d = try? JSONEncoder().encode(read().ops) else { return "[]" }
        return String(decoding: d, as: UTF8.self)
    }

    /// 오늘(한국 날짜)
    static func today(_ now: Date = Date()) -> String {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "Asia/Seoul")!
        let p = c.dateComponents([.year, .month, .day], from: now)
        return String(format: "%04d-%02d-%02d", p.year!, p.month!, p.day!)
    }

    static func nextMidnight(_ now: Date = Date()) -> Date {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "Asia/Seoul")!
        return c.date(byAdding: .day, value: 1, to: c.startOfDay(for: now))!.addingTimeInterval(5)
    }
}
