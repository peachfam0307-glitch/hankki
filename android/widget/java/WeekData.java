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

    /** 지난주 — 오늘이 든 주 바로 앞 */
    static JSONObject before(Context c, String today) {
        JSONObject w = now(c, today);
        JSONArray a = all(c).optJSONArray("weeks"), old = new JSONArray();
        for (int i = 0; w != null && a != null && i < a.length(); i++) if (a.optJSONObject(i) != null && a.optJSONObject(i).optString("from").compareTo(w.optString("from")) < 0) old.put(a.optJSONObject(i));
        return latest(old, today);
    }

    private static JSONObject latest(JSONArray a, String today) {
        JSONObject best = null;
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONObject x = a.optJSONObject(i);
            if (x != null && x.optString("from").compareTo(today) <= 0 && (best == null || x.optString("from").compareTo(best.optString("from")) > 0)) best = x;
        }
        return best;
    }

    private static JSONObject theme(Context c) { return latest(all(c).optJSONArray("themes"), ShoppingWidget.today()); }

    static int themeColor(Context c) {
        JSONObject t = theme(c);
        try { return t == null ? 0xFFF6F6F0 : android.graphics.Color.parseColor(t.optString("base")); } catch (IllegalArgumentException e) { return 0xFFF6F6F0; }
    }

    static File themeFile(Context c) { JSONObject t = theme(c); File f = t == null ? null : file(c, t.optString("img")); return f != null && f.exists() ? f : null; }

    static File file(Context c, String path) { return path.isEmpty() ? null : new File(new File(c.getFilesDir(), "widget"), path.replaceAll("[^A-Za-z0-9._-]", "_")); }

    static boolean old(Context c) { return Math.abs(System.currentTimeMillis() - prefs(c).getLong("at", 0)) > EVERY; }

    /** 받아 온다(화면 밖에서 부를 것). 하나라도 실패하면 가진 것을 그대로 쓴다. */
    static void fetch(Context c, Runnable shown) {
        try {
            JSONObject o = new JSONObject(new String(get(ShoppingWidget.HOME + "widget/week.json", 200000), "UTF-8"));
            if (o.optInt("v") != 1 || o.optJSONArray("weeks") == null) return;
            prefs(c).edit().putString("week", o.toString()).putLong("at", System.currentTimeMillis()).commit();
        } catch (IOException | JSONException e) { return; }
        shown.run();   // 글부터 보이고 그림은 받는 대로
        String today = ShoppingWidget.today();
        JSONObject t = theme(c);
        if (t != null) image(c, t.optString("img"));
        for (JSONObject w : new JSONObject[]{now(c, today), before(c, today)}) {
            JSONArray it = w == null ? null : w.optJSONArray("items");
            for (int i = 0; it != null && i < it.length() && i < 4; i++) image(c, it.optJSONObject(i).optString("img"));
        }
        sweep(c);
    }

    /** 지난 주 그림을 지운다 — 안 지우면 폰에 해마다 10MB 쯤 쌓인다 */
    static void sweep(Context c) {
        File[] have = new File(c.getFilesDir(), "widget").listFiles();
        String all = prefs(c).getString("week", "{}").replaceAll("\\\\?/", "_");
        for (int i = 0; have != null && i < have.length; i++) if (!all.contains(have[i].getName())) have[i].delete();
    }

    private static void image(Context c, String path) {
        File f = file(c, path);
        if (f == null || f.exists()) return;
        try {
            byte[] b = get(ShoppingWidget.HOME + path, 1500000);
            if (BitmapFactory.decodeByteArray(b, 0, b.length) == null) return;
            f.getParentFile().mkdirs();
            File tmp = new File(f.getPath() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(b); }
            tmp.renameTo(f);
        } catch (IOException ignored) { }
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
