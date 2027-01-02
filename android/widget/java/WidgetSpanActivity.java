package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.WindowManager;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

/**
 * 「가계부 기간 정하기」 — 이번 달은 며칠부터, 이번 주는 무슨 요일부터 셀지. 앱의 같은 창(FoodCostView.jsx 기간시트)과 글·순서·값이 같다.
 *  창업자 2026-12-31 「설정을 앱이랑 위젯에 통일하는게 맞아. 대신 좀 쉽게 유저가 선택할 수있게」 → 흔한 값은 단추 하나, 다른 날만 직접.
 */
public class WidgetSpanActivity extends Activity {
    private static final int[] WEEK = {R.id.p_w0, R.id.p_w1, R.id.p_w2, R.id.p_w3, R.id.p_w4, R.id.p_w5, R.id.p_w6};
    private int day, week;
    private boolean ownDay, ownWeek, ownSpan;   // ownSpan = 앱에서 날짜로 정한 기간을 그대로 둔다

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_span);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_HIDDEN | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        WidgetKeyboard.keepAbove(this);
        day = WidgetStore.monthStart(this);
        week = WidgetStore.weekStart(this);
        ownDay = day != 1;
        ownSpan = WidgetStore.own(this) > 0;
        ownWeek = week > 1 && !ownSpan;
        EditText num = findViewById(R.id.p_num);
        if (ownDay) num.setText(String.valueOf(day));
        num.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void onTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void afterTextChanged(Editable s) { show(); }
        });
        // 키보드가 뜨면 창이 줄어든다 → 숫자와 기간이 보이는 자리로
        num.setOnFocusChangeListener((v, yes) -> show());
        findViewById(R.id.p_scroll).addOnLayoutChangeListener((v, l, t, r, bt, ol, ot, or, ob) -> { if (num.hasFocus() && bt - t != ob - ot) v.post(this::reveal); });
        tap(R.id.p_m1, () -> ownDay = false);
        tap(R.id.p_md, () -> ownDay = true);
        tap(R.id.p_mon, () -> { ownWeek = ownSpan = false; week = 1; });
        tap(R.id.p_sun, () -> { ownWeek = ownSpan = false; week = 0; });
        tap(R.id.p_wd, () -> ownWeek = true);
        for (int i = 0; i < 7; i++) { final int k = i; tap(WEEK[i], () -> { ownSpan = false; week = k; }); }
        findViewById(R.id.p_save).setOnClickListener(v -> {
            if (!good()) return;
            boolean same = day == WidgetStore.monthStart(this) && week == WidgetStore.weekStart(this) && ownSpan == WidgetStore.own(this) > 0;
            if (!same && !WidgetStore.start(this, day, week, !ownSpan)) Toast.makeText(this, "한끼 앱을 한 번 열어 주세요", Toast.LENGTH_SHORT).show();
            ShoppingWidget.refresh(this);
            finish();
        });
        show();
    }

    private void reveal() {
        View r = findViewById(R.id.p_range);
        r.requestRectangleOnScreen(new android.graphics.Rect(0, 0, r.getWidth(), r.getHeight() + Math.round(14 * getResources().getDisplayMetrics().density)), true);
    }

    private void tap(int id, Runnable go) { findViewById(id).setOnClickListener(v -> { go.run(); show(); }); }
    private boolean good() { return day >= 1 && day <= 28; }   // 29 · 30 · 31 은 2월에 없다

    private void show() {
        String typed = ((EditText) findViewById(R.id.p_num)).getText().toString(), t = ShoppingWidget.today(), w = ownSpan ? ShoppingWidget.spanFrom(this, t) : ShoppingWidget.weekFrom(t, week), z = ShoppingWidget.plus(w, (ownSpan ? WidgetStore.own(this) : 7) - 1);
        day = !ownDay ? 1 : typed.isEmpty() ? 0 : Integer.parseInt(typed);
        String m = good() ? ShoppingWidget.monthFrom(t, day) : "";
        on(R.id.p_m1, !ownDay);
        on(R.id.p_md, ownDay);
        on(R.id.p_mon, !ownSpan && !ownWeek && week == 1);
        on(R.id.p_sun, !ownSpan && !ownWeek && week == 0);
        on(R.id.p_wd, ownWeek);
        for (int i = 0; i < 7; i++) on(WEEK[i], !ownSpan && i == week);
        findViewById(R.id.p_numrow).setVisibility(ownDay ? View.VISIBLE : View.GONE);
        findViewById(R.id.p_tip).setVisibility(ownDay && !findViewById(R.id.p_num).hasFocus() ? View.VISIBLE : View.GONE);
        findViewById(R.id.p_days).setVisibility(ownWeek ? View.VISIBLE : View.GONE);
        ((TextView) findViewById(R.id.p_range)).setText(good() ? md(m) + " ~ " + md(ShoppingWidget.last(m, 0)) : typed.isEmpty() ? "며칠부터 셀지 숫자를 적어 주세요" : "1부터 28까지 적을 수 있어요");
        ((TextView) findViewById(R.id.p_wrange)).setText(md(w) + " ~ " + md(z));
        View save = findViewById(R.id.p_save);
        save.setEnabled(good());
        save.setAlpha(good() ? 1 : .4f);
    }

    private void on(int id, boolean yes) { findViewById(id).setSelected(yes); }
    private static String md(String d) { return Integer.parseInt(d.substring(5, 7)) + "월 " + Integer.parseInt(d.substring(8)) + "일"; }
}
