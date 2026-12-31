import SwiftUI
import WidgetKit
import AppIntents

// 🧺🍎 한끼 메모 위젯의 «그림» (2026-12-30 · 창업자 확정 = 갤럭시 공책 인덱스 모양)
//   아이폰은 위젯 밖으로 비치게 못 한다 → 바탕을 «책상», 그 위에 종이를 얹고 인덱스와 펭펭이 종이 위로 나온다.
//   밀어서 보기(스크롤)도 안 된다 → 들어가는 만큼 보여주고 나머지는 「외 N개」.

enum Paper: String, AppEnum {
    case grid, white, oat, sage, rose, mist, kraft, dark, theme, snow
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "종이"
    static var caseDisplayRepresentations: [Paper: DisplayRepresentation] = [
        .grid: "연한 격자", .white: "하양", .oat: "오트", .sage: "세이지", .rose: "로즈", .mist: "안개", .kraft: "크라프트", .dark: "어둡게", .theme: "이달의 테마", .snow: "눈사람",
    ]
}

enum TextSize: String, AppEnum {
    case normal, large, xlarge
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "글자 크기"
    static var caseDisplayRepresentations: [TextSize: DisplayRepresentation] = [.normal: "보통", .large: "크게", .xlarge: "아주 크게"]
    var scale: CGFloat { switch self { case .normal: 1; case .large: 1.15; case .xlarge: 1.3 } }
}

struct CheckIntent: AppIntent {
    static var title: LocalizedStringResource = "샀어요"
    static var isDiscoverable = false
    @Parameter(title: "번호") var id: String
    init() {}
    init(_ id: String) { self.id = id }
    func perform() async throws -> some IntentResult { WidgetBox.toggle(id); return .result() }
}

struct TurnIntent: AppIntent {
    static var title: LocalizedStringResource = "넘기기"
    static var isDiscoverable = false
    @Parameter(title: "장") var tab: Int
    init() {}
    init(_ tab: Int) { self.tab = tab }
    func perform() async throws -> some IntentResult { WidgetBox.turn(tab); return .result() }
}

struct Dish: Hashable { var id: String; var name: String; var image: CGImage? }

struct MemoEntry: TimelineEntry {
    var date: Date
    var box: WBox
    var paper: Paper
    var size: TextSize
    var weekTitle: String
    var dishes: [Dish]
    var theme: CGImage?
    var themeBase: String
}

extension Color {
    init(hex: UInt32) { self.init(red: Double(hex >> 16 & 255) / 255, green: Double(hex >> 8 & 255) / 255, blue: Double(hex & 255) / 255) }
    init(css: String, or: UInt32) { self.init(hex: UInt32(css.replacingOccurrences(of: "#", with: ""), radix: 16) ?? or) }
}

struct Skin {
    var night: Bool, base: Color, text: Color, off: Color, main: Color, desk: Color
    let accent = Color(hex: 0x85776A)

    init(_ p: Paper, phoneDark: Bool, themeBase: String) {
        night = p == .dark || (phoneDark && (p == .grid || p == .white))
        switch p {
        case .grid: base = Color(hex: 0xFDFCF9)
        case .white: base = .white
        case .oat: base = Color(hex: 0xEFEAE1)
        case .sage: base = Color(hex: 0xE4E9DF)
        case .rose: base = Color(hex: 0xF0E5E1)
        case .mist: base = Color(hex: 0xE2E8EC)
        case .kraft: base = Color(hex: 0xEDE5D8)
        case .theme: base = Color(css: themeBase, or: 0xFBF4EA)
        case .dark: base = Color(hex: 0x2E2C2A)
        case .snow: base = Color(hex: 0xEDF2F5)
        }
        if night { base = Color(hex: 0x2E2C2A) }
        text = Color(hex: night ? 0xF2EBE0 : 0x3A3633)
        off = Color(hex: night ? 0x9C938A : p == .kraft ? 0x8C7B66 : 0x9A9189)
        main = Color(hex: night ? 0xD8CCBD : 0x6F6256)
        desk = Color(hex: night ? 0x1B1A19 : 0xDDD5CA)
    }

    func tab(_ k: Int) -> Color { Color(hex: (night ? [0x454B42, 0x4F4341, 0x404952] : [0xE6EBE0, 0xF3E5E0, 0xE2E9EF])[k]) }
}

struct MemoBoard: View {
    var e: MemoEntry
    var large: Bool
    var phoneDark: Bool
    private var skin: Skin { Skin(e.paper, phoneDark: phoneDark, themeBase: e.themeBase) }
    private var tab: Int { min(2, max(0, e.box.tab)) }
    private func pt(_ n: CGFloat) -> Font { .system(size: n * e.size.scale) }
    private func go(_ place: String) -> URL { URL(string: "hankki://widget?go=" + (place.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? ""))! }

    var body: some View {
        ZStack(alignment: .topTrailing) {
            VStack(spacing: 0) {
                HStack(alignment: .bottom, spacing: 4) {
                    ForEach(0..<3, id: \.self) { k in tabView(k) }
                    Spacer(minLength: 0)
                }
                .padding(.leading, 16)
                .frame(height: 44, alignment: .bottom)
                sheet
            }
            Link(destination: go("home")) {
                Image("peng").resizable().scaledToFit().frame(height: 52)
            }
            .padding(.trailing, 18).padding(.top, 2)
        }
    }

    private func tabView(_ k: Int) -> some View {
        let on = k == tab
        return Button(intent: TurnIntent(k)) {
            Text(["장보기", "가계부", "레시피"][k])
                .font(.system(size: 15, weight: .bold))
                .foregroundStyle(on ? skin.text : skin.main)
                .frame(width: 68, height: on ? 36 : 31)
                .background {
                    UnevenRoundedRectangle(topLeadingRadius: 12, topTrailingRadius: 12)
                        .fill(on ? skin.base : skin.tab(k))
                        .overlay {
                            if !on { LinearGradient(colors: [.clear, Color(hex: 0x5A4632).opacity(0.10)], startPoint: .center, endPoint: .bottom).clipShape(UnevenRoundedRectangle(topLeadingRadius: 12, topTrailingRadius: 12)) }
                        }
                }
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(on ? .isSelected : [])
    }

    private var sheet: some View {
        VStack(spacing: 0) {
            Group {
                if tab == 0 { shop } else if tab == 1 { money } else { cook }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            foot
        }
        .padding(EdgeInsets(top: large ? 14 : 8, leading: 18, bottom: large ? 14 : 9, trailing: 18))
        .background { paper }
    }

    private var paper: some View {
        ZStack(alignment: .bottom) {
            skin.base
            if e.paper == .grid {
                Canvas { c, s in
                    var p = Path()
                    for x in stride(from: CGFloat(14), to: s.width, by: 16) { p.move(to: CGPoint(x: x, y: 0)); p.addLine(to: CGPoint(x: x, y: s.height)) }
                    for y in stride(from: CGFloat(14), to: s.height, by: 16) { p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: s.width, y: y)) }
                    c.stroke(p, with: .color(Color(hex: skin.night ? 0x383532 : 0xF0ECE4)), lineWidth: 1)
                }
            } else if e.paper == .theme {
                Group { if let t = e.theme { Image(decorative: t, scale: 1).resizable() } else { Image(tab == 0 ? "theme" : "theme1").resizable() } }
                    .scaledToFit()   // 연한 정도는 그림에 들어 있다
            } else if e.paper == .kraft {
                // 재생지 결 · 섬유 · 티끌 · 가장자리 바느질 — 갤럭시 WidgetLook.kraft 와 같은 모양
                Canvas { c, s in
                    var z: UInt32 = 7
                    func r() -> CGFloat { z = z &* 1664525 &+ 1013904223; return CGFloat(z >> 8) / CGFloat(1 << 24) }
                    var light = Path(), dark = Path(), dust = Path()
                    for i in 0..<Int(s.width * s.height / 32) {
                        let x = r() * s.width, y = r() * s.height, a = r() * 6.28, l = 0.7 + r() * 4, end = CGPoint(x: x + cos(a) * l, y: y + sin(a) * l)
                        if i % 3 == 0 { light.move(to: CGPoint(x: x, y: y)); light.addLine(to: end) } else { dark.move(to: CGPoint(x: x, y: y)); dark.addLine(to: end) }
                    }
                    c.stroke(light, with: .color(.white.opacity(0.22)), lineWidth: 0.7); c.stroke(dark, with: .color(Color(hex: 0x8A6E4B).opacity(0.09)), lineWidth: 0.7)
                    light = Path(); dark = Path()
                    for i in 0..<Int(s.width * s.height / 900) {
                        let x = r() * s.width, y = r() * s.height, a = r() * 6.28, l = 5 + r() * 9
                        let end = CGPoint(x: x + cos(a) * l, y: y + sin(a) * l), mid = CGPoint(x: x + cos(a + 0.5) * l * 0.6, y: y + sin(a + 0.5) * l * 0.6)
                        if i % 3 == 0 { light.move(to: CGPoint(x: x, y: y)); light.addQuadCurve(to: end, control: mid) } else { dark.move(to: CGPoint(x: x, y: y)); dark.addQuadCurve(to: end, control: mid) }
                    }
                    let thin = StrokeStyle(lineWidth: 0.7, lineCap: .round)
                    c.stroke(light, with: .color(.white.opacity(0.29)), style: thin); c.stroke(dark, with: .color(Color(hex: 0x9A7B52).opacity(0.18)), style: thin)
                    for _ in 0..<Int(s.width * s.height / 1500) { let d = 0.8 + r(); dust.addEllipse(in: CGRect(x: r() * s.width, y: r() * s.height, width: d, height: d)) }
                    c.fill(dust, with: .color(Color(hex: 0x7A5C38).opacity(0.23)))
                }
                UnevenRoundedRectangle(topLeadingRadius: 13, topTrailingRadius: 13).stroke(Color(hex: 0xB59A74).opacity(0.5), style: StrokeStyle(lineWidth: 1.2, lineCap: .round, dash: [6, 4.5])).padding(7)
            } else if e.paper == .snow {
                // 눈 언덕 · 눈송이 · 오른쪽 아래 친구들 — 갤럭시 WidgetLook.snow 와 같은 모양
                Canvas { c, s in
                    c.fill(Path(ellipseIn: CGRect(x: -s.width * 0.24, y: s.height - 72, width: s.width * 0.87, height: 188)), with: .color(Color(hex: 0xF8FBFC)))
                    c.fill(Path(ellipseIn: CGRect(x: s.width * 0.34, y: s.height - 55, width: s.width * 0.95, height: 188)), with: .color(.white))
                    var z: UInt32 = 5
                    func r() -> CGFloat { z = z &* 1664525 &+ 1013904223; return CGFloat(z >> 8) / CGFloat(1 << 24) }
                    for _ in 0..<Int(s.width * s.height / 2600) { let d = 1.6 + r() * 1.8; c.fill(Path(ellipseIn: CGRect(x: r() * s.width, y: r() * max(1, s.height - 60), width: d, height: d)), with: .color(.white)) }
                }
                Image("snow").resizable().scaledToFit().frame(width: large ? 90 : 62).opacity(tab == 0 ? 0.5 : 0.28)
                    .frame(maxWidth: .infinity, alignment: .trailing).padding(.trailing, 10).padding(.bottom, large ? 56 : 44)
            }
        }
        .clipShape(UnevenRoundedRectangle(topLeadingRadius: 18, topTrailingRadius: 18))
    }

    // MARK: 장보기

    private var shop: some View {
        // 산 것도 «제자리»에서 줄만 긋는다(창업자 2026-12-31 「줄만 가게 보여지면 안돼?」)
        rows(e.box.items, height: 32, empty: "살 것이 없어요\n앱에서 요리를 골라 담아 보세요", done: { $0.d ?? false }) { x in
            let done = x.d ?? false
            Button(intent: CheckIntent(x.i)) {
                HStack(spacing: 11) {
                    RoundedRectangle(cornerRadius: 6).fill(done ? skin.accent : (skin.night ? .clear : .white))
                        .overlay { RoundedRectangle(cornerRadius: 6).stroke(done ? skin.accent : skin.off.opacity(0.65), lineWidth: 1.6) }
                        .overlay { if done { Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(.white) } }
                        .frame(width: 20, height: 20)
                    Text(x.n).font(pt(16)).strikethrough(done).foregroundStyle(done ? skin.off : skin.text).lineLimit(1)
                    Spacer(minLength: 0)
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }

    // MARK: 가계부
    private var money: some View {
        VStack(spacing: 10) {
            if large { sums }   // 비어 있어도 보인다 — 숨기면 시작일 연필까지 사라진다(창업자 2026-12-31 「가계부의 연필이 없어」)
            costs
        }
    }

    /// 큰 크기 = 오늘 · 이번 주 · 이번 달과 기간, 그 밑에 「바꾸기」. 앱 가계부 첫 화면과 같은 모양(창업자 2026-12-31). 중간 크기는 자리가 없어서 아랫줄에 이번 달만
    private var sums: some View {
        let all = WidgetBox.spans(e.box, WidgetBox.today(e.date)), most = all.map { won($0.sum).count }.max() ?? 0
        let budget = all.contains { $0.left != nil }
        return Link(destination: go("span")) { VStack(spacing: 6) {
            HStack(spacing: 6) {
                ForEach(all, id: \.name) { s in
                    VStack(spacing: 3) {
                        Text(s.name).font(.system(size: 12)).foregroundStyle(skin.main)
                        Text(won(s.sum)).font(.system(size: most > 10 ? 12 : most > 8 ? 14 : 16, weight: .bold)).foregroundStyle(skin.text)
                        Text(s.when).font(.system(size: 11)).foregroundStyle(skin.main)
                        if budget { Text(s.left.map { $0 >= 0 ? won($0) + " 남음" : won(-$0) + " 더 씀" } ?? " ").font(.system(size: 11)).foregroundStyle(skin.main) }
                    }
                    .lineLimit(1).minimumScaleFactor(0.6).padding(.horizontal, 4).padding(.vertical, 8).frame(maxWidth: .infinity)
                    .background(skin.accent.opacity(0.08), in: RoundedRectangle(cornerRadius: 14))
                }
            }
            HStack {
                Text(WidgetBox.rule(e.box)).foregroundStyle(skin.text)
                Spacer(minLength: 6)
                Text("바꾸기").fontWeight(.bold).foregroundStyle(skin.main)
            }
            .font(.system(size: 13)).lineLimit(1).padding(.horizontal, 13).frame(height: 34)
            .background(skin.accent.opacity(0.08), in: RoundedRectangle(cornerRadius: 14))
        } }
        .fixedSize(horizontal: false, vertical: true)
    }

    private func won(_ n: Int) -> String { n.formatted(.number.grouping(.automatic)) + "원" }

    private var costs: some View {
        rows(e.box.costs, height: 32, empty: "배달이나 장본 돈을\n적어 보세요") { x in
            Link(destination: go("money")) {
                HStack(spacing: 13) {
                    Text("\(Int(x.d.dropFirst(5).prefix(2)) ?? 0)/\(Int(x.d.suffix(2)) ?? 0)").font(pt(14)).foregroundStyle(skin.off).lineLimit(1).frame(width: 40 * e.size.scale, alignment: .trailing)
                    Text(x.n).font(pt(16)).foregroundStyle(skin.text).lineLimit(1)
                    Spacer(minLength: 6)
                    Text(x.w.formatted(.number.grouping(.automatic))).font(pt(16).weight(.bold)).foregroundStyle(skin.text).lineLimit(1).layoutPriority(1)
                }
            }
        }
    }

    // MARK: 레시피
    private var cook: some View {
        GeometryReader { g in
            if e.dishes.isEmpty {
                note("인터넷이 되면\n이번 주 레시피가 여기 나와요")
            } else if large {
                VStack(alignment: .leading, spacing: 4) {
                    let t = e.weekTitle.components(separatedBy: ", ")   // 「이번 주 재료, 꼬막」 → 굵은 제목과 색 이름표
                    HStack(spacing: 8) {
                        Text(t[0]).font(pt(15).weight(.bold)).foregroundStyle(skin.text)
                        if t.count > 1 { Text(t[1]).font(pt(13).weight(.bold)).foregroundStyle(Color(hex: 0x5A443A)).padding(.horizontal, 9).padding(.vertical, 2).background(Color(hex: 0xF0D5CB), in: Capsule()) }
                    }
                    .lineLimit(1).frame(height: 24)
                    let h = max(40, (g.size.height - 28) / CGFloat(e.dishes.count > 2 ? 2 : 1) - 4)
                    ForEach(Array(stride(from: 0, to: e.dishes.count, by: 2)), id: \.self) { i in
                        HStack(spacing: 6) { ForEach(e.dishes[i..<min(i + 2, e.dishes.count)], id: \.id) { d in dish(d, height: h) } }
                    }
                }
            } else {
                HStack(spacing: 4) { ForEach(e.dishes, id: \.id) { d in dish(d, height: g.size.height) } }
            }
        }
    }

    private func dish(_ d: Dish, height: CGFloat) -> some View {
        Link(destination: go("recipe:" + d.id)) {
            VStack(spacing: 2) {
                Group { if let i = d.image { Image(decorative: i, scale: 1).resizable() } else { Image("gom").resizable() } }
                    .scaledToFit().frame(maxWidth: .infinity, maxHeight: .infinity)
                Text(d.name).font(.system(size: large ? 13 : 10.5, weight: .semibold)).foregroundStyle(skin.text).lineLimit(1).minimumScaleFactor(0.75)
            }
            .frame(maxWidth: .infinity).frame(height: height)
        }
    }

    // MARK: 아랫줄
    // 옅은 단추 — 「수정하기에도 버튼처럼 만들어줘」(창업자 2026-12-31 · 갤럭시와 같은 모양)
    private func soft(_ t: String) -> some View {
        Text(t).font(.system(size: 14, weight: .bold)).foregroundStyle(Color(hex: 0x5A443A)).lineLimit(1).fixedSize().padding(.horizontal, 10).frame(height: footH - 2)
            .background { Capsule().fill(Color(hex: 0xCDBFAF)).offset(y: 2); Capsule().fill(Color(hex: 0xEFE7DC)) }
    }
    private func plus(_ word: Bool) -> some View {
        Link(destination: go(tab == 0 ? "add" : "cost")) {
            Text(word ? "＋ 추가" : "＋").font(.system(size: 14, weight: .bold)).foregroundStyle(.white).lineLimit(1).fixedSize().padding(.horizontal, 14).frame(height: footH - 2)
                .background { Capsule().fill(Color(hex: 0x685C51)).offset(y: 2); Capsule().fill(skin.accent) }
        }
    }
    // 장보기 아랫줄 — 좁은 폰이면 숫자(2/18)를 먼저 빼고, 그래도 모자라면 「추가」 글자를 뺀다. 「사러가기」 글자는 늘 남는다
    private func shopFoot(_ word: Bool, _ count: Bool) -> some View {
        HStack(spacing: 8) {
            plus(word)
            if e.box.items.contains(where: { !($0.d ?? false) }) {
                Link(destination: go("mall")) {
                    HStack(spacing: 4) { Image(systemName: "cart.fill").font(.system(size: 12, weight: .bold)); Text("사러가기").font(.system(size: 14, weight: .bold)) }
                        .foregroundStyle(Color(hex: 0x5A443A)).lineLimit(1).fixedSize().padding(.horizontal, 12).frame(height: footH - 2)
                        .background { Capsule().fill(Color(hex: 0xD9B3A6)).offset(y: 2); Capsule().fill(Color(hex: 0xF0D5CB)) }
                }
            }
            // 연필 = 앱 장보기로(거기서 지운다 · 아이폰 위젯은 창을 못 띄운다). 갤럭시와 같은 자리 (창업자 2026-12-31 「연필로 바꿔서 142 구워」)
            Link(destination: go("shop")) {
                Image("pencil").resizable().scaledToFit().frame(width: 19, height: 19).frame(width: 44, height: footH - 2)
                    .background { Capsule().fill(Color(hex: 0xCDBFAF)).offset(y: 2); Capsule().fill(Color(hex: 0xEFE7DC)) }
            }.accessibilityLabel("장보기 수정하기")
            Spacer(minLength: 0)
            let all = e.box.items.count, got = e.box.items.filter { $0.d ?? false }.count
            if count && all > 0 { Text(got == all ? "다 샀어요" : "\(got)/\(all)").font(.system(size: 13)).foregroundStyle(skin.off).lineLimit(1).fixedSize() }
        }
    }

    private var foot: some View {
        HStack(spacing: 8) {
            if tab == 2 {
                Link(destination: go("gather")) {
                    HStack(spacing: 7) {
                        Image(systemName: "magnifyingglass").font(.system(size: 13, weight: .semibold))
                        Text("요리 찾아 담기").font(.system(size: 14))
                        Spacer(minLength: 0)
                    }
                    .foregroundStyle(skin.main).padding(.horizontal, 12).frame(height: footH)
                    .background(skin.accent.opacity(0.13), in: Capsule())
                }
            } else if tab == 0 {
                ViewThatFits(in: .horizontal) { shopFoot(true, true); shopFoot(true, false); shopFoot(false, false) }
            } else {
                Group {
                    plus(true)
                    Link(destination: go("money")) {
                        if large { soft("가계부 보기") } else { Text(month).font(.system(size: 15, weight: .bold)).foregroundStyle(skin.text).lineLimit(1).padding(.leading, 4) }
                    }
                    Spacer(minLength: 0)
                    if !large { Link(destination: go("span")) { Image("pencil").resizable().scaledToFit().frame(width: 22, height: 22).frame(width: 34, height: footH) } }
                }
            }
        }
        .frame(height: footH)
    }

    private var footH: CGFloat { large ? 34 : 28 }
    private var month: String {
        guard let s = WidgetBox.spans(e.box, WidgetBox.today(e.date)).last else { return "" }
        return s.name + " " + won(s.sum)
    }

    private func note(_ s: String) -> some View {
        Text(s).font(.system(size: 14)).lineSpacing(3).multilineTextAlignment(.center).foregroundStyle(skin.off).frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    /// 들어가는 만큼만 보여주고, 넘치면 마지막 줄에 「외 N개」
    private func rows<T: Hashable, V: View>(_ list: [T], height: CGFloat, empty: String, done: ((T) -> Bool)? = nil, @ViewBuilder row: @escaping (T) -> V) -> some View {
        GeometryReader { g in
            let h = (large ? height : 25) * (e.size.scale * 0.6 + 0.4), fit = max(1, Int((g.size.height + 1) / h)), over = list.count > fit, n = over ? max(1, fit - 1) : list.count
            if list.isEmpty { note(empty) } else {
                // 밀어서 볼 수 없다 → 보이는 것을 다 샀으면 다음 묶음을 보여 준다
                let from = done.map { d in over ? (stride(from: 0, to: list.count, by: n).first { s in list[s..<min(s + n, list.count)].contains { !d($0) } } ?? 0) : 0 } ?? 0
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(Array(list.dropFirst(from).prefix(n).enumerated()), id: \.offset) { _, x in row(x).frame(height: h) }
                    if over { Text("외 \(list.count - min(n, list.count - from))개").font(.system(size: 13)).foregroundStyle(skin.off).frame(height: h) }
                }
            }
        }
    }
}
