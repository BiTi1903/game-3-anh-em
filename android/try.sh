#!/usr/bin/env bash
# Opens an APK on a fresh Android 16 emulator and keeps pictures of it: upright,
# with the keyboard up, and sideways. Needs KVM. Signs in to nothing.
set -euo pipefail
apk=$1 shots=$2
mkdir -p "$shots"
image='system-images;android-36;google_apis;x86_64'
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
sudo chmod 666 /dev/kvm
{ yes 2> /dev/null || true; } | sdkmanager --install emulator platform-tools "$image" > /dev/null
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd --force -n play -k "$image" -d pixel_6 > /dev/null
emulator -avd play -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 > "$shots/emulator.txt" 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 400 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb install "$apk"
package=vn.biti1903.daobian
adb logcat -c
adb shell am start -W -n $package/vn.game3anhem.anh3.GameActivity
sleep 60
picture() { adb exec-out screencap -p > "$shots/$1.png"; }
picture 1-doc
# The first text field of the sign-in page, wherever the page puts it.
adb shell uiautomator dump /sdcard/ui.xml > /dev/null || true
adb pull /sdcard/ui.xml "$shots/ui.xml" || true
field=$(grep -oE 'class="android.widget.EditText"[^>]*bounds="[^"]+"' "$shots/ui.xml" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' ' || true)
if [[ -n "$field" ]]; then
  read -r x1 y1 x2 y2 <<< "$field"
  adb shell input tap $(((x1 + x2) / 2)) $(((y1 + y2) / 2)); sleep 6
  picture 2-ban-phim
  adb shell input keyevent KEYCODE_BACK; sleep 2
fi
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1; sleep 8
picture 3-ngang
adb shell input keyevent KEYCODE_BACK; sleep 3
picture 4-thoat
adb logcat -d > "$shots/logcat.txt"
adb shell pidof $package
! grep -E "FATAL EXCEPTION" "$shots/logcat.txt"
