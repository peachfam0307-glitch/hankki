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

/** 바탕화면 장보기 메모 — 줄을 누르면 앱을 열지 않고 체크된다. */
public class ShoppingWidget extends AppWidgetProvider {
    static final String TOGGLE = "io.github.peachfam0307_glitch.twa.WIDGET_TOGGLE";
    static final String ID = "id";

    @Override
    public void onReceive(Context c, Intent in) {
        if (TOGGLE.equals(in.getAction())) {
            String id = in.getStringExtra(ID);
            if (id != null) WidgetStore.toggle(c, id);
            refresh(c);
            return;
        }
        super.onReceive(c, in);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c, id));
        m.notifyAppWidgetViewDataChanged(ids, R.id.w_list);
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, ShoppingWidget.class));
        for (int id : ids) m.updateAppWidget(id, views(c, id));
        m.notifyAppWidgetViewDataChanged(ids, R.id.w_list);
    }

    private static RemoteViews views(Context c, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_shopping);
        JSONArray items = WidgetStore.items(c);
        int left = 0;
        for (int i = 0; i < items.length(); i++) if (!items.optJSONObject(i).optBoolean("d")) left++;
        v.setTextViewText(R.id.w_title, left > 0 ? "장보기 " + left : "장보기");

        Intent rows = new Intent(c, ShoppingRows.class);
        rows.setData(Uri.parse("hankki-widget://rows/" + id));   // 위젯이 여럿이어도 섞이지 않게
        v.setRemoteAdapter(R.id.w_list, rows);
        v.setEmptyView(R.id.w_list, R.id.w_empty);

        int mutable = Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0;   // 줄마다 번호를 채워 넣어야 해서
        v.setPendingIntentTemplate(R.id.w_list, PendingIntent.getBroadcast(c, 0,
                new Intent(c, ShoppingWidget.class).setAction(TOGGLE), PendingIntent.FLAG_UPDATE_CURRENT | mutable));

        v.setOnClickPendingIntent(R.id.w_title, open(c, 1, new Intent(c, LauncherActivity.class)));
        v.setOnClickPendingIntent(R.id.w_empty, open(c, 1, new Intent(c, LauncherActivity.class)));
        v.setOnClickPendingIntent(R.id.w_add, open(c, 2, WidgetInputActivity.intent(c, "add")));
        v.setOnClickPendingIntent(R.id.w_cost, open(c, 3, WidgetInputActivity.intent(c, "cost")));
        return v;
    }

    private static PendingIntent open(Context c, int code, Intent in) {
        in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, code, in, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
