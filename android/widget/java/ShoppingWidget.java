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

/** 바탕화면 메모지 — 살 것 · 쓴 돈 두 장. 줄을 누르면 앱을 열지 않고 체크된다. */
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
        } else {
            super.onReceive(c, in);
        }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }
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
        boolean money = WidgetStore.tab(c, id) == 1;
        JSONArray items = WidgetStore.items(c);
        int left = 0;
        for (int i = 0; i < items.length(); i++) if (!items.optJSONObject(i).optBoolean("d")) left++;
        v.setInt(R.id.w_paper, "setBackgroundResource", money ? R.drawable.w_paper_money : R.drawable.w_paper_buy);
        v.setTextViewText(R.id.w_buy, left > 0 ? "살 것 " + left : "살 것");
        v.setTextColor(R.id.w_buy, c.getColor(money ? R.color.w_off : R.color.w_text));
        v.setTextColor(R.id.w_money, c.getColor(money ? R.color.w_text : R.color.w_off));
        v.setContentDescription(R.id.w_add, money ? "쓴 돈 적기" : "살 것 적기");
        v.setTextViewText(R.id.w_empty, money ? "배달이나 장본 돈을\n＋ 를 눌러 적어 보세요" : "살 것이 없어요\n＋ 를 눌러 적거나 요리를 골라 보세요");
        v.setTextViewText(R.id.w_edit, money ? monthText(c) : "고치기");
        v.setTextColor(R.id.w_edit, c.getColor(money ? R.color.w_text : R.color.w_main));
        v.setViewVisibility(R.id.w_find, money ? View.GONE : View.VISIBLE);

        Intent rows = new Intent(c, ShoppingRows.class).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        rows.setData(Uri.parse("hankki-widget://rows/" + id));   // 위젯이 여럿이어도 섞이지 않게
        v.setRemoteAdapter(R.id.w_list, rows);
        v.setEmptyView(R.id.w_list, R.id.w_empty);

        int mutable = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;   // 줄마다 번호를 채워 넣어야 해서
        v.setPendingIntentTemplate(R.id.w_list, PendingIntent.getBroadcast(c, 0,
                new Intent(c, ShoppingWidget.class).setAction(TOGGLE), PendingIntent.FLAG_UPDATE_CURRENT | mutable));
        v.setOnClickPendingIntent(R.id.w_buy, tab(c, id, 0));
        v.setOnClickPendingIntent(R.id.w_money, tab(c, id, 1));
        v.setOnClickPendingIntent(R.id.w_add, open(c, money ? 3 : 2, new Intent(c, WidgetInputActivity.class).putExtra("mode", money ? "cost" : "add")));
        v.setOnClickPendingIntent(R.id.w_edit, money ? page(c, 5, "money") : open(c, 4, new Intent(c, WidgetEditActivity.class)));
        v.setOnClickPendingIntent(R.id.w_find, page(c, 6, "gather"));
        v.setOnClickPendingIntent(R.id.w_peng, page(c, 7, "shop"));
        return v;
    }

    private static String monthText(Context c) {
        String ym = today().substring(0, 7);
        return Integer.parseInt(ym.substring(5)) + "월 " + won(WidgetStore.month(c, ym)) + "원";
    }

    static String won(long n) { return NumberFormat.getIntegerInstance(Locale.KOREA).format(n); }

    /** 오늘(한국 날짜) */
    static String today() {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("Asia/Seoul"));
        return f.format(new Date());
    }

    private static PendingIntent tab(Context c, int id, int t) {
        Intent in = new Intent(c, ShoppingWidget.class).setAction(TAB).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra(WHICH, t);
        return PendingIntent.getBroadcast(c, id * 2 + t + 100, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** 한끼를 «그 화면»으로 연다 — gather(요리 고르기) · shop · money · recipe:번호 */
    static PendingIntent page(Context c, int code, String where) {
        return open(c, code, new Intent(c, LauncherActivity.class).setAction(Intent.ACTION_VIEW)
                .setData(Uri.parse(HOME).buildUpon().appendQueryParameter("go", where).build()));
    }

    static PendingIntent open(Context c, int code, Intent in) {
        in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, code, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
