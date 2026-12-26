#!/usr/bin/env bash
# Android SDK 35, build tools 35, JDK 17+. ECJ_JAR can replace javac on a JRE.
set -euo pipefail
cd "$(dirname "$0")"
tools=${BUILD_TOOLS:-"${ANDROID_HOME:?}/build-tools/35.0.0"}
platform=${ANDROID_JAR:-"${ANDROID_HOME:?}/platforms/android-35/android.jar"}
: "${ANH3_HOST:?Set the final Cloudflare or custom domain (hostname only)}"
if [[ ! "$ANH3_HOST" =~ ^[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?$ || "$ANH3_HOST" != *.* ]]; then
  echo "Invalid ANH3_HOST" >&2; exit 1
fi
: "${ANH3_KEYSTORE:?Use the same private PKCS12 keystore for updates}"
: "${ANH3_STORE_PASS:?Set the keystore password in the environment}"
variant=${ANH3_VARIANT:-game}
case "$variant" in
  game) output=${APK_OUT:-"$PWD/../public/dao-bi-an-legacy.apk"} ;;
  island|mic)
    [[ "$ANH3_HOST" = biti1903.github.io && "${ANH3_PATH:-}" = /dao-bi-an/ ]] || {
      echo "Online releases must use the production game URL." >&2; exit 1
    }
    if [[ "$variant" = island ]]; then
      package=vn.biti1903.daobian
      cert=b8ceb615d3fc2ae88da7353751d544f95bde8739e3a9018c01e6aa3e4ea959d3
      output=${APK_OUT:-"$PWD/../public/dao-bi-an-3.5.1.apk"}
    else
      package=vn.game3anhem.mic
      cert=d0ac0b396c8ef780bf633c1751efde6ec6318ada82c19f6966818489b63aabda
      output=${APK_OUT:-"$PWD/build/dao-bi-an-mic-3.5.1.apk"}
    fi ;;
  *) echo "Unknown Android variant." >&2; exit 1 ;;
esac
mkdir -p build
b=$(mktemp -d "$PWD/build/anh3.XXXXXX")
mkdir "$b/classes" "$b/dex"
trap 'rm -rf "$b"' EXIT
assets=()
manifest=AndroidManifest.xml
if [[ "$variant" = island || "$variant" = mic ]]; then
  # Separate application IDs keep older installations and local saves intact.
  manifest="$b/AndroidManifest.xml"
  sed "s/package=\"vn.game3anhem.game\"/package=\"$package\"/" AndroidManifest.xml > "$manifest"
elif [[ "$ANH3_HOST" = appassets.androidplatform.net ]]; then
  mkdir "$b/www"
  cp -R ../public/art ../public/app ../public/*.js ../public/*.css ../public/*.html ../public/*.webmanifest ../public/*.txt "$b/www/"
  rm -f "$b/www/check-local.html"
  sed -e 's/package="vn.game3anhem.game"/package="vn.game3anhem.anh3.local"/' -e 's/android:label="Đảo Bí Ẩn"/android:label="Đảo Bí Ẩn Pixel"/' -e '/android.permission.INTERNET/d' -e '/android.permission.RECORD_AUDIO/d' -e '/android.permission.MODIFY_AUDIO_SETTINGS/d' -e '/android.hardware.microphone/d' AndroidManifest.xml > "$b/AndroidManifest.xml"
  manifest="$b/AndroidManifest.xml"
  assets=(-A "$b/www")
fi
anh3_path=${ANH3_PATH:-/}
if [[ "$ANH3_HOST" = biti1903.github.io && "$anh3_path" != /dao-bi-an/ ]]; then
  echo "Expected ANH3_PATH=/dao-bi-an/ for this host." >&2; exit 1
fi
if [[ ! "$anh3_path" =~ ^/([A-Za-z0-9._-]+/)*$ ]]; then
  echo "Invalid ANH3_PATH" >&2; exit 1
fi
printf 'package vn.game3anhem.anh3; final class ReleaseHost { static final String VALUE = "%s"; static final String PATH = "%s"; }\n' "$ANH3_HOST" "$anh3_path" > "$b/ReleaseHost.java"
if [ -n "${ECJ_JAR:-}" ]; then
  java -jar "$ECJ_JAR" -1.8 -encoding UTF-8 -proc:none -warn:none -classpath "$platform" -d "$b/classes" src/vn/game3anhem/anh3/*.java "$b/ReleaseHost.java"
else
  javac -encoding UTF-8 -source 8 -target 8 -classpath "$platform" -d "$b/classes" src/vn/game3anhem/anh3/*.java "$b/ReleaseHost.java"
fi
"$tools/aapt2" compile --dir res -o "$b/resources.zip"
"$tools/aapt2" link --manifest "$manifest" "${assets[@]}" -I "$platform" -o "$b/base.apk" "$b/resources.zip"
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --release --lib "$platform" --min-api 26 --output "$b/dex" "$b"/classes/vn/game3anhem/anh3/*.class
(cd "$b/dex"; "$tools/aapt" add "$b/base.apk" classes.dex)
"$tools/zipalign" -f 4 "$b/base.apk" "$b/aligned.apk"
java -jar "$tools/lib/apksigner.jar" sign --ks "$ANH3_KEYSTORE" --ks-key-alias anh3 --ks-pass env:ANH3_STORE_PASS --v4-signing-enabled false --out "$b/signed.apk" "$b/aligned.apk"
java -jar "$tools/lib/apksigner.jar" verify --verbose --print-certs "$b/signed.apk" | tee "$b/cert"
"$tools/zipalign" -c 4 "$b/signed.apk"
if [[ "$variant" = island || "$variant" = mic ]]; then
  grep -Fxq "Signer #1 certificate SHA-256 digest: $cert" "$b/cert"
  "$tools/aapt" dump badging "$b/signed.apk" > "$b/info"
  grep -Fq "package: name='$package' versionCode='12' versionName='3.5.1'" "$b/info"
  grep -aFq 'https://biti1903.github.io/dao-bi-an/' "$b/dex/classes.dex"
  grep -Fxq "application-label:'Đảo Bí Ẩn'" "$b/info"
  grep -Fq "uses-permission: name='android.permission.RECORD_AUDIO'" "$b/info"
fi
cp "$b/signed.apk" "$output"
"$tools/aapt" dump badging "$output" | head -n 14 || true
sha256sum "$output"
