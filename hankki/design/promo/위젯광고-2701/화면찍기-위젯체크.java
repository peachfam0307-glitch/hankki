package io.github.peachfam0307_glitch.twa;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.net.Uri;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.FileOutputStream;

/** 메모지 위젯 시험 — 진짜 폰 대신 Robolectric 에서 돌린다. 그림은 app/build/widget-*.png */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 34, qualifiers = "ko-rKR-w411dp-h891dp-xxhdpi")
public class ReelTest {
    private Context c;
    private String today, ym;

    @Before public void setUp() { c = RuntimeEnvironment.getApplication(); today = ShoppingWidget.today(); ym = today.substring(0, 7); }

    private String list(String ack) {
        return "{\"v\":1,\"ack\":" + ack + ",\"days\":{\"" + ym + "-02\":43500,\"" + ym + "-01\":187200},\"items\":[{\"i\":\"a\",\"n\":\"돼지고기 앞다리살\"},{\"i\":\"b\",\"n\":\"대파\"},{\"i\":\"c\",\"n\":\"애호박\"},{\"i\":\"d\",\"n\":\"감자\",\"d\":true}],"
                + "\"costs\":[{\"i\":\"x\",\"d\":\"" + ym + "-02\",\"n\":\"이마트\",\"w\":43500},{\"i\":\"y\",\"d\":\"" + ym + "-01\",\"n\":\"짜장면\",\"w\":16000}]}";
    }

    private void open(String json) {
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent(Intent.ACTION_VIEW, Uri.parse("hankki-widget://list?d=" + Uri.encode(json)))).create();
    }

    private long monthSum() { return WidgetStore.sum(c, ym + "-01", ym + "-31"); }


    private String read(String n) throws Exception { return new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(System.getenv("REEL"), n)), "UTF-8"); }
    private void put(EditText e, String s) { e.setHint(e.getHint()); e.setText(s); e.setSelection(s.length()); }

    @Test public void 릴스() throws Exception {
        WidgetLook.forTest = new int[]{344, 400}; WidgetStore.tab(c, 7, 0);
        for (int k = 0; k >= 0 && k <= 2; k++) {
            open("{\"v\":1,\"ack\":[],\"days\":{},\"costs\":[],\"items\":[{\"i\":\"a\",\"n\":\"두부\"" + (k > 0 ? ",\"d\":true" : "") + "},{\"i\":\"b\",\"n\":\"콩나물\"" + (k > 1 ? ",\"d\":true" : "") + "},{\"i\":\"c\",\"n\":\"우유\"},{\"i\":\"d\",\"n\":\"계란\"}]}");
            shoot(filled(7), 344, 400, "r-chk" + k);
        }
        for (int k = 0; k < WidgetLook.NAMES.length; k++) { WidgetStore.look(c, 7, k, 100, 0); shoot(filled(7), 344, 400, "r-paper" + k); }
        WidgetStore.look(c, 7, 0, 100, 0);
        android.app.Activity a = Robolectric.buildActivity(WidgetSetupActivity.class, new Intent().putExtra("appWidgetId", 7)).setup().get();
        ViewGroup box = a.findViewById(R.id.s_papers);
        int[][] at = {{0, 0}, {0, 3}, {0, 4}, {1, 0}, {1, 1}, {1, 2}, {1, 3}, {1, 4}};
        for (int k = 0; k < at.length; k++) { ((ViewGroup) box.getChildAt(at[k][0])).getChildAt(at[k][1]).performClick(); window(a, 0, "r-set" + k); }
        int[] o = new int[2];
        for (int k = 0; k < at.length; k++) { View e = ((ViewGroup) box.getChildAt(at[k][0])).getChildAt(at[k][1]); int x = e.getWidth() / 2, y = e.getHeight() / 3; for (View q = e; q != null && q.getId() != android.R.id.content; q = q.getParent() instanceof View ? (View) q.getParent() : null) { x += q.getLeft(); y += q.getTop(); } System.err.println("자리 " + k + " " + x + " " + y); }
        for (String n : new String[]{"전골", "미역국"}) { c.getSharedPreferences("hankki_widget", 0).edit().clear().commit(); open(read("글-" + n + ".json")); WidgetStore.tab(c, 7, 0); shoot(filled(7), 344, 400, "r-" + (n.equals("전골") ? "jeongol" : "guk")); }
    }

    private View filled(int id) {
        View v = ShoppingWidget.views(c, id).apply(c, new FrameLayout(c));
        ViewGroup p = (ViewGroup) v.findViewById(R.id.w_list).getParent();
        p.removeAllViews();
        LinearLayout rows = new LinearLayout(c);
        rows.setOrientation(LinearLayout.VERTICAL);
        ShoppingRows.Rows f = new ShoppingRows.Rows(c, id);
        f.onDataSetChanged();
        for (int i = 0; i < f.getCount(); i++) rows.addView(f.getViewAt(i).apply(c, rows));
        p.addView(rows, new FrameLayout.LayoutParams(-1, -2));
        return v;
    }

    private void window(android.app.Activity a, int h, String name) throws Exception {
        View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        r.setBackgroundResource(R.drawable.w_window);
        shoot(r, 344, h, name);
    }

    private static void shoot(View v, int w, int h, String name) throws Exception {
        v.measure(View.MeasureSpec.makeMeasureSpec(w * 3, View.MeasureSpec.EXACTLY), h > 0 ? View.MeasureSpec.makeMeasureSpec(h * 3, View.MeasureSpec.EXACTLY) : View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
        v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
        Bitmap b = Bitmap.createBitmap(v.getMeasuredWidth(), v.getMeasuredHeight(), Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        try (FileOutputStream o = new FileOutputStream("build/widget-" + name + ".png")) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }
}
// 만두전골 1798854792
