package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * 위젯의 「사러가기」 — 어디로 갈지 고르는 작은 창. 「가게 바꾸기」로 빼고 더한다(폰 안에만 적힌다).
 *  ⛔ 쿠팡이 보이는 동안은 «수수료를 받는다»는 문장도 꼭 보여야 한다(파트너스 가이드 48쪽) — 그래서 위젯에서 바로 안 열고 이 창을 거친다.
 *  ⛔ 가게 주소는 여기 적힌 것과 «이 창에서 직접 적은 것»만 쓴다 — 밖에서 받은 주소를 열지 않는다.
 *  가게 앱이 깔려 있으면 앱 첫 화면, 없으면 인터넷 창. 앱 이름(꾸러미)은 붙이기.py 의 queries 에도 같이 적는다.
 */
public class WidgetMallActivity extends Activity {
    static final String COUPANG = "https://link.coupang.com/a/g8XUHyeW96";   // 우리 수익 링크(창업자가 준 것 2026-09-18)
    static final int MAX = 9, BASIC = 6;   // 앞 여섯 = 처음 보이는 가게(창업자 2026-12-30)
    static final String[][] MALLS = {
            {"coupang", "쿠팡", "https://www.coupang.com", "com.coupang.mobile"}, {"kurly", "컬리", "https://www.kurly.com", "com.dbs.kurly.m2"},
            {"emart", "이마트몰", "https://emart.ssg.com", "kr.co.emart.emartmall"}, {"lotte", "롯데마트", "https://lottemartzetta.com", "com.osp.lotte.mobile"},
            {"naver", "네이버쇼핑", "https://shopping.naver.com", ""}, {"oasis", "오아시스", "https://m.oasis.co.kr", "com.gaeasoft.oasis"},
            {"icoop", "자연드림", "https://icoop.or.kr/coopmall/shopMain.phtm", "com.naturaldream.app"}, {"hansalim", "한살림", "https://shop.hansalim.or.kr", "kr.or.hansalim.shop"},
            {"ssg", "SSG닷컴", "https://www.ssg.com", "kr.co.ssg"}, {"choroc", "초록마을", "https://www.choroc.com", "com.choroc.mgreen.app"},
            {"costco", "코스트코", "https://www.costco.co.kr", ""}, {"st11", "11번가", "https://www.11st.co.kr", "com.elevenst"}, {"gmarket", "G마켓", "https://m.gmarket.co.kr", "com.ebay.kr.gmarket"}};
    private static final int[] PIC = {R.drawable.m_coupang, R.drawable.m_kurly, R.drawable.m_emart, R.drawable.m_lotte, R.drawable.m_naver, R.drawable.m_oasis,
            R.drawable.m_icoop, R.drawable.m_hansalim, R.drawable.m_ssg, R.drawable.m_choroc, R.drawable.m_costco, R.drawable.m_st11, R.drawable.m_gmarket};
    private static final int[] BACK = {R.drawable.m_bg0, R.drawable.m_bg1, R.drawable.m_bg2, R.drawable.m_bg2, R.drawable.m_bg3, R.drawable.m_bg0, R.drawable.m_bg1, R.drawable.m_bg2, R.drawable.m_bg3};
    private JSONArray mine;   // 고른 가게 — 정해 둔 것은 열쇠 글자, 직접 적은 것은 {n:이름, u:주소}
    private boolean editing;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_mall);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        mine = WidgetStore.malls(this);
        findViewById(R.id.l_pick).setOnClickListener(v -> { editing = true; draw(); });
        findViewById(R.id.l_add).setOnClickListener(v -> own());
        findViewById(R.id.l_close).setOnClickListener(v -> { if (editing) { editing = false; draw(); } else finish(); });
        draw();
    }

    private void draw() {
        ((TextView) findViewById(R.id.l_title)).setText(editing ? "눌러서 빼기" : "어디서 살까요?");
        ((Button) findViewById(R.id.l_close)).setText(editing ? "다 골랐어요" : "닫기");
        findViewById(R.id.l_pick).setVisibility(editing ? View.GONE : View.VISIBLE);
        findViewById(R.id.l_edit).setVisibility(editing ? View.VISIBLE : View.GONE);
        LinearLayout grid = findViewById(R.id.l_grid), more = findViewById(R.id.l_more);
        grid.removeAllViews();
        more.removeAllViews();
        for (int i = 0; i < mine.length(); i++) {
            final int at = i, k = known(mine.opt(i));
            final JSONObject own = mine.optJSONObject(i);
            tile(grid, i, k < 0 ? own.optString("n") : MALLS[k][1], k < 0 ? R.drawable.m_own : PIC[k], editing, v -> {
                if (!editing) go(k, own); else if (mine.length() > 1) { mine.remove(at); save(); } else say("가게가 하나는 있어야 해요");
            });
        }
        fill(grid, mine.length());
        int n = 0;
        for (int k = 0; editing && k < MALLS.length; k++) {
            final int m = k;
            if (!has(MALLS[k][0])) tile(more, n++, MALLS[k][1], PIC[k], false, v -> { if (room()) { mine.put(MALLS[m][0]); save(); } });
        }
        fill(more, n);
        findViewById(R.id.l_note).setVisibility(has("coupang") ? View.VISIBLE : View.GONE);
    }

    private void tile(LinearLayout box, int i, String name, int pic, boolean x, View.OnClickListener tap) {
        if (i % 3 == 0) {
            LinearLayout row = new LinearLayout(this);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
            p.topMargin = dp(8);
            box.addView(row, p);
        }
        LinearLayout row = (LinearLayout) box.getChildAt(i / 3);
        View t = getLayoutInflater().inflate(R.layout.widget_mall_tile, row, false);
        ((LinearLayout.LayoutParams) t.getLayoutParams()).setMarginEnd(i % 3 == 2 ? 0 : dp(8));
        t.setBackgroundResource(BACK[i % BACK.length]);
        ((ImageView) t.findViewById(R.id.t_pic)).setImageResource(pic);
        ((TextView) t.findViewById(R.id.t_name)).setText(name);
        t.findViewById(R.id.t_x).setVisibility(x ? View.VISIBLE : View.GONE);
        t.setContentDescription(x ? name + " 빼기" : name);
        t.setOnClickListener(tap);
        row.addView(t);
    }

    private void fill(LinearLayout box, int n) {
        for (int i = n; i % 3 != 0; i++) {
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, 1, 1);
            p.setMarginEnd(i % 3 == 2 ? 0 : dp(8));
            ((LinearLayout) box.getChildAt(i / 3)).addView(new View(this), p);
        }
    }

    private void own() {
        EditText name = findViewById(R.id.l_name), url = findViewById(R.id.l_url);
        String n = name.getText().toString().trim(), u = clean(url.getText().toString());
        if (n.isEmpty()) { say("가게 이름을 적어 주세요"); return; }
        if (u == null) { say("홈페이지 주소를 다시 봐 주세요"); return; }
        if (!room()) return;
        try { mine.put(new JSONObject().put("n", n.length() > 12 ? n.substring(0, 12) : n).put("u", u)); } catch (JSONException e) { return; }
        name.setText("");
        url.setText("");
        save();
    }

    /** 「coupang.com」처럼 적어도 되게. 인터넷 주소가 아니면 null */
    static String clean(String s) {
        String u = s.trim();
        if (!u.contains("://")) u = "https://" + u;
        Uri x = Uri.parse(u);
        String h = x.getHost(), k = x.getScheme() == null ? "" : x.getScheme().toLowerCase(java.util.Locale.US);
        return u.length() > 500 || u.contains(" ") || h == null || !h.matches(".+\\.[^.]{2,}") || !(k.equals("https") || k.equals("http")) ? null : u;
    }

    private boolean room() { if (mine.length() < MAX) return true; say("아홉 개까지 넣을 수 있어요"); return false; }
    private void save() { WidgetStore.malls(this, mine); draw(); }
    private boolean has(String key) { for (int i = 0; i < mine.length(); i++) if (key.equals(mine.opt(i))) return true; return false; }
    private static int known(Object x) { for (int k = 0; k < MALLS.length; k++) if (MALLS[k][0].equals(x)) return k; return -1; }
    private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

    private void go(int k, JSONObject own) {
        if (k < 0) start(web(own.optString("u")));
        else if (k == 0 && !WidgetStore.mine(this)) start(web(COUPANG));   // 쿠팡은 수익 링크로 — 창업자 폰만 보통으로 연다
        else {
            Intent app = MALLS[k][3].isEmpty() ? null : getPackageManager().getLaunchIntentForPackage(MALLS[k][3]);
            if (app == null || !start(app)) start(web(MALLS[k][2]));
        }
        finish();
    }

    private static Intent web(String url) { return new Intent(Intent.ACTION_VIEW, Uri.parse(url)); }

    private boolean start(Intent in) {
        try { startActivity(in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; }
    }
}
