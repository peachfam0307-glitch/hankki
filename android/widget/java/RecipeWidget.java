package io.github.peachfam0307_glitch.twa;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/** 이번 주 새 레시피 네 편 ＋ 찾기. 누르면 그 레시피가 열린다. */
public class RecipeWidget extends AppWidgetProvider {
    private static final int[] CELL = {R.id.f_c0, R.id.f_c1, R.id.f_c2, R.id.f_c3}, PIC = {R.id.f_p0, R.id.f_p1, R.id.f_p2, R.id.f_p3}, NAME = {R.id.f_n0, R.id.f_n1, R.id.f_n2, R.id.f_n3};

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, views(c, id));
        if (!WeekData.old(c)) return;
        PendingResult wait = goAsync();
        Context app = c.getApplicationContext();
        new Thread(() -> { try { WeekData.fetch(app); refresh(app); ShoppingWidget.refresh(app); } catch (RuntimeException ignored) { } finally { if (wait != null) wait.finish(); } }).start();
    }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { m.updateAppWidget(id, views(c, id)); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, RecipeWidget.class))) m.updateAppWidget(id, views(c, id));
    }

    static RemoteViews views(Context c, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_food);
        Bundle o = AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
        int h = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        JSONObject w = WeekData.now(c, ShoppingWidget.today());
        JSONArray it = w == null ? new JSONArray() : w.optJSONArray("items");
        int n = it == null ? 0 : Math.min(4, it.length());
        v.setTextViewText(R.id.f_title, w == null ? "이번 주 레시피" : "이번 주 재료, " + w.optString("title"));
        v.setViewVisibility(R.id.f_row1, n > 2 && (h == 0 || h >= 260) ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.f_none, n == 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.f_row0, n == 0 ? View.GONE : View.VISIBLE);
        for (int i = 0; i < 4; i++) {
            if (i >= n) { v.setViewVisibility(CELL[i], View.INVISIBLE); continue; }
            JSONObject x = it.optJSONObject(i);
            Bitmap b = WeekData.small(c, x.optString("img"));
            v.setViewVisibility(CELL[i], View.VISIBLE);
            v.setTextViewText(NAME[i], x.optString("t"));
            if (b != null) v.setImageViewBitmap(PIC[i], b); else v.setImageViewResource(PIC[i], R.drawable.w_gom);
            v.setOnClickPendingIntent(CELL[i], ShoppingWidget.page(c, 20 + i, "recipe:" + x.optString("id")));
        }
        v.setOnClickPendingIntent(R.id.f_find, ShoppingWidget.page(c, 6, "gather"));
        v.setOnClickPendingIntent(R.id.f_title, ShoppingWidget.page(c, 9, "home"));
        v.setOnClickPendingIntent(R.id.f_none, ShoppingWidget.page(c, 9, "home"));
        return v;
    }
}
