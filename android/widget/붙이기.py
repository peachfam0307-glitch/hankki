#!/usr/bin/env python3
"""bubblewrap 이 만든 앱 껍데기 프로젝트에 장보기 위젯을 붙인다.  python3 android/widget/붙이기.py <프로젝트 폴더>
⛔ 자리를 못 찾으면 «죽는다» — 조용히 지나가면 위젯 없는 앱이 구워진다."""
import pathlib
import shutil
import sys

여기, 앱 = pathlib.Path(__file__).resolve().parent, pathlib.Path(sys.argv[1]) / 'app/src/main'
자바 = 앱 / 'java/io/github/peachfam0307_glitch/twa'


def 끼우기(파일, 앞, 넣을것):
    s = 파일.read_text()
    assert s.count(앞) == 1, f'⛔ {파일.name}: 끼울 자리가 {s.count(앞)}군데다 — bubblewrap 이 만든 모양이 바뀌었다: {앞!r}'
    a, b = s.split(앞)
    파일.write_text(a + 넣을것 + 앞 + b)


for f in (여기 / 'java').glob('*.java'):
    shutil.copy(f, 자바)
for f in [p for p in (여기 / 'res').rglob('*') if p.suffix in ('.xml', '.png', '.webp')]:
    to = 앱 / 'res' / f.relative_to(여기 / 'res')
    to.parent.mkdir(parents=True, exist_ok=True)
    assert not to.exists(), f'⛔ 이름이 겹친다: {to}'
    shutil.copy(f, to)

# 이번 주 레시피를 받아 오려면 있어야 한다. bubblewrap 은 안 넣어 준다 → 25판은 레시피 칸이 늘 비었다(2026-12-30 폰에서 확인)
끼우기(앱 / 'AndroidManifest.xml', '    <application', '    <uses-permission android:name="android.permission.INTERNET" />\n'
     # 가게 앱이 깔려 있나 보려면 이름을 미리 적어야 한다(안드로이드 11부터)
     + '    <queries>' + ''.join(f'<package android:name="{p}" />' for p in ('com.coupang.mobile', 'com.dbs.kurly.m2', 'kr.co.emart.emartmall', 'com.osp.lotte.mobile', 'com.gaeasoft.oasis', 'com.naturaldream.app', 'kr.or.hansalim.shop', 'kr.co.ssg', 'com.choroc.mgreen.app', 'com.elevenst', 'com.ebay.kr.gmarket')) + '</queries>\n')
끼우기(앱 / 'AndroidManifest.xml', '    </application>', '''
        <!-- 🧺 장보기 위젯 (android/widget/붙이기.py) -->
        <receiver android:name=".ShoppingWidget" android:exported="false" android:label="@string/w_name">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_shopping_info" />
        </receiver>
        <service android:name="androidx.browser.customtabs.PostMessageService" android:exported="true" />
        <activity android:name=".WidgetSetupActivity" android:exported="true" android:excludeFromRecents="true" android:taskAffinity="" android:label="@string/w_name" android:theme="@style/WidgetInput">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_CONFIGURE" /></intent-filter>
        </activity>
        <service android:name=".ShoppingRows" android:exported="false" android:permission="android.permission.BIND_REMOTEVIEWS" />
        <activity android:name=".WidgetReceiveActivity" android:exported="true" android:excludeFromRecents="true" android:taskAffinity="" android:noHistory="true" android:theme="@android:style/Theme.Translucent.NoTitleBar">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="hankki-widget" android:host="list" />
            </intent-filter>
        </activity>
        <activity android:name=".WidgetEditActivity" android:exported="false" android:excludeFromRecents="true" android:taskAffinity="" android:label="@string/w_name" android:theme="@style/WidgetInput" />
        <activity android:name=".WidgetSpanActivity" android:exported="false" android:excludeFromRecents="true" android:taskAffinity="" android:label="@string/w_name" android:theme="@style/WidgetInput" />
        <activity android:name=".WidgetMallActivity" android:exported="false" android:excludeFromRecents="true" android:taskAffinity="" android:label="@string/w_name" android:theme="@style/WidgetInput" />
        <activity android:name=".WidgetInputActivity" android:exported="false" android:excludeFromRecents="true" android:taskAffinity="" android:label="@string/w_name" android:theme="@style/WidgetInput" />
''')
끼우기(자바 / 'LauncherActivity.java', '        return uri;', '''        // 🧺 위젯이 있는 껍데기라고 웹앱에 알리고, 위젯에서 «한 일»을 같이 넘긴다 — 웹앱이 받았다고 하면 그때 지운다
        uri = WidgetStore.url(this, uri);

''')
끼우기(자바 / 'LauncherActivity.java', '    @Override\n    protected Uri getLaunchingUrl() {', '''    // 🧺 앱이 켜져 있는 동안 위젯과 저절로 주고받는다(WidgetLink). 크롬에 준비를 부른 «뒤에» 켠다 — 안 그러면 다 거절된다
    @Override protected boolean shouldLaunchImmediately() { return false; }
    private final WidgetLink link = new WidgetLink();
    private boolean shown;
    @Override protected void onStart() { super.onStart(); shown = true; }
    @Override protected void onStop() { shown = false; super.onStop(); }
    @Override protected androidx.browser.customtabs.CustomTabsCallback getCustomTabsCallback() { return link; }
    @Override protected com.google.androidbrowserhelper.trusted.TwaLauncher createTwaLauncher() { return link.watch(this, super.createTwaLauncher()); }

''')
끼우기(자바 / 'LauncherActivity.java', '        // Setting an orientation crashes', '        if (!isFinishing()) { WidgetLink.warm(this, this::launchTwa); WidgetLink.guard(this, () -> shown, this::launchTwa, () -> WidgetLink.plain(this, getLaunchingUrl())); }\n')
(앱.parent.parent / 'widget-rules.pro').write_text('-keepclassmembers class com.google.androidbrowserhelper.trusted.TwaLauncher { *** mSession; }\n')
그레 = 앱.parent.parent / 'build.gradle'
s = 그레.read_text()
assert 'recyclerview' not in s
그레.write_text(s + "\ndependencies { implementation 'androidx.recyclerview:recyclerview:1.3.2' }\nandroid { buildTypes { release { proguardFile 'widget-rules.pro' } } }\n")
print('✅ 위젯을 붙였다 — 자바', len(list((여기 / 'java').glob('*.java'))), '개')
