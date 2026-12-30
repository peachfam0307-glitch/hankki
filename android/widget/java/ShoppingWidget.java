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
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/** 바탕화면 메모지 — 장보기 · 가계부 · 레시피 세 장. 줄을 누르면 앱을 열지 않고 체크된다. */
public class ShoppingWidget extends AppWidgetProvider {
    static final String TOGGLE = "io.github.peachfam0307_glitch.twa.WIDGET_TOGGLE", TAB = "io.github.peachfam0307_glitch.twa.WIDGET_TAB";
    static final String ID = "id", WHICH = "tab", HOME = "https://peachfam0307-glitch.github.io/hankki/";

    @Override
    public void onReceive(Context c, Intent in) {
        if (TOGGLE.equals(in.getAction())) {
            String id = in.getStringExtra(ID);
            if (id != null) WidgetStore.toggle(c, id);
            refresh(c);
        } else if (TAB.equals(in.getAction())) {
            WidgetStore.tab(c, in.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0), in.getIntExtra(WHICH, 0));
            refresh(c);
            if (in.getIntExtra(WHICH, 0) == 2) week(c);
        } else {
            super.onReceive(c, in);
        }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); week(c); }

    /** 이번 주 레시피와 이달의 종이가 오래됐으면 받아 온다 */
    private void week(Context c) {
        if (!WeekData.old(c)) return;
        PendingResult wait = goAsync();
        Context app = c.getApplicationContext();
        new Thread(() -> { try { WeekData.fetch(app); refresh(app); } catch (RuntimeException ignored) { } finally { if (wait != null) wait.finish(); } }).start();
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
    }

    static RemoteViews views(Context c, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_memo);
        JSONArray items = WidgetStore.items(c);
        int left = 0;
        for (int i = 0; i < items.length(); i++) if (!items.optJSONObject(i).optBoolean("d")) left++;
        WidgetLook look = new WidgetLook(c, id);
        boolean narrow = look.width > 0 && look.width < 250, tiny = look.width > 0 && look.width < 200, flat = flat(look), low = tiny && !flat;   // low = ＋ 를 아랫줄로 내린다
        int page = page(c, id, look);
        boolean money = page == 1, cook = page == 2;
        look.paper(v, R.id.w_bg);
        look.icon(v, R.id.w_add, R.drawable.w_add, R.drawable.w_add_night);
        look.icon(v, R.id.w_gear, R.drawable.w_gear, R.drawable.w_gear_night);
        look.icon(v, R.id.w_gear_top, R.drawable.w_gear, R.drawable.w_gear_night);
        v.setViewVisibility(R.id.w_gear_top, flat && !tiny ? View.VISIBLE : View.GONE);   // 납작하면 아래 줄이 없어서 위로
        v.setTextViewText(R.id.w_buy, "장보기");
        look.ink(v, R.id.w_buy, page == 0 ? WidgetLook.TEXT : WidgetLook.OFF);
        look.ink(v, R.id.w_cook, cook ? WidgetLook.TEXT : WidgetLook.OFF);
        look.ink(v, R.id.w_money, money ? WidgetLook.TEXT : WidgetLook.OFF);
        look.ink(v, R.id.w_empty, WidgetLook.OFF);
        look.ink(v, R.id.w_edit, money ? WidgetLook.TEXT : WidgetLook.MAIN);
        look.ink(v, R.id.w_find, WidgetLook.MAIN);
        // 제목 세 개가 ＋ 와 톱니바퀴를 밀어내지 않게, 폭에 맞춰 글자를 줄인다
        int gap = tiny ? 8 : 14, titles = roomy(look) ? 3 : 2, px = Math.round(gap * c.getResources().getDisplayMetrics().density);
        float room = look.width - 32 - (low ? 0 : 40) - (flat && !tiny ? 38 : 0) - gap * (titles - 1);
        float fit = look.width == 0 ? 19 : Math.max(11, Math.min(19, room / (titles * 2.95f * look.scale * c.getResources().getConfiguration().fontScale)));
        for (int t : new int[]{R.id.w_buy, R.id.w_money, R.id.w_cook}) look.size(v, t, (int) fit);
        for (int t : new int[]{R.id.w_buy, R.id.w_money}) v.setViewPadding(t, 0, 0, px, 0);
        v.setViewVisibility(R.id.w_cook, titles == 3 ? View.VISIBLE : View.INVISIBLE);
        look.icon(v, R.id.w_add_foot, R.drawable.w_add, R.drawable.w_add_night);
        v.setViewVisibility(R.id.w_add, low || cook && !flat ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.w_add_foot, low && !cook ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.w_search, cook ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.w_gap, cook ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.w_edit, cook ? View.GONE : View.VISIBLE);
        look.size(v, R.id.w_search_t, 15);
        look.ink(v, R.id.w_search_t, WidgetLook.MAIN);
        look.size(v, R.id.w_edit, 16);
        look.size(v, R.id.w_find, 16);
        look.size(v, R.id.w_empty, narrow ? 13 : 15);
        v.setViewVisibility(R.id.w_foot, flat ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.w_peng, tiny ? View.GONE : View.VISIBLE);
        for (int t : new int[]{R.id.w_add, R.id.w_add_foot}) v.setContentDescription(t, cook ? "요리 찾아 담기" : money ? "가계부 적기" : "살 것 적기");
        v.setTextViewText(R.id.w_empty, cook ? "인터넷이 되면\n이번 주 레시피가 여기 나와요" : money ? "배달이나 장본 돈을\n＋ 를 눌러 적어 보세요" : "살 것이 없어요\n＋ 를 눌러 적거나 요리를 골라 보세요");
        boolean all = page == 0 && left == 0 && items.length() > 0;   // 다 샀다 → 바로 「얼마 썼어요?」로 잇는다
        v.setTextViewText(R.id.w_edit, money ? monthText(c) : "고치기");
        v.setTextViewText(R.id.w_find, all ? "얼마 썼어요?" : "요리 골라 담기");
        v.setViewVisibility(R.id.w_find, page != 0 || look.width > 0 && look.width < 104 + 174 * look.scale ? View.GONE : View.VISIBLE);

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
        v.setOnClickPendingIntent(R.id.w_buy, tab(c, id, 0));
        v.setOnClickPendingIntent(R.id.w_money, tab(c, id, 1));
        v.setOnClickPendingIntent(R.id.w_cook, tab(c, id, 2));
        v.setOnClickPendingIntent(R.id.w_search, page(c, 6, "gather"));
        for (int t : new int[]{R.id.w_add, R.id.w_add_foot}) v.setOnClickPendingIntent(t, cook ? page(c, 6, "gather") : open(c, money ? 3 : 2, new Intent(c, WidgetInputActivity.class).putExtra("mode", money ? "cost" : "add")));
        v.setOnClickPendingIntent(R.id.w_edit, money ? page(c, 5, "money") : open(c, 1000 + id, new Intent(c, WidgetEditActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)));
        v.setOnClickPendingIntent(R.id.w_find, all ? open(c, 8, new Intent(c, WidgetInputActivity.class).putExtra("mode", "cost").putExtra("kind", "shop")) : page(c, 6, "gather"));
        PendingIntent deco = open(c, 100000 + id, new Intent(c, WidgetSetupActivity.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        v.setOnClickPendingIntent(R.id.w_gear, deco);
        v.setOnClickPendingIntent(R.id.w_gear_top, deco);
        v.setOnClickPendingIntent(R.id.w_peng, page(c, 7, cook ? "home" : money ? "money" : "shop"));
        return v;
    }

    private static String monthText(Context c) {
        String ym = today().substring(0, 7);
        return Integer.parseInt(ym.substring(5)) + "월 " + won(WidgetStore.month(c, ym)) + "원";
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
