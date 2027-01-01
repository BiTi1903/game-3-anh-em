#!/usr/bin/env bash
# Android SDK 35, build tools 35, JDK 17+. The Google Play variant (ANH3_VARIANT=play)
# needs platform 36 and BUNDLETOOL_JAR, and writes an .aab plus a test .apk to android/build. ECJ_JAR can replace javac on a JRE.
set -euo pipefail
cd "$(dirname "$0")"
tools=${BUILD_TOOLS:-"${ANDROID_HOME:?}/build-tools/35.0.0"}
variant=${ANH3_VARIANT:-game}
sdk=35
[[ "$variant" = play ]] && sdk=36
platform=${ANDROID_JAR:-"${ANDROID_HOME:?}/platforms/android-$sdk/android.jar"}
: "${ANH3_HOST:?Set the final Cloudflare or custom domain (hostname only)}"
if [[ ! "$ANH3_HOST" =~ ^[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?$ || "$ANH3_HOST" != *.* ]]; then
  echo "Invalid ANH3_HOST" >&2; exit 1
fi
: "${ANH3_KEYSTORE:?Use the same private PKCS12 keystore for updates}"
: "${ANH3_STORE_PASS:?Set the keystore password in the environment}"
extra=
case "$variant" in
  packed)
    [[ "$ANH3_HOST" = biti1903.github.io && "${ANH3_PATH:-}" = /dao-bi-an/ ]] || exit 1
    output=${APK_OUT:-"$PWD/build/dao-bi-an-packed.apk"}
    extra=" Anh3Packed/1" ;;
  game) output=${APK_OUT:-"$PWD/../public/dao-bi-an-legacy.apk"} ;;
  play)
    [[ "$ANH3_HOST" = biti1903.github.io && "${ANH3_PATH:-}" = /dao-bi-an/ ]] || {
      echo "Online releases must use the production game URL." >&2; exit 1
    }
    : "${BUNDLETOOL_JAR:?Set the path of bundletool-all.jar}"
    code=${ANH3_CODE:?Set a version code higher than every one sent to Google Play}
    [[ "$code" =~ ^[1-9][0-9]{0,8}$ && "$code" -gt 14 ]] || { echo "Invalid ANH3_CODE" >&2; exit 1; }
    version=3.6.0
    package=vn.biti1903.daobian
    extra=" Anh3Play/$version"
    output=${APK_OUT:-"$PWD/build/dao-bi-an-play.apk"} ;;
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
if [[ "$variant" = packed ]]; then
  manifest="$b/AndroidManifest.xml"
  sed -e 's/package="vn.game3anhem.game"/package="vn.biti1903.daobian.packed"/' -e 's/android:label="Đảo Bí Ẩn"/android:label="Đảo Bí Ẩn Plus"/' AndroidManifest.xml > "$manifest"
  node pack.mjs ../dist/github "$b/www/apkdata"
  assets=(-A "$b/www" -0 bin)
elif [[ "$variant" = play ]]; then
  manifest="$b/AndroidManifest.xml"
  sed -e "s/package=\"vn.game3anhem.game\"/package=\"$package\"/" -e "s/versionCode=\"12\" android:versionName=\"3.5.1\"/versionCode=\"$code\" android:versionName=\"$version\"/" -e 's/targetSdkVersion="35"/targetSdkVersion="36"/' AndroidManifest.xml > "$manifest"
elif [[ "$variant" = island || "$variant" = mic ]]; then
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
printf 'package vn.game3anhem.anh3; final class ReleaseHost { static final String VALUE = "%s"; static final String PATH = "%s"; static final String EXTRA = "%s"; }\n' "$ANH3_HOST" "$anh3_path" "$extra" > "$b/ReleaseHost.java"
if [ -n "${ECJ_JAR:-}" ]; then
  java -jar "$ECJ_JAR" -1.8 -encoding UTF-8 -proc:none -warn:none -classpath "$platform" -d "$b/classes" src/vn/game3anhem/anh3/*.java "$b/ReleaseHost.java"
else
  javac -encoding UTF-8 -source 8 -target 8 -classpath "$platform" -d "$b/classes" src/vn/game3anhem/anh3/*.java "$b/ReleaseHost.java"
fi
alias=anh3
if [[ "$variant" = play ]]; then
  # The key made for Google Play (3.5.3) goes by another name than the APK's.
  alias=$(LC_ALL=C keytool -list -keystore "$ANH3_KEYSTORE" -storepass:env ANH3_STORE_PASS | awk -F, '/PrivateKeyEntry/{print $1}')
  [[ -n "$alias" && $(wc -l <<< "$alias") = 1 ]] || { echo "The keystore must hold exactly one key" >&2; exit 1; }
fi
export ANH3_KEY_PASS=${ANH3_KEY_PASS:-$ANH3_STORE_PASS}
"$tools/aapt2" compile --dir res -o "$b/resources.zip"
"$tools/aapt2" link --manifest "$manifest" "${assets[@]}" -I "$platform" -o "$b/base.apk" "$b/resources.zip"
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --release --lib "$platform" --min-api 26 --output "$b/dex" "$b"/classes/vn/game3anhem/anh3/*.class
(cd "$b/dex"; "$tools/aapt" add "$b/base.apk" classes.dex)
"$tools/zipalign" -f 4 "$b/base.apk" "$b/aligned.apk"
java -jar "$tools/lib/apksigner.jar" sign --ks "$ANH3_KEYSTORE" --ks-key-alias "$alias" --ks-pass env:ANH3_STORE_PASS --key-pass env:ANH3_KEY_PASS --v4-signing-enabled false --out "$b/signed.apk" "$b/aligned.apk"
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
if [[ "$variant" = play ]]; then
  if [[ -n "${ANH3_CERT:-}" ]] && ! grep -Fxq "Signer #1 certificate SHA-256 digest: $ANH3_CERT" "$b/cert"; then
    echo "This is not the key that signed the bundle on Google Play" >&2; exit 1
  fi
  "$tools/aapt" dump badging "$b/signed.apk" > "$b/info"
  grep -Fq "package: name='$package' versionCode='$code' versionName='$version'" "$b/info"
  grep -Fxq "targetSdkVersion:'36'" "$b/info"
  grep -aFq 'Anh3Play/' "$b/dex/classes.dex"
  # Google Play takes a bundle: the same parts, with resources in protobuf form.
  "$tools/aapt2" link --proto-format --manifest "$manifest" -I "$platform" -o "$b/proto.apk" "$b/resources.zip"
  mkdir -p "$b/module/manifest" "$b/module/dex"
  (cd "$b/module"; unzip -q ../proto.apk; mv AndroidManifest.xml manifest/; cp ../dex/classes.dex dex/; zip -qr ../base.zip .)
  bundle="${output%.apk}.aab"
  rm -f "$bundle"
  java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$b/base.zip" --output="$b/play.aab"
  jarsigner -keystore "$ANH3_KEYSTORE" -storepass:env ANH3_STORE_PASS -keypass:env ANH3_KEY_PASS -sigalg SHA256withRSA -digestalg SHA-256 "$b/play.aab" "$alias" > /dev/null
  jarsigner -verify "$b/play.aab" | grep -Fq 'jar verified'
  java -jar "$BUNDLETOOL_JAR" validate --bundle="$b/play.aab" > /dev/null
  cp "$b/play.aab" "$bundle"
  sha256sum "$bundle"
fi
cp "$b/signed.apk" "$output"
"$tools/aapt" dump badging "$output" | head -n 14 || true
sha256sum "$output"
