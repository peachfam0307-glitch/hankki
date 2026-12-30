package io.github.peachfam0307_glitch.twa;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Paint;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/** 메모지의 줄 — 살 것(안 산 것이 위) · 쓴 돈(최근 것이 위). */
public class ShoppingRows extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent in) {
        return new Rows(getApplicationContext(), in.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0));
    }

    static final class Rows implements RemoteViewsFactory {
        private final Context c;
        private final int widget;
        private JSONArray rows = new JSONArray();
        private boolean money;
        private WidgetLook look;

        Rows(Context c, int widget) { this.c = c; this.widget = widget; }

        @Override public void onCreate() { }

        @Override
        public void onDataSetChanged() {
            money = WidgetStore.tab(c, widget) == 1;
            look = new WidgetLook(c, widget);
            if (money) { rows = WidgetStore.costs(c); return; }
            JSONArray all = WidgetStore.items(c), out = new JSONArray();
            for (int pass = 0; pass < 2; pass++)
                for (int i = 0; i < all.length(); i++)
                    if (all.optJSONObject(i).optBoolean("d") == (pass == 1)) out.put(all.optJSONObject(i));
            rows = out;
        }

        @Override public void onDestroy() { }
        @Override public int getCount() { return rows.length(); }

        @Override
        public RemoteViews getViewAt(int at) {
            JSONObject x = rows.optJSONObject(at);
            RemoteViews v = new RemoteViews(c.getPackageName(), money ? R.layout.widget_row_money : R.layout.widget_row_buy);
            if (x == null) return v;
            if (money) {
                String d = x.optString("d");
                v.setTextViewText(R.id.m_day, d.length() == 10 ? Integer.parseInt(d.substring(5, 7)) + "/" + Integer.parseInt(d.substring(8)) : "");
                v.setTextViewText(R.id.m_name, x.optString("n"));
                v.setTextViewText(R.id.m_won, ShoppingWidget.won(x.optLong("w")));
                look.ink(v, R.id.m_day, WidgetLook.OFF);
                look.ink(v, R.id.m_name, WidgetLook.TEXT);
                look.ink(v, R.id.m_won, WidgetLook.TEXT);
                look.size(v, R.id.m_day, 15);
                look.size(v, R.id.m_name, 17);
                look.size(v, R.id.m_won, 17);
                v.setOnClickFillInIntent(R.id.m_row, new Intent().putExtra("cost", x.toString()));
                return v;
            }
            boolean done = x.optBoolean("d");
            v.setTextViewText(R.id.r_name, x.optString("n"));
            v.setInt(R.id.r_name, "setPaintFlags", Paint.ANTI_ALIAS_FLAG | (done ? Paint.STRIKE_THRU_TEXT_FLAG : 0));
            look.ink(v, R.id.r_name, done ? WidgetLook.OFF : WidgetLook.TEXT);
            look.size(v, R.id.r_name, 17);
            look.icon(v, R.id.r_box, done ? R.drawable.w_box_on : R.drawable.w_box_off, done ? R.drawable.w_box_on_night : R.drawable.w_box_off_night);
            v.setContentDescription(R.id.r_box, done ? "샀어요" : "아직 안 샀어요");
            v.setOnClickFillInIntent(R.id.r_row, new Intent().putExtra(ShoppingWidget.ID, x.optString("i")));
            return v;
        }

        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 2; }
        @Override public long getItemId(int at) { JSONObject x = rows.optJSONObject(at); return x == null ? at : x.optString("i").hashCode(); }
        @Override public boolean hasStableIds() { return true; }
    }
}
