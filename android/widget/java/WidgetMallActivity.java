package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;

/**
 * 위젯의 「사러가기」 — 어디로 갈지 고르는 작은 창.
 *  ⛔ 쿠팡 링크 가까이에 «수수료를 받는다»는 문장이 꼭 보여야 한다(파트너스 가이드 48쪽) — 그래서 위젯에서 바로 안 열고 이 창을 거친다.
 *  ⛔ 가게 주소는 여기 적힌 것만 쓴다 — 밖에서 받은 주소를 열지 않는다.
 *  가게 앱이 깔려 있으면 앱 첫 화면, 없으면 인터넷 창. 앱 이름(꾸러미)은 붙이기.py 의 queries 에도 같이 적는다.
 */
public class WidgetMallActivity extends Activity {
    static final String COUPANG = "https://link.coupang.com/a/g8XUHyeW96";   // 우리 수익 링크(창업자가 준 것 2026-09-18)
    /** 단추 순서 = 창업자 2026-12-30 「이마트, 롯데, 네이버쇼핑, 오아시스 정도?」 */
    static final int[] BUTTONS = {R.id.l_coupang, R.id.l_kurly, R.id.l_emart, R.id.l_lotte, R.id.l_naver, R.id.l_oasis};
    static final String[][] MALLS = {
            {"https://www.coupang.com", "com.coupang.mobile"}, {"https://www.kurly.com", "com.dbs.kurly.m2"}, {"https://emart.ssg.com", "kr.co.emart.emartmall"},
            {"https://lottemartzetta.com", "com.osp.lotte.mobile"}, {"https://shopping.naver.com", null}, {"https://m.oasis.co.kr", "com.gaeasoft.oasis"}};

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_mall);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        for (int i = 0; i < BUTTONS.length; i++) { final int k = i; findViewById(BUTTONS[i]).setOnClickListener(v -> go(k)); }
        findViewById(R.id.l_close).setOnClickListener(v -> finish());
    }

    private void go(int k) {
        // 쿠팡은 수익 링크로 — 창업자 폰만 보통으로 연다
        if (k == 0 && !WidgetStore.mine(this)) start(web(COUPANG));
        else {
            Intent app = MALLS[k][1] == null ? null : getPackageManager().getLaunchIntentForPackage(MALLS[k][1]);
            if (app == null || !start(app)) start(web(MALLS[k][0]));
        }
        finish();
    }

    private static Intent web(String url) { return new Intent(Intent.ACTION_VIEW, Uri.parse(url)); }

    private boolean start(Intent in) {
        try { startActivity(in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; }
    }
}
