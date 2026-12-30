package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;

/**
 * 위젯의 「사러가기」 — 어디로 갈지 고르는 작은 창(쿠팡 · 컬리).
 *  ⛔ 쿠팡 링크 가까이에 «수수료를 받는다»는 문장이 꼭 보여야 한다(파트너스 가이드 48쪽) — 그래서 위젯에서 바로 안 열고 이 창을 거친다.
 *  ⛔ 가게 주소는 여기 적힌 것만 쓴다 — 밖에서 받은 주소를 열지 않는다.
 *  주소·여는 모양은 앱과 같다(hankki/src/store.jsx 기본식비가게 · utils.js 앱문).
 */
public class WidgetMallActivity extends Activity {
    static final String COUPANG = "https://link.coupang.com/a/g8XUHyeW96", COUPANG_PLAIN = "https://www.coupang.com", KURLY = "https://www.kurly.com";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_mall);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        findViewById(R.id.l_coupang).setOnClickListener(v -> go(web(coupang())));
        findViewById(R.id.l_kurly).setOnClickListener(v -> { if (!start(new Intent(Intent.ACTION_VIEW, Uri.parse("kurly://home")).setPackage("com.dbs.kurly.m2"))) go(web(KURLY)); else finish(); });
        findViewById(R.id.l_close).setOnClickListener(v -> finish());
    }

    String coupang() { return WidgetStore.mine(this) ? COUPANG_PLAIN : COUPANG; }

    private static Intent web(String url) { return new Intent(Intent.ACTION_VIEW, Uri.parse(url)); }

    private void go(Intent in) { start(in); finish(); }

    private boolean start(Intent in) {
        try { startActivity(in.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; }
    }
}
