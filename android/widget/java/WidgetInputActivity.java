package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

/** 위젯에서 여는 작은 적기 창 — 살 것 더 적기 · 쓴 돈 적기(장보기 / 외식·배달). 앱은 안 열린다. */
public class WidgetInputActivity extends Activity {
    static Intent intent(Context c, String mode) {
        return new Intent(c, WidgetInputActivity.class).putExtra("mode", mode).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK);
    }

    private String kind = "out";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_input);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        final boolean cost = "cost".equals(getIntent().getStringExtra("mode"));
        final TextView title = findViewById(R.id.i_title);
        final EditText won = findViewById(R.id.i_won), text = findViewById(R.id.i_text);
        final Button out = findViewById(R.id.i_out), shop = findViewById(R.id.i_shop);
        title.setText(cost ? "쓴 돈 적기" : "살 것 적기");
        text.setHint(cost ? "메모 (안 적어도 돼요)" : "두부");
        won.setVisibility(cost ? View.VISIBLE : View.GONE);
        findViewById(R.id.i_kinds).setVisibility(cost ? View.VISIBLE : View.GONE);
        View.OnClickListener pick = v -> {
            kind = v == shop ? "shop" : "out";
            out.setSelected(v != shop);
            shop.setSelected(v == shop);
        };
        out.setOnClickListener(pick);
        shop.setOnClickListener(pick);
        pick.onClick(out);
        (cost ? won : text).requestFocus();
        findViewById(R.id.i_cancel).setOnClickListener(v -> finish());
        findViewById(R.id.i_save).setOnClickListener(v -> save(cost, won, text));
        text.setOnEditorActionListener((v, a, e) -> { save(cost, won, text); return true; });
    }

    private void save(boolean cost, EditText won, EditText text) {
        String memo = text.getText().toString();
        long n = 0;
        try { n = Long.parseLong(won.getText().toString().replaceAll("[^0-9]", "")); } catch (NumberFormatException ignored) { }
        if (cost && n <= 0) { say("금액을 적어 주세요"); return; }
        if (!cost && memo.trim().isEmpty()) { say("살 것을 적어 주세요"); return; }
        if (cost && n > 9999999) { say("금액이 너무 커요"); return; }
        boolean ok = cost ? WidgetStore.cost(this, kind, n, memo) : WidgetStore.add(this, memo);
        if (!ok) { say("한끼 앱을 한 번 열어 주세요"); return; }
        ShoppingWidget.refresh(this);
        if (cost) say("한끼 앱을 열면 가계부에 들어가요");
        finish();
    }

    private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
}
