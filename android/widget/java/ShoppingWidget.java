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

    /** 아랫줄 = ＋ · 장바구니(사러가기) · 연필 / ＋ · 꼬르곰(앱 가계부) · 달력(기간). 글자 없이 그림만 (창업자 2027-01-02 「아래가 글자+그림이라 지저분」 · 「사러가기도 빼고 장바구니만」). 단추 하나 = 48 + 사이 8 */
    static boolean roomFor(int room, int buttons) { return room >= 48 * buttons + 8 * (buttons - 1) + 38; }   // 38 = 톱니

    /** 다 샀을 때 「얼마 썼어요?」 글자 크기. 안 들어가면 0 */
    static float ask(Context c, int room, float scale) {
        android.graphics.Paint q = new android.graphics.Paint();
        q.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        q.setTextSize(15 * scale * c.getResources().getConfiguration().fontScale);
        float z = (room - 16) / q.measureText("얼마 썼어요?");
        return z < .75f ? 0 : 15 * scale * Math.min(1, z);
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
        v.setOnClickPendingIntent(R.id.w_sums, open(c, 11, new Intent(c, WidgetSpanActivity.class)));

        boolean all = page == 0 && left == 0 && items.length() > 0;   // 다 샀다 → 바로 「얼마 썼어요?」로 잇는다
        int room = w - PAD;
        boolean two = !flat && roomFor(room, 3);   // 좁으면 가운데 단추 하나가 빠진다
        float ask = all ? ask(c, room - 48 - 56 - (two ? 56 : 0) - 38, look.scale) : 0;
        if (money) sums(c, v, look, w, two);
        show(v, R.id.w_span, money && two);
        v.setOnClickPendingIntent(R.id.w_span, open(c, 11, new Intent(c, WidgetSpanActivity.class)));
        if (ask > 0) v.setTextViewTextSize(R.id.w_find, android.util.TypedValue.COMPLEX_UNIT_SP, ask);
        look.size(v, R.id.w_search_t, 15);
        look.size(v, R.id.w_empty, w < 250 ? 13 : 15);
        look.ink(v, R.id.w_empty, WidgetLook.OFF);
        for (int t : new int[]{R.id.w_find, R.id.w_search_t}) look.ink(v, t, WidgetLook.MAIN);
        v.setTextViewText(R.id.w_find, "얼마 썼어요?");
        v.setTextViewText(R.id.w_empty, cook ? "인터넷이 되면\n이번 주 레시피가 여기 나와요" : money ? "배달이나 장본 돈을\n＋ 를 눌러 적어 보세요" : "살 것이 없어요\n＋ 를 눌러 적거나 요리를 담아 보세요");
        for (int t : new int[]{R.id.w_add, R.id.w_write}) v.setContentDescription(t, cook ? "요리 찾아 담기" : money ? "가계부 적기" : "살 것 적기");
        show(v, R.id.w_write, !cook);
        show(v, R.id.w_edit_i, !cook);
        v.setImageViewResource(R.id.w_edit_i, money ? R.drawable.w_app : R.drawable.w_pen);
        v.setContentDescription(R.id.w_edit_i, money ? "앱 가계부 열기" : "수정하기");
        float den = c.getResources().getDisplayMetrics().density;
        v.setViewPadding(R.id.w_edit_i, 0, Math.round((money ? 5 : 6) * den), 0, Math.round((money ? 8 : 9) * den));
        show(v, R.id.w_gap, !cook);
        show(v, R.id.w_search, cook);
        show(v, R.id.w_shop, page == 0 && two);
        v.setOnClickPendingIntent(R.id.w_shop, open(c, 10, new Intent(c, WidgetMallActivity.class)));
        show(v, R.id.w_find, ask > 0);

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
        v.setOnClickPendingIntent(R.id.w_edit_i, money ? page(c, 5, "money") : open(c, 1000 + id, new Intent(c, WidgetEditActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)));
        v.setOnClickPendingIntent(R.id.w_find, open(c, 8, new Intent(c, WidgetInputActivity.class).putExtra("mode", "cost").putExtra("kind", "shop")));
        PendingIntent deco = open(c, 100000 + id, new Intent(c, WidgetSetupActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        v.setOnClickPendingIntent(R.id.w_gear, deco);
        v.setOnClickPendingIntent(R.id.w_gear_top, deco);
        v.setOnClickPendingIntent(R.id.w_peng, page(c, 7, cook ? "home" : money ? "money" : "shop"));
        return v;
    }

    private static void show(RemoteViews v, int view, boolean yes) { v.setViewVisibility(view, yes ? View.VISIBLE : View.GONE); }

    private static String dot(String d) { return Integer.parseInt(d.substring(5, 7)) + "." + Integer.parseInt(d.substring(8)); }

    /** 오늘 · 이번 주 · 이번 달을 한 줄에, 밑에 언제부터 언제까지인지. 달·주가 언제 시작하는지는 앱과 위젯이 같은 값을 쓴다 */
    private static void sums(Context c, RemoteViews v, WidgetLook look, int w, boolean line) {
        String t = today();
        String[] from = {t, spanFrom(c, t), monthFrom(t, WidgetStore.monthStart(c))}, to = {t, plus(from[1], days(c) - 1), last(from[2], 0)};
        int[] r = {R.id.w_s0_r, R.id.w_s1_r, R.id.w_s2_r};
        String[] name = {"오늘", "이번 " + length(days(c)), "이번 달"};
        long[] budget = {0, WidgetStore.budget(c, "w"), WidgetStore.budget(c, "m")};
        int[] box = {R.id.w_s0, R.id.w_s1, R.id.w_s2}, k = {R.id.w_s0_k, R.id.w_s1_k, R.id.w_s2_k}, n = {R.id.w_s0_n, R.id.w_s1_n, R.id.w_s2_n}, b = {R.id.w_s0_b, R.id.w_s1_b, R.id.w_s2_b};
        boolean narrow = w < 250;   // 좁으면 이번 달만
        show(v, box[0], !narrow);
        show(v, box[1], !narrow);
        show(v, R.id.w_pen, !line);   // 아랫줄에 「기간」 단추가 못 들어가면 칸 옆에 달력 그림
        float cell = narrow ? w - 84 : (w - 54 - (line ? 12 : 38)) / 3f - 8, font = c.getResources().getConfiguration().fontScale, big = 16, small = 11, when = 11;   // 연필이 있으면 그 자리도 뺀다
        for (int i = 0; i < 3; i++) {
            long sum = WidgetStore.sum(c, from[i], to[i]), left = budget[i] - sum;
            v.setTextViewText(k[i], name[i]);
            v.setTextViewText(n[i], won(sum) + "원");
            v.setTextViewText(b[i], budget[i] == 0 ? "" : left >= 0 ? won(left) + "원 남음" : won(-left) + "원 더 씀");
            v.setTextViewText(r[i], i == 0 ? Integer.parseInt(t.substring(5, 7)) + "월 " + Integer.parseInt(t.substring(8)) + "일" : dot(from[i]) + " ~ " + dot(to[i]));
            look.ink(v, r[i], WidgetLook.MAIN);
            show(v, b[i], budget[1] + budget[2] > 0 && !(narrow && look.height > 0 && look.height < 270));   // 제일 작을 때는 적은 줄이 먼저 보이게
            look.ink(v, k[i], WidgetLook.MAIN);
            look.ink(v, n[i], WidgetLook.TEXT);
            look.ink(v, b[i], WidgetLook.MAIN);
            look.size(v, k[i], 12);
            if (narrow && i < 2) continue;
            big = Math.min(big, cell / ((won(sum).length() + 1) * .6f * font * look.scale));   // 칸에 다 들어가게
            when = Math.min(when, cell / ((dot(from[i]) + " ~ " + dot(to[i])).length() * .56f * font * look.scale));   // 글자를 키우면 「12.28 …」로 잘렸다(2027-01-02)
            if (budget[i] > 0) small = Math.min(small, cell / ((won(Math.abs(left)).length() + 4) * .62f * font * look.scale));
        }
        for (int i = 0; i < 3; i++) { look.size(v, n[i], big); look.size(v, b[i], small); look.size(v, r[i], when); }   // 셋이 같은 크기라야 줄이 나란하다
    }

    static Calendar at(String d) {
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
