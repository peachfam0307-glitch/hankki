package io.github.peachfam0307_glitch.twa;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * 메모지 위젯이 보는 것과, 위젯에서 «한 일»을 폰 안에 적어 두는 곳.
 *  - items = [{i:번호, n:이름, d:샀나}]            살 것
 *  - costs = [{i:번호, d:날짜, n:무엇, w:원}]       쓴 돈(최근 것부터) · days = {날짜: 그날 쓴 돈}  (합계는 여기서 더한다)
 *  - ops   = [{k:열쇠, t:종류, …}]                  위젯에서 한 일. 앱을 열 때 웹앱에 넘기고, 웹앱이 «받았다»고 한 것만 지운다.
 * 서버로 나가는 것은 없다.
 */
final class WidgetStore {
    private static final String FILE = "hankki_widget";
    static final int MAX_ITEMS = 100, MAX_COSTS = 60, MAX_OPS = 200;

    private WidgetStore() {}

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(FILE, Context.MODE_PRIVATE); }

    private static JSONArray read(Context c, String key) {
        try { return new JSONArray(prefs(c).getString(key, "[]")); } catch (JSONException e) { return new JSONArray(); }
    }

    static synchronized JSONArray items(Context c) { return read(c, "items"); }
    static synchronized JSONArray costs(Context c) { return read(c, "costs"); }
    static synchronized JSONArray ops(Context c) { return read(c, "ops"); }

    /**
     * 위젯을 얼마나 쓰나 — «무엇을 눌렀나» 이름만 적어 뒀다가 앱이 열릴 때 넘긴다(웹 stats.js 위젯한일셈). 적은 글자·금액은 없다.
     *  누를 때마다 한 줄 + «쓴 날»은 하루 한 줄(앱을 안 연 날도 세려고). 60줄이 넘으면 옛것부터 버린다.
     */
    static synchronized void used(Context c, String what) {
        try {
            JSONArray u = read(c, "uses");
            String day = "day" + ShoppingWidget.today();
            boolean had = false;
            for (int i = 0; i < u.length(); i++) if (day.equals(u.getJSONObject(i).optString("k"))) had = true;
            if (!had) u.put(new JSONObject().put("k", day).put("t", "use").put("i", "day"));
            if (!what.isEmpty()) u.put(new JSONObject().put("k", shortId()).put("t", "use").put("i", what));
            while (u.length() > 60) u.remove(0);
            prefs(c).edit().putString("uses", u.toString()).apply();
        } catch (JSONException ignored) { }
    }

    /** 켜다 멈춰서 저절로 다시 부른 일을 적어 둔다 — 위젯을 쓴 날로는 안 친다 */
    static synchronized void note(Context c, String what) {
        try {
            JSONArray u = read(c, "uses").put(new JSONObject().put("k", shortId()).put("t", "use").put("i", what));
            while (u.length() > 60) u.remove(0);
            prefs(c).edit().putString("uses", u.toString()).apply();
        } catch (JSONException ignored) { }
    }

    /** 앱에 넘길 것 전부 = 쓴 기록 + 위젯에서 한 일 */
    static synchronized JSONArray outbox(Context c) {
        JSONArray a = read(c, "ops"), u = read(c, "uses");
        for (int i = 0; i < u.length(); i++) a.put(u.opt(i));
        return a;
    }

    private static JSONObject days(Context c) { try { return new JSONObject(prefs(c).getString("days", "{}")); } catch (JSONException e) { return new JSONObject(); } }

    /** 그 날부터 그 날까지 쓴 돈(두 날 다 넣는다) */
    static synchronized long sum(Context c, String from, String to) {
        JSONObject d = days(c);
        long s = 0;
        for (java.util.Iterator<String> i = d.keys(); i.hasNext(); ) { String k = i.next(); if (k.compareTo(from) >= 0 && k.compareTo(to) <= 0) s += d.optLong(k); }
        return s;
    }

    /** 앱에서 정한 달 시작일(1~28)과 주 시작 요일(0=일) */
    static int monthStart(Context c) { return prefs(c).getInt("mstart", 1); }
    static int weekStart(Context c) { return prefs(c).getInt("wstart", 1); }

    /** 창업자 폰인가 — 이 폰에서는 쿠팡을 수익 링크가 아니라 보통 주소로 연다(본인이 산 것이 실적에 섞이지 않게) */
    static boolean mine(Context c) { return prefs(c).getBoolean("mine", false); }

    /** 앱과 이어진 데까지 — 1 준비 · 2 확인 · 3 글문 · 4 주고받음. 앱을 켤 때마다 처음부터 */
    static void link(Context c, String step) { prefs(c).edit().putString("link", step).putLong("linkat", System.currentTimeMillis()).apply(); }
    static String linkText(Context c) {
        String s = prefs(c).getString("link", "");
        return "4".equals(s) ? "한끼 앱과 연결됐어요" : "한끼 앱을 열면 연결돼요 (" + (s.isEmpty() ? "0" : s) + ")";
    }

    /** 「사러가기」에 보일 가게 */
    static JSONArray malls(Context c) {
        JSONArray a = new JSONArray(), old = read(c, "malls");
        for (int i = 0; i < old.length(); i++) if (WidgetMallActivity.known(old.opt(i)) >= 0) a.put(old.opt(i));
        if (a.length() == 0) for (int i = 0; i < WidgetMallActivity.BASIC; i++) a.put(WidgetMallActivity.MALLS[i][0]);
        return a;
    }
    static void malls(Context c, JSONArray a) { prefs(c).edit().putString("malls", a.toString()).commit(); }

    /** 앱에서 정한 예산 — which: w(주) · m(달). 안 정했으면 0 */
    static long budget(Context c, String which) { return prefs(c).getLong("budget" + which, 0); }

    /** 앱에서 날짜로 정한 기간 — 며칠(0 = 안 정함, 한 주) · 시작한 날 */
    static int own(Context c) { return prefs(c).getInt("own", 0); }
    static String ownFrom(Context c) { return prefs(c).getString("ownfrom", ""); }

    /** 위젯마다 어느 장을 펴 뒀나 — 0 살 것 · 1 쓴 돈 */
    static int tab(Context c, int id) { return prefs(c).getInt("tab" + id, 0); }
    static void tab(Context c, int id, int t) { prefs(c).edit().putInt("tab" + id, t).commit(); }
    static void forget(Context c, int[] ids) {
        SharedPreferences.Editor e = prefs(c).edit();
        for (int i : ids) for (String k : new String[]{"tab", "color", "alpha", "size"}) e.remove(k + i);
        e.apply();
    }

    /** 꾸미기 — color 0~5 · alpha 30~100(%) · size 0~2 */
    static int look(Context c, String what, int id) { return prefs(c).getInt(what + id, "alpha".equals(what) ? 100 : 0); }
    static void look(Context c, int id, int color, int alpha, int size) {
        prefs(c).edit().putInt("color" + id, color).putInt("alpha" + id, alpha).putInt("size" + id, size).commit();
    }

    /** 웹앱이 보낸 것. {v:1, items, costs, days, ms, ws, bw, bm, me, ack} — 모양이 틀리면 아무것도 안 바꾼다. */
    static synchronized boolean receive(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            if (o.optInt("v") != 1) return false;
            State s = new State();
            JSONArray in = o.getJSONArray("items"), co = o.optJSONArray("costs");
            for (int i = 0; i < in.length() && s.items.length() < MAX_ITEMS; i++) {
                JSONObject x = in.optJSONObject(i);
                if (x == null) continue;
                String name = clean(x.optString("n"), 40), id = x.optString("i");
                if (!name.isEmpty() && !id.isEmpty() && id.length() <= 40)
                    s.items.put(new JSONObject().put("i", id).put("n", name).put("d", x.optBoolean("d")));
            }
            for (int i = 0; co != null && i < co.length() && s.costs.length() < MAX_COSTS; i++) {
                JSONObject x = co.optJSONObject(i);
                if (x == null || x.optLong("w") <= 0 || !day(x.optString("d"))) continue;
                s.costs.put(new JSONObject().put("i", x.optString("i")).put("d", x.optString("d")).put("n", clean(x.optString("n"), 40)).put("w", x.optLong("w")).put("c", x.optString("c")));
            }
            JSONObject days = o.optJSONObject("days");
            if (days != null) for (java.util.Iterator<String> i = days.keys(); i.hasNext(); ) { String k = i.next(); if (day(k) && days.optLong(k) > 0) s.days.put(k, days.optLong(k)); }
            else for (int i = 0; i < s.costs.length(); i++) s.spend(s.costs.getJSONObject(i).optString("d"), s.costs.getJSONObject(i).optLong("w"));   // 옛 웹앱은 날짜별 합계를 안 보낸다
            int ms = o.optInt("ms", 1), ws = o.optInt("ws", 1);
            s.ms = ms >= 1 && ms <= 28 ? ms : 1;
            s.ws = ws >= 0 && ws <= 6 ? ws : 1;
            int wl = o.optInt("wl");
            if (wl >= 1 && wl <= 60 && day(o.optString("wa"))) { s.own = wl; s.ownFrom = o.optString("wa"); }
            // 위젯에서 정한 것이 앱에 못 간 채 남아 있어도, 그 뒤에 «앱에서» 새로 정했으면 앱 것이 맞다(나중에 정한 쪽) — 안 그러면 위젯이 옛 날짜를 도로 덮는다(창업자 2026-12-31 「위젯은 안바뀌었어」)
            long said = o.optLong("sa");   // 앱에서 날짜를 정한 시각
            prefs(c).edit().putLong("budgetw", Math.max(0, o.optLong("bw"))).putLong("budgetm", Math.max(0, o.optLong("bm"))).putBoolean("mine", o.optInt("me") == 1).commit();
            JSONArray ops = drop(read(c, "ops"), o.optJSONArray("ack"));
            prefs(c).edit().putString("uses", drop(read(c, "uses"), o.optJSONArray("ack")).toString()).apply();
            // 아직 앱이 못 받은 «위젯에서 한 일»은 새 목록 위에 다시 얹는다 — 안 그러면 방금 한 체크가 풀려 보인다
            for (int i = ops.length() - 1; i >= 0; i--) if ("start".equals(ops.getJSONObject(i).optString("t")) && ops.getJSONObject(i).optLong("at") < said) ops.remove(i);
            for (int i = 0; i < ops.length(); i++) s.apply(ops.getJSONObject(i));
            s.save(c, ops);
            return true;
        } catch (JSONException e) {
            return false;
        }
    }

    static synchronized boolean toggle(Context c, String id) {
        JSONArray items = read(c, "items");
        for (int i = 0; i < items.length(); i++) {
            JSONObject x = items.optJSONObject(i);
            if (x != null && id.equals(x.optString("i"))) return push(c, "t", "check", "i", id, "d", !x.optBoolean("d"));
        }
        return true;
    }

    static boolean add(Context c, String name) {
        String n = clean(name, 40);
        return !n.isEmpty() && push(c, "t", "add", "i", "w" + shortId(), "n", n);
    }

    /** 적어 둔 살 것의 글자만 고친다(창업자 2027-01-02 「적어놓고 다시 수정하는게 없네」) */
    static boolean rename(Context c, String id, String name) {
        String n = clean(name, 40);
        return !n.isEmpty() && push(c, "t", "edit", "i", id, "n", n);
    }

    static boolean remove(Context c, JSONArray ids) { return ids.length() == 0 || push(c, "t", "del", "is", ids); }

    static boolean order(Context c, JSONArray ids) { return push(c, "t", "order", "is", ids); }

    /** 쓴 돈 — kind: shop(장보기) | out(배달·외식) */
    static boolean cost(Context c, String kind, long won, String memo, String day) { return cost(c, "w" + shortId(), kind, won, memo, day); }

    /** 합계를 며칠부터 · 무슨 요일부터 셀지 */
    /** week = 요일을 새로 골랐나 — 앱에서 날짜로 정한 기간이 있어도 한 주로 돌아간다 */
    static boolean start(Context c, int ms, int ws, boolean week, long month) { return push(c, "t", "start", "ms", ms, "ws", ws, "wk", week ? 1 : 0, "bm", month, "at", System.currentTimeMillis()); }

    /** 날짜와 금액으로 정한 기간 — from 부터 n 일 동안 won 원(창업자 2027-01-02 「1.2일부터 13일까지 30만원만 쓰고싶다 … 위젯에서」) */
    static boolean start(Context c, int ms, int ws, String from, int n, long won, long month) {
        return n >= 1 && n <= 60 && day(from) && won >= 10000 && push(c, "t", "start", "ms", ms, "ws", ws, "wk", 0, "wl", n, "wa", from, "bw", won, "bm", month, "at", System.currentTimeMillis());
    }

    static boolean removeCost(Context c, String id) { return push(c, "t", "costdel", "i", id); }

    /** 같은 번호가 있으면 고치고, 없으면 새로 적는다 */
    static boolean cost(Context c, String id, String kind, long won, String memo, String day) {
        return won > 0 && won <= 9999999 && day(day)
                && push(c, "t", "cost", "i", id, "c", "shop".equals(kind) ? "shop" : "out", "w", won, "m", clean(memo, 40), "d", day);
    }

    private static synchronized boolean push(Context c, Object... kv) {
        try {
            JSONArray ops = read(c, "ops");
            // 순서를 연달아 바꾸면 마지막 것만 남긴다(한 번이 아주 길다)
            if (("order".equals(kv[1]) || "start".equals(kv[1])) && ops.length() > 0 && kv[1].equals(ops.getJSONObject(ops.length() - 1).optString("t"))) ops.remove(ops.length() - 1);
            // 같은 줄을 껐다 켰다 해도 마지막 것만
            if ("check".equals(kv[1]) || "edit".equals(kv[1])) for (int i = ops.length() - 1; i >= 0; i--) { JSONObject x = ops.getJSONObject(i); if (kv[1].equals(x.optString("t")) && x.optString("i").equals(kv[3])) ops.remove(i); }
            // 가득 차면 «앱이 이미 켜져서 받아 간 것»부터 비운다 — 앱이 「받았다」를 못 알려 주는 폰에서도 안 막히게(앱은 같은 일을 두 번 안 한다)
            JSONArray seen = read(c, "seen");
            for (int i = 0; ops.length() >= MAX_OPS && i < ops.length(); ) if (has(seen, ops.getJSONObject(i).optString("k"))) ops.remove(i); else i++;
            if (ops.length() >= MAX_OPS) return false;   // 앱을 아주 오래 안 열었다 — 부르는 쪽이 알려 준다
            JSONObject op = new JSONObject().put("k", shortId());
            for (int i = 0; i < kv.length; i += 2) op.put((String) kv[i], kv[i + 1]);
            ops.put(op);
            State s = new State();
            s.items = read(c, "items");
            s.costs = read(c, "costs");
            s.days = days(c);
            s.ms = monthStart(c);
            s.ws = weekStart(c);
            s.own = own(c);
            s.ownFrom = ownFrom(c);
            s.apply(op);
            if (!s.save(c, ops)) return false;
            used(c, "");
            WidgetLink.send(c);   // 한끼가 켜져 있으면 바로 알려 준다
            return true;
        } catch (JSONException e) {
            return false;
        }
    }

    private static final class State {
        JSONArray items = new JSONArray(), costs = new JSONArray();
        JSONObject days = new JSONObject();
        int ms = 1, ws = 1, own = 0;   // 달 시작일 · 주 시작 요일 · 앱에서 날짜로 정한 기간(며칠)
        String ownFrom = "";
        long bw = -1, bm = -1;   // 위젯에서 정한 기간·달 금액(-1 = 안 건드림 · 달은 0 = 안 정함)

        void spend(String d, long won) throws JSONException { days.put(d, Math.max(0, days.optLong(d) + won)); }

        void apply(JSONObject op) throws JSONException {
            String t = op.optString("t"), id = op.optString("i");
            if ("add".equals(t)) {
                if (at(items, id) < 0) items.put(new JSONObject().put("i", id).put("n", op.optString("n")).put("d", false));
            } else if ("check".equals(t)) {
                int i = at(items, id);
                if (i >= 0) items.getJSONObject(i).put("d", op.optBoolean("d"));
            } else if ("edit".equals(t)) {
                int i = at(items, id);
                if (i >= 0) items.getJSONObject(i).put("n", op.optString("n"));
            } else if ("del".equals(t)) {
                JSONArray left = new JSONArray();
                for (int i = 0; i < items.length(); i++) if (!has(op.getJSONArray("is"), items.getJSONObject(i).optString("i"))) left.put(items.get(i));
                items = left;
            } else if ("order".equals(t)) {
                JSONArray ids = op.getJSONArray("is"), out = new JSONArray();
                for (int i = 0; i < ids.length(); i++) { int a = at(items, ids.optString(i)); if (a >= 0) out.put(items.get(a)); }
                for (int i = 0; i < items.length(); i++) if (!has(ids, items.getJSONObject(i).optString("i"))) out.put(items.get(i));
                items = out;
            } else if ("cost".equals(t)) {
                dropCost(id);
                String d = op.optString("d"), n = op.optString("m");
                if (n.isEmpty()) n = "shop".equals(op.optString("c")) ? "장보기" : "외식·배달";
                JSONObject row = new JSONObject().put("i", id).put("d", d).put("n", n).put("w", op.optLong("w")).put("c", op.optString("c"));
                JSONArray out = new JSONArray();
                boolean in = false;
                for (int i = 0; i < costs.length(); i++) {
                    if (!in && d.compareTo(costs.getJSONObject(i).optString("d")) >= 0) { out.put(row); in = true; }
                    out.put(costs.get(i));
                }
                if (!in) out.put(row);
                costs = out;
                spend(d, op.optLong("w"));
            } else if ("start".equals(t)) {
                ms = Math.max(1, Math.min(28, op.optInt("ms", 1)));
                ws = Math.max(0, Math.min(6, op.optInt("ws", 1)));
                if (op.has("bm")) bm = Math.max(0, op.optLong("bm"));
                if (op.optInt("wk") == 1) { own = 0; ownFrom = ""; }   // 요일을 새로 골랐으면 한 주로 돌아간다
                else if (op.optInt("wl") > 0) { own = op.optInt("wl"); ownFrom = op.optString("wa"); bw = op.optLong("bw"); }
            } else if ("costdel".equals(t)) {
                dropCost(id);
            }
        }

        private void dropCost(String id) throws JSONException {
            int i = at(costs, id);
            if (i < 0) return;
            spend(costs.getJSONObject(i).optString("d"), -costs.getJSONObject(i).optLong("w"));
            costs.remove(i);
        }

        boolean save(Context c, JSONArray ops) {
            return prefs(c).edit().putLong("budgetw", bw >= 0 ? bw : budget(c, "w")).putLong("budgetm", bm >= 0 ? bm : budget(c, "m")).putString("items", items.toString()).putString("costs", costs.toString())
                    .putString("days", days.toString()).putInt("mstart", ms).putInt("wstart", ws).putInt("own", own).putString("ownfrom", ownFrom).putString("ops", ops.toString()).commit();
        }
    }

    private static int at(JSONArray a, String id) {
        for (int i = 0; i < a.length(); i++) { JSONObject x = a.optJSONObject(i); if (x != null && id.equals(x.optString("i"))) return i; }
        return -1;
    }

    private static boolean has(JSONArray ids, String id) {
        for (int i = 0; i < ids.length(); i++) if (id.equals(ids.optString(i))) return true;
        return false;
    }

    private static JSONArray drop(JSONArray ops, JSONArray ack) throws JSONException {
        if (ack == null || ack.length() == 0) return ops;
        JSONArray left = new JSONArray();
        for (int i = 0; i < ops.length(); i++) if (!has(ack, ops.getJSONObject(i).optString("k"))) left.put(ops.get(i));
        return left;
    }

    /**
     * 한끼를 여는 주소에 «위젯이 있다»와 «위젯에서 한 일»을 붙인다.
     *  ⛔ 꼭 «#» 뒤에 — «?» 로 붙이면 인터넷이 없을 때 앱이 안 열리고, 많이 적으면 서버가 긴 주소를 거절한다(2026-12-30 재현).
     */
    static Uri url(Context c, Uri uri) {
        if (uri == null || !"peachfam0307-glitch.github.io".equals(uri.getHost())) return uri;
        JSONArray ops = outbox(c), sent = new JSONArray();
        while (ops.toString().length() > 60000) ops.remove(ops.length() - 1);   // 앞에서부터 들어가는 만큼만. 나머지는 다음에
        for (int i = 0; i < ops.length(); i++) sent.put(ops.optJSONObject(i).optString("k"));
        prefs(c).edit().putString("sent", sent.toString()).apply();
        Uri.Builder b = uri.buildUpon().clearQuery();
        String go = "";
        for (String k : uri.getQueryParameterNames()) if ("go".equals(k)) go = uri.getQueryParameter(k); else for (String x : uri.getQueryParameters(k)) b.appendQueryParameter(k, x);
        String f = "wshell=1&n=" + shortId() + "&w=" + android.appwidget.AppWidgetManager.getInstance(c).getAppWidgetIds(new android.content.ComponentName(c, ShoppingWidget.class)).length;   // w = 바탕화면에 붙인 메모 수
        if (go != null && !go.isEmpty()) f += "&go=" + Uri.encode(go);
        if (ops.length() > 0) f += "&wops=" + Uri.encode(ops.toString());
        return b.encodedFragment(f).build();
    }

    /** 화면이 다 떴다 — 주소에 실어 보낸 것은 앱이 받아 갔다고 본다(가득 찼을 때만 비운다) */
    static synchronized void arrived(Context c) { prefs(c).edit().putString("seen", prefs(c).getString("sent", "[]")).apply(); }

    static boolean day(String d) { return d != null && d.matches("20\\d\\d-[01]\\d-[0-3]\\d"); }

    private static String clean(String s, int max) {
        String t = s == null ? "" : s.replaceAll("\\p{Cntrl}", " ").trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    private static String shortId() { return Long.toString(new java.security.SecureRandom().nextLong() >>> 1, 36); }
}
