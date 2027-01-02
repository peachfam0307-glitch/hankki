package io.github.peachfam0307_glitch.twa;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.ItemTouchHelper;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** 메모 고치기 — 줄무늬를 끌면 순서가 바뀌고, 줄을 눌러 고르면 한꺼번에 지울 수 있다(산 것 · 선택 · 전체). 「완료」를 눌러야 바뀐다. 줄의 연필 = 글자 고치기(그 창에서 바로 바뀐다). */
public class WidgetEditActivity extends Activity {
    final List<JSONObject> rows = new ArrayList<>();
    private final JSONArray gone = new JSONArray();
    final java.util.Set<String> picked = new java.util.HashSet<>();
    private boolean moved;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.widget_edit);
        getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
        JSONArray items = WidgetStore.items(this);
        for (int i = 0; i < items.length(); i++) rows.add(items.optJSONObject(i));
        RecyclerView list = findViewById(R.id.e_list);
        list.setLayoutManager(new LinearLayoutManager(this));
        final Rows a = new Rows();
        list.setAdapter(a);
        a.drag = new ItemTouchHelper(new ItemTouchHelper.SimpleCallback(ItemTouchHelper.UP | ItemTouchHelper.DOWN, 0) {
            @Override public boolean isLongPressDragEnabled() { return true; }
            @Override public boolean onMove(RecyclerView r, RecyclerView.ViewHolder x, RecyclerView.ViewHolder y) {
                move(x.getBindingAdapterPosition(), y.getBindingAdapterPosition());
                a.notifyItemMoved(x.getBindingAdapterPosition(), y.getBindingAdapterPosition());
                return true;
            }
            @Override public void onSwiped(RecyclerView.ViewHolder h, int d) { }
        });
        a.drag.attachToRecyclerView(list);
        findViewById(R.id.e_clear).setOnClickListener(v -> {
            for (int i = rows.size() - 1; i >= 0; i--) if (rows.get(i).optBoolean("d")) { remove(i); a.notifyItemRemoved(i); }
        });
        // 한 번에 비우기(창업자 2026-12-30) — 「완료」 전에 창을 닫으면 그대로 남는다
        findViewById(R.id.e_all).setOnClickListener(v -> { for (int i = rows.size() - 1; i >= 0; i--) remove(i); a.notifyDataSetChanged(); });
        findViewById(R.id.e_pick).setOnClickListener(v -> {
            if (picked.isEmpty()) { Toast.makeText(this, "지울 것을 먼저 눌러 주세요", Toast.LENGTH_SHORT).show(); return; }
            for (int i = rows.size() - 1; i >= 0; i--) if (picked.contains(rows.get(i).optString("i"))) { remove(i); a.notifyItemRemoved(i); }
            count();
        });
        findViewById(R.id.e_look).setOnClickListener(v -> {
            startActivity(new android.content.Intent(this, WidgetSetupActivity.class).putExtras(getIntent()));
            finish();
        });
        findViewById(R.id.e_done).setOnClickListener(v -> save());
    }

    /** 줄의 연필 — 글자 고치는 창을 연다 */
    void rename(int at) {
        if (at < 0 || at >= rows.size()) return;
        startActivityForResult(new android.content.Intent(this, WidgetInputActivity.class).putExtra("item", rows.get(at).optString("i")).putExtra("name", rows.get(at).optString("n")), 1);
    }

    /** 고치고 돌아왔다 — 옮기거나 지우던 것은 그대로 두고 그 줄 글자만 바꾼다 */
    @Override
    protected void onActivityResult(int req, int res, android.content.Intent d) {
        super.onActivityResult(req, res, d);
        if (res != RESULT_OK || d == null) return;
        for (int i = 0; i < rows.size(); i++) if (rows.get(i).optString("i").equals(d.getStringExtra("item"))) {
            try { rows.get(i).put("n", d.getStringExtra("name")); } catch (org.json.JSONException ignored) { }
            ((RecyclerView) findViewById(R.id.e_list)).getAdapter().notifyItemChanged(i);
        }
    }

    void move(int from, int to) {
        if (from < 0 || to < 0) return;
        int step = from < to ? 1 : -1;
        for (int i = from; i != to; i += step) Collections.swap(rows, i, i + step);
        moved = true;
    }

    void remove(int at) {
        if (at < 0 || at >= rows.size()) return;
        String id = rows.remove(at).optString("i");
        gone.put(id);
        if (picked.remove(id)) count();
    }

    /** 줄을 누르면 골라지고 또 누르면 풀린다 */
    void pick(int at) {
        if (at < 0 || at >= rows.size()) return;
        String id = rows.get(at).optString("i");
        if (!picked.remove(id)) picked.add(id);
        count();
    }

    private void count() { ((TextView) findViewById(R.id.e_pick)).setText(picked.isEmpty() ? "선택 지우기" : picked.size() + "개 지우기"); }

    void save() {
        boolean ok = WidgetStore.remove(this, gone);
        if (ok && moved) {
            JSONArray ids = new JSONArray();
            for (JSONObject x : rows) ids.put(x.optString("i"));
            ok = WidgetStore.order(this, ids);
        }
        if (!ok) { Toast.makeText(this, "한끼 앱을 한 번 열어 주세요", Toast.LENGTH_SHORT).show(); return; }
        ShoppingWidget.refresh(this);
        finish();
    }

    private final class Rows extends RecyclerView.Adapter<RecyclerView.ViewHolder> {
        ItemTouchHelper drag;

        @Override public RecyclerView.ViewHolder onCreateViewHolder(ViewGroup p, int t) {
            return new RecyclerView.ViewHolder(LayoutInflater.from(p.getContext()).inflate(R.layout.widget_edit_row, p, false)) { };
        }

        @SuppressLint("ClickableViewAccessibility")
        @Override public void onBindViewHolder(RecyclerView.ViewHolder h, int at) {
            JSONObject x = rows.get(at);
            TextView name = h.itemView.findViewById(R.id.er_name);
            name.setText(x.optString("n"));
            name.setTextColor(getColor(x.optBoolean("d") ? R.color.w_off : R.color.w_text));
            name.setPaintFlags(android.graphics.Paint.ANTI_ALIAS_FLAG | (x.optBoolean("d") ? android.graphics.Paint.STRIKE_THRU_TEXT_FLAG : 0));   // 산 것은 줄까지(창업자 2026-12-31 「색만 연하자나. 줄을 그어주면 좋겠어」)
            boolean on = picked.contains(x.optString("i"));
            ((android.widget.ImageView) h.itemView.findViewById(R.id.er_x)).setImageResource(on ? R.drawable.w_pick_on : R.drawable.w_pick_off);
            h.itemView.setSelected(on);
            View.OnClickListener tap = v -> { int i = h.getBindingAdapterPosition(); pick(i); if (i >= 0) notifyItemChanged(i); };
            h.itemView.setOnClickListener(tap);
            h.itemView.findViewById(R.id.er_x).setOnClickListener(tap);
            h.itemView.findViewById(R.id.er_pen).setOnClickListener(v -> rename(h.getBindingAdapterPosition()));
            h.itemView.findViewById(R.id.er_grip).setOnTouchListener((v, e) -> { if (e.getActionMasked() == MotionEvent.ACTION_DOWN) drag.startDrag(h); return false; });
        }

        @Override public int getItemCount() { return rows.size(); }
    }
}
