package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;

/** 웹앱이 «장보기 목록»을 넘기는 문. 화면 없이 적어 두고 바로 닫힌다. (intent://list?d=…) */
public class WidgetReceiveActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Intent in = getIntent();
        Uri u = in == null ? null : in.getData();
        try {
            String d = u == null ? null : u.getQueryParameter("d");
            if (d != null && d.length() < 40000 && WidgetStore.receive(this, d)) {
                ShoppingWidget.refresh(this);
                if ("1".equals(u.getQueryParameter("pin"))) pin();
                if ("1".equals(u.getQueryParameter("s"))) again();
            }
        } catch (RuntimeException ignored) { /* 이상한 주소는 버린다 */ }
        finish();
    }

    /** 길이 끊긴 동안 위젯에서 한 일이 남아 있으면 앱에 다시 넘긴다 — 같은 창의 «# 뒤만» 바뀌어 쓰던 화면은 그대로다(창업자 2026-12-31 「부라타치즈없앻는데 그대로야」) */
    private void again() {
        if (WidgetStore.ops(this).length() == 0) return;
        // ⛔ 「이어져 있다」고 믿고 옛 길에 넣지 않는다 — s=1 은 앱이 «끊겼다»고 부른 것이다. 옛 길에 넣으면 말없이 사라졌다(2026-12-31 재현).
        //    앱을 다시 부르면 같은 창에서 길도 새로 이어진다. 이미 받은 일이면 앱이 두 번 하지 않는다(widgetAck)
        startActivity(new Intent(this, LauncherActivity.class).setAction(Intent.ACTION_VIEW).setData(ShoppingWidget.address("")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    /** 「바탕화면에 붙이기」 — 폰이 물어보고 유저가 고른다. */
    private void pin() {
        if (Build.VERSION.SDK_INT < 26) return;
        AppWidgetManager m = AppWidgetManager.getInstance(this);
        ComponentName w = new ComponentName(this, ShoppingWidget.class);
        if (m.getAppWidgetIds(w).length > 0) return;   // 이미 붙어 있으면 또 묻지 않는다
        if (m.isRequestPinAppWidgetSupported()) m.requestPinAppWidget(w, null, null);
    }
}
