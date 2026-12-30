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

/** 메모 고치기 — 줄무늬를 끌면 순서가 바뀌고, × 를 누르면 지워진다. 「다 고쳤어요」를 눌러야 바뀐다. */
public class WidgetEditActivity extends Activity {
    final List<JSONObject> rows = new ArrayList<>();
    private final JSONArray gone = new JSONArray();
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
        findViewById(R.id.e_look).setOnClickListener(v -> {
            startActivity(new android.content.Intent(this, WidgetSetupActivity.class).putExtras(getIntent()));
            finish();
        });
        findViewById(R.id.e_done).setOnClickListener(v -> save());
    }

    void move(int from, int to) {
        if (from < 0 || to < 0) return;
        int step = from < to ? 1 : -1;
        for (int i = from; i != to; i += step) Collections.swap(rows, i, i + step);
        moved = true;
    }

    void remove(int at) { if (at >= 0 && at < rows.size()) gone.put(rows.remove(at).optString("i")); }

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
            h.itemView.findViewById(R.id.er_x).setOnClickListener(v -> { int i = h.getBindingAdapterPosition(); remove(i); if (i >= 0) notifyItemRemoved(i); });
            h.itemView.findViewById(R.id.er_grip).setOnTouchListener((v, e) -> { if (e.getActionMasked() == MotionEvent.ACTION_DOWN) drag.startDrag(h); return false; });
        }

        @Override public int getItemCount() { return rows.size(); }
    }
}
