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
    private boolean ownDay, ownWeek, ownSpan;   // ownSpan = 「1월 2일부터 13일까지 30만원」처럼 날짜와 금액으로 정한다(창업자 2027-01-02)
    private String from, to;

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
        String now = ShoppingWidget.today();
        from = ownSpan ? ShoppingWidget.spanFrom(this, now) : now;
        to = ShoppingWidget.plus(from, (ownSpan ? WidgetStore.own(this) : 14) - 1);
        EditText won = findViewById(R.id.p_won);
        if (ownSpan && WidgetStore.budget(this, "w") > 0) won.setText(ShoppingWidget.won(WidgetStore.budget(this, "w")));
        EditText mwon = findViewById(R.id.p_mwon);   // 달 금액 — 비우면 안 정한 것(창업자 2027-01-02 「달 금액도 위젯에서 정하게 해줘」 · 「앱이랑 똑같이」)
        if (WidgetStore.budget(this, "m") > 0) mwon.setText(ShoppingWidget.won(WidgetStore.budget(this, "m")));
        amount(won);
        amount(mwon);
        findViewById(R.id.p_from).setOnClickListener(v -> pick(from, null, now, d -> { int n = count() - 1; from = d; to = ShoppingWidget.plus(d, n); }));
        findViewById(R.id.p_to).setOnClickListener(v -> pick(to, from, ShoppingWidget.plus(from, 59), d -> to = d));
        EditText num = findViewById(R.id.p_num);
        if (ownDay) num.setText(String.valueOf(day));
        num.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void onTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void afterTextChanged(Editable s) { show(); }
        });
        // 키보드가 뜨면 창이 줄어든다 → 숫자와 기간이 보이는 자리로
        num.setOnFocusChangeListener((v, yes) -> show());
        findViewById(R.id.p_scroll).addOnLayoutChangeListener((v, l, t, r, bt, ol, ot, or, ob) -> { if ((num.hasFocus() || won.hasFocus() || mwon.hasFocus()) && bt - t != ob - ot) v.post(this::reveal); });
        tap(R.id.p_m1, () -> ownDay = false);
        tap(R.id.p_md, () -> ownDay = true);
        tap(R.id.p_mon, () -> { ownWeek = ownSpan = false; week = 1; });
        tap(R.id.p_sun, () -> { ownWeek = ownSpan = false; week = 0; });
        tap(R.id.p_wd, () -> { ownWeek = true; ownSpan = false; });
        tap(R.id.p_rg, () -> { ownSpan = true; ownWeek = false; });
        for (int i = 0; i < 7; i++) { final int k = i; tap(WEEK[i], () -> { ownSpan = false; week = k; }); }
        findViewById(R.id.p_save).setOnClickListener(v -> {
            if (!good()) return;
            boolean same = month() == WidgetStore.budget(this, "m") && day == WidgetStore.monthStart(this) && week == WidgetStore.weekStart(this) && (ownSpan ? count() == WidgetStore.own(this) && from.equals(ShoppingWidget.spanFrom(this, ShoppingWidget.today())) && money() == WidgetStore.budget(this, "w") : WidgetStore.own(this) == 0);
            if (!same && !(ownSpan ? WidgetStore.start(this, day, week, from, count(), money(), month()) : WidgetStore.start(this, day, week, true, month()))) Toast.makeText(this, "한끼 앱을 한 번 열어 주세요", Toast.LENGTH_SHORT).show();
            ShoppingWidget.refresh(this);
            finish();
        });
        show();
    }

    /** 금액 칸 — 적는 대로 쉼표를 찍는다 */
    private void amount(EditText e) {
        e.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void onTextChanged(CharSequence s, int a, int c, int d) { }
            @Override public void afterTextChanged(Editable s) {
                String nice = number(e) > 0 ? ShoppingWidget.won(number(e)) : "";
                if (!nice.equals(s.toString())) { e.setText(nice); e.setSelection(nice.length()); } else show();
            }
        });
        e.setOnFocusChangeListener((v, yes) -> { if (yes) v.post(this::reveal); });
    }

    private void reveal() {
        View r = findViewById(findViewById(R.id.p_won).hasFocus() ? R.id.p_wrange : findViewById(R.id.p_mwon).hasFocus() ? R.id.p_mwon : R.id.p_range);
        r.requestRectangleOnScreen(new android.graphics.Rect(0, 0, r.getWidth(), r.getHeight() + Math.round(14 * getResources().getDisplayMetrics().density)), true);
    }

    private void tap(int id, Runnable go) { findViewById(id).setOnClickListener(v -> { go.run(); show(); }); }
    private boolean goodDay() { return day >= 1 && day <= 28; }   // 29 · 30 · 31 은 2월에 없다
    private boolean good() { return goodDay() && (month() == 0 || month() >= 10000) && (!ownSpan || money() >= 10000); }   // 만 원부터 — 앱과 같다
    private int count() { int n = 1; for (String d = from; d.compareTo(to) < 0; d = ShoppingWidget.plus(d, 1)) n++; return n; }
    private long money() { return number(findViewById(R.id.p_won)); }
    private long month() { return number(findViewById(R.id.p_mwon)); }
    private static long number(EditText e) { String n = e.getText().toString().replaceAll("[^0-9]", ""); return n.isEmpty() ? 0 : Long.parseLong(n); }

    private void pick(String at, String min, String max, java.util.function.Consumer<String> go) {
        android.app.DatePickerDialog p = new android.app.DatePickerDialog(this, (w, y, m, d) -> { go.accept(String.format(java.util.Locale.US, "%04d-%02d-%02d", y, m + 1, d)); show(); },
                Integer.parseInt(at.substring(0, 4)), Integer.parseInt(at.substring(5, 7)) - 1, Integer.parseInt(at.substring(8)));
        if (min != null) p.getDatePicker().setMinDate(ShoppingWidget.at(min).getTimeInMillis());
        p.getDatePicker().setMaxDate(ShoppingWidget.at(max).getTimeInMillis());
        p.show();
    }

    private void show() {
        String typed = ((EditText) findViewById(R.id.p_num)).getText().toString(), t = ShoppingWidget.today(), w = ShoppingWidget.weekFrom(t, week);
        day = !ownDay ? 1 : typed.isEmpty() ? 0 : Integer.parseInt(typed);
        String m = goodDay() ? ShoppingWidget.monthFrom(t, day) : "";
        on(R.id.p_m1, !ownDay);
        on(R.id.p_md, ownDay);
        on(R.id.p_mon, !ownSpan && !ownWeek && week == 1);
        on(R.id.p_sun, !ownSpan && !ownWeek && week == 0);
        on(R.id.p_wd, ownWeek);
        on(R.id.p_rg, ownSpan);
        findViewById(R.id.p_own).setVisibility(ownSpan ? View.VISIBLE : View.GONE);
        ((TextView) findViewById(R.id.p_from)).setText(md(from));
        ((TextView) findViewById(R.id.p_to)).setText(md(to));
        for (int i = 0; i < 7; i++) on(WEEK[i], !ownSpan && i == week);
        findViewById(R.id.p_numrow).setVisibility(ownDay ? View.VISIBLE : View.GONE);
        findViewById(R.id.p_tip).setVisibility(ownDay && !findViewById(R.id.p_num).hasFocus() ? View.VISIBLE : View.GONE);
        findViewById(R.id.p_days).setVisibility(ownWeek ? View.VISIBLE : View.GONE);
        ((TextView) findViewById(R.id.p_range)).setText(goodDay() && month() > 0 && month() < 10000 ? "만 원부터 정할 수 있어요" : goodDay() ? md(m) + " ~ " + md(ShoppingWidget.last(m, 0)) : typed.isEmpty() ? "며칠부터 셀지 숫자를 적어 주세요" : "1부터 28까지 적을 수 있어요");
        ((TextView) findViewById(R.id.p_wrange)).setText(!ownSpan ? md(w) + " ~ " + md(ShoppingWidget.plus(w, 6)) : money() == 0 ? "얼마 안에 쓸지 금액을 적어 주세요" : money() < 10000 ? "만 원부터 정할 수 있어요" : (count() % 7 == 0 ? count() / 7 + "주" : count() + "일") + " 동안 · 끝나면 저절로 이어져요");
        View save = findViewById(R.id.p_save);
        save.setEnabled(good());
        save.setAlpha(good() ? 1 : .4f);
    }

    private void on(int id, boolean yes) { findViewById(id).setSelected(yes); }
    private static String md(String d) { return Integer.parseInt(d.substring(5, 7)) + "월 " + Integer.parseInt(d.substring(8)) + "일"; }
}
