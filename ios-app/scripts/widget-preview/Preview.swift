import AppKit
import SwiftUI

@main struct Preview {
    @MainActor static func main() async throws {
        let out = URL(fileURLWithPath: CommandLine.arguments[1])
        WidgetBox.folder = out.appendingPathComponent("box")
        // ── 저장칸 시험
        func check(_ name: String, _ ok: Bool) { print(ok ? "  ✓" : "  ✗", name); if !ok { exit(1) } }
        let ym = String(WidgetBox.today().prefix(7))
        let json = "{\"v\":1,\"ack\":[],\"m\":\"\(ym)\",\"w\":248700,\"days\":{\"\(ym)-30\":18000,\"\(ym)-02\":43500,\"\(ym)-01\":187200},\"ms\":1,\"ws\":1,\"bw\":100000,\"bm\":400000,\"items\":[{\"i\":\"a\",\"n\":\"돼지고기 앞다리살\"},{\"i\":\"b\",\"n\":\"대파\"},{\"i\":\"c\",\"n\":\"애호박\"},{\"i\":\"d\",\"n\":\"감자\",\"d\":true}],\"costs\":[{\"i\":\"z\",\"d\":\"\(ym)-30\",\"n\":\"치킨\",\"w\":18000},{\"i\":\"x\",\"d\":\"\(ym)-02\",\"n\":\"이마트\",\"w\":43500},{\"i\":\"y\",\"d\":\"\(ym)-01\",\"n\":\"짜장면\",\"w\":16000}]}"
        check("웹이 보낸 것이 들어온다", WidgetBox.receive(json) && WidgetBox.read().items.count == 4 && WidgetBox.read().w == 248700)
        check("이상한 글은 버린다", !WidgetBox.receive("{") && !WidgetBox.receive("{\"v\":2,\"items\":[]}") && WidgetBox.read().items.count == 4)
        WidgetBox.toggle("b"); WidgetBox.toggle("b"); WidgetBox.toggle("b")
        check("체크가 바로 보이고 일은 하나만 쌓인다", WidgetBox.read().items[1].d == true && WidgetBox.read().ops.count == 1)
        WidgetBox.receive(json)
        check("앱이 못 받은 체크는 새 목록이 와도 살아 있다", WidgetBox.read().items[1].d == true)
        let k = WidgetBox.read().ops[0].k
        WidgetBox.receive(json.replacingOccurrences(of: "\"ack\":[]", with: "\"ack\":[\"\(k)\"]"))
        check("받았다고 하면 지운다", WidgetBox.read().ops.isEmpty && WidgetBox.read().items[1].d == false)
        let t = WidgetBox.spans({ var b = WBox(); b.days = ["2026-12-12": 1000, "2026-12-13": 200, "2026-12-28": 40, "2026-12-30": 5, "2027-01-12": 30]; b.ms = 13; b.ws = 1; b.bw = 40; return b }(), "2026-12-30")
        check("오늘 · 이번 주 · 이번 달이 앱에서 정한 시작일대로", t.map(\.sum) == [5, 45, 275] && t.map(\.name) == ["오늘", "이번 주", "이번 달"] && t[1].left == -5 && t.map(\.when) == ["12월 30일", "12.28 ~ 1.3", "12.13 ~ 1.12"])
        let two = { var b = WBox(); b.days = ["2027-01-03": 9, "2027-01-04": 100, "2027-01-17": 20]; b.bw = 200; b.wl = 14; b.wa = "2027-01-04"; return b }()
        check("앱에서 날짜로 정한 기간으로 센다", WidgetBox.spans(two, "2027-01-17")[1] == WidgetBox.Span(name: "이번 2주", sum: 120, left: 80, when: "1.4 ~ 1.17") && WidgetBox.spans(two, "2027-01-18")[1].when == "1.18 ~ 1.31" && WidgetBox.spans(two, "2027-01-03")[1].when == "12.21 ~ 1.3")
        check("해가 바뀌어도 달 첫날이 맞다", WidgetBox.spans({ var b = WBox(); b.days = ["2026-12-13": 7]; b.ms = 13; return b }(), "2027-01-05")[2] == WidgetBox.Span(name: "이번 달", sum: 7, left: nil, when: "12.13 ~ 1.12"))
        // ── 이번 주 레시피(진짜 사이트에서)
        await WidgetWeek.refresh(day: WidgetBox.today(), next: WidgetBox.today(WidgetBox.nextMidnight()))
        let w = WidgetWeek.now(WidgetBox.today())
        print("이번 주:", w?.title ?? "(못 받음 — 새 웹이 아직 안 올라갔을 수 있다)")
        let names = ["꼬막무침", "백종원 꼬막비빔밥", "꼬막찜 부추양념장", "꼬막미나리전"], ids = ["muchim", "bibimbap-paik", "jjim-buchu", "minari-jeon"]
        var dishes: [Dish] = []
        for i in 0..<4 {
            var img: CGImage?
            if let (d, _) = try? await URLSession.shared.data(from: URL(string: WidgetWeek.home + "ev/xmas/basic-kkomak-\(ids[i]).webp")!), let s = CGImageSourceCreateWithData(d as CFData, nil) { img = CGImageSourceCreateImageAtIndex(s, 0, nil) }
            dishes.append(Dish(id: ids[i], name: names[i], image: img))
        }
        // ── 그림
        func shot(_ name: String, tab: Int, large: Bool, paper: Paper = .grid, size: TextSize = .normal, dark: Bool = false, many: Bool = false, empty: Bool = false, bought: Set<Int> = [], width: CGFloat = 364, glass: Bool = false, w: Int? = nil, art: CGImage? = nil, base: String = "#FBF4EA") throws {
            var b = WidgetBox.read(); b.tab = tab
            if many { b.items += (1...14).map { WItem(i: "m\($0)", n: "재료 \($0)", d: false) } }
            if empty { b = WBox(); b.tab = tab }
            if let w { b.days = [WidgetBox.today(): w]; b.costs = [WCost(i: "q", d: WidgetBox.today(), n: "장보기", w: w)] }
            for i in bought where i < b.items.count { b.items[i].d = true }
            let e = MemoEntry(date: .now, box: b, paper: paper, size: size, weekTitle: "이번 주 재료, 꼬막", dishes: empty ? [] : dishes, theme: art, themeBase: base)
            let v = MemoBoard(e: e, large: large, phoneDark: dark, glass: glass).frame(width: width, height: large ? 382 : 170)
                .background(glass ? Color(hex: 0x4F6F80) : Skin(paper, phoneDark: dark, themeBase: base).desk).clipShape(RoundedRectangle(cornerRadius: 24)).padding(10).background(Color(hex: 0xB9C4C9))
                .environment(\.colorScheme, dark ? .dark : .light)
            // 그래픽 장치가 없는 맥(인텔)에서도 되게 — ImageRenderer 는 Metal 이 없으면 죽는다
            let h = NSHostingView(rootView: v); h.frame = NSRect(origin: .zero, size: h.fittingSize); h.layoutSubtreeIfNeeded()
            let n = h.bounds.size
            guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(n.width * 2), pixelsHigh: Int(n.height * 2), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { print("⛔ 못 그림", name); exit(1) }
            rep.size = n; h.cacheDisplay(in: h.bounds, to: rep)
            try rep.representation(using: .png, properties: [:])!.write(to: out.appendingPathComponent(name + ".png"))
        }
        for (i, n) in ["shop", "money", "cook"].enumerated() { try shot("L-" + n, tab: i, large: true); try shot("M-" + n, tab: i, large: false) }
        for (i, n) in ["shop", "money", "cook"].enumerated() { try shot("G-" + n, tab: i, large: true, paper: i == 0 ? .snow : .kraft, glass: true) }
        try shot("G-M", tab: 0, large: false, bought: [0], glass: true); try shot("W-M", tab: 1, large: false, width: 292, w: 12_345_600); try shot("W-L", tab: 1, large: true, width: 292, w: 12_345_600); try shot("E-doneL", tab: 0, large: true, bought: [0, 1, 2, 3])
        try shot("E-L", tab: 0, large: true, empty: true); try shot("E-M", tab: 0, large: false, empty: true, width: 292); try shot("E-done", tab: 0, large: false, bought: [0, 1, 2, 3], width: 292)
        try shot("N-M", tab: 0, large: false, many: true, bought: [0], width: 292); try shot("N-L", tab: 0, large: true, many: true, bought: [0], width: 292); try shot("N-money", tab: 1, large: true, width: 292); try shot("N-M329", tab: 0, large: false, many: true, bought: [0], width: 329)
        try shot("B-some", tab: 0, large: true, bought: [1]); try shot("B-M-some", tab: 0, large: false, many: true, bought: [0]); try shot("B-M-page", tab: 0, large: false, many: true, bought: [0, 1, 2, 3]); try shot("B-L-page", tab: 0, large: true, many: true, bought: Set(0..<9))
        try shot("L-many", tab: 0, large: true, many: true); try shot("M-many", tab: 0, large: false, many: true)
        try shot("L-xl", tab: 0, large: true, size: .xlarge); try shot("L-empty", tab: 0, large: true, empty: true); try shot("M-empty", tab: 2, large: false, empty: true); try shot("L-money-empty", tab: 1, large: true, empty: true); try shot("M-money-empty", tab: 1, large: false, empty: true)
        for p in [Paper.white, .oat, .sage, .rose, .mist, .kraft, .dark, .theme, .snow] { try shot("P-" + p.rawValue, tab: 0, large: true, paper: p) }
        // 봄 종이 — 장마다 다른 토끼 (창업자 2027-01-02)
        check("레시피 그림이 없는 옛 테마도 읽힌다", (try? JSONDecoder().decode(WTheme.self, from: Data("{\"from\":\"a\",\"img\":\"b\",\"img1\":\"c\",\"base\":\"#FFF\"}".utf8)))?.img2 == nil)
        for i in 0..<3 {
            let f = URL(fileURLWithPath: "ios-app/scripts/widget-preview/widget-spring\(i == 0 ? "" : String(i)).webp")
            guard let s = CGImageSourceCreateWithURL(f as CFURL, nil), let g = CGImageSourceCreateImageAtIndex(s, 0, nil) else { print("⛔ 봄 그림 못 읽음", i); exit(1) }
            try shot("S-\(i)", tab: i, large: true, paper: .theme, art: g, base: "#FBF5F3"); try shot("S-M\(i)", tab: i, large: false, paper: .theme, art: g, base: "#FBF5F3")
        }
        try shot("P-theme-M", tab: 0, large: false, paper: .theme); try shot("P-theme-M1", tab: 1, large: false, paper: .theme, width: 292)
        try shot("P-theme-money", tab: 1, large: true, paper: .theme); try shot("P-snow-money", tab: 1, large: true, paper: .snow); try shot("P-snow-cook", tab: 2, large: true, paper: .snow); try shot("P-snow-M", tab: 0, large: false, paper: .snow)
        let keep = WidgetBox.read(); var span = keep; span.wl = 14; span.wa = WidgetBox.today(); WidgetBox.write(span); try shot("L-2weeks", tab: 1, large: true); WidgetBox.write(keep)
        try shot("L-phonedark", tab: 1, large: true, dark: true)
        print("✅ 다 그렸다")
    }
}
