import SwiftUI
import WidgetKit
import AppIntents

struct LookIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "메모지 꾸미기"
    @Parameter(title: "종이", default: .grid) var paper: Paper
    @Parameter(title: "글자 크기", default: .normal) var size: TextSize
}

struct MemoProvider: AppIntentTimelineProvider {
    private func entry(_ c: LookIntent, _ date: Date) -> MemoEntry {
        let day = WidgetBox.today(date), w = WidgetWeek.now(day), t = WidgetWeek.theme(day), box = WidgetBox.read()
        return MemoEntry(date: date, box: box, paper: c.paper, size: c.size, weekTitle: w.map { "이번 주 재료, " + $0.title } ?? "",
                         dishes: (w?.items.prefix(4) ?? []).map { Dish(id: $0.id, name: $0.t, image: WidgetWeek.picture($0.img)) },
                         theme: c.paper == .theme ? t.flatMap { WidgetWeek.picture((box.tab == 0 ? $0.img : box.tab == 2 ? $0.img2 ?? $0.img1 : $0.img1) ?? "", side: 1032) } : nil, themeBase: t?.base ?? "")
    }

    func placeholder(in context: Context) -> MemoEntry { MemoEntry(date: .now, box: .sample, paper: .grid, size: .normal, weekTitle: "", dishes: [], theme: nil, themeBase: "") }

    func snapshot(for c: LookIntent, in context: Context) async -> MemoEntry {
        var e = entry(c, .now)
        if context.isPreview && e.box.items.isEmpty { e.box = .sample }   // 위젯 고르는 화면에서 빈 종이가 안 보이게
        return e
    }

    func timeline(for c: LookIntent, in context: Context) async -> Timeline<MemoEntry> {
        await WidgetWeek.refresh(day: WidgetBox.today(), next: WidgetBox.today(WidgetBox.nextMidnight()))
        // 자정에 달과 주가 바뀐다 → 다음 날 것도 미리 넣어 둔다
        return Timeline(entries: [entry(c, .now), entry(c, WidgetBox.nextMidnight())], policy: .after(.now.addingTimeInterval(6 * 3600)))
    }
}

extension WBox {
    static var sample: WBox {
        var b = WBox()
        b.items = [("두부", false), ("대파", false), ("애호박", false), ("감자", true)].enumerated().map { WItem(i: "s\($0.offset)", n: $0.element.0, d: $0.element.1) }
        return b
    }
}

struct MemoView: View {
    var e: MemoEntry
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    @Environment(\.widgetRenderingMode) private var mode
    var body: some View {
        MemoBoard(e: e, large: family == .systemLarge, phoneDark: scheme == .dark, glass: mode != .fullColor)
            .containerBackground(for: .widget) { Skin(e.paper, phoneDark: scheme == .dark, themeBase: e.themeBase).desk }
    }
}

struct HankkiMemoWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "HankkiMemo", intent: LookIntent.self, provider: MemoProvider()) { MemoView(e: $0) }
            .configurationDisplayName("한끼 위젯")
            .description("장보기, 가계부, 이번 주 레시피를 홈 화면에서 바로 봐요")
            .supportedFamilies([.systemLarge, .systemMedium])
            .contentMarginsDisabled()
    }
}

@main
struct HankkiWidgets: WidgetBundle { var body: some Widget { HankkiMemoWidget() } }
