package io.github.peachfam0307_glitch.twa;

import android.content.Context;
import android.content.Intent;
import android.graphics.Paint;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/** 위젯 목록의 줄 — 안 산 것이 위, 산 것이 아래. */
public class ShoppingRows extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) { return new Rows(getApplicationContext()); }

    static final class Rows implements RemoteViewsFactory {
        private final Context c;
        private JSONArray rows = new JSONArray();

        Rows(Context c) { this.c = c; }

        @Override public void onCreate() { }

        @Override
        public void onDataSetChanged() {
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
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_row);
            JSONObject x = rows.optJSONObject(at);
            if (x == null) return v;
            boolean done = x.optBoolean("d");
            v.setTextViewText(R.id.r_name, x.optString("n"));
            v.setInt(R.id.r_name, "setPaintFlags", Paint.ANTI_ALIAS_FLAG | (done ? Paint.STRIKE_THRU_TEXT_FLAG : 0));
            v.setTextColor(R.id.r_name, c.getColor(done ? R.color.w_sub : R.color.w_text));
            v.setImageViewResource(R.id.r_box, done ? R.drawable.w_box_on : R.drawable.w_box_off);
            v.setContentDescription(R.id.r_box, done ? "샀어요" : "아직 안 샀어요");
            v.setOnClickFillInIntent(R.id.r_row, new Intent().putExtra(ShoppingWidget.ID, x.optString("i")));
            return v;
        }

        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int at) { JSONObject x = rows.optJSONObject(at); return x == null ? at : x.optString("i").hashCode(); }
        @Override public boolean hasStableIds() { return true; }
    }
}
