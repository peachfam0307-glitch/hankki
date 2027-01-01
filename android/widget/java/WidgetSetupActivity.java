package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;

/** 메모지 꾸미기 — 종이 · 비침 · 글자 크기. 위젯의 톱니바퀴, 꾹 누르기, 「수정 → 꾸미기」로 연다. */
public class WidgetSetupActivity extends Activity {
    int color, alpha, size;
    private int id;
    private final ImageView[] papers = new ImageView[WidgetLook.NAMES.length];

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        setResult(RESULT_CANCELED, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
        color = WidgetStore.look(this, "color", id);
        alpha = WidgetStore.look(this, "alpha", id);
        size = WidgetStore.look(this, "size", id);
        setContentView(R.layout.widget_setup);
        ((TextView) findViewById(R.id.s_link)).setText(WidgetStore.linkText(this));
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        LinearLayout box = findViewById(R.id.s_papers), row = null;
        int[] order = {WidgetLook.GRID, WidgetLook.WHITE, 5, 6, 7, 8, WidgetLook.KRAFT, WidgetLook.DARK, WidgetLook.THEME, WidgetLook.SNOW};
        float cell0 = Math.max(40, (getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density - 40) / 5 - 10);
        for (int i = 0; i < papers.length; i++) {
            if (i % 5 == 0) { row = new LinearLayout(this); box.addView(row, new LinearLayout.LayoutParams(-1, -2)); }
            final int k = order[i];
            LinearLayout cell = new LinearLayout(this);
            cell.setOrientation(LinearLayout.VERTICAL);
            cell.setGravity(Gravity.CENTER_HORIZONTAL);
            papers[k] = new ImageView(this);
            papers[k].setScaleType(ImageView.ScaleType.FIT_XY);   // 칸 모양 그대로 그린다 — 잘라 넣었더니 위아래가 싹둑 잘려 보였다(창업자 캡처 2026-12-31)
            papers[k].setImageBitmap(new WidgetLook(this, new int[]{120, Math.round(120 * 46f / cell0)}, k, 100, 0).paper(false));
            cell.addView(papers[k], new LinearLayout.LayoutParams(-1, dp(50)));
            TextView t = new TextView(this);
            t.setText(WidgetLook.NAMES[k]);
            t.setTextColor(getColor(R.color.w_text));
            t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
            t.setGravity(Gravity.CENTER);
            t.setPadding(0, dp(5), 0, 0);
            cell.addView(t);
            cell.setOnClickListener(v -> { color = k; show(); });
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, -2, 1);
            p.setMargins(dp(3), 0, dp(3), dp(8));
            row.addView(cell, p);
        }
        for (int i = papers.length; i % 5 != 0; i++) row.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1));
        SeekBar bar = findViewById(R.id.s_alpha);
        bar.setProgress(100 - alpha);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar s, int p, boolean u) { alpha = 100 - p; show(); }
            @Override public void onStartTrackingTouch(SeekBar s) { }
            @Override public void onStopTrackingTouch(SeekBar s) { }
        });
        int[] sizes = {R.id.s_s0, R.id.s_s1, R.id.s_s2};
        for (int i = 0; i < 3; i++) { final int k = i; findViewById(sizes[i]).setOnClickListener(v -> { size = k; show(); }); }
        findViewById(R.id.s_done).setOnClickListener(v -> {
            WidgetStore.look(this, id, color, alpha, size);
            WidgetStore.used(this, "look");
            setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id));
            ShoppingWidget.refresh(this);
            finish();
        });
        show();
    }

    private void show() {
        WidgetLook l = new WidgetLook(this, new int[]{290, 108}, color, alpha, size);
        boolean dark = WidgetLook.dark(this);
        ImageView bg = findViewById(R.id.s_bg);
        bg.setImageBitmap(l.paper(dark));
        bg.setImageAlpha(Math.round(alpha * 2.55f));
        int[] names = {R.id.s_t0, R.id.s_t1}, boxes = {R.id.s_b0, R.id.s_b1};
        for (int i = 0; i < 2; i++) {
            TextView t = findViewById(names[i]);
            t.setTextColor(l.ink(i == 0 ? WidgetLook.TEXT : WidgetLook.OFF, dark));
            t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17 * l.scale);
            ((ImageView) findViewById(boxes[i])).setImageResource(l.night(dark) ? i == 0 ? R.drawable.w_box_off_night : R.drawable.w_box_on_night : i == 0 ? R.drawable.w_box_off : R.drawable.w_box_on);
        }
        for (int i = 0; i < papers.length; i++) { papers[i].setPadding(dp(2), dp(2), dp(2), dp(2)); papers[i].setBackgroundResource(i == color ? R.drawable.w_pick : R.drawable.w_swatch); }   // 옅은 테두리 — 하양이 안 보였다
        Button[] s = {findViewById(R.id.s_s0), findViewById(R.id.s_s1), findViewById(R.id.s_s2)};
        for (int i = 0; i < 3; i++) s[i].setSelected(i == size);
        ((TextView) findViewById(R.id.s_pct)).setText(alpha == 100 ? "안 비침" : (100 - alpha) + "% 비침");
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
}
