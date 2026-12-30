package io.github.peachfam0307_glitch.twa;

import static org.junit.Assert.*;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.net.Uri;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.RemoteViews;
import android.widget.TextView;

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

/** 장보기 위젯 시험 — 진짜 폰 대신 Robolectric 에서 돌린다. 그림은 build/widget-*.png */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 35, qualifiers = "ko-rKR-w411dp-h891dp-xxhdpi")
public class WidgetTest {
    private Context c;

    @Before public void setUp() { c = RuntimeEnvironment.getApplication(); }

    private static String list(String ack) {
        return "{\"v\":1,\"ack\":" + ack + ",\"items\":[{\"i\":\"a\",\"n\":\"돼지고기 앞다리살\"},{\"i\":\"b\",\"n\":\"대파\"},{\"i\":\"c\",\"n\":\"애호박\"},{\"i\":\"d\",\"n\":\"두부\",\"d\":true}]}";
    }

    private void open(String json) {
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent(Intent.ACTION_VIEW,
                Uri.parse("hankki-widget://list?d=" + Uri.encode(json)))).create();
    }

    @Test public void 웹이_보낸_목록이_들어온다() throws Exception {
        open(list("[]"));
        assertEquals(4, WidgetStore.items(c).length());
        assertEquals("돼지고기 앞다리살", WidgetStore.items(c).getJSONObject(0).getString("n"));
    }

    @Test public void 이상한_글은_버리고_안_죽는다() {
        open(list("[]"));
        for (String bad : new String[]{"", "{", "[]", "{\"v\":2}", "{\"v\":1}", "null"}) open(bad);
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent()).create();
        assertEquals(4, WidgetStore.items(c).length());
    }

    @Test public void 누르면_체크되고_한일이_쌓이고_받았다고_하면_지워진다() throws Exception {
        open(list("[]"));
        new ShoppingWidget().onReceive(c, new Intent(ShoppingWidget.TOGGLE).putExtra(ShoppingWidget.ID, "b"));
        assertTrue(WidgetStore.items(c).getJSONObject(1).getBoolean("d"));
        assertTrue(WidgetStore.add(c, " 우유 "));
        assertTrue(WidgetStore.cost(c, "out", 18000, "치킨"));
        JSONArray ops = WidgetStore.ops(c);
        assertEquals(3, ops.length());
        // 앱이 아직 못 받았는데 옛 목록을 다시 보내도 — 체크와 우유가 살아 있다
        open(list("[]"));
        assertTrue(WidgetStore.items(c).getJSONObject(1).getBoolean("d"));
        assertEquals(5, WidgetStore.items(c).length());
        // 받았다고 하면 그것만 지운다
        open(list("[\"" + ops.getJSONObject(0).getString("k") + "\"]"));
        assertEquals(2, WidgetStore.ops(c).length());
        new FileOutputStream("build/widget-ops.json").write(ops.toString().getBytes("UTF-8"));
    }

    @Test public void 잘못된_금액과_빈_이름은_안_적힌다() {
        assertFalse(WidgetStore.cost(c, "out", 0, ""));
        assertFalse(WidgetStore.cost(c, "out", 10000000, ""));
        assertFalse(WidgetStore.add(c, "   "));
        assertEquals(0, WidgetStore.ops(c).length());
    }

    @Test public void 앱을_열면_한일이_주소에_실린다() throws Exception {
        WidgetStore.add(c, "우유&두부 #1");
        LauncherActivity a = Robolectric.buildActivity(LauncherActivity.class, new Intent(Intent.ACTION_MAIN)).get();
        java.lang.reflect.Method m = LauncherActivity.class.getDeclaredMethod("getLaunchingUrl");
        m.setAccessible(true);
        a.getIntent().setData(Uri.parse("https://peachfam0307-glitch.github.io/hankki/"));
        Uri u = (Uri) m.invoke(a);
        assertEquals("1", u.getQueryParameter("wshell"));
        assertEquals("우유&두부 #1", new JSONArray(u.getQueryParameter("wops")).getJSONObject(0).getString("n"));
    }

    @Test public void 그림() throws Exception {
        open(list("[]"));
        int d = 3, w = 330 * d, h = 330 * d;
        FrameLayout box = new FrameLayout(c);
        ViewGroup v = (ViewGroup) new RemoteViews(c.getPackageName(), R.layout.widget_shopping).apply(c, box);
        ((TextView) v.findViewById(R.id.w_title)).setText("장보기 3");
        View list = v.findViewById(R.id.w_list);
        ViewGroup parent = (ViewGroup) list.getParent();
        int at = parent.indexOfChild(list);
        parent.removeView(list);
        v.findViewById(R.id.w_empty).setVisibility(View.GONE);
        LinearLayout rows = new LinearLayout(c);
        rows.setOrientation(LinearLayout.VERTICAL);
        ShoppingRows.Rows f = new ShoppingRows.Rows(c);
        f.onDataSetChanged();
        for (int i = 0; i < f.getCount(); i++) rows.addView(f.getViewAt(i).apply(c, rows));
        parent.addView(rows, at, new LinearLayout.LayoutParams(-1, 0, 1));
        shoot(v, w, h, "build/widget-list.png");
        View p = new RemoteViews(c.getPackageName(), R.layout.widget_preview).apply(c, box);
        shoot(p, w, h, "build/widget-preview.png");
        View e = new RemoteViews(c.getPackageName(), R.layout.widget_shopping).apply(c, box);
        shoot(e, w, h, "build/widget-empty.png");
        for (String mode : new String[]{"cost", "add"}) {
            WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, WidgetInputActivity.intent(c, mode)).setup().get();
            View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
            r.setBackgroundResource(R.drawable.w_card);
            shoot(r, w, 0, "build/widget-" + mode + ".png");
        }
    }

    private static void shoot(View v, int w, int h, String path) throws Exception {
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), h > 0 ? View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY) : View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
        v.layout(0, 0, w, v.getMeasuredHeight());
        Bitmap b = Bitmap.createBitmap(w, v.getMeasuredHeight(), Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        try (FileOutputStream o = new FileOutputStream(path)) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }
}
