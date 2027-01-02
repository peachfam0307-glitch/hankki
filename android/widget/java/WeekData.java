package io.github.peachfam0307_glitch.twa;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.LinkedHashSet;

/**
 * 이번 주 레시피와 이달의 테마 그림 — 우리 사이트의 파일 하나(widget/week.json)를 받아 폰에 둔다. 유저 자료는 안 나간다.
 *  앞으로 몇 주치가 같이 들어 있어서, 인터넷이 없어도 월요일이 되면 저절로 바뀐다.
 */
final class WeekData {
    private static final String FILE = "hankki_week";
    static final long EVERY = 20 * 3600 * 1000L;   // 하루 한 번쯤만 묻는다

    private WeekData() {}

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(FILE, Context.MODE_PRIVATE); }

    private static JSONObject all(Context c) { try { return new JSONObject(prefs(c).getString("week", "{}")); } catch (JSONException e) { return new JSONObject(); } }

    /** 오늘이 든 주 — 시작한 것 중 제일 늦은 것 */
    static JSONObject now(Context c, String today) { return latest(all(c).optJSONArray("weeks"), today); }

    /** 오늘 보여줄 덩이들 — [제목, [{id,t,img}…]] 이 차례로. 무엇을 보일지는 웹이 정한다(widget-week.mjs) */
    static JSONArray sections(Context c, String today) {
        JSONArray out = new JSONArray();
        JSONObject d = latest(all(c).optJSONArray("days"), today), r = all(c).optJSONObject("r");
        JSONArray s = d == null || r == null ? null : d.optJSONArray("s");
        for (int i = 0; s != null && i < s.length(); i++) {
            JSONArray one = s.optJSONArray(i), ids = one == null ? null : one.optJSONArray(1), items = new JSONArray();
            for (int k = 0; ids != null && k < ids.length() && k < 12; k++) {
                JSONArray x = r.optJSONArray(ids.optString(k));
                try { if (x != null) items.put(new JSONObject().put("id", ids.optString(k)).put("t", x.optString(0)).put("img", x.optString(1))); } catch (JSONException ignored) { }
            }
            if (items.length() > 0) out.put(new JSONArray().put(one.optString(0)).put(items));
        }
        JSONObject w = out.length() > 0 ? null : now(c, today);   // 옛 파일이면 이번 주 재료만
        if (w != null && w.optJSONArray("items") != null) out.put(new JSONArray().put("이번 주 재료, " + w.optString("title")).put(w.optJSONArray("items")));
        return out;
    }

    private static JSONObject latest(JSONArray a, String today) {
        JSONObject best = null;
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONObject x = a.optJSONObject(i);
            if (x != null && x.optString("from").compareTo(today) <= 0 && (best == null || x.optString("from").compareTo(best.optString("from")) > 0)) best = x;
        }
        return best;
    }

    /** 그림이 두 장(장보기 · 나머지 장) 든 것만 쓴다 — 31판까지의 옛 테마는 안 그린다 */
    private static JSONObject theme(Context c) { JSONObject t = latest(all(c).optJSONArray("themes"), ShoppingWidget.today()); return t == null || t.optString("img1").isEmpty() ? null : t; }

    static int themeColor(Context c) {
        JSONObject t = theme(c);
        try { return t == null ? 0xFFFBF4EA : android.graphics.Color.parseColor(t.optString("base")); } catch (IllegalArgumentException e) { return 0xFFFBF4EA; }
    }

    /** 장마다 다른 그림 — img 장보기 · img1 가계부 · img2 레시피(없으면 img1). 창업자 2027-01-02 「장보기랑 가계부랑 레시피에 토끼 각각 다르게」 */
    static File themeFile(Context c, int page) { JSONObject t = theme(c); File f = t == null ? null : file(c, t.optString(page == 0 ? "img" : page == 2 && !t.optString("img2").isEmpty() ? "img2" : "img1")); return f != null && f.exists() ? f : null; }

    static File file(Context c, String path) { return path.isEmpty() ? null : new File(new File(c.getFilesDir(), "widget"), path.replaceAll("[^A-Za-z0-9._-]", "_")); }

    static String site = ShoppingWidget.HOME;   // 시험에서만 바꾼다
    private static final long AGAIN = 10 * 60000L;

    /**
     * 받으러 갈 때 = 하루가 지났거나, 보여줄 그림이 폰에 없거나(10분에 한 번까지).
     *  2027-01-01 사고 — 하루 한 번 «그날 것»만 받아서, 날이 바뀌어 새 레시피가 뜨면 네 칸이 다 꼬르곰이었다(창업자 「가끔 이렇게보여」)
     */
    static boolean need(Context c) {
        if (Math.abs(System.currentTimeMillis() - prefs(c).getLong("try", 0)) < AGAIN) return false;
        if (old(c)) return true;
        for (String p : wanted(c, ShoppingWidget.today())) if (!file(c, p).exists()) return true;
        return false;
    }

    /** 오늘 그림 먼저, 그다음 사흘 치 — 레시피는 월·수·금에 바뀌어서 사흘이면 다음 것이 꼭 든다 */
    static LinkedHashSet<String> wanted(Context c, String today) {
        LinkedHashSet<String> out = new LinkedHashSet<>();
        for (int n = 0; n <= 3; n++) {
            String day = ShoppingWidget.plus(today, n);
            JSONObject t = latest(all(c).optJSONArray("themes"), day);
            if (t != null && !t.optString("img1").isEmpty()) { out.add(t.optString("img")); out.add(t.optString("img1")); out.add(t.optString("img2")); }
            JSONArray all = sections(c, day);
            for (int i = 0; i < all.length(); i++) {
                JSONArray it = all.optJSONArray(i).optJSONArray(1);
                for (int k = 0; k < it.length(); k++) out.add(it.optJSONObject(k).optString("img"));
            }
        }
        out.remove("");
        return out;
    }

    static boolean old(Context c) { return Math.abs(System.currentTimeMillis() - prefs(c).getLong("at", 0)) > EVERY; }

    /** 모자란 것이 있으면 뒤에서 받으러 간다. 없으면 아무 일도 안 한다 */
    static synchronized boolean go(Context c, Runnable end) {
        if (!need(c)) return false;
        prefs(c).edit().putLong("try", System.currentTimeMillis()).commit();
        Context app = c.getApplicationContext();
        new Thread(() -> { try { fetch(app, () -> ShoppingWidget.refresh(app)); ShoppingWidget.refresh(app); } catch (RuntimeException ignored) { } finally { end.run(); } }).start();
        return true;
    }

    /** 받아 온다(화면 밖에서 부를 것). 하나라도 실패하면 가진 것을 그대로 쓴다. */
    static void fetch(Context c, Runnable shown) {
        if (old(c)) {
            try {
                JSONObject o = new JSONObject(new String(get(site + "widget/week.json", 200000), "UTF-8"));
                if (o.optInt("v") != 1 || o.optJSONArray("weeks") == null) return;
                prefs(c).edit().putString("week", o.toString()).putLong("at", System.currentTimeMillis()).commit();
            } catch (IOException | JSONException e) { return; }
            shown.run();   // 글부터 보이고 그림은 받는 대로
        }
        int got = 0;
        for (String p : wanted(c, ShoppingWidget.today())) if (image(c, p) && ++got % 4 == 0) shown.run();   // 네 장 받을 때마다 보인다
        sweep(c);
    }

    /** 지난 주 그림을 지운다 — 안 지우면 폰에 해마다 10MB 쯤 쌓인다 */
    static void sweep(Context c) {
        File[] have = new File(c.getFilesDir(), "widget").listFiles();
        String all = prefs(c).getString("week", "{}").replaceAll("\\\\?/", "_");
        for (int i = 0; have != null && i < have.length; i++) if (!all.contains(have[i].getName())) have[i].delete();
    }

    private static boolean image(Context c, String path) {
        File f = file(c, path);
        if (f == null || f.exists()) return false;
        try {
            byte[] b = get(site + path, 1500000);
            if (BitmapFactory.decodeByteArray(b, 0, b.length) == null) return false;
            f.getParentFile().mkdirs();
            File tmp = new File(f.getPath() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(b); }
            return tmp.renameTo(f);
        } catch (IOException ignored) { return false; }
    }

    private static byte[] get(String url, int max) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(5000);
        h.setReadTimeout(6000);
        try (InputStream in = h.getInputStream()) {
            if (h.getResponseCode() != 200) throw new IOException("http " + h.getResponseCode());
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too big"); }
            return o.toByteArray();
        } finally { h.disconnect(); }
    }

    /** 위젯에 넣을 작은 그림(긴 쪽 260칸) */
    static Bitmap small(Context c, String path) {
        File f = file(c, path);
        if (f == null || !f.exists()) return null;
        Bitmap b = BitmapFactory.decodeFile(f.getPath());
        if (b == null) return null;
        float k = 260f / Math.max(b.getWidth(), b.getHeight());
        return k >= 1 ? b : Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * k), Math.round(b.getHeight() * k), true);
    }
}
