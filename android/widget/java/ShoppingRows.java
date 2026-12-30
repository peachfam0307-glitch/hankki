package io.github.peachfam0307_glitch.twa;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Paint;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONObject;

/** 메모지의 줄 — 장보기(안 산 것이 위) · 가계부(최근 것이 위) · 레시피(제목 한 줄 ＋ 한 줄에 두 편). */
public class ShoppingRows extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent in) {
        return new Rows(getApplicationContext(), in.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0));
    }

    static final class Rows implements RemoteViewsFactory {
        private final Context c;
        private final int widget;
        private JSONArray rows = new JSONArray();
        private boolean money, cook;
        private WidgetLook look;

        Rows(Context c, int widget) { this.c = c; this.widget = widget; }

        @Override public void onCreate() { }

        @Override
        public void onDataSetChanged() {
            look = new WidgetLook(c, widget);
            int page = ShoppingWidget.page(c, widget, look);
            money = page == 1;
            cook = page == 2;
            if (cook) {
                rows = new JSONArray();
                JSONArray all = WeekData.sections(c, ShoppingWidget.today());
                for (int i = 0; i < all.length(); i++) week(all.optJSONArray(i).optString(0), all.optJSONArray(i).optJSONArray(1));
                return;
            }
            if (money) { rows = WidgetStore.costs(c); return; }
            JSONArray all = WidgetStore.items(c), out = new JSONArray();
            for (int pass = 0; pass < 2; pass++)
                for (int i = 0; i < all.length(); i++)
                    if (all.optJSONObject(i).optBoolean("d") == (pass == 1)) out.put(all.optJSONObject(i));
            rows = out;
        }

        /** 제목 한 줄, 그 아래 두 개씩 */
        private void week(String head, JSONArray it) {
            if (it == null || it.length() == 0) return;
            rows.put(head);
            for (int i = 0; i < it.length(); i += 2) rows.put(new JSONArray().put(it.optJSONObject(i)).put(it.optJSONObject(i + 1)));
        }

        @Override public void onDestroy() { }
        @Override public int getCount() { return rows.length(); }

        @Override
        public RemoteViews getViewAt(int at) {
            if (cook) return cookRow(at);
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
                look.size(v, R.id.m_wide, 15);   // 안 보이는 「00/00」 = 날짜 칸 너비. 12/2 와 12/30 의 이름 앞 틈이 같다(창업자 2026-12-30)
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

        private RemoteViews cookRow(int at) {
            RemoteViews v = new RemoteViews(c.getPackageName(), rows.optJSONArray(at) == null ? R.layout.widget_row_week : R.layout.widget_row_food);
            JSONArray two = rows.optJSONArray(at);
            if (two == null) {
                String[] t = rows.optString(at).split(", ", 2);   // 「이번 주 재료, 꼬막」 → 굵은 제목과 색 이름표
                v.setTextViewText(R.id.k_title, t[0]);
                v.setTextViewText(R.id.k_tag, t.length > 1 ? t[1] : "");
                v.setViewVisibility(R.id.k_tag, t.length > 1 ? View.VISIBLE : View.GONE);
                v.setViewVisibility(R.id.k_gap, at > 0 ? View.VISIBLE : View.GONE);
                look.ink(v, R.id.k_title, WidgetLook.TEXT);
                look.size(v, R.id.k_title, 17);
                look.size(v, R.id.k_tag, 14);
                return v;
            }
            int[] cell = {R.id.f_c0, R.id.f_c1}, pic = {R.id.f_p0, R.id.f_p1}, name = {R.id.f_n0, R.id.f_n1};
            for (int k = 0; k < 2; k++) {
                JSONObject x = two.optJSONObject(k);
                v.setViewVisibility(cell[k], x == null ? View.INVISIBLE : View.VISIBLE);
                if (x == null) continue;
                Bitmap b = WeekData.small(c, x.optString("img"));
                v.setTextViewText(name[k], x.optString("t"));
                look.ink(v, name[k], WidgetLook.TEXT);
                look.size(v, name[k], 14);
                if (b != null) v.setImageViewBitmap(pic[k], b); else v.setImageViewResource(pic[k], R.drawable.w_gom);
                v.setOnClickFillInIntent(cell[k], new Intent().setData(ShoppingWidget.address("recipe:" + x.optString("id"))));
            }
            return v;
        }

        @Override public RemoteViews getLoadingView() { return null; }
        @Override public int getViewTypeCount() { return 4; }
        @Override public long getItemId(int at) { if (cook) return at; JSONObject x = rows.optJSONObject(at); return x == null ? at : x.optString("i").hashCode(); }
        @Override public boolean hasStableIds() { return true; }
    }
}
