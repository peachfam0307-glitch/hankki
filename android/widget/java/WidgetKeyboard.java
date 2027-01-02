package io.github.peachfam0307_glitch.twa;

import android.app.Activity;
import android.os.Build;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;

/**
 * 글자를 적는 창의 맨 아래 단추(적기 · 수정 · 저장)가 키보드 밑으로 들어가지 않게 한다(창업자 2027-01-02).
 *  ㉠ 창을 화면 «위쪽»에 붙인다 — 키보드에서 제일 멀고, 키보드가 떠도 자리가 안 흔들린다
 *  ㉡ 그래도 겹치면 «겹친 만큼» 아래를 비운다 → 가운데가 스크롤되고 단추는 키보드 위에 남는다
 *     (폰이 창을 알아서 줄여 줬으면 겹친 것이 0 이라 아무 일도 안 한다)
 */
final class WidgetKeyboard {
    private WidgetKeyboard() {}

    static void keepAbove(Activity a) {
        WindowManager.LayoutParams p = a.getWindow().getAttributes();
        p.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        p.y = Math.round(12 * a.getResources().getDisplayMetrics().density);
        a.getWindow().setAttributes(p);
        if (Build.VERSION.SDK_INT < 30) return;
        View root = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        int own = root.getPaddingBottom();
        root.setOnApplyWindowInsetsListener((v, in) -> {
            v.setPadding(v.getPaddingLeft(), v.getPaddingTop(), v.getPaddingRight(), own + in.getInsets(WindowInsets.Type.ime()).bottom);
            return in;
        });
    }
}
