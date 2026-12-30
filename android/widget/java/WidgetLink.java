package io.github.peachfam0307_glitch.twa;

import android.content.Context;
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
 *  ⛔ 어느 한 칸이 안 돼도 앱은 그대로 돈다 — 그때는 「담기」를 누를 때 주소로 넘기는 길(WidgetReceiveActivity)이 있다.
 */
final class WidgetLink extends CustomTabsCallback {
    static final Uri SITE = Uri.parse("https://peachfam0307-glitch.github.io");
    private static WidgetLink live;
    private Context c;
    private TwaLauncher launcher;
    private boolean trusted, ready;

    TwaLauncher watch(Context c, TwaLauncher l) { this.c = c.getApplicationContext(); launcher = l; live = this; return l; }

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
        if (event != NAVIGATION_FINISHED || c == null) return;
        ready = false;
        WidgetStore.arrived(c);
        try {
            CustomTabsSession s = session();
            if (s == null) return;
            if (trusted) s.requestPostMessageChannel(SITE, SITE, new Bundle());
            else s.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, SITE, null);
        } catch (RuntimeException ignored) { }
    }

    @Override public void onRelationshipValidationResult(int relation, Uri origin, boolean ok, Bundle extras) {
        if (relation != CustomTabsService.RELATION_USE_AS_ORIGIN || !ok || trusted) return;
        trusted = true;
        onNavigationEvent(NAVIGATION_FINISHED, null);
    }

    @Override public void onMessageChannelReady(Bundle extras) {
        ready = post("hankki-widget");
        if (ready) send(c);
    }

    @Override public void onPostMessage(String message, Bundle extras) {
        if (message != null && message.length() < 40000 && WidgetStore.receive(c, message)) ShoppingWidget.refresh(c);
    }

    private boolean post(String text) {
        try { CustomTabsSession s = session(); return s != null && s.postMessage(text, null) == CustomTabsService.RESULT_SUCCESS; } catch (RuntimeException e) { return false; }
    }

    static void send(Context c) {
        WidgetLink l = live;
        if (l == null || !l.ready || WidgetStore.ops(c).length() == 0) return;
        try { l.post(new JSONObject().put("ops", WidgetStore.ops(c)).toString()); } catch (JSONException ignored) { }
    }
}
