package io.github.peachfam0307_glitch.twa;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.io.File;
import java.util.Random;

/**
 * 메모지 꾸미기 — 종이 · 비침 · 글자 크기.  📮 창업자 2026-12-30 「색배합 촌스럽지 않게 메모지 색 진하지않게 … 크라프트나 연한 격자 … 단색은 흰색이나 어두운계열」 · 「우리 월별 테마? 그건 연하게」
 *  격자·하양은 폰이 어두운 화면이면 저절로 어두운 종이가 된다. 이달의 테마 그림은 우리 사이트에서 받아 온다(WeekData) — 매달 앱을 새로 안 올린다.
 */
final class WidgetLook {
    static final String[] NAMES = {"격자", "하양", "크라프트", "어둡게", "이달", "오트", "세이지", "로즈", "안개", "눈사람"};
    static final int GRID = 0, WHITE = 1, KRAFT = 2, DARK = 3, THEME = 4, SNOW = 9;   // SNOW = 눈 오는 종이에 한끼 친구들과 곰 눈사람(창업자 2026-12-31 「크기를 확 줄여야」 · 「2번 괜찮은거 같아」)
    /** 뮤트 파스텔 — 📮 창업자 「세련된 파스텔로 해줄래 뮤트나 뉴트럴계열로」 : 오트 · 세이지 · 로즈 · 안개 */
    private static final int[] MUTE = {0xFFEFEAE1, 0xFFE4E9DF, 0xFFF0E5E1, 0xFFE2E8EC};
    private static final int[] TAB_DAY = {0xFFD9E1D2, 0xFFECDAD4, 0xFFD6DFE7}, TAB_NIGHT = {0xFF454B42, 0xFF4F4341, 0xFF404952};
    static final int TEXT = 0, OFF = 1, MAIN = 2;
    private static final int[] DAY_INK = {0xFF3A3633, 0xFF9A9189, 0xFF6F6256}, NIGHT_INK = {0xFFF2EBE0, 0xFF9C938A, 0xFFD8CCBD}, KRAFT_INK = {0xFF3F352B, 0xFF9B8A74, 0xFF6B5844};

    final Context c;
    final int color, alpha, width, height;
    final float scale;
    boolean faint;   // 가계부 · 레시피 장 — 글자가 오른쪽까지 차서 종이 그림을 더 연하게
    int top;   // 종이가 시작하는 자리(dp) — 그 위는 인덱스와 펭펭

    WidgetLook(Context c, int id) { this(c, id, WidgetStore.look(c, "color", id), WidgetStore.look(c, "alpha", id), WidgetStore.look(c, "size", id)); }

    /** 위젯 크기(dp). 시험에서는 forTest 로 넣는다 */
    static int[] forTest;

    private static int[] box(Context c, int id) {
        if (forTest != null) return forTest;
        Bundle o = AppWidgetManager.getInstance(c).getAppWidgetOptions(id);
        return o == null ? new int[2] : new int[]{o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0), o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0)};
    }

    WidgetLook(Context c, int id, int color, int alpha, int size) { this(c, box(c, id), color, alpha, size); }

    WidgetLook(Context c, int[] wh, int color, int alpha, int size) {
        this.c = c;
        this.color = Math.max(0, Math.min(NAMES.length - 1, color));
        this.alpha = Math.max(30, Math.min(100, alpha));
        scale = new float[]{1f, 1.17f, 1.35f}[Math.max(0, Math.min(2, size))];
        width = wh[0];
        height = wh[1];
    }

    static boolean dark(Context c) { return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }

    /** 이 종이에서 밤 글씨를 쓰나 */
    boolean night(boolean phoneDark) { return color == DARK || phoneDark && color <= WHITE; }

    int ink(int which, boolean phoneDark) { return (night(phoneDark) ? NIGHT_INK : color == KRAFT ? KRAFT_INK : DAY_INK)[which]; }

    /** 낮·밤 두 값을 같이 준다(안드로이드 12+) — 화면이 어두워지면 다시 안 그려도 저절로 바뀐다 */
    void ink(RemoteViews v, int view, int which) {
        if (Build.VERSION.SDK_INT >= 31) v.setColorInt(view, "setTextColor", ink(which, false), ink(which, true));
        else v.setTextColor(view, ink(which, dark(c)));
    }

    void icon(RemoteViews v, int view, int day, int night) {
        int a = night(false) ? night : day, b = night(true) ? night : day;
        if (Build.VERSION.SDK_INT >= 31 && a != b) v.setIcon(view, "setImageIcon", Icon.createWithResource(c, a), Icon.createWithResource(c, b));
        else v.setImageViewResource(view, dark(c) ? b : a);
    }

    void paper(RemoteViews v, int view) {
        if (Build.VERSION.SDK_INT >= 31 && night(false) != night(true)) v.setIcon(view, "setImageIcon", Icon.createWithBitmap(paper(false)), Icon.createWithBitmap(paper(true)));
        else v.setImageViewBitmap(view, paper(dark(c)));
        v.setInt(view, "setImageAlpha", Math.round(alpha * 2.55f));
    }

    /** 종이 바탕색 — 고른 인덱스가 종이와 이어져 보이게 같은 색을 쓴다 */
    int base(boolean phoneDark) {
        return night(phoneDark) ? 0xFF2E2C2A : color == KRAFT ? 0xFFEDE5D8 : color == GRID ? 0xFFFDFCF9 : color == THEME ? WeekData.themeColor(c) : color == SNOW ? 0xFFEDF2F5 : color > THEME ? MUTE[color - THEME - 1] : Color.WHITE;
    }

    /** 인덱스 한 장. 안 고른 것은 세이지 · 로즈 · 안개색으로 한 발 뒤에 */
    void tab(RemoteViews v, int view, int which, boolean on) {
        int a = on ? base(false) : (night(false) ? TAB_NIGHT : TAB_DAY)[which], b = on ? base(true) : (night(true) ? TAB_NIGHT : TAB_DAY)[which];
        if (Build.VERSION.SDK_INT >= 31) v.setColorInt(view, "setColorFilter", a, b);
        else v.setInt(view, "setColorFilter", dark(c) ? b : a);
        v.setInt(view, "setImageAlpha", Math.round((on ? alpha : Math.max(alpha, 80)) * 2.55f));
    }

    void size(RemoteViews v, int view, float sp) { v.setTextViewTextSize(view, TypedValue.COMPLEX_UNIT_SP, sp * scale); }

    /** 종이 한 장을 그린다. 화면보다 조금 성글게(1dp = 1.5칸) 그려서 가볍다. */
    Bitmap paper(boolean phoneDark) {
        float d = 1.5f, r = 24 * d;
        int w = Math.round((width > 0 ? Math.min(width, 700) : 340) * d), h = Math.round(Math.max(40, (height > 0 ? Math.min(height, 1000) : 300) - top) * d);
        Bitmap out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888), in = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas p = new Canvas(in);
        Paint q = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        boolean n = night(phoneDark);
        p.drawColor(base(phoneDark));
        if (color == GRID) {
            q.setColor(n ? 0xFF383532 : 0xFFF0ECE4);
            q.setStrokeWidth(d);
            for (float x = 14 * d; x < w; x += 16 * d) p.drawLine(x, 0, x, h, q);
            for (float y = 14 * d; y < h; y += 16 * d) p.drawLine(0, y, w, y, q);
        } else if (color == KRAFT) {
            kraft(p, q, w, h, d);
        } else if (color == SNOW) {
            snow(p, q, w, h, d);
        } else if (color == THEME) {
            Bitmap t = theme();
            if (t != null) {
                int th = Math.round(w * (float) t.getHeight() / t.getWidth());
                Bitmap band = Bitmap.createBitmap(w, th, Bitmap.Config.ARGB_8888);
                Canvas b = new Canvas(band);
                b.drawBitmap(t, null, new Rect(0, 0, w, th), q);
                Paint fade = new Paint();
                fade.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
                fade.setShader(new LinearGradient(0, 0, 0, th * .55f, 0x00000000, 0xFF000000, Shader.TileMode.CLAMP));   // 위쪽은 종이로 스며들게
                b.drawRect(0, 0, w, th, fade);
                Paint soft = new Paint(Paint.FILTER_BITMAP_FLAG);
                soft.setAlpha(92);   // 36% — 글씨가 먼저 읽히게 연하게
                p.drawBitmap(band, 0, h - th, soft);
            }
        }
        Paint s = new Paint(Paint.ANTI_ALIAS_FLAG);
        s.setShader(new BitmapShader(in, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
        new Canvas(out).drawRoundRect(new RectF(0, 0, w, h), r, r, s);
        return out;
    }

    /** 재생지 — 색은 한 톤 빼고, 잔 결 · 긴 섬유 · 짙은 티끌 · 가장자리 바느질 (창업자 2026-12-31 「질감이나 디테일을 넣자 색을 조금 빼거나」) */
    private static void kraft(Canvas p, Paint q, int w, int h, float d) {
        Random z = new Random(7);
        q.setStyle(Paint.Style.STROKE);
        q.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < w * h / 70; i++) {   // 잔 결
            q.setColor(z.nextInt(3) == 0 ? 0x38FFFFFF : 0x168A6E4B);
            q.setStrokeWidth(1);
            float x = z.nextInt(w), y = z.nextInt(h), a = z.nextFloat() * 6.28f, l = 1 + z.nextInt(6);
            p.drawLine(x, y, x + (float) Math.cos(a) * l, y + (float) Math.sin(a) * l, q);
        }
        for (int i = 0; i < w * h / (900 * d * d); i++) {   // 휘어진 긴 섬유
            q.setColor(i % 3 == 0 ? 0x4AFFFFFF : 0x2E9A7B52);
            q.setStrokeWidth(.7f * d);
            float x = z.nextInt(w), y = z.nextInt(h), a = z.nextFloat() * 6.28f, l = (5 + z.nextInt(9)) * d;
            android.graphics.Path f = new android.graphics.Path();
            f.moveTo(x, y);
            f.quadTo(x + (float) Math.cos(a + .5f) * l * .6f, y + (float) Math.sin(a + .5f) * l * .6f, x + (float) Math.cos(a) * l, y + (float) Math.sin(a) * l);
            p.drawPath(f, q);
        }
        q.setStyle(Paint.Style.FILL);
        for (int i = 0; i < w * h / (1500 * d * d); i++) { q.setColor(0x3A7A5C38); p.drawCircle(z.nextInt(w), z.nextInt(h), (.4f + z.nextFloat() * .5f) * d, q); }   // 티끌
        if (w > 200 * d) {   // 바느질 — 고르는 칸처럼 작은 데서는 뺀다
            q.setStyle(Paint.Style.STROKE);
            q.setColor(0x80B59A74);
            q.setStrokeWidth(1.2f * d);
            q.setPathEffect(new android.graphics.DashPathEffect(new float[]{6 * d, 4.5f * d}, 0));
            p.drawRoundRect(new RectF(7 * d, 7 * d, w - 7 * d, h - 7 * d), 18 * d, 18 * d, q);
            q.setPathEffect(null);
        }
        q.setStyle(Paint.Style.FILL);
    }

    /** 눈 언덕 둘 · 눈송이 · 오른쪽 아래 친구들(아랫줄 단추 위). 그림은 글자보다 늘 뒤로 물러난다 */
    private void snow(Canvas p, Paint q, int w, int h, float d) {
        q.setColor(0xFFF8FBFC);
        p.drawOval(new RectF(-w * .24f, h - 72 * d, w * .63f, h + 116 * d), q);
        q.setColor(Color.WHITE);
        p.drawOval(new RectF(w * .34f, h - 55 * d, w * 1.29f, h + 133 * d), q);
        Random z = new Random(5);
        for (int i = 0; i < w * h / (2600 * d * d); i++) p.drawCircle(z.nextFloat() * w, z.nextFloat() * (h - 60 * d), (.8f + z.nextInt(3) * .4f) * d, q);
        Bitmap f = BitmapFactory.decodeResource(c.getResources(), R.drawable.w_snow);
        float foot = top == 52 ? 50 * d : 7 * d, fw = Math.min(90 * d, w * (w < 200 * d ? .56f : .27f)), fh = fw * f.getHeight() / f.getWidth();
        if (fh > h - foot - 6 * d) { fh = h - foot - 6 * d; fw = fh * f.getWidth() / f.getHeight(); }
        if (fw < 26 * d) return;   // 납작한 위젯 — 알아볼 수 없게 작으면 눈만
        q.setAlpha(faint ? 71 : w < 200 * d ? 200 : 128);
        p.drawBitmap(f, null, new RectF(w - 10 * d - fw, h - foot - fh, w - 10 * d, h - foot), q);
        q.setAlpha(255);
    }

    private Bitmap theme() {
        File f = WeekData.themeFile(c);
        Bitmap b = f == null ? null : BitmapFactory.decodeFile(f.getPath());
        return b != null ? b : BitmapFactory.decodeResource(c.getResources(), R.drawable.w_theme);
    }
}
