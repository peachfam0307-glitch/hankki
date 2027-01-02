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
public class WidgetTest {
    private Context c;
    private String today, ym;

    @Before public void setUp() { WeekData.site = "http://127.0.0.1:1/"; c = RuntimeEnvironment.getApplication(); today = ShoppingWidget.today(); ym = today.substring(0, 7); }

    private String list(String ack) {
        return "{\"v\":1,\"ack\":" + ack + ",\"days\":{\"" + ym + "-02\":43500,\"" + ym + "-01\":187200},\"items\":[{\"i\":\"a\",\"n\":\"돼지고기 앞다리살\"},{\"i\":\"b\",\"n\":\"대파\"},{\"i\":\"c\",\"n\":\"애호박\"},{\"i\":\"d\",\"n\":\"감자\",\"d\":true}],"
                + "\"costs\":[{\"i\":\"x\",\"d\":\"" + ym + "-02\",\"n\":\"이마트\",\"w\":43500},{\"i\":\"y\",\"d\":\"" + ym + "-01\",\"n\":\"짜장면\",\"w\":16000}]}";
    }

    private void open(String json) {
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent(Intent.ACTION_VIEW, Uri.parse("hankki-widget://list?d=" + Uri.encode(json)))).create();
    }

    private long monthSum() { return WidgetStore.sum(c, ym + "-01", ym + "-31"); }

    @Test public void 오늘_이번주_이번달이_한_줄에_보인다() throws Exception {
        open(list("[]"));
        String day = ShoppingWidget.day(0);
        open("{\"v\":1,\"items\":[],\"days\":{\"" + day + "\":18000},\"bw\":50000,\"bm\":10000}");
        WidgetStore.tab(c, 7, 1);
        View v = ShoppingWidget.views(c, 7).apply(c, new FrameLayout(c));
        assertEquals("18,000원", ((android.widget.TextView) v.findViewById(R.id.w_s0_n)).getText().toString());
        assertEquals("32,000원 남음", ((android.widget.TextView) v.findViewById(R.id.w_s1_b)).getText().toString());
        String m = ShoppingWidget.monthFrom(day, 1), z = ShoppingWidget.last(m, 0);
        assertEquals(Integer.parseInt(m.substring(5, 7)) + ".1 ~ " + Integer.parseInt(z.substring(5, 7)) + "." + z.substring(8), ((android.widget.TextView) v.findViewById(R.id.w_s2_r)).getText().toString());
        WidgetLook.forTest = new int[]{344, 300};
        View wide = ShoppingWidget.views(c, 7).apply(c, new FrameLayout(c));
        assertEquals(View.VISIBLE, wide.findViewById(R.id.w_span).getVisibility());
        assertEquals("앱 가계부 열기", wide.findViewById(R.id.w_edit_i).getContentDescription().toString());
        assertEquals(View.GONE, wide.findViewById(R.id.w_pen).getVisibility());
        assertEquals("8,000원 더 씀", ((android.widget.TextView) v.findViewById(R.id.w_s2_b)).getText().toString());
        for (int[] q : new int[][]{{344, 340}, {344, 260}, {230, 340}}) {   // 연필이 있는 크기에서 칸이 납작해져 숫자가 사라졌다(2026-12-31)
            WidgetLook.forTest = q;
            View o = ShoppingWidget.views(c, 7).apply(c, new FrameLayout(c));
            o.measure(View.MeasureSpec.makeMeasureSpec(q[0] * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(q[1] * 3, View.MeasureSpec.EXACTLY));
            View box = o.findViewById(R.id.w_s2);
            assertTrue(q[0] + "x" + q[1], box.getMeasuredHeight() >= o.findViewById(R.id.w_s2_k).getMeasuredHeight() + o.findViewById(R.id.w_s2_n).getMeasuredHeight() + o.findViewById(R.id.w_s2_r).getMeasuredHeight() && o.findViewById(R.id.w_s2_n).getMeasuredHeight() > 30);
        }
        WidgetLook.forTest = null;
        WidgetStore.tab(c, 7, 0);
        assertEquals(View.GONE, ShoppingWidget.views(c, 7).apply(c, new FrameLayout(c)).findViewById(R.id.w_sums).getVisibility());
    }

    @Test public void 수정하기에서_산_것은_줄이_그어진다() {
        open("{\"v\":1,\"items\":[{\"i\":\"a\",\"n\":\"대파\"},{\"i\":\"b\",\"n\":\"두부\",\"d\":true}]}");
        androidx.recyclerview.widget.RecyclerView l = Robolectric.buildActivity(WidgetEditActivity.class).setup().get().findViewById(R.id.e_list);
        l.measure(View.MeasureSpec.makeMeasureSpec(1000, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1000, View.MeasureSpec.EXACTLY));
        l.layout(0, 0, 1000, 1000);
        for (int i = 0; i < 2; i++) assertEquals(i == 1, (((android.widget.TextView) l.getChildAt(i).findViewById(R.id.er_name)).getPaintFlags() & android.graphics.Paint.STRIKE_THRU_TEXT_FLAG) != 0);
    }

    @Test public void 나중에_앱에서_정한_날짜가_이긴다() throws Exception {
        String f = "{\"v\":1,\"items\":[],\"days\":{},\"ms\":%d,\"ws\":%d,\"sa\":%d,\"ack\":[]}";
        long now = System.currentTimeMillis();
        open(String.format(f, 1, 1, 0));
        assertTrue(WidgetStore.start(c, 13, 0, true, 0));
        open(String.format(f, 1, 1, now - 5000));   // 앱이 아직 모른다 → 위젯에서 정한 것이 남는다
        assertEquals(13, WidgetStore.monthStart(c));
        assertEquals(1, WidgetStore.ops(c).length());
        open(String.format(f, 25, 1, now + 5000));   // 그 뒤에 앱에서 새로 정했다 → 앱 것
        assertEquals(25, WidgetStore.monthStart(c));
        assertEquals(1, WidgetStore.weekStart(c));
        assertEquals(0, WidgetStore.ops(c).length());
    }

    @Test public void 산_것은_제자리에서_줄만_그어진다() throws Exception {
        open("{\"v\":1,\"items\":[{\"i\":\"a\",\"n\":\"대파\"},{\"i\":\"b\",\"n\":\"두부\",\"d\":true},{\"i\":\"c\",\"n\":\"우유\"}],\"ack\":[]}");
        ShoppingRows.Rows f = new ShoppingRows.Rows(c, 7);
        f.onDataSetChanged();
        String[] want = {"대파", "두부", "우유"};
        assertEquals(3, f.getCount());
        for (int i = 0; i < 3; i++) {
            android.widget.TextView t = f.getViewAt(i).apply(c, new FrameLayout(c)).findViewById(R.id.r_name);
            assertEquals(want[i], t.getText().toString());
            assertEquals(i == 1, (t.getPaintFlags() & android.graphics.Paint.STRIKE_THRU_TEXT_FLAG) != 0);
        }
    }

    @Test public void 이어지지_않은_길에_넘겼다고_하지_않는다() {
        assertFalse(WidgetLink.send(c));
    }

    /** 창업자 2026-12-31 「수정하기에도 버튼처럼 만들어줘」 — 단추가 넓어져도 어느 폭 · 글자 크기에서든 안 잘린다 */
    @Test public void 아래_단추가_어느_폭에서도_안_잘린다() throws Exception {
        open(list("[]"));
        StringBuilder bad = new StringBuilder();
        for (int size = 0; size < 3; size++) for (int tab = 0; tab < 2; tab++) for (int q = 186; q <= 420; q += 6) {
            WidgetStore.look(c, 21, 0, 100, size);
            WidgetStore.tab(c, 21, tab);
            WidgetLook.forTest = new int[]{q, 340};
            View o = ShoppingWidget.views(c, 21).apply(c, new FrameLayout(c));
            o.measure(View.MeasureSpec.makeMeasureSpec(q * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(340 * 3, View.MeasureSpec.EXACTLY));
            ViewGroup f = o.findViewById(R.id.w_foot);
            int got = f.getMeasuredWidth(), need = 0;
            for (int i = 0; i < f.getChildCount(); i++) {
                View k = f.getChildAt(i);
                if (k.getVisibility() == View.GONE || k.getId() == R.id.w_gap) continue;
                LinearLayout.LayoutParams p = (LinearLayout.LayoutParams) k.getLayoutParams();
                k.measure(p.width > 0 ? View.MeasureSpec.makeMeasureSpec(p.width, View.MeasureSpec.EXACTLY) : View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED), View.MeasureSpec.makeMeasureSpec(46 * 3, View.MeasureSpec.AT_MOST));
                need += k.getMeasuredWidth() + p.getMarginStart();
            }
            if (tab == 0 && q >= 270 && (o.findViewById(R.id.w_shop).getVisibility() != View.VISIBLE)) bad.append("\n사러가기 단추가 없다 ").append(size).append(" ").append(q);
            if (size != 1 && (q == 270 || q == 306 || q == 330 || q == 342 || q == 390)) shoot(filled(21), q, 300, "foot" + tab + size + "-" + q);
            for (int r : new int[]{R.id.w_s0_r, R.id.w_s1_r, R.id.w_s2_r, R.id.w_s1_n, R.id.w_s2_n}) {
                android.widget.TextView t = o.findViewById(r);
                if (tab == 1 && t.getLayout() != null && t.getLayout().getEllipsisCount(0) > 0) bad.append("\n칸 글자가 잘린다 ").append(size).append(" ").append(q).append(" ").append(t.getText());
            }
            if (need > got) bad.append("\n글자 ").append(size).append(tab == 0 ? " 장보기 " : " 가계부 ").append(q).append("dp: ").append((need - got) / 3).append("dp 모자람");
        }
        WidgetLook.forTest = null;
        assertEquals("", bad.toString());
    }

    /** 앱 안 「한끼 위젯」 안내 그림 = 진짜 위젯. 위젯 모양이 바뀌면 build/widget-guide-*.png 를 640x744 webp 로 줄여 hankki/src/assets/ui/widget 에 넣는다 */
    @Test public void 앱_안내_그림() throws Exception {
        String[] all = {"귤", "두부", "콩나물", "우유", "계란"};
        WidgetLook.forTest = new int[]{344, 400};
        for (int from = 0; from < 2; from++) {
            StringBuilder b = new StringBuilder();
            for (int i = from; i < 5; i++) b.append(i > from ? "," : "").append("{\"i\":\"" + i + "\",\"n\":\"" + all[i] + "\"}");
            open("{\"v\":1,\"items\":[" + b + "]}");
            WidgetStore.tab(c, 7, 0);
            shoot(filled(7), 344, 400, from == 0 ? "guide-both" : "guide-buy");
        }
        int[] won = {18000, 9000, 32400, 27000}, ago = {0, 1, 3, 8};
        String[] name = {"치킨", "김밥", "장보기", "짜장면"};
        StringBuilder d = new StringBuilder(), k = new StringBuilder();
        for (int i = 0; i < 4; i++) {
            String day = ShoppingWidget.day(-ago[i]);
            d.append(i > 0 ? "," : "").append("\"" + day + "\":" + won[i]);
            k.append(i > 0 ? "," : "").append("{\"i\":\"g" + i + "\",\"d\":\"" + day + "\",\"n\":\"" + name[i] + "\",\"w\":" + won[i] + "}");
        }
        open("{\"v\":1,\"items\":[],\"days\":{" + d + "},\"costs\":[" + k + "]}");
        WidgetStore.tab(c, 7, 1);
        shoot(filled(7), 344, 400, "guide-money");
        WidgetLook.forTest = null;
    }

    @Test public void 꾸미기_창이_화면보다_길면_밀린다() throws Exception {
        android.app.Activity a = Robolectric.buildActivity(WidgetSetupActivity.class, new Intent().putExtra("appWidgetId", 8)).setup().get();
        View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        r.measure(View.MeasureSpec.makeMeasureSpec(344 * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(480 * 3, View.MeasureSpec.AT_MOST));
        r.layout(0, 0, r.getMeasuredWidth(), r.getMeasuredHeight());
        View l = a.findViewById(R.id.s_scroll), t = a.findViewById(R.id.s_link), d = a.findViewById(R.id.s_done);
        assertTrue("밀 것이 있다", ((ViewGroup) l).getChildAt(0).getHeight() > l.getHeight() && l.getHeight() > 0);
        assertTrue("연결 글과 단추가 보인다", t.getHeight() > 0 && t.getTop() >= l.getBottom() && d.getTop() >= t.getBottom() && d.getHeight() >= 50 * 3 && d.getBottom() <= r.getMeasuredHeight());
    }

    @Test public void 키보드가_떠도_저장이_보인다() throws Exception {
        open("{\"v\":1,\"items\":[],\"days\":{},\"ms\":13,\"ws\":3,\"ack\":[]}");
        WidgetSpanActivity a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        a.findViewById(R.id.p_num).requestFocus();
        View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        for (int h : new int[]{287, 2000}) {   // 창업자 폰에서 키보드가 떴을 때 남은 높이 = 287dp
            r.measure(View.MeasureSpec.makeMeasureSpec(384 * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h * 3, View.MeasureSpec.AT_MOST));
            r.layout(0, 0, r.getMeasuredWidth(), r.getMeasuredHeight());
            View s = a.findViewById(R.id.p_save), l = a.findViewById(R.id.p_scroll);
            assertTrue(h + "dp", s.getHeight() >= 50 * 3 && s.getBottom() <= r.getMeasuredHeight() && l.getBottom() <= s.getTop());
            if (h == 287) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); r.setBackgroundResource(R.drawable.w_window); shoot(r, 384, 287, "span-key"); }
            else assertTrue("넓으면 다 보인다", l.getHeight() >= ((ViewGroup) l).getChildAt(0).getHeight());
        }
    }

    @Test public void 달과_주의_첫날이_앱과_같다() {
        assertEquals("2026-12-13", ShoppingWidget.monthFrom("2026-12-30", 13));
        assertEquals("2026-12-13", ShoppingWidget.monthFrom("2027-01-12", 13));
        assertEquals("2027-01-12", ShoppingWidget.last("2026-12-13", 0));
        assertEquals("2027-02-28", ShoppingWidget.monthFrom("2027-03-05", 28));
        assertEquals("2026-12-31", ShoppingWidget.last("2026-12-01", 0));
        assertEquals("2026-12-28", ShoppingWidget.weekFrom("2026-12-30", 1));
        assertEquals("2026-12-27", ShoppingWidget.weekFrom("2026-12-30", 0));
        assertEquals("2026-12-28", ShoppingWidget.weekFrom("2027-01-03", 1));
        assertEquals("2027-01-03", ShoppingWidget.last("2026-12-28", 2));
    }

    @Test public void 앱에서_정한_시작일로_센다() {
        open("{\"v\":1,\"items\":[],\"days\":{\"2026-12-12\":1000,\"2026-12-13\":200,\"2027-01-12\":30},\"ms\":13,\"ws\":0}");
        assertEquals(13, WidgetStore.monthStart(c));
        assertEquals(0, WidgetStore.weekStart(c));
        assertEquals(230, WidgetStore.sum(c, "2026-12-13", "2027-01-12"));
    }

    /** 앱에서 날짜로 정한 기간(창업자 2027-01-02 「본인이 간단입력으로 기간 금액정하게」) — 끝나면 같은 길이로 이어지고, 위젯에서 요일을 고르면 한 주로 */
    @Test public void 앱에서_정한_기간으로_센다() throws Exception {
        String j = "{\"v\":1,\"items\":[],\"days\":{},\"bw\":200000,\"ws\":1,\"wl\":14,\"wa\":\"2027-01-04\"}";
        open(j);
        String[][] both = {{"2027-01-04", "2027-01-04"}, {"2027-01-17", "2027-01-04"}, {"2027-01-18", "2027-01-18"}, {"2027-02-01", "2027-02-01"}, {"2027-01-03", "2026-12-21"}};
        for (String[] x : both) assertEquals(x[0], x[1], ShoppingWidget.spanFrom(c, x[0]));
        assertEquals("2주", ShoppingWidget.length(ShoppingWidget.days(c)));
        assertEquals("10일", ShoppingWidget.length(10));
        open("{\"v\":1,\"items\":[],\"wl\":61,\"wa\":\"2027-01-04\"}"); assertEquals(0, WidgetStore.own(c));
        open("{\"v\":1,\"items\":[],\"wl\":14,\"wa\":\"x\"}"); assertEquals(0, WidgetStore.own(c));
        open(j);
        WidgetSpanActivity a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        assertFalse(a.findViewById(R.id.p_mon).isSelected());
        a.findViewById(R.id.p_md).performClick();
        ((android.widget.EditText) a.findViewById(R.id.p_num)).setText("13");
        a.findViewById(R.id.p_save).performClick();
        assertEquals("달만 바꾸면 기간은 그대로", 14, WidgetStore.own(c));
        a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        a.findViewById(R.id.p_mon).performClick();
        a.findViewById(R.id.p_save).performClick();
        assertEquals(0, WidgetStore.own(c));
        open(j);   // 앱이 아직 못 받았어도 한 주 그대로
        assertEquals(0, WidgetStore.own(c));
    }

    /** 창업자 2027-01-02 「1.2일부터 13일까지 30만원만 쓰고싶다 … 위젯에서」 */
    @Test public void 위젯에서_기간과_금액을_정한다() throws Exception {
        String j = "{\"v\":1,\"items\":[],\"days\":{},\"ms\":13,\"ws\":1,\"bw\":70000}", now = ShoppingWidget.today();
        open(j);
        WidgetSpanActivity a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        assertEquals(View.GONE, a.findViewById(R.id.p_own).getVisibility());
        a.findViewById(R.id.p_rg).performClick();
        View save = a.findViewById(R.id.p_save);
        assertFalse("금액이 없으면 잠긴다", save.isEnabled());
        android.widget.EditText won = a.findViewById(R.id.p_won);
        won.setText("9999"); assertFalse(save.isEnabled());
        won.setText("300000"); assertEquals("300,000", won.getText().toString()); assertTrue(save.isEnabled());
        a.findViewById(R.id.p_to).performClick();
        android.app.DatePickerDialog p = (android.app.DatePickerDialog) org.robolectric.shadows.ShadowDialog.getLatestDialog();
        String end = ShoppingWidget.plus(now, 11);
        p.getDatePicker().updateDate(Integer.parseInt(end.substring(0, 4)), Integer.parseInt(end.substring(5, 7)) - 1, Integer.parseInt(end.substring(8)));
        p.getButton(android.content.DialogInterface.BUTTON_POSITIVE).performClick();
        org.robolectric.shadows.ShadowLooper.idleMainLooper();
        assertEquals("12일 동안 · 끝나면 저절로 이어져요", ((android.widget.TextView) a.findViewById(R.id.p_wrange)).getText().toString());
        android.widget.EditText mwon = a.findViewById(R.id.p_mwon);
        mwon.setText("9000"); assertFalse("달 금액도 만 원부터", save.isEnabled());
        mwon.setText("600000"); assertEquals("600,000", mwon.getText().toString()); assertTrue(save.isEnabled());
        window(a, 0, "span-own");
        View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        won.requestFocus();
        r.measure(View.MeasureSpec.makeMeasureSpec(384 * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(287 * 3, View.MeasureSpec.AT_MOST));
        r.layout(0, 0, r.getMeasuredWidth(), r.getMeasuredHeight());
        org.robolectric.shadows.ShadowLooper.idleMainLooper();
        assertTrue("키보드가 떠도 저장이 보인다", save.getBottom() <= r.getMeasuredHeight());
        r.setBackgroundResource(R.drawable.w_window); shoot(r, 384, 287, "span-own-key");
        save.performClick();
        assertEquals(12, WidgetStore.own(c)); assertEquals(now, WidgetStore.ownFrom(c)); assertEquals(300000, WidgetStore.budget(c, "w")); assertEquals(600000, WidgetStore.budget(c, "m"));
        open(j);   // 앱이 아직 못 받았어도 그대로
        assertEquals(600000, WidgetStore.budget(c, "m"));
        assertEquals(12, WidgetStore.own(c)); assertEquals(300000, WidgetStore.budget(c, "w"));
        a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();   // 이어서 달만 바꿔도 기간이 안 사라진다
        assertEquals("300,000", ((android.widget.EditText) a.findViewById(R.id.p_won)).getText().toString());
        a.findViewById(R.id.p_m1).performClick(); a.findViewById(R.id.p_save).performClick();
        open(j); assertEquals(1, WidgetStore.monthStart(c)); assertEquals(12, WidgetStore.own(c)); assertEquals(300000, WidgetStore.budget(c, "w"));
        a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        ((android.widget.EditText) a.findViewById(R.id.p_mwon)).setText("");
        a.findViewById(R.id.p_mon).performClick(); a.findViewById(R.id.p_save).performClick();
        assertEquals(0, WidgetStore.own(c)); assertEquals("비우면 달 금액이 없어진다", 0, WidgetStore.budget(c, "m"));
    }

    private View tile(WidgetMallActivity a, int box, int i) { return ((ViewGroup) ((ViewGroup) a.findViewById(box)).getChildAt(i / 3)).getChildAt(i % 3); }
    private WidgetMallActivity mall() { return Robolectric.buildActivity(WidgetMallActivity.class).setup().get(); }

    private String goMall(int i) {
        WidgetMallActivity a = mall();
        tile(a, R.id.l_grid, i).performClick();
        assertTrue(a.isFinishing());
        Intent in = org.robolectric.Shadows.shadowOf(a).getNextStartedActivity();
        return in.getDataString() != null ? in.getDataString() : in.getComponent().getPackageName();
    }

    @Test public void 사러가기는_정해_둔_가게로만_간다() {
        assertEquals("광고", ((android.widget.TextView) mall().findViewById(R.id.l_note)).getText().toString());
        assertEquals(WidgetMallActivity.COUPANG, goMall(0));
        for (int i = 1; i < 6; i++) assertEquals(WidgetMallActivity.MALLS[i][2], goMall(i));   // 앱이 없으면 인터넷 창
        android.content.ComponentName app = new android.content.ComponentName("com.gaeasoft.oasis", "x.Main");
        org.robolectric.shadows.ShadowPackageManager pm = org.robolectric.Shadows.shadowOf(c.getPackageManager());
        pm.addActivityIfNotPresent(app);
        android.content.IntentFilter f = new android.content.IntentFilter(Intent.ACTION_MAIN);
        f.addCategory(Intent.CATEGORY_LAUNCHER);
        PM(pm, app, f);
        assertEquals("com.gaeasoft.oasis", goMall(5));   // 깔려 있으면 앱
        open("{\"v\":1,\"items\":[],\"me\":1}");
        assertEquals("https://www.coupang.com", goMall(0));   // 창업자 폰은 보통 주소로
    }

    private static void PM(org.robolectric.shadows.ShadowPackageManager pm, android.content.ComponentName app, android.content.IntentFilter f) { pm.addIntentFilterForActivity(app, f); }

    @Test public void 단추가_온전한_크기까지만_줄어든다() throws Exception {
        android.content.res.XmlResourceParser x = c.getResources().getXml(R.xml.widget_shopping_info);
        while (x.next() != org.xmlpull.v1.XmlPullParser.START_TAG) { }
        String ns = "http://schemas.android.com/apk/res/android";
        for (String k : new String[]{"Width", "Height"}) assertEquals(x.getAttributeValue(ns, "min" + k), x.getAttributeValue(ns, "minResize" + k));   // minResize 가 min 보다 크면 폰이 무시한다
    }

    @Test public void 크롬이_없거나_대답이_없어도_앱은_한_번_켜진다() {
        int[] n = {0};
        WidgetLink.warm(Robolectric.buildActivity(WidgetEditActivity.class).setup().get(), () -> n[0]++);
        org.robolectric.shadows.ShadowLooper.idleMainLooper(2, java.util.concurrent.TimeUnit.SECONDS);
        assertEquals(1, n[0]);
        assertTrue(WidgetStore.linkText(c).endsWith("(0)"));
        WidgetStore.link(c, "4");
        assertEquals("한끼 앱과 연결됐어요", WidgetStore.linkText(c));
    }

    private static void sec(int s) { org.robolectric.shadows.ShadowLooper.idleMainLooper(s, java.util.concurrent.TimeUnit.SECONDS); }

    /** 크롬이 깔려 있지만 불러도 대답을 안 하는 폰 */
    private void silentChrome() {
        org.robolectric.shadows.ShadowPackageManager pm = org.robolectric.Shadows.shadowOf(c.getPackageManager());
        android.content.pm.PackageInfo p = new android.content.pm.PackageInfo();
        p.packageName = "com.android.chrome"; p.versionName = "150.0"; p.versionCode = 700000000;
        p.applicationInfo = new android.content.pm.ApplicationInfo(); p.applicationInfo.packageName = p.packageName; p.applicationInfo.enabled = true;
        pm.installPackage(p);
        android.content.ComponentName main = new android.content.ComponentName(p.packageName, "Main"), svc = new android.content.ComponentName(p.packageName, "Tabs");
        pm.addActivityIfNotPresent(main);
        android.content.IntentFilter web = new android.content.IntentFilter(Intent.ACTION_VIEW);
        web.addCategory(Intent.CATEGORY_BROWSABLE); web.addCategory(Intent.CATEGORY_DEFAULT); web.addDataScheme("http"); web.addDataScheme("https");
        pm.addIntentFilterForActivity(main, web);
        pm.addServiceIfNotPresent(svc);
        android.content.IntentFilter tabs = new android.content.IntentFilter("android.support.customtabs.action.CustomTabsService");
        tabs.addCategory("androidx.browser.trusted.category.TrustedWebActivities");
        pm.addIntentFilterForService(svc, tabs);
        try {   // 진짜 첫 화면과 똑같은 설정으로, 부름만 먹통인 것을 등록한다
            android.content.pm.ActivityInfo i = c.getPackageManager().getActivityInfo(new android.content.ComponentName(c, LauncherActivity.class), android.content.pm.PackageManager.GET_META_DATA);
            android.content.pm.ActivityInfo m = new android.content.pm.ActivityInfo(i); m.name = Mute.class.getName(); m.metaData = i.metaData;
            pm.addOrUpdateActivity(m);
        } catch (android.content.pm.PackageManager.NameNotFoundException e) { throw new AssertionError(e); }
    }

    /** 크롬을 부르면 「알았다」만 하고 끝내 이어 주지 않는 첫 화면 */
    public static class Mute extends LauncherActivity {
        int asked;
        @Override public boolean bindService(Intent in, android.content.ServiceConnection s, int flags) { asked++; return true; }
        @Override public void unbindService(android.content.ServiceConnection s) { }
    }

    @Test public void 크롬이_대답을_안_해도_꼬르곰_화면에_서_있지_않는다() throws Exception {
        silentChrome();
        assertEquals("com.android.chrome", com.google.androidbrowserhelper.trusted.TwaProviderPicker.pickProvider(c.getPackageManager()).provider);
        org.robolectric.android.controller.ActivityController<Mute> a = Robolectric.buildActivity(Mute.class, new Intent(Intent.ACTION_VIEW, Uri.parse("https://peachfam0307-glitch.github.io/hankki/?go=money")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)).setup();
        sec(3);
        assertFalse("아직 기다리는 중", a.get().isFinishing());
        sec(12);
        assertEquals("처음 한 번 + 다시 두 번", 3, a.get().asked);
        assertTrue("크롬 창으로 넘어갔다", a.get().isFinishing());
        Intent in = org.robolectric.Shadows.shadowOf(a.get()).getNextStartedActivity();
        assertEquals("com.android.chrome", in.getPackage());
        assertTrue(in.getDataString(), in.getDataString().startsWith("https://peachfam0307-glitch.github.io/hankki/") && in.getDataString().contains("money"));
        String box = WidgetStore.outbox(c).toString();
        assertEquals(3, box.split("stuck_retry", -1).length);
        assertEquals(2, box.split("stuck_plain", -1).length);
        assertFalse("위젯을 쓴 날로 안 친다", box.contains("day" + today));
    }

    @Test public void 안_보이는_동안은_안_세고_넘어갔으면_멈춘다() {
        android.app.Activity a = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        int[] n = {0, 0};
        boolean[] seen = {false};
        WidgetLink.guard(a, () -> seen[0], () -> n[0]++, () -> n[1]++);
        sec(30); assertEquals(0, n[0]);
        seen[0] = true; sec(5); assertEquals(1, n[0]);
        a.finish(); sec(30);
        assertEquals(1, n[0]); assertEquals(0, n[1]);
    }

    @Test public void 끊긴_동안_한_일은_앱이_물어보면_다시_넘긴다() throws Exception {
        String j = list("[]");
        open(j);
        WidgetStore.remove(c, new JSONArray("[\"a\"]"));
        String k = WidgetStore.ops(c).getJSONObject(0).getString("k");
        android.app.Application app = (android.app.Application) c.getApplicationContext();
        while (org.robolectric.Shadows.shadowOf(app).getNextStartedActivity() != null) { }
        ask(j);
        Intent in = org.robolectric.Shadows.shadowOf(app).getNextStartedActivity();
        assertEquals(LauncherActivity.class.getName(), in.getComponent().getClassName());
        assertTrue(Uri.decode(WidgetStore.url(c, in.getData()).toString()).contains(k));   // 남은 일이 앱 주소에 실린다
        assertEquals("bcd", names());
        ask(list("[\"" + k + "\"]"));   // 앱이 이미 받았으면 다시 켜지 않는다
        assertNull(org.robolectric.Shadows.shadowOf(app).getNextStartedActivity());
    }

    private void ask(String json) {
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent(Intent.ACTION_VIEW, Uri.parse("hankki-widget://list?s=1&d=" + Uri.encode(json)))).create();
    }

    @Test public void 며칠부터_셀지_위젯에서_정한다() throws Exception {
        String j = "{\"v\":1,\"items\":[],\"days\":{},\"ms\":1,\"ws\":1,\"ack\":[]}";
        open(j);
        WidgetSpanActivity a = Robolectric.buildActivity(WidgetSpanActivity.class).setup().get();
        assertTrue(a.findViewById(R.id.p_m1).isSelected() && a.findViewById(R.id.p_mon).isSelected());
        assertEquals(View.GONE, a.findViewById(R.id.p_numrow).getVisibility());
        assertEquals(View.GONE, a.findViewById(R.id.p_days).getVisibility());
        window(a, 0, "span-first");
        a.findViewById(R.id.p_md).performClick();
        android.widget.EditText num = a.findViewById(R.id.p_num);
        for (String bad : new String[]{"", "0", "29", "31"}) { num.setText(bad); assertFalse(bad, a.findViewById(R.id.p_save).isEnabled()); }
        num.setText("13");
        assertTrue(a.findViewById(R.id.p_save).isEnabled());
        a.findViewById(R.id.p_wd).performClick();
        a.findViewById(R.id.p_w0).performClick();
        window(a, 0, "span");
        a.findViewById(R.id.p_save).performClick();
        assertEquals(13, WidgetStore.monthStart(c));
        assertEquals(0, WidgetStore.weekStart(c));
        open(j);   // 앱이 아직 못 받았으면 정한 것이 남아 있다
        assertEquals(13, WidgetStore.monthStart(c));
        String k = WidgetStore.ops(c).getJSONObject(0).getString("k");
        open("{\"v\":1,\"items\":[],\"days\":{},\"ms\":13,\"ws\":0,\"ack\":[\"" + k + "\"]}");
        assertEquals(13, WidgetStore.monthStart(c));
        assertEquals(0, WidgetStore.ops(c).length());
    }

    @Test public void 가게를_빼고_더한다() throws Exception {
        WidgetMallActivity a = mall();
        a.findViewById(R.id.l_pick).performClick();
        tile(a, R.id.l_grid, 0).performClick();   // 쿠팡을 뺀다
        assertEquals(View.GONE, a.findViewById(R.id.l_note).getVisibility());   // 쿠팡이 없으면 「광고」도 없다
        tile(a, R.id.l_more, 1).performClick();   // 뺀 쿠팡 다음 = 자연드림
        assertEquals("[\"kurly\",\"emart\",\"lotte\",\"naver\",\"oasis\",\"icoop\"]", WidgetStore.malls(c).toString());
        window(a, 0, "mall-edit");
        a.findViewById(R.id.l_close).performClick();
        assertFalse(a.isFinishing());
        assertEquals("https://www.kurly.com", goMall(0));
        a = mall();
        a.findViewById(R.id.l_pick).performClick();
        for (int i = 0; i < 9; i++) tile(a, R.id.l_grid, 0).performClick();
        assertEquals(1, WidgetStore.malls(c).length());   // 하나는 남는다
        for (int i = 0; i < 12; i++) if (((ViewGroup) a.findViewById(R.id.l_more)).getChildCount() > 0) tile(a, R.id.l_more, 0).performClick();
        assertEquals(9, WidgetStore.malls(c).length());
    }

    private String names() throws Exception {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < WidgetStore.items(c).length(); i++) s.append(WidgetStore.items(c).getJSONObject(i).getString("i"));
        return s.toString();
    }

    @Test public void 인터넷을_쓸_수_있다() throws Exception {
        String[] have = c.getPackageManager().getPackageInfo(c.getPackageName(), android.content.pm.PackageManager.GET_PERMISSIONS).requestedPermissions;
        assertTrue(java.util.Arrays.asList(have).contains(android.Manifest.permission.INTERNET));
    }

    @Test public void 웹이_보낸_것이_들어온다() throws Exception {
        open(list("[]"));
        assertEquals("abcd", names());
        assertEquals(2, WidgetStore.costs(c).length());
        assertEquals(230700, monthSum());
    }

    @Test public void 달이_바뀌면_지난달_합계를_이번달이라고_하지_않는다() { open(list("[]")); assertEquals(0, WidgetStore.sum(c, "2099-01-01", "2099-01-31")); }

    @Test public void 이상한_글은_버리고_안_죽는다() throws Exception {
        open(list("[]"));
        for (String bad : new String[]{"", "{", "[]", "{\"v\":2}", "{\"v\":1}", "null", "{\"v\":1,\"items\":5}"}) open(bad);
        Robolectric.buildActivity(WidgetReceiveActivity.class, new Intent()).create();
        assertEquals("abcd", names());
    }

    @Test public void 체크와_추가와_쓴돈이_바로_보이고_쌓인다() throws Exception {
        open(list("[]"));
        new ShoppingWidget().onReceive(c, new Intent(ShoppingWidget.TOGGLE).putExtra(ShoppingWidget.ID, "b"));
        assertTrue(WidgetStore.items(c).getJSONObject(1).getBoolean("d"));
        assertTrue(WidgetStore.add(c, " 우유 "));
        assertTrue(WidgetStore.cost(c, "out", 18000, "치킨", today));
        assertEquals("치킨", WidgetStore.costs(c).getJSONObject(today.endsWith("-01") ? 1 : 0).getString("n"));   // 매달 1일엔 예시의 「2일」이 더 늦은 날이라 위에 온다
        assertEquals(248700, monthSum());
        JSONArray ops = WidgetStore.ops(c);
        assertEquals(3, ops.length());
        open(list("[]"));   // 앱이 아직 못 받았는데 옛 목록이 와도 방금 한 것이 살아 있다
        assertTrue(WidgetStore.items(c).getJSONObject(1).getBoolean("d"));
        assertEquals(5, WidgetStore.items(c).length());
        assertEquals(3, WidgetStore.costs(c).length());
        assertEquals(248700, monthSum());
        open(list("[\"" + ops.getJSONObject(0).getString("k") + "\"]"));   // 받았다고 한 것만 지운다
        assertEquals(2, WidgetStore.ops(c).length());
    }

    @Test public void 지우고_순서를_바꾼다() throws Exception {
        open(list("[]"));
        WidgetEditActivity a = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        a.move(2, 0);
        a.remove(1);
        assertEquals("abcd", names());   // 「완료」 전엔 안 바뀐다
        a.save();
        assertEquals("cbd", names());
        a = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        a.findViewById(R.id.e_clear).performClick();
        a.save();
        assertEquals("cb", names());
        a = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        a.findViewById(R.id.e_pick).performClick();
        assertEquals(2, a.rows.size());   // 안 고르면 아무것도 안 지운다
        a.pick(0);
        a.pick(1);
        a.pick(1);
        assertEquals("1개 지우기", ((android.widget.TextView) a.findViewById(R.id.e_pick)).getText().toString());
        a.findViewById(R.id.e_pick).performClick();
        assertEquals(1, a.rows.size());
        assertEquals("b", a.rows.get(0).optString("i"));
        assertEquals("선택 지우기", ((android.widget.TextView) a.findViewById(R.id.e_pick)).getText().toString());
        a = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        a.findViewById(R.id.e_all).performClick();
        assertEquals("cb", names());   // 누르기만 하고 닫으면 그대로
        a.findViewById(R.id.e_done).performClick();
        assertEquals("", names());
    }

    @Test public void 적기_창으로_적는다() throws Exception {
        WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "cost")).setup().get();
        a.findViewById(R.id.i_save).performClick();
        assertEquals(0, WidgetStore.ops(c).length());   // 금액이 없으면 안 적힌다
        ((EditText) a.findViewById(R.id.i_won)).setText("18000");
        a.findViewById(R.id.i_save).performClick();
        JSONObject x = WidgetStore.costs(c).getJSONObject(0);
        assertEquals("배달", x.getString("n"));
        assertEquals(today, x.getString("d"));
        a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "cost")).setup().get();
        ((EditText) a.findViewById(R.id.i_won)).setText("9000");
        a.findViewById(R.id.i_d2).performClick();   // 그저께
        assertTrue(a.findViewById(R.id.i_d2).isSelected());
        assertFalse(a.findViewById(R.id.i_d0).isSelected());
        a.findViewById(R.id.i_save).performClick();
        assertTrue(WidgetStore.costs(c).toString().contains(ShoppingWidget.day(-2)));
        a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "add")).setup().get();
        ((EditText) a.findViewById(R.id.i_text)).setText("우유");
        a.findViewById(R.id.i_save).performClick();
        assertEquals("우유", WidgetStore.items(c).getJSONObject(0).getString("n"));
    }

    @Test public void 적어_둔_글자를_고친다() throws Exception {
        open(list("[]"));
        WidgetEditActivity e = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        e.move(1, 0);   // 대파를 맨 위로 — 아직 「완료」 전
        e.rename(0);
        Intent go = org.robolectric.Shadows.shadowOf(e).getNextStartedActivityForResult().intent;
        WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, go).setup().get();
        assertEquals("대파", ((EditText) a.findViewById(R.id.i_text)).getText().toString());
        assertEquals("고치기", ((android.widget.TextView) a.findViewById(R.id.i_save)).getText().toString());
        ((EditText) a.findViewById(R.id.i_text)).setText("  ");
        a.findViewById(R.id.i_save).performClick();
        assertEquals(0, WidgetStore.ops(c).length());   // 빈 글자로는 안 바뀐다
        ((EditText) a.findViewById(R.id.i_text)).setText("대파 2단");
        a.findViewById(R.id.i_save).performClick();
        assertEquals("대파 2단", WidgetStore.items(c).getJSONObject(1).getString("n"));
        e.onActivityResult(1, org.robolectric.Shadows.shadowOf(a).getResultCode(), org.robolectric.Shadows.shadowOf(a).getResultIntent());
        assertEquals("대파 2단", e.rows.get(0).optString("n"));   // 옮기던 것도 그대로
        WidgetStore.rename(c, "b", "대파 3단");
        assertEquals(1, WidgetStore.ops(c).length());   // 연달아 고치면 마지막 것만
        open(list("[]"));
        assertEquals("대파 3단", WidgetStore.items(c).getJSONObject(1).getString("n"));   // 앱이 아직 못 받았으면 남는다
        WidgetStore.toggle(c, "d");
        WidgetStore.rename(c, "d", "감자 큰 것");
        assertEquals(3, WidgetStore.ops(c).length());   // 체크와 섞이지 않는다
    }

    @Test public void 키보드가_떠도_아래_단추가_보인다() throws Exception {
        for (Class<? extends android.app.Activity> k : java.util.Arrays.asList(WidgetInputActivity.class, WidgetSpanActivity.class)) {
            android.app.Activity a = Robolectric.buildActivity(k, new Intent().putExtra("mode", "cost")).setup().get();
            View r = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0), save = a.findViewById(k == WidgetInputActivity.class ? R.id.i_save : R.id.p_save);
            assertEquals(android.view.Gravity.TOP, a.getWindow().getAttributes().gravity & android.view.Gravity.VERTICAL_GRAVITY_MASK);
            int own = r.getPaddingBottom(), ime = 900;
            r.dispatchApplyWindowInsets(new android.view.WindowInsets.Builder().setInsets(android.view.WindowInsets.Type.ime(), android.graphics.Insets.of(0, 0, 0, ime)).build());
            assertEquals(own + ime, r.getPaddingBottom());
            for (int h : new int[]{1700, 1500}) {   // 키보드까지 친 높이 — 폰 화면이 작을수록 빡빡하다
                r.measure(View.MeasureSpec.makeMeasureSpec(344 * 3, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.AT_MOST));
                r.layout(0, 0, r.getMeasuredWidth(), r.getMeasuredHeight());
                int[] at = new int[2], top = new int[2]; save.getLocationInWindow(at); r.getLocationInWindow(top);
                assertTrue(k.getSimpleName() + " " + h, at[1] - top[1] + save.getHeight() <= h - ime && save.getHeight() > 120);
            }
            r.dispatchApplyWindowInsets(new android.view.WindowInsets.Builder().build());
            assertEquals(own, r.getPaddingBottom());   // 키보드가 내려가면 제자리
        }
    }

    @Test public void 쓴돈을_고치고_지운다() throws Exception {
        open(list("[]"));
        WidgetInputActivity a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "cost").putExtra("cost", WidgetStore.costs(c).getJSONObject(0).toString())).setup().get();
        assertEquals("43500", ((EditText) a.findViewById(R.id.i_won)).getText().toString());
        ((EditText) a.findViewById(R.id.i_won)).setText("40000");
        a.findViewById(R.id.i_save).performClick();
        assertEquals(2, WidgetStore.costs(c).length());
        assertEquals(227200, monthSum());
        a = Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", "cost").putExtra("cost", WidgetStore.costs(c).getJSONObject(0).toString())).setup().get();
        a.findViewById(R.id.i_cancel).performClick();
        assertEquals(1, WidgetStore.costs(c).length());
        assertEquals(187200, monthSum());
        assertEquals("costdel", WidgetStore.ops(c).getJSONObject(1).getString("t"));
    }

    @Test public void 이번주는_시작한_것중_제일_늦은_주() throws Exception {
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", "{\"v\":1,\"weeks\":[{\"from\":\"2026-12-28\",\"title\":\"꼬막\"},{\"from\":\"2027-01-04\",\"title\":\"매생이\"}]}").commit();
        assertEquals("꼬막", WeekData.now(c, "2027-01-03").getString("title"));
        assertEquals("매생이", WeekData.now(c, "2027-01-04").getString("title"));
        assertNull(WeekData.now(c, "2026-12-27"));
    }

    /** 작은 가짜 사이트 — broken 에 든 것은 못 준다. 달라고 한 주소를 asked 에 적는다 */
    private java.net.ServerSocket site(java.util.Map<String, byte[]> files, java.util.Set<String> broken, java.util.List<String> asked) throws Exception {
        java.net.ServerSocket s = new java.net.ServerSocket(0);
        new Thread(() -> {
            while (!s.isClosed()) try (java.net.Socket k = s.accept()) {
                java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(k.getInputStream()));
                String p = r.readLine().split(" ")[1].substring(1);
                while (!r.readLine().isEmpty()) { }
                asked.add(p);
                byte[] b = broken.contains(p) ? null : files.get(p);
                k.getOutputStream().write(((b == null ? "HTTP/1.1 503 X\r\nContent-Length: 0" : "HTTP/1.1 200 OK\r\nContent-Length: " + b.length) + "\r\nConnection: close\r\n\r\n").getBytes());
                if (b != null) k.getOutputStream().write(b);
                k.getOutputStream().flush();
            } catch (Exception ignored) { }
        }).start();
        WeekData.site = "http://127.0.0.1:" + s.getLocalPort() + "/";
        return s;
    }

    /** 2027-01-01 창업자 「가끔 이렇게보여」 — 날이 바뀌어 새 레시피가 뜨면 네 칸이 다 꼬르곰이었다 */
    @Test public void 새_레시피_그림은_바뀌기_전에_받아_두고_빠지면_다시_받는다() throws Exception {
        java.io.ByteArrayOutputStream png = new java.io.ByteArrayOutputStream();
        Bitmap.createBitmap(4, 4, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.PNG, 100, png);
        JSONObject r = new JSONObject();
        java.util.Map<String, byte[]> files = new java.util.HashMap<>();
        for (String k : new String[]{"a", "b", "z"}) { r.put(k, new JSONArray().put(k).put("ev/" + k + ".webp")); files.put("ev/" + k + ".webp", png.toByteArray()); }
        JSONArray days = new JSONArray();
        String[] id = {"a", "b", "z"};
        int[] when = {0, 3, 9};
        for (int i = 0; i < 3; i++) days.put(new JSONObject().put("from", ShoppingWidget.plus(today, when[i])).put("s", new JSONArray().put(new JSONArray().put("이번 주 레시피").put(new JSONArray().put(id[i])))));
        files.put("widget/week.json", new JSONObject().put("v", 1).put("weeks", new JSONArray()).put("days", days).put("r", r).toString().getBytes("UTF-8"));
        java.util.Set<String> broken = java.util.Collections.synchronizedSet(new java.util.HashSet<>(java.util.Collections.singleton("ev/b.webp")));
        java.util.List<String> asked = java.util.Collections.synchronizedList(new java.util.ArrayList<>());
        android.content.SharedPreferences p = c.getSharedPreferences("hankki_week", 0);
        try (java.net.ServerSocket s = site(files, broken, asked)) {
            assertTrue(WeekData.need(c));
            WeekData.fetch(c, () -> { });
            assertTrue("오늘 것", WeekData.file(c, "ev/a.webp").exists());
            assertFalse("사흘 뒤 것 — 이번엔 못 받음", WeekData.file(c, "ev/b.webp").exists());
            assertFalse("아흐레 뒤 것은 아직", asked.contains("ev/z.webp"));
            p.edit().putLong("try", System.currentTimeMillis()).commit();
            assertFalse("10분 안에는 또 안 묻는다", WeekData.need(c));
            p.edit().putLong("try", System.currentTimeMillis() - 11 * 60000L).commit();
            assertFalse(WeekData.old(c));
            assertTrue("하루가 안 지나도 빠진 그림이 있으면 간다", WeekData.need(c));
            broken.clear(); asked.clear();
            java.util.concurrent.CountDownLatch end = new java.util.concurrent.CountDownLatch(1);
            assertTrue(WeekData.go(c, end::countDown));
            assertFalse("같이 두 번 가지 않는다", WeekData.go(c, () -> { }));
            assertTrue(end.await(20, java.util.concurrent.TimeUnit.SECONDS));
            assertTrue("사흘 뒤 것도 미리 있다", WeekData.file(c, "ev/b.webp").exists());
            assertEquals("빠진 것만 다시 받는다", java.util.Collections.singletonList("ev/b.webp"), asked);
            p.edit().putLong("try", 0).commit();
            assertFalse("다 있으면 안 간다", WeekData.need(c));
        }
    }

    @Test public void 지난_주_그림은_지우고_이번_주_것은_남긴다() throws Exception {
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", new JSONObject("{\"v\":1,\"weeks\":[{\"from\":\"2026-12-28\",\"items\":[{\"img\":\"ev/xmas/new.webp\"}]}]}").toString()).commit();
        java.io.File now = WeekData.file(c, "ev/xmas/new.webp"), old = WeekData.file(c, "ev/xmas/old.webp");
        now.getParentFile().mkdirs(); now.createNewFile(); old.createNewFile();
        WeekData.sweep(c);
        assertTrue(now.exists()); assertFalse(old.exists());
    }

    @Test public void 가득_차면_버리지_않고_알린다() {
        for (int i = 0; i < WidgetStore.MAX_OPS; i++) assertTrue(WidgetStore.add(c, "재료" + i));
        assertFalse(WidgetStore.add(c, "하나 더"));
    }

    @Test public void 앱을_열면_한일이_주소에_실린다() throws Exception {
        WidgetStore.add(c, "우유&두부 #1");
        Uri u = WidgetStore.url(c, Uri.parse(ShoppingWidget.HOME + "?go=gather"));
        assertEquals("https://example.com/", WidgetStore.url(c, Uri.parse("https://example.com/")).toString());
        assertNull(u.getQuery());   // 서버로 가는 자리에는 아무것도 안 붙는다
        Uri f = Uri.parse("x://x?" + u.getEncodedFragment());
        assertEquals("1", f.getQueryParameter("wshell"));
        assertEquals("0", f.getQueryParameter("w"));
        assertEquals("gather", f.getQueryParameter("go"));
        assertEquals("우유&두부 #1", new JSONArray(f.getQueryParameter("wops")).getJSONObject(0).getString("n"));
    }

    /** 얼마나 쓰나 — 누를 때마다 한 줄 · 쓴 날은 하루 한 줄 · 앱이 받았다면 비운다 · 글자와 금액은 없다 */
    @Test public void 쓴_횟수가_쌓여서_앱으로_간다() throws Exception {
        open(list("[]"));
        for (int i = 0; i < 3; i++) new ShoppingWidget().onReceive(c, new Intent(ShoppingWidget.TAB).putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, 1).putExtra("tab", 1));
        WidgetStore.used(c, "mall_coupang");
        WidgetStore.add(c, "비밀재료");
        JSONArray u = new JSONArray(c.getSharedPreferences("hankki_widget", 0).getString("uses", "[]"));
        int day = 0, mall = 0, turn = 0;
        JSONArray ack = new JSONArray();
        for (int i = 0; i < u.length(); i++) {
            JSONObject o = u.getJSONObject(i);
            ack.put(o.getString("k"));
            if (o.getString("i").equals("day")) { day++; assertEquals("day" + today, o.getString("k")); }
            if (o.getString("i").equals("mall_coupang")) mall++;
            if (o.getString("i").startsWith("turn_")) turn++;
            assertEquals(3, o.length());
        }
        assertEquals(1, day); assertEquals(1, mall); assertEquals(3, turn);
        assertFalse(u.toString().contains("비밀재료"));
        assertEquals(1, WidgetStore.ops(c).length());   // 진짜 한 일과 섞이지 않는다
        Uri f = Uri.parse("x://x?" + WidgetStore.url(c, Uri.parse(ShoppingWidget.HOME)).getEncodedFragment());
        assertEquals(6, new JSONArray(f.getQueryParameter("wops")).length());
        open(list(ack.toString()));
        assertEquals("[]", c.getSharedPreferences("hankki_widget", 0).getString("uses", ""));
        for (int i = 0; i < 90; i++) WidgetStore.used(c, "look");
        assertEquals(60, new JSONArray(c.getSharedPreferences("hankki_widget", 0).getString("uses", "[]")).length());
    }

    @Test public void 앱이_받아_간_것은_가득_차면_비운다() throws Exception {
        for (int i = 0; i < WidgetStore.MAX_OPS; i++) assertTrue(WidgetStore.add(c, "재료" + i));
        assertFalse(WidgetStore.add(c, "막힘"));
        WidgetStore.url(c, Uri.parse(ShoppingWidget.HOME));
        assertFalse(WidgetStore.add(c, "아직 안 떴다"));
        WidgetStore.arrived(c);
        assertTrue(WidgetStore.add(c, "이제 된다"));
        assertEquals(WidgetStore.MAX_OPS, WidgetStore.ops(c).length());
        assertEquals("이제 된다", WidgetStore.ops(c).getJSONObject(WidgetStore.MAX_OPS - 1).getString("n"));
    }

    @Test public void 껐다_켰다_해도_하나만_남는다() throws Exception {
        open(list("[]"));
        for (int i = 0; i < 7; i++) assertTrue(WidgetStore.toggle(c, "a"));
        assertEquals(1, WidgetStore.ops(c).length());
        assertTrue(WidgetStore.ops(c).getJSONObject(0).getBoolean("d"));
    }

    @Test public void 순서를_여러_번_바꿔도_하나만_남는다() throws Exception {
        open(list("[]"));
        for (int i = 0; i < 5; i++) WidgetStore.order(c, new JSONArray("[\"d\",\"a\"]"));
        assertEquals(1, WidgetStore.ops(c).length());
        assertEquals("dabc", names());
    }

    /** 이달의 테마 — 장마다 다른 그림, 레시피 그림이 없으면 가계부 것을 쓴다 (창업자 2027-01-02 「토끼 각각 다르게」) */
    @Test public void 테마장마다() throws Exception {
        open(list("[]"));
        WidgetStore.cost(c, "out", 18000, "치킨", today);
        String[] im = {"muchim", "bibimbap-paik", "jjim-buchu", "minari-jeon"}, nm = {"꼬막무침", "백종원 꼬막비빔밥", "꼬막찜 부추양념장", "꼬막미나리전"};
        JSONArray it = new JSONArray();
        java.io.File pub = new java.io.File(System.getenv("HANKKI_PUBLIC"));
        for (int i = 0; i < 4; i++) {
            String path = "ev/xmas/basic-kkomak-" + im[i] + ".webp";
            put(new java.io.File(pub, path), path);
            it.put(new JSONObject().put("id", "basic-kkomak-" + im[i]).put("t", nm[i]).put("img", path));
        }
        JSONObject t = new JSONObject().put("from", "2026-01-01").put("img", "widget/a.webp").put("img1", "widget/b.webp").put("base", "#FDF9F8");
        JSONObject w = new JSONObject().put("v", 1).put("themes", new JSONArray().put(t)).put("weeks", new JSONArray().put(new JSONObject().put("from", "2026-01-01").put("title", "꼬막").put("items", it)));
        java.io.File dir = new java.io.File(pub, "../design/가게줄시안-2701/봄종이");
        put(new java.io.File(dir, "widget-spring.webp"), "widget/a.webp"); put(new java.io.File(dir, "widget-spring1.webp"), "widget/b.webp");
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", w.toString()).commit();
        assertEquals("widget_b.webp", WeekData.themeFile(c, 2).getName());
        t.put("img2", "widget/c.webp");
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", w.toString()).commit();
        assertTrue(WeekData.wanted(c, ShoppingWidget.today()).contains("widget/c.webp"));
        put(new java.io.File(dir, "widget-spring2.webp"), "widget/c.webp");
        String[] want = {"widget_a.webp", "widget_b.webp", "widget_c.webp"};
        for (int k = 0; k < 3; k++) {
            assertEquals(want[k], WeekData.themeFile(c, k).getName());
            WidgetStore.look(c, 7, 4, 100, 0); WidgetStore.tab(c, 7, k);
            shoot(filled(7), 344, 300, "spring" + k);
        }
        WidgetStore.tab(c, 7, 1); WidgetLook.forTest = new int[]{344, 200}; shoot(filled(7), 344, 200, "spring-flat"); WidgetLook.forTest = null;
    }

    private void put(java.io.File src, String path) throws Exception {
        java.io.File f = WeekData.file(c, path); f.getParentFile().mkdirs();
        java.nio.file.Files.copy(src.toPath(), f.toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
    }

    @Test public void 그림() throws Exception {
        open(list("[]"));
        WidgetStore.cost(c, "out", 18000, "치킨", today);
        for (int tab = 0; tab < 2; tab++) {
            WidgetStore.tab(c, 7, tab);
            shoot(filled(7), 344, 300, tab == 0 ? "buy" : "money");
        }
        c.getSharedPreferences("hankki_widget", 0).edit().putLong("budgetw", 100000).putLong("budgetm", 400000).commit();
        WidgetStore.tab(c, 7, 1);
        shoot(filled(7), 344, 300, "money-budget");
        c.getSharedPreferences("hankki_widget", 0).edit().putInt("size7", 2).commit();
        shoot(filled(7), 344, 400, "money-big");
        c.getSharedPreferences("hankki_widget", 0).edit().remove("size7").commit();
        WidgetLook.forTest = new int[]{180, 230};
        shoot(filled(7), 180, 230, "money-small");
        WidgetLook.forTest = null;
        WidgetStore.tab(c, 7, 0);
        for (int k = 0; k < WidgetLook.NAMES.length; k++) { WidgetStore.look(c, 7, k, 100, 0); shoot(filled(7), 344, 300, "paper" + k); }
        WidgetStore.look(c, 7, 5, 60, 0);
        shoot(filled(7), 344, 300, "clear");
        WidgetStore.look(c, 7, 0, 100, 2);
        shoot(filled(7), 344, 340, "big");
        WidgetStore.look(c, 7, 0, 100, 0);
        for (int tab = 0; tab < 2; tab++) {   // 폰에서 줄일 수 있는 제일 작은 크기(widget_shopping_info.xml)
            WidgetStore.tab(c, 7, tab);
            WidgetLook.forTest = new int[]{270, 230};
            shoot(filled(7), 270, 230, "min" + tab);
            WidgetLook.forTest = new int[]{372, 760};   // 한 페이지를 다 쓸 때
            shoot(filled(7), 372, 760, "full" + tab);
        }
        WidgetStore.tab(c, 7, 0);
        WidgetLook.forTest = new int[]{180, 190};
        shoot(filled(7), 180, 190, "small");
        WidgetLook.forTest = new int[]{240, 160};
        shoot(filled(7), 240, 160, "flat");
        WidgetLook.forTest = null;
        String[] im = {"muchim", "bibimbap-paik", "jjim-buchu", "minari-jeon"}, nm = {"꼬막무침", "백종원 꼬막비빔밥", "꼬막찜 부추양념장", "꼬막미나리전"};
        JSONArray it = new JSONArray();
        for (int i = 0; i < 4; i++) {
            String path = "ev/xmas/basic-kkomak-" + im[i] + ".webp";
            java.io.File f = WeekData.file(c, path), src = new java.io.File(System.getenv("HANKKI_PUBLIC"), path);
            f.getParentFile().mkdirs();
            if (src.exists()) java.nio.file.Files.copy(src.toPath(), f.toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            it.put(new JSONObject().put("id", "basic-kkomak-" + im[i]).put("t", nm[i]).put("img", path));
        }
        WidgetStore.tab(c, 9, 2);
        shoot(ShoppingWidget.views(c, 9).apply(c, new FrameLayout(c)), 344, 300, "food-empty");
        c.getSharedPreferences("hankki_week", 0).edit().putString("week", new JSONObject().put("v", 1).put("weeks", new JSONArray().put(new JSONObject().put("from", "2026-01-01").put("title", "꼬막").put("items", it))).toString()).commit();
        shoot(filled(9), 344, 300, "food");
        java.io.File real = new java.io.File(System.getenv("HANKKI_PUBLIC"), "../dist/widget/week.json");
        if (real.exists()) {   // 진짜 파일로 — 덩이 넷이 차례로
            String j = new String(java.nio.file.Files.readAllBytes(real.toPath()), "UTF-8");
            c.getSharedPreferences("hankki_week", 0).edit().putString("week", j).commit();
            JSONArray s = WeekData.sections(c, "2026-12-30");
            assertEquals(4, s.length());
            for (int i = 0; i < 4; i++) for (int k = 0; k < s.getJSONArray(i).getJSONArray(1).length(); k++) {
                String path = s.getJSONArray(i).getJSONArray(1).getJSONObject(k).getString("img");
                java.io.File src = new java.io.File(System.getenv("HANKKI_PUBLIC"), "../dist/" + path);
                assertTrue(path, src.exists());
                java.nio.file.Files.copy(src.toPath(), WeekData.file(c, path).toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }
            WidgetLook.forTest = new int[]{372, 760};
            shoot(filled(9), 372, 760, "full3");
            WidgetLook.forTest = new int[]{344, 300};
            shoot(filled(9), 344, 300, "food4");
            WidgetLook.forTest = null;
        }
        WidgetStore.look(c, 9, 3, 100, 0);
        shoot(filled(9), 344, 300, "food-dark");
        WidgetStore.look(c, 9, 0, 100, 0);
        WidgetLook.forTest = new int[]{372, 760};
        shoot(filled(9), 372, 760, "full2");
        WidgetLook.forTest = new int[]{180, 190};
        shoot(filled(9), 180, 190, "food-small");
        WidgetLook.forTest = new int[]{300, 160};
        shoot(filled(9), 300, 160, "food-flat");
        WidgetLook.forTest = new int[]{240, 160};
        assertEquals(0, ShoppingWidget.page(c, 9, new WidgetLook(c, 9)));   // 납작하고 좁으면 장보기
        WidgetLook.forTest = null;
        window(Robolectric.buildActivity(WidgetSetupActivity.class, new Intent().putExtra("appWidgetId", 8)).setup().get(), 0, "setup");
        shoot(new RemoteViews(c.getPackageName(), R.layout.widget_memo_preview).apply(c, new FrameLayout(c)), 344, 300, "preview");
        for (String mode : new String[]{"cost", "add"}) window(Robolectric.buildActivity(WidgetInputActivity.class, new Intent().putExtra("mode", mode)).setup().get(), 0, mode);
        WidgetEditActivity e = Robolectric.buildActivity(WidgetEditActivity.class).setup().get();
        e.pick(0);
        e.pick(2);
        ((androidx.recyclerview.widget.RecyclerView) e.findViewById(R.id.e_list)).getAdapter().notifyDataSetChanged();
        window(e, 440, "edit");
        window(Robolectric.buildActivity(WidgetMallActivity.class).setup().get(), 0, "mall");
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
