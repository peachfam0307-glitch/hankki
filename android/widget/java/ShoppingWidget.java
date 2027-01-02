package io.github.peachfam0307_glitch.twa;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;

import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/** 바탕화면 메모지 — 장보기 · 가계부 · 레시피 세 장. 줄을 누르면 앱을 열지 않고 체크된다. */
public class ShoppingWidget extends AppWidgetProvider {
    static final String TOGGLE = "io.github.peachfam0307_glitch.twa.WIDGET_TOGGLE", TAB = "io.github.peachfam0307_glitch.twa.WIDGET_TAB",
            DAY = "io.github.peachfam0307_glitch.twa.WIDGET_DAY";
    static final String ID = "id", WHICH = "tab", HOME = "https://peachfam0307-glitch.github.io/hankki/";

    @Override
    public void onReceive(Context c, Intent in) {
        if (TOGGLE.equals(in.getAction())) {
            String id = in.getStringExtra(ID);
            if (id != null && !WidgetStore.toggle(c, id)) android.widget.Toast.makeText(c, "한끼 앱을 한 번 열어 주세요", android.widget.Toast.LENGTH_SHORT).show();
            refresh(c);
        } else if (TAB.equals(in.getAction())) {
            WidgetStore.tab(c, in.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0), in.getIntExtra(WHICH, 0));
            WidgetStore.used(c, new String[]{"turn_shop", "turn_money", "turn_week"}[in.getIntExtra(WHICH, 0) % 3]);
            refresh(c);
            if (in.getIntExtra(WHICH, 0) == 2) week(c);
        } else if (DAY.equals(in.getAction())) {   // 날이 바뀌었다 — 「오늘」 합계와 이번 주 레시피
            refresh(c);
            week(c);
        } else {
            super.onReceive(c, in);
        }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); week(c); }

    /** 이번 주 레시피와 이달의 종이가 오래됐거나 그림이 빠졌으면 받아 온다 */
    private void week(Context c) {
        if (!WeekData.need(c)) return;
        PendingResult wait = goAsync();
        Runnable end = () -> { if (wait != null) wait.finish(); };
        if (!WeekData.go(c, end)) end.run();
    }

    /** 지금 펴 둔 장 — 납작하고 좁으면 레시피 장은 자리가 없어서 장보기로 */
    static int page(Context c, int id, WidgetLook look) {
        int t = WidgetStore.tab(c, id);
        return t == 2 && !roomy(look) ? 0 : t;
    }

    private static boolean flat(WidgetLook k) { return k.height > 0 && k.height < 170; }
    private static boolean roomy(WidgetLook k) { return !(flat(k) && k.width > 0 && k.width < 280); }

    /** 크기를 바꾸면 그 크기에 맞게 다시 그린다 */
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle o) { draw(c, m, new int[]{id}); }
    @Override public void onDeleted(Context c, int[] ids) { WidgetStore.forget(c, ids); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        draw(c, m, m.getAppWidgetIds(new ComponentName(c, ShoppingWidget.class)));
    }

    private static void draw(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c, id));
        m.notifyAppWidgetViewDataChanged(ids, R.id.w_list);
        if (ids.length > 0) tomorrow(c);
    }

    /** 자정이 지나 폰을 켜면 한 번 다시 그린다 — 폰을 깨우지는 않는다 */
    private static void tomorrow(Context c) {
        android.app.AlarmManager a = c.getSystemService(android.app.AlarmManager.class);
        long nine = 9 * 3600000L, one = 86400000L, next = ((System.currentTimeMillis() + nine) / one + 1) * one - nine + 60000;
        if (a != null) a.set(android.app.AlarmManager.RTC, next, PendingIntent.getBroadcast(c, 9, new Intent(c, ShoppingWidget.class).setAction(DAY), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    static final int PAD = 34;   // 종이 좌우 여백(dp)

    /**
     * 아랫줄 단추 — 글자 너비를 «재서» 들어가는 것 가운데 제일 넉넉한 짝을 고른다. {적기, 사러가기, 얼마 썼어요, 수정, 장바구니 그림, 글자 배율}
     * ⛔ 「사러가기」 글자는 빼지 않는다 — 「장바구니 저렇게 하면 뭔지 몰라. 사러가기로 하는게 맞아」(창업자 2026-12-31). 모자라면 글자를 조금 줄이고, 추가 · 그림 차례로 줄인다
     */
    static String[] foot(Context c, int room, float scale, int kind) {
        String a = "＋ 추가", p = "＋", s = "사러가기", f = "얼마 썼어요?", g = "그림";   // 수정이 "" = 연필 단추 (「3번으로」 창업자 2026-12-31)
        String[][] all = kind == 1 ? new String[][]{{a, null, null, "가계부 보기", null, "1"}, {p, null, null, "가계부 보기", null, "1"}, {p, null, null, "가계부", null, "1"}, {p, null, null, "보기", null, ".7"}}
                : kind == 2 ? new String[][]{{a, null, f, "", null, ".9"}, {p, null, f, "", null, ".8"}, {p, null, null, "", null, ".7"}}
                : new String[][]{{a, s, null, "", g, ".85"}, {p, s, null, "", g, ".85"}, {p, s, null, "", null, ".6"}, {p, null, null, "", null, ".7"}};   // 끝 = 글자를 어디까지 줄여도 되나
        android.graphics.Paint q = new android.graphics.Paint();
        q.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        q.setTextSize(16 * scale * c.getResources().getConfiguration().fontScale);
        for (String[] k : all) {
            float box = 38 + 29 + (k[3].isEmpty() ? 56 : 34) + 10, text = q.measureText(k[0]) + q.measureText(k[3]);   // 톱니 · 적기 · 수정 · 숨 쉴 틈
            if (k[1] != null) { box += k[4] == null ? 36 : 60; text += q.measureText(k[1]); }
            if (k[2] != null) { box += 14; text += q.measureText(k[2]); }
            float z = Math.min(1, (room - box) / text);
            if (z >= Float.parseFloat(k[5]) || k == all[all.length - 1]) return new String[]{k[0], k[1], k[2], k[3], k[4], String.valueOf(Math.max(.5f, z))};
        }
        return all[0];
    }

    static RemoteViews views(Context c, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_memo);
        JSONArray items = WidgetStore.items(c);
        int left = 0;
        for (int i = 0; i < items.length(); i++) if (!items.optJSONObject(i).optBoolean("d")) left++;
        WidgetLook look = new WidgetLook(c, id);
        int w = look.width > 0 ? look.width : 340, page = page(c, id, look);
        boolean tiny = w < 200, flat = flat(look), money = page == 1, cook = page == 2;
        look.top = flat ? 40 : 52;
        look.faint = page != 0;
        look.paper(v, R.id.w_bg);
        look.icon(v, R.id.w_add, R.drawable.w_add, R.drawable.w_add_night);
        for (int t : new int[]{R.id.w_gear, R.id.w_gear_top}) look.icon(v, t, R.drawable.w_gear, R.drawable.w_gear_night);
        show(v, R.id.w_head, !flat);
        show(v, R.id.w_foot, !flat);
        show(v, R.id.w_peng, !flat && !tiny);
        show(v, R.id.w_add, flat);   // 납작하면 아랫줄이 없어서 ＋ 와 톱니바퀴를 위로
        show(v, R.id.w_gear_top, flat && !tiny);

        // 인덱스 — 셋이 펭펭을 밀어내지 않게, 폭에 맞춰 글자와 여백을 같이 줄인다
        int titles = roomy(look) ? 3 : 2;
        int[] tab = {R.id.w_t0, R.id.w_t1, R.id.w_t2}, back = {R.id.w_t0_bg, R.id.w_t1_bg, R.id.w_t2_bg}, shade = {R.id.w_t0_sh, R.id.w_t1_sh, R.id.w_t2_sh}, name = {R.id.w_buy, R.id.w_money, R.id.w_cook};
        float dp = c.getResources().getDisplayMetrics().density, big = 2.95f * look.scale * c.getResources().getConfiguration().fontScale;
        float each = Math.min(88 * look.scale, (w - 20f - (flat ? tiny ? 46 : 84 : tiny ? 8 : 70)) / titles - 5), sp = Math.max(9, Math.min(18, (each - 14) / big));
        int side = Math.max(0, Math.round((each - sp * big) / 2 * dp)), step = Math.round(6 * dp);
        for (int k = 0; k < 3; k++) {
            boolean on = k == page;
            look.tab(v, back[k], k, on);
            look.ink(v, name[k], on ? WidgetLook.TEXT : WidgetLook.MAIN);
            look.size(v, name[k], sp);
            v.setViewPadding(name[k], side, on ? 0 : step, side, 0);
            v.setViewPadding(back[k], 0, on ? 0 : step, 0, 0);
            show(v, shade[k], !on);
            show(v, tab[k], k < titles);
            v.setOnClickPendingIntent(tab[k], tab(c, id, k));
        }

        show(v, R.id.w_sums, money && !flat);
        if (money) sums(c, v, look, w);
        v.setOnClickPendingIntent(R.id.w_sums, open(c, 11, new Intent(c, WidgetSpanActivity.class)));

        boolean all = page == 0 && left == 0 && items.length() > 0;   // 다 샀다 → 바로 「얼마 썼어요?」로 잇는다
        String[] fit = foot(c, w - PAD, look.scale, money ? 1 : all ? 2 : 0);
        float foot = look.scale * Float.parseFloat(fit[5]);
        for (int t : new int[]{R.id.w_write, R.id.w_find, R.id.w_edit}) v.setTextViewTextSize(t, android.util.TypedValue.COMPLEX_UNIT_SP, 16 * foot);
        look.size(v, R.id.w_search_t, 15);
        look.size(v, R.id.w_empty, w < 250 ? 13 : 15);
        look.ink(v, R.id.w_empty, WidgetLook.OFF);
        for (int t : new int[]{R.id.w_find, R.id.w_search_t}) look.ink(v, t, WidgetLook.MAIN);
        v.setTextViewText(R.id.w_write, fit[0]);
        v.setTextViewText(R.id.w_edit, fit[3]);
        v.setTextViewText(R.id.w_find, "얼마 썼어요?");
        v.setTextViewText(R.id.w_empty, cook ? "인터넷이 되면\n이번 주 레시피가 여기 나와요" : money ? "배달이나 장본 돈을\n＋ 를 눌러 적어 보세요" : "살 것이 없어요\n＋ 를 눌러 적거나 요리를 담아 보세요");
        for (int t : new int[]{R.id.w_add, R.id.w_write}) v.setContentDescription(t, cook ? "요리 찾아 담기" : money ? "가계부 적기" : "살 것 적기");
        show(v, R.id.w_write, !cook);
        show(v, R.id.w_edit, !cook && !fit[3].isEmpty());
        show(v, R.id.w_edit_i, !cook && fit[3].isEmpty());
        show(v, R.id.w_gap, !cook);
        show(v, R.id.w_search, cook);
        show(v, R.id.w_shop, page == 0 && !flat && fit[1] != null);
        show(v, R.id.w_shop_i, fit[4] != null);
        v.setTextViewTextSize(R.id.w_shop_t, android.util.TypedValue.COMPLEX_UNIT_SP, 16 * foot);
        v.setOnClickPendingIntent(R.id.w_shop, open(c, 10, new Intent(c, WidgetMallActivity.class)));
        show(v, R.id.w_find, page == 0 && fit[2] != null);

        Intent rows = new Intent(c, ShoppingRows.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        rows.setData(Uri.parse("hankki-widget://rows/" + id));   // 위젯이 여럿이어도 섞이지 않게
        v.setRemoteAdapter(R.id.w_list, rows);
        v.setEmptyView(R.id.w_list, R.id.w_empty);

        int mutable = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;   // 줄마다 번호를 채워 넣어야 해서
        v.setPendingIntentTemplate(R.id.w_list, cook
                ? PendingIntent.getActivity(c, 2, new Intent(c, LauncherActivity.class).setAction(Intent.ACTION_VIEW).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | mutable)
                : money
                ? PendingIntent.getActivity(c, 1, new Intent(c, WidgetInputActivity.class).putExtra("mode", "cost").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | mutable)
                : PendingIntent.getBroadcast(c, 0, new Intent(c, ShoppingWidget.class).setAction(TOGGLE), PendingIntent.FLAG_UPDATE_CURRENT | mutable));
        v.setOnClickPendingIntent(R.id.w_search, page(c, 6, "gather"));
        for (int t : new int[]{R.id.w_add, R.id.w_write}) v.setOnClickPendingIntent(t, cook ? page(c, 6, "gather") : open(c, money ? 3 : 2, new Intent(c, WidgetInputActivity.class).putExtra("mode", money ? "cost" : "add")));
        v.setOnClickPendingIntent(R.id.w_edit, money ? page(c, 5, "money") : open(c, 1000 + id, new Intent(c, WidgetEditActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)));
        v.setOnClickPendingIntent(R.id.w_edit_i, money ? page(c, 5, "money") : open(c, 1000 + id, new Intent(c, WidgetEditActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)));
        v.setOnClickPendingIntent(R.id.w_find, open(c, 8, new Intent(c, WidgetInputActivity.class).putExtra("mode", "cost").putExtra("kind", "shop")));
        PendingIntent deco = open(c, 100000 + id, new Intent(c, WidgetSetupActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        v.setOnClickPendingIntent(R.id.w_gear, deco);
        v.setOnClickPendingIntent(R.id.w_gear_top, deco);
        v.setOnClickPendingIntent(R.id.w_peng, page(c, 7, cook ? "home" : money ? "money" : "shop"));
        return v;
    }

    private static void show(RemoteViews v, int view, boolean yes) { v.setViewVisibility(view, yes ? View.VISIBLE : View.GONE); }

    static final String[] DAYS = {"일", "월", "화", "수", "목", "금", "토"};
    private static String dot(String d) { return Integer.parseInt(d.substring(5, 7)) + "." + Integer.parseInt(d.substring(8)); }

    /** 오늘 · 이번 주 · 이번 달을 한 줄에, 밑에 언제부터 언제까지인지. 달·주가 언제 시작하는지는 앱과 위젯이 같은 값을 쓴다 */
    private static void sums(Context c, RemoteViews v, WidgetLook look, int w) {
        String t = today();
        String[] from = {t, spanFrom(c, t), monthFrom(t, WidgetStore.monthStart(c))}, to = {t, plus(from[1], days(c) - 1), last(from[2], 0)};
        int[] r = {R.id.w_s0_r, R.id.w_s1_r, R.id.w_s2_r};
        String[] name = {"오늘", "이번 " + length(days(c)), "이번 달"};
        long[] budget = {0, WidgetStore.budget(c, "w"), WidgetStore.budget(c, "m")};
        int[] box = {R.id.w_s0, R.id.w_s1, R.id.w_s2}, k = {R.id.w_s0_k, R.id.w_s1_k, R.id.w_s2_k}, n = {R.id.w_s0_n, R.id.w_s1_n, R.id.w_s2_n}, b = {R.id.w_s0_b, R.id.w_s1_b, R.id.w_s2_b};
        boolean narrow = w < 250;   // 좁으면 이번 달만
        show(v, box[0], !narrow);
        show(v, box[1], !narrow);
        boolean line = !narrow && (look.height == 0 || look.height >= 300);   // 자리가 있으면 「바꾸기」 줄, 없으면 연필만
        show(v, R.id.w_span, line);
        show(v, R.id.w_pen, !line);
        v.setTextViewText(R.id.w_span_t, "매달 " + WidgetStore.monthStart(c) + "일 · " + (WidgetStore.own(c) > 0 ? md(from[1]) + "부터 " + (days(c) == 7 ? "1주" : length(days(c))) + "씩" : "매주 " + DAYS[WidgetStore.weekStart(c)] + "요일부터"));
        look.ink(v, R.id.w_span_t, WidgetLook.TEXT);
        look.ink(v, R.id.w_span_go, WidgetLook.MAIN);
        look.size(v, R.id.w_span_t, 13);
        look.size(v, R.id.w_span_go, 13);
        float cell = narrow ? w - 84 : (w - 54 - (line ? 12 : 38)) / 3f - 8, font = c.getResources().getConfiguration().fontScale, big = 16, small = 11;   // 연필이 있으면 그 자리도 뺀다
        for (int i = 0; i < 3; i++) {
            long sum = WidgetStore.sum(c, from[i], to[i]), left = budget[i] - sum;
            v.setTextViewText(k[i], name[i]);
            v.setTextViewText(n[i], won(sum) + "원");
            v.setTextViewText(b[i], budget[i] == 0 ? "" : left >= 0 ? won(left) + "원 남음" : won(-left) + "원 더 씀");
            v.setTextViewText(r[i], i == 0 ? Integer.parseInt(t.substring(5, 7)) + "월 " + Integer.parseInt(t.substring(8)) + "일" : dot(from[i]) + " ~ " + dot(to[i]));
            look.ink(v, r[i], WidgetLook.MAIN);
            look.size(v, r[i], 11);
            show(v, b[i], budget[1] + budget[2] > 0 && !(narrow && look.height > 0 && look.height < 270));   // 제일 작을 때는 적은 줄이 먼저 보이게
            look.ink(v, k[i], WidgetLook.MAIN);
            look.ink(v, n[i], WidgetLook.TEXT);
            look.ink(v, b[i], WidgetLook.MAIN);
            look.size(v, k[i], 12);
            if (narrow && i < 2) continue;
            big = Math.min(big, cell / ((won(sum).length() + 1) * .6f * font * look.scale));   // 칸에 다 들어가게
            if (budget[i] > 0) small = Math.min(small, cell / ((won(Math.abs(left)).length() + 4) * .62f * font * look.scale));
        }
        for (int i = 0; i < 3; i++) { look.size(v, n[i], big); look.size(v, b[i], small); }   // 셋이 같은 크기라야 줄이 나란하다
    }

    private static Calendar at(String d) {
        Calendar k = Calendar.getInstance(TimeZone.getTimeZone("UTC"), Locale.US);
        k.clear();
        k.set(Integer.parseInt(d.substring(0, 4)), Integer.parseInt(d.substring(5, 7)) - 1, Integer.parseInt(d.substring(8)));
        return k;
    }

    private static String text(Calendar k) { return String.format(Locale.US, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DATE)); }

    static String plus(String day, int n) { Calendar k = at(day); k.add(Calendar.DATE, n); return text(k); }

    /** 앱 가계부에서 날짜로 정한 기간(창업자 2027-01-02 「본인이 간단입력으로 기간 금액정하게」) — 끝나면 같은 길이로 이어진다. 안 정했으면 한 주. FoodCostView.jsx 묶음첫날과 같은 셈 */
    static int days(Context c) { return WidgetStore.own(c) > 0 ? WidgetStore.own(c) : 7; }
    static String spanFrom(Context c, String day) {
        int n = WidgetStore.own(c);
        if (n == 0) return weekFrom(day, WidgetStore.weekStart(c));
        String a = WidgetStore.ownFrom(c);
        int gone = (int) ((at(day).getTimeInMillis() - at(a).getTimeInMillis()) / 86400000L);
        return plus(a, Math.floorDiv(gone, n) * n);
    }
    static String length(int n) { return n == 7 ? "주" : n % 7 == 0 ? n / 7 + "주" : n + "일"; }
    static String md(String d) { return Integer.parseInt(d.substring(5, 7)) + "월 " + Integer.parseInt(d.substring(8)) + "일"; }

    static String weekFrom(String day, int start) {
        Calendar k = at(day);
        k.add(Calendar.DATE, -((k.get(Calendar.DAY_OF_WEEK) - 1 - start + 7) % 7));
        return text(k);
    }

    static String monthFrom(String day, int start) {
        Calendar k = at(day);
        boolean before = k.get(Calendar.DATE) < start;
        k.set(Calendar.DATE, start);
        if (before) k.add(Calendar.MONTH, -1);
        return text(k);
    }

    /** 그 칸의 마지막 날 — 앞날로 적어 둔 것도 앱처럼 같이 센다 */
    static String last(String from, int span) {
        Calendar k = at(from);
        if (span == 0) { k.add(Calendar.MONTH, 1); k.add(Calendar.DATE, -1); } else if (span == 2) k.add(Calendar.DATE, 6);
        return text(k);
    }

    static String won(long n) { return NumberFormat.getIntegerInstance(Locale.KOREA).format(n); }

    /** 오늘(한국 날짜) */
    static String today() { return day(0); }

    /** 오늘에서 며칠 떨어진 날(한국 날짜) — 어제 = -1 */
    static String day(int gap) {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("Asia/Seoul"));
        return f.format(new Date(System.currentTimeMillis() + gap * 86400000L));
    }

    private static PendingIntent tab(Context c, int id, int t) {
        Intent in = new Intent(c, ShoppingWidget.class).setAction(TAB).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra(WHICH, t);
        return PendingIntent.getBroadcast(c, id * 3 + t + 100, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** 한끼를 «그 화면»으로 연다 — gather(요리 고르기) · shop · money · recipe:번호 */
    static PendingIntent page(Context c, int code, String where) {
        return open(c, code, new Intent(c, LauncherActivity.class).setAction(Intent.ACTION_VIEW)
                .setData(address(where)));
    }

    static Uri address(String where) { return Uri.parse(HOME).buildUpon().appendQueryParameter("go", where).build(); }

    static PendingIntent open(Context c, int code, Intent in) {
        in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, code, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
