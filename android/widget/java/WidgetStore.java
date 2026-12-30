package io.github.peachfam0307_glitch.twa;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * 장보기 위젯이 보는 목록과, 위젯에서 «한 일»을 폰 안에 적어 두는 곳.
 *  - items = [{i:번호, n:이름, d:샀나}]  웹앱이 보내 준 목록
 *  - ops   = [{k:열쇠, t:종류, …}]       위젯에서 한 일. 앱을 열 때 웹앱에 넘기고, 웹앱이 «받았다»고 한 것만 지운다.
 * 서버로 나가는 것은 없다.
 */
final class WidgetStore {
    private static final String FILE = "hankki_widget";
    static final int MAX_ITEMS = 100;
    static final int MAX_OPS = 60;

    private WidgetStore() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    private static JSONArray read(Context c, String key) {
        try {
            return new JSONArray(prefs(c).getString(key, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    static synchronized JSONArray items(Context c) { return read(c, "items"); }

    static synchronized JSONArray ops(Context c) { return read(c, "ops"); }

    /** 웹앱이 보낸 목록을 받는다. {v:1, items:[…], ack:[받은 열쇠…]} — 모양이 틀리면 아무것도 안 바꾼다. */
    static synchronized boolean receive(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            if (o.optInt("v") != 1) return false;
            JSONArray in = o.getJSONArray("items");
            JSONArray ops = drop(read(c, "ops"), o.optJSONArray("ack"));
            JSONArray out = new JSONArray();
            for (int i = 0; i < in.length() && out.length() < MAX_ITEMS; i++) {
                JSONObject x = in.optJSONObject(i);
                if (x == null) continue;
                String name = clean(x.optString("n"), 40);
                String id = x.optString("i");
                if (name.isEmpty() || id.isEmpty() || id.length() > 40) continue;
                out.put(new JSONObject().put("i", id).put("n", name).put("d", x.optBoolean("d")));
            }
            // 아직 앱이 못 받은 «위젯에서 한 일»은 새 목록 위에 다시 얹는다 — 안 그러면 방금 한 체크가 풀려 보인다
            for (int i = 0; i < ops.length(); i++) apply(out, ops.getJSONObject(i));
            prefs(c).edit().putString("items", out.toString()).putString("ops", ops.toString()).commit();
            return true;
        } catch (JSONException e) {
            return false;
        }
    }

    static synchronized void toggle(Context c, String id) {
        JSONArray items = read(c, "items");
        for (int i = 0; i < items.length(); i++) {
            JSONObject x = items.optJSONObject(i);
            if (x == null || !id.equals(x.optString("i"))) continue;
            try {
                push(c, items, new JSONObject().put("t", "check").put("i", id).put("d", !x.optBoolean("d")));
            } catch (JSONException ignored) { }
            return;
        }
    }

    static synchronized boolean add(Context c, String name) {
        String n = clean(name, 40);
        if (n.isEmpty()) return false;
        try {
            return push(c, read(c, "items"), new JSONObject().put("t", "add").put("i", "w" + shortId()).put("n", n));
        } catch (JSONException e) {
            return false;
        }
    }

    /** 가계부 — k: shop(장보기) | out(외식·배달) */
    static synchronized boolean cost(Context c, String kind, long won, String memo) {
        if (won <= 0 || won > 9999999) return false;
        try {
            return push(c, read(c, "items"), new JSONObject().put("t", "cost").put("c", "shop".equals(kind) ? "shop" : "out")
                    .put("w", won).put("m", clean(memo, 40)).put("a", System.currentTimeMillis()));
        } catch (JSONException e) {
            return false;
        }
    }

    private static boolean push(Context c, JSONArray items, JSONObject op) throws JSONException {
        JSONArray ops = read(c, "ops");
        if (ops.length() >= MAX_OPS) return false;   // 앱을 오래 안 열어 가득 찼다 — 조용히 버리지 않고 부르는 쪽이 알려 준다
        op.put("k", shortId());
        ops.put(op);
        apply(items, op);
        return prefs(c).edit().putString("items", items.toString()).putString("ops", ops.toString()).commit();
    }

    private static void apply(JSONArray items, JSONObject op) throws JSONException {
        String t = op.optString("t"), id = op.optString("i");
        if ("add".equals(t)) {
            for (int i = 0; i < items.length(); i++) if (id.equals(items.getJSONObject(i).optString("i"))) return;
            items.put(new JSONObject().put("i", id).put("n", op.optString("n")).put("d", false));
        } else if ("check".equals(t)) {
            for (int i = 0; i < items.length(); i++) {
                JSONObject x = items.getJSONObject(i);
                if (id.equals(x.optString("i"))) x.put("d", op.optBoolean("d"));
            }
        }
    }

    private static JSONArray drop(JSONArray ops, JSONArray ack) throws JSONException {
        if (ack == null || ack.length() == 0) return ops;
        JSONArray left = new JSONArray();
        for (int i = 0; i < ops.length(); i++) {
            JSONObject o = ops.getJSONObject(i);
            boolean got = false;
            for (int j = 0; j < ack.length(); j++) if (o.optString("k").equals(ack.optString(j))) got = true;
            if (!got) left.put(o);
        }
        return left;
    }

    private static String clean(String s, int max) {
        String t = s == null ? "" : s.replaceAll("[\\p{Cntrl}]", " ").trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    private static String shortId() { return Long.toString(Math.abs(new java.security.SecureRandom().nextLong()), 36); }
}
