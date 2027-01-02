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
    // 날짜별 합계 · 달 시작일 · 주 시작 요일 · 주 예산 · 달 예산 (옛 웹이면 없다)
    var days: [String: Int]?
    var ms: Int?
    var ws: Int?
    var wl: Int?      // 앱에서 날짜로 정한 기간 — 며칠(없으면 한 주) · 시작한 날
    var wa: String?
    var bw: Int?
    var bm: Int?
    var ops: [WOp] = []
    var uses: [WOp]?   // 얼마나 쓰나 — 누른 것의 이름과 쓴 날만(글자·금액 없음). 옛 저장칸에는 없다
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
        func num(_ k: String) -> Int? { (o[k] as? NSNumber)?.intValue }
        b.days = (o["days"] as? [String: Any])?.compactMapValues { ($0 as? NSNumber)?.intValue }
        b.ms = num("ms"); b.ws = num("ws"); b.wl = num("wl"); b.wa = o["wa"] as? String; b.bw = num("bw"); b.bm = num("bm")
        let ack = Set((o["ack"] as? [String]) ?? [])
        b.ops.removeAll { ack.contains($0.k) }
        b.uses?.removeAll { ack.contains($0.k) }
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
        mark(&b, nil)
        write(b)
    }

    /// 누를 때마다 한 줄 + «쓴 날»은 하루 한 줄(앱을 안 연 날도 세려고). 갤럭시 WidgetStore.used 와 같다
    private static func mark(_ b: inout WBox, _ what: String?) {
        var u = b.uses ?? []
        let day = "day" + today()
        if !u.contains(where: { $0.k == day }) { u.append(WOp(k: day, t: "use", i: "day", d: false)) }
        if let what { u.append(WOp(k: UUID().uuidString, t: "use", i: what, d: false)) }
        b.uses = Array(u.suffix(60))
    }

    static func turn(_ tab: Int) { var b = read(); b.tab = tab; mark(&b, ["turn_shop", "turn_money", "turn_week"][min(2, max(0, tab))]); write(b) }

    static func opsJSON() -> String {
        let b = read()
        guard let d = try? JSONEncoder().encode(b.ops + (b.uses ?? [])) else { return "[]" }
        return String(decoding: d, as: UTF8.self)
    }

    /// 오늘(한국 날짜)
    static func today(_ now: Date = Date()) -> String {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "Asia/Seoul")!
        let p = c.dateComponents([.year, .month, .day], from: now)
        return String(format: "%04d-%02d-%02d", p.year!, p.month!, p.day!)
    }

    struct Span: Hashable { var name: String; var sum: Int; var left: Int?; var when = "" }   // when = 언제부터 언제까지

    /// 앱 가계부에서 날짜로 정한 기간(창업자 2027-01-02 「본인이 간단입력으로 기간 금액정하게」). 끝나면 같은 길이로 이어진다 — FoodCostView.jsx 묶음첫날 · 갤럭시 ShoppingWidget.spanFrom 과 같은 셈
    private static func own(_ b: WBox, _ c: Calendar, _ t: Date) -> (Date, Int)? {
        let n = (b.wa ?? "").split(separator: "-").compactMap { Int($0) }
        guard let l = b.wl, l >= 1, l <= 60, n.count == 3, let a = c.date(from: DateComponents(year: n[0], month: n[1], day: n[2])) else { return nil }
        let gone = c.dateComponents([.day], from: a, to: t).day ?? 0
        return (c.date(byAdding: .day, value: Int((Double(gone) / Double(l)).rounded(.down)) * l, to: a)!, l)
    }
    private static func length(_ n: Int) -> String { n == 7 ? "주" : n % 7 == 0 ? "\(n / 7)주" : "\(n)일" }

    /// 오늘 · 이번 주 · 이번 달 — 달·주가 언제 시작하는지는 앱에서 정한 대로(갤럭시 ShoppingWidget.sums 와 같다)
    static func spans(_ b: WBox, _ day: String) -> [Span] {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "UTC")!
        func text(_ d: Date) -> String { let p = c.dateComponents([.year, .month, .day], from: d); return String(format: "%04d-%02d-%02d", p.year!, p.month!, p.day!) }
        let n = day.split(separator: "-").compactMap { Int($0) }
        guard n.count == 3, let t = c.date(from: DateComponents(year: n[0], month: n[1], day: n[2])) else { return [] }
        let ms = min(28, max(1, b.ms ?? 1)), ws = min(6, max(0, b.ws ?? 1))
        let mine = own(b, c, t), week = mine?.0 ?? c.date(byAdding: .day, value: -((c.component(.weekday, from: t) - 1 - ws + 7) % 7), to: t)!
        let month = c.date(from: DateComponents(year: n[0], month: n[2] < ms ? n[1] - 1 : n[1], day: ms))!
        let list = b.days ?? Dictionary(b.costs.map { ($0.d, $0.w) }, uniquingKeysWith: +)
        func sum(_ from: Date, _ to: Date) -> Int { let a = text(from), z = text(to); return list.reduce(0) { $1.key >= a && $1.key <= z ? $0 + $1.value : $0 } }
        let weekEnd = c.date(byAdding: .day, value: (mine?.1 ?? 7) - 1, to: week)!, monthEnd = c.date(byAdding: .day, value: -1, to: c.date(byAdding: .month, value: 1, to: month)!)!
        func dot(_ d: Date) -> String { "\(c.component(.month, from: d)).\(c.component(.day, from: d))" }
        let s = [sum(t, t), sum(week, weekEnd), sum(month, monthEnd)]
        func left(_ k: Int?, _ v: Int) -> Int? { (k ?? 0) > 0 ? k! - v : nil }
        return [Span(name: "오늘", sum: s[0], left: nil, when: "\(n[1])월 \(n[2])일"), Span(name: "이번 " + length(mine?.1 ?? 7), sum: s[1], left: left(b.bw, s[1]), when: dot(week) + " ~ " + dot(weekEnd)), Span(name: "이번 달", sum: s[2], left: left(b.bm, s[2]), when: dot(month) + " ~ " + dot(monthEnd))]
    }

    /// 「매달 12일 · 매주 수요일부터」 — 앱 가계부의 그 줄과 같은 글
    static func rule(_ b: WBox, _ day: String = today()) -> String {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "UTC")!
        let n = day.split(separator: "-").compactMap { Int($0) }
        if n.count == 3, let t = c.date(from: DateComponents(year: n[0], month: n[1], day: n[2])), let (from, l) = own(b, c, t) {
            return "매달 \(min(28, max(1, b.ms ?? 1)))일 · \(c.component(.month, from: from))월 \(c.component(.day, from: from))일부터 \(l == 7 ? "1주" : length(l))씩"
        }
        return "매달 \(min(28, max(1, b.ms ?? 1)))일 · 매주 \(["일", "월", "화", "수", "목", "금", "토"][min(6, max(0, b.ws ?? 1))])요일부터"
    }

    static func nextMidnight(_ now: Date = Date()) -> Date {
        var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "Asia/Seoul")!
        return c.date(byAdding: .day, value: 1, to: c.startOfDay(for: now))!.addingTimeInterval(5)
    }
}
