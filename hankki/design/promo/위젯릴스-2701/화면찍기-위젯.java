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
        int W = 344, H = 400; WidgetLook.forTest = new int[]{344, 400};
        WidgetStore.tab(c, 7, 0);
        for (int k = 1; k <= 4; k++) { open(read("글-" + k + ".json")); shoot(filled(7), W, H, "r-buy" + k); }
        String[] typed = {"", "두", "두부"};
        for (int k = 0; k < 3; k++) {
            WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "add")).setup().get();
            put((EditText) a.findViewById(R.id.i_text), typed[k]); window(a, 0, "r-add" + k);
        }
        JSONObject j = new JSONObject(read("글-1.json"));
        j.put("days", new JSONObject().put("2027-01-13", 9000).put("2027-01-12", 32400).put("2027-01-09", 27000).put("2027-01-07", 28600).put("2027-01-05", 12000)).put("costs", new JSONArray("[{\"i\":\"p\",\"d\":\"2027-01-13\",\"n\":\"김밥\",\"w\":9000},{\"i\":\"q\",\"d\":\"2027-01-12\",\"n\":\"장보기\",\"w\":32400},{\"i\":\"r\",\"d\":\"2027-01-09\",\"n\":\"짜장면\",\"w\":27000},{\"i\":\"s\",\"d\":\"2027-01-07\",\"n\":\"장보기\",\"w\":28600},{\"i\":\"u\",\"d\":\"2027-01-05\",\"n\":\"떡볶이\",\"w\":12000}]"));
        open(j.toString());
        WidgetStore.tab(c, 7, 1);
        shoot(filled(7), W, H, "r-money1");
        for (int k = 0; k < 3; k++) {
            WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "cost")).setup().get();
            put((EditText) a.findViewById(R.id.i_text), k > 0 ? "치킨" : ""); put((EditText) a.findViewById(R.id.i_won), k > 1 ? "18000" : ""); window(a, 0, "r-cost" + k);
        }
        WidgetStore.cost(c, "out", 18000, "치킨", today);
        shoot(filled(7), W, H, "r-money2");
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(System.getenv("HANKKI_PUBLIC"), "../dist/widget/week.json")), "UTF-8")).commit();
        JSONArray s = WeekData.sections(c, today);
        for (int i = 0; i < s.length(); i++) for (int k = 0; k < s.getJSONArray(i).getJSONArray(1).length(); k++) {
            String path = s.getJSONArray(i).getJSONArray(1).getJSONObject(k).getString("img");
            java.io.File f = WeekData.file(c, path); f.getParentFile().mkdirs();
            java.nio.file.Files.copy(new java.io.File(System.getenv("HANKKI_PUBLIC"), "../dist/" + path).toPath(), f.toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        }
        WidgetStore.tab(c, 7, 2);
        shoot(filled(7), W, H, "r-food");
        
        WidgetStore.malls(c, new JSONArray("[\"kurly\",\"emart\",\"lotte\",\"naver\",\"oasis\",\"icoop\"]"));
        window(Robolectric.buildActivity(WidgetMallActivity.class).setup().get(), 0, "r-mall");
        WidgetStore.tab(c, 7, 0); open(read("글-4.json"));
        for (int k : new int[]{0, 1, 2, 4, 6}) { WidgetStore.look(c, 7, k, 100, 0); shoot(filled(7), W, H, "r-paper" + k); }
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
