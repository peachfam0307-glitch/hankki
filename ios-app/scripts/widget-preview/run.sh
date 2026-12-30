#!/bin/bash
# 위젯 그림 코드(WidgetViews.swift)를 «그대로» 맥 앱으로 묶어 PNG 로 그린다
set -e
W=ios-app/ios/App/HankkiWidget; A=out/P.app/Contents; mkdir -p "$A/MacOS" "$A/Resources"
xcrun actool "$W/Assets.xcassets" --compile "$A/Resources" --platform macosx --minimum-deployment-target 14.0 --output-format human-readable-text >/dev/null
printf '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>CFBundleIdentifier</key><string>kr.hankki.preview</string><key>CFBundleExecutable</key><string>P</string><key>CFBundlePackageType</key><string>APPL</string></dict></plist>' > "$A/Info.plist"
xcrun swiftc -parse-as-library -swift-version 5 -target $(uname -m)-apple-macos14.0 -o "$A/MacOS/P" "$W/WidgetBox.swift" "$W/WidgetWeek.swift" "$W/WidgetViews.swift" ios-app/scripts/widget-preview/Preview.swift
"$A/MacOS/P" "$PWD/out"
ls -la out/*.png
