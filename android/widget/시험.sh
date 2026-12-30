#!/bin/bash
# 위젯 시험 = 껍데기 프로젝트를 만들어 위젯을 붙이고 Robolectric 으로 돌린다.  bash android/widget/시험.sh <만들어 둔 프로젝트> <일할 폴더(영어 이름)>
set -e
export LC_ALL=C.UTF-8 ANDROID_HOME="${ANDROID_HOME:-/opt/asdk}"
H="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$2/app/src"; mkdir -p "$2"; cp -r "$1"/. "$2"/
python3 "$H/붙이기.py" "$2"
T="$2/app/src/test/java/io/github/peachfam0307_glitch/twa"; mkdir -p "$T"; cp "$H"/test/*.java "$T/"
cat >> "$2/app/build.gradle" <<'G'
android { testOptions { unitTests { includeAndroidResources = true; all { systemProperty 'robolectric.dependency.repo.url', 'https://maven-central.storage-download.googleapis.com/maven2'; systemProperty 'robolectric.dependency.repo.id', 'gmirror'; jvmArgs '-Dfile.encoding=UTF-8'; workingDir = projectDir } } } }
dependencies { testImplementation 'junit:junit:4.13.2'; testImplementation 'org.robolectric:robolectric:4.14.1' }
G
echo "sdk.dir=$ANDROID_HOME" > "$2/local.properties"
cat > "$2/init.gradle" <<'G'
def m = 'https://maven-central.storage-download.googleapis.com/maven2/'
allprojects { buildscript { repositories { maven { url m }; google() } }; repositories { maven { url m }; google() } }
G
export HANKKI_PUBLIC="$H/../../hankki/public"
cd "$2" && gradle --no-daemon -q --max-workers=2 -I init.gradle testDebugUnitTest
