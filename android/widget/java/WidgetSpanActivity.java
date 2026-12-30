package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;
import android.widget.Toast;

/** 가계부 합계를 며칠부터, 무슨 요일부터 셀지 — 앱의 「달 시작일 · 주 시작 요일」과 같은 값이다(창업자 2026-12-30 「그걸 유저들은 모를 것 같은데」) */
public class WidgetSpanActivity extends Activity {
    private static final int[] WEEK = {R.id.p_w0, R.id.p_w1, R.id.p_w2, R.id.p_w3, R.id.p_w4, R.id.p_w5, R.id.p_w6};
    private final Handler hold = new Handler(Looper.getMainLooper());
    private int day, week;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_span);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        day = WidgetStore.monthStart(this);
        week = WidgetStore.weekStart(this);
        step(R.id.p_less, -1);
        step(R.id.p_more, 1);
        for (int i = 0; i < 7; i++) { final int k = i; findViewById(WEEK[i]).setOnClickListener(v -> { week = k; show(); }); }
        findViewById(R.id.p_save).setOnClickListener(v -> {
            boolean same = day == WidgetStore.monthStart(this) && week == WidgetStore.weekStart(this);
            if (!same && !WidgetStore.start(this, day, week)) Toast.makeText(this, "한끼 앱을 한 번 열어 주세요", Toast.LENGTH_SHORT).show();
            ShoppingWidget.refresh(this);
            finish();
        });
        show();
    }

    /** 누를 때마다 하루, 꾹 누르면 죽 */
    private void step(int id, int by) {
        View v = findViewById(id);
        Runnable go = () -> { day = (day - 1 + by + 28) % 28 + 1; show(); };
        v.setOnClickListener(x -> go.run());
        v.setOnLongClickListener(x -> {
            hold.post(new Runnable() { @Override public void run() { if (!v.isPressed()) return; go.run(); hold.postDelayed(this, 90); } });
            return true;
        });
    }

    private void show() {
        String from = ShoppingWidget.monthFrom(ShoppingWidget.today(), day), to = ShoppingWidget.last(from, 0);
        ((TextView) findViewById(R.id.p_day)).setText("매달 " + day + "일부터");
        ((TextView) findViewById(R.id.p_range)).setText("지금은 " + md(from) + " ~ " + md(to));
        for (int i = 0; i < 7; i++) findViewById(WEEK[i]).setSelected(i == week);
    }

    private static String md(String d) { return Integer.parseInt(d.substring(5, 7)) + "월 " + Integer.parseInt(d.substring(8)) + "일"; }

    @Override protected void onDestroy() { hold.removeCallbacksAndMessages(null); super.onDestroy(); }
}
