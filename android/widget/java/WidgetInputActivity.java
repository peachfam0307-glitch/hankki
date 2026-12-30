package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.app.DatePickerDialog;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

/** 위젯에서 여는 작은 적기 창 — 살 것 · 쓴 돈(날짜, 무엇, 금액). 한끼 앱은 안 열린다. */
public class WidgetInputActivity extends Activity {
    private boolean cost;
    private String day = ShoppingWidget.today();
    private Button kind;
    private EditText won, text;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_input);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        cost = "cost".equals(getIntent().getStringExtra("mode"));
        won = findViewById(R.id.i_won);
        text = findViewById(R.id.i_text);
        ((TextView) findViewById(R.id.i_title)).setText(cost ? "쓴 돈 적기" : "살 것 적기");
        text.setHint(cost ? "치킨, 이마트" : "두부");
        for (int id : new int[]{R.id.i_won, R.id.i_kinds, R.id.i_day}) findViewById(id).setVisibility(cost ? View.VISIBLE : View.GONE);
        for (int id : new int[]{R.id.i_deliver, R.id.i_out, R.id.i_shop}) findViewById(id).setOnClickListener(v -> pick((Button) v));
        pick(findViewById(R.id.i_deliver));
        showDay();
        findViewById(R.id.i_day).setOnClickListener(v -> new DatePickerDialog(this, (p, y, m, d) -> {
            day = String.format(Locale.US, "%04d-%02d-%02d", y, m + 1, d);
            showDay();
        }, Integer.parseInt(day.substring(0, 4)), Integer.parseInt(day.substring(5, 7)) - 1, Integer.parseInt(day.substring(8))).show());
        text.requestFocus();
        findViewById(R.id.i_cancel).setOnClickListener(v -> finish());
        findViewById(R.id.i_save).setOnClickListener(v -> save());
        won.setOnEditorActionListener((v, a, e) -> { save(); return true; });
        text.setOnEditorActionListener((v, a, e) -> { if (cost) won.requestFocus(); else save(); return true; });
    }

    private void pick(Button b) {
        kind = b;
        for (int id : new int[]{R.id.i_deliver, R.id.i_out, R.id.i_shop}) findViewById(id).setSelected(findViewById(id) == b);
    }

    private void showDay() {
        ((TextView) findViewById(R.id.i_day)).setText(Integer.parseInt(day.substring(5, 7)) + "월 " + Integer.parseInt(day.substring(8)) + "일"
                + (day.equals(ShoppingWidget.today()) ? " 오늘" : ""));
    }

    private void save() {
        String memo = text.getText().toString().trim();
        if (!cost) {
            if (memo.isEmpty()) { say("살 것을 적어 주세요"); return; }
            done(WidgetStore.add(this, memo));
            return;
        }
        long n = 0;
        try { n = Long.parseLong(won.getText().toString().replaceAll("[^0-9]", "")); } catch (NumberFormatException ignored) { }
        if (n <= 0) { say("금액을 적어 주세요"); return; }
        if (n > 9999999) { say("금액이 너무 커요"); return; }
        done(WidgetStore.cost(this, kind.getId() == R.id.i_shop ? "shop" : "out", n, memo.isEmpty() ? kind.getText().toString() : memo, day));
    }

    private void done(boolean ok) {
        if (!ok) { say("한끼 앱을 한 번 열어 주세요"); return; }
        ShoppingWidget.refresh(this);
        finish();
    }

    private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
}
