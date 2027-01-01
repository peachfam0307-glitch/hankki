package io.github.peachfam0307_glitch.twa;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsService;
import androidx.browser.customtabs.CustomTabsSession;

import com.google.androidbrowserhelper.trusted.TwaLauncher;

import org.json.JSONException;
import org.json.JSONObject;

import java.lang.reflect.Field;

/**
 * 한끼(웹앱)가 켜져 있는 동안 위젯과 저절로 주고받는 글문.
 *  순서 = 화면이 뜸 → 우리 사이트가 이 앱을 인정하나 확인(assetlinks 의 use_as_origin) → 글문 열기 → 인사 → 주고받기
 *  📄 developer.chrome.com/docs/android/post-message-twa (2026-12-30 열람)
 *  ⛔⛔ 앱을 켜기 «전»에 크롬에 준비(warmup)를 불러 둬야 한다 — 안 부르면 확인도 글문도 전부 거절된다(크롬 CustomTabsConnection.validateRelationship).
 *     부품(TwaLauncher)은 빨리 켜려고 그 부름을 건너뛴다 → 26판까지 한 번도 안 이어졌다(2026-12-30 창업자 폰에서 확인). 앱이 앞에 있을 때만 받아 준다.
 *  ⛔ 어느 한 칸이 안 돼도 앱은 그대로 돈다 — 그때는 「담기」를 누를 때 주소로 넘기는 길(WidgetReceiveActivity)이 있다.
 */
final class WidgetLink extends CustomTabsCallback {
    static final Uri SITE = Uri.parse("https://peachfam0307-glitch.github.io");
    private static WidgetLink live;
    private Context c;
    private TwaLauncher launcher;
    private boolean landed, trusted, ready;
    private int tries;
    private static final android.os.Handler MAIN = new android.os.Handler(android.os.Looper.getMainLooper());

    /** 크롬에 준비를 부르고 나서 앱을 켠다. 크롬이 대답을 안 하면 0.7초 뒤에 그냥 켠다 */
    static void warm(android.app.Activity a, Runnable go) {
        Context c = a.getApplicationContext();
        boolean[] gone = {false};
        Runnable once = () -> { if (!gone[0]) { gone[0] = true; go.run(); } };
        WidgetStore.link(c, "");
        String chrome = null;
        try { chrome = com.google.androidbrowserhelper.trusted.TwaProviderPicker.pickProvider(a.getPackageManager()).provider; } catch (RuntimeException ignored) { }
        boolean bound = false;
        try {
            bound = chrome != null && androidx.browser.customtabs.CustomTabsClient.bindCustomTabsService(c, chrome, new androidx.browser.customtabs.CustomTabsServiceConnection() {
                @Override public void onCustomTabsServiceConnected(android.content.ComponentName n, androidx.browser.customtabs.CustomTabsClient x) {
                    try { if (x.warmup(0)) WidgetStore.link(c, "1"); } catch (RuntimeException ignored) { }
                    once.run();
                    MAIN.postDelayed(() -> { try { c.unbindService(this); } catch (RuntimeException ignored) { } }, 20000);
                }
                @Override public void onServiceDisconnected(android.content.ComponentName n) { }
            });
        } catch (RuntimeException ignored) { }
        if (bound) MAIN.postDelayed(once, 700); else once.run();
    }

    TwaLauncher watch(Context c, TwaLauncher l) {
        // 다시 부를 때는 앞의 것을 버린다 — 늦게 온 대답이 앱을 두 번 켜지 않게
        if (launcher != null) try { launcher.destroy(); } catch (RuntimeException ignored) { }
        this.c = c.getApplicationContext(); launcher = l; live = this; return l;
    }

    /**
     * 꼬르곰 화면에서 안 넘어가는 것을 지킨다(2027-01-01 창업자 폰 「껐다 켜도 계속 이래」).
     *  부품(TwaLauncher)은 크롬의 대답을 «끝없이» 기다린다 — 대답이 안 오거나 중간에 끊기면 아무 말 없이 선다.
     *  4초마다 본다 → 두 번까지 다시 부른다 → 그래도 안 되면 크롬 창으로 바로 연다(저장한 것은 같은 곳이라 그대로 보인다).
     *  넘어갔으면 부품이 이 화면을 닫는다(isFinishing) → 그때 멈춘다. 화면이 안 보이는 동안은 세지 않는다.
     */
    static final long WAIT = 4000;
    static void guard(android.app.Activity a, java.util.function.BooleanSupplier seen, Runnable go, Runnable plain) {
        int[] n = {0};
        MAIN.postDelayed(new Runnable() {
            @Override public void run() {
                if (a.isFinishing() || a.isDestroyed()) return;
                if (seen.getAsBoolean()) {
                    boolean last = ++n[0] > 2;
                    WidgetStore.note(a, last ? "stuck_plain" : "stuck_retry");
                    try { (last ? plain : go).run(); } catch (RuntimeException ignored) { }
                    if (last) return;
                }
                MAIN.postDelayed(this, WAIT);
            }
        }, WAIT);
    }

    /** 부품을 거치지 않고 크롬 창으로 연다. 크롬이 없으면 아무 브라우저나 */
    static void plain(android.app.Activity a, Uri uri) {
        Intent in = new androidx.browser.customtabs.CustomTabsIntent.Builder().setShowTitle(true).build().intent.setData(uri);
        String chrome = null;
        try { chrome = com.google.androidbrowserhelper.trusted.TwaProviderPicker.pickProvider(a.getPackageManager()).provider; } catch (RuntimeException ignored) { }
        try { a.startActivity(in.setPackage(chrome)); }
        catch (android.content.ActivityNotFoundException | SecurityException e) {
            try { a.startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (android.content.ActivityNotFoundException none) { return; }
        }
        a.finish();
    }

    /** 부품 2.8.0 은 session 을 안 내준다(다음 판에서 열린다고 한다) → 열리면 이 자리만 바꾼다. 이름은 proguard 로 지킨다. */
    private CustomTabsSession session() {
        try {
            Field f = TwaLauncher.class.getDeclaredField("mSession");
            f.setAccessible(true);
            return launcher == null ? null : (CustomTabsSession) f.get(launcher);
        } catch (ReflectiveOperationException | RuntimeException e) {
            return null;
        }
    }

    @Override public void onNavigationEvent(int event, Bundle extras) {
        if (c == null) return;
        // 앱이 다시 앞으로 왔다 — 끊겼으면 다시 잇고, 이어져 있으면 그동안 위젯에서 한 일을 넘긴다
        // (처음 켤 때는 화면이 다 뜬 뒤에 잇는다)
        if (event == TAB_SHOWN) { if (landed && (!ready || !hand(c))) again(); return; }
        if (event != NAVIGATION_FINISHED) return;
        landed = true;
        ready = false;
        tries = 0;
        WidgetStore.arrived(c);
        ask();
    }

    /** 확인 → 글문. 거절당하면 조금 뒤에 다시(다섯 번까지) */
    private final Runnable asking = this::ask;
    private void again() { ready = false; tries = 0; MAIN.post(asking); }
    private void ask() {
        MAIN.removeCallbacks(asking);
        if (ready) return;
        boolean ok = false;
        try {
            CustomTabsSession s = session();
            if (s != null) ok = trusted ? s.requestPostMessageChannel(SITE, SITE, new Bundle()) : s.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, SITE, null);
        } catch (RuntimeException ignored) { }
        if (tries++ < 5) MAIN.postDelayed(asking, ok ? 4000 : 1500);
    }

    @Override public void onRelationshipValidationResult(int relation, Uri origin, boolean ok, Bundle extras) {
        if (relation != CustomTabsService.RELATION_USE_AS_ORIGIN || !ok || trusted) return;
        trusted = true;
        WidgetStore.link(c, "2");
        MAIN.post(asking);
    }

    @Override public void onMessageChannelReady(Bundle extras) {
        ready = post("hankki-widget");
        if (ready) { live = this; WidgetStore.link(c, "3"); hand(c); }
    }

    @Override public void onPostMessage(String message, Bundle extras) {
        if (message == null || message.length() >= 40000) return;
        if (WidgetStore.receive(c, message)) { WidgetStore.link(c, "4"); ShoppingWidget.refresh(c); }
        post("{\"pong\":1}");   // 「들었다」 — 대답이 없으면 웹앱이 «길이 끊겼다»를 안다(29판부터 · 폰이 껍데기를 재우면 끊긴다)
        if (message.contains("\"ping\"")) hand(c);
    }

    private boolean post(String text) {
        try { CustomTabsSession s = session(); return s != null && s.postMessage(text, null) == CustomTabsService.RESULT_SUCCESS; } catch (RuntimeException e) { return false; }
    }

    /** 위젯에서 한 일을 이 길로 넘긴다. 넣지 못했으면 false */
    private boolean hand(Context c) {
        if (WidgetStore.outbox(c).length() == 0) return true;
        try { return post(new JSONObject().put("ops", WidgetStore.outbox(c)).toString()); } catch (JSONException e) { return false; }
    }

    /** 위젯에서 한 일을 넘긴다 — 이어져 있지 않거나 넣지 못했으면 false (끊긴 길은 그 자리에서 다시 잇는다) */
    static boolean send(Context c) {
        WidgetLink l = live;
        if (l == null || !l.ready) return false;
        if (l.hand(c)) return true;
        l.again();
        return false;
    }
}
