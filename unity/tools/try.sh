#!/usr/bin/env bash
# Opens a test build on an Android emulator against a server of this computer and plays it
# with unity/tools/try.mjs: unity/tools/try.sh app.apk folder
# With `live` behind it: the app for players, on the released server. A fourth word is the file for the chips of phones.
set -euo pipefail
apk=$1 shots=$2; mkdir -p "$shots"
image='system-images;android-36;google_apis;x86_64'
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
sudo chmod 666 /dev/kvm
{ yes 2> /dev/null || true; } | sdkmanager --install emulator platform-tools "$image" > /dev/null
# The editor's container leaves ~/.android to root.
export ANDROID_USER_HOME="${RUNNER_TEMP:-/tmp}/android" ANDROID_AVD_HOME="${RUNNER_TEMP:-/tmp}/android/avd"; mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd --force -n try -k "$image" -d pixel_6 > /dev/null
emulator -version | head -1; ls "$ANDROID_HOME/emulator/lib64/vulkan" || true
emulator -avd try -no-window -no-audio -no-boot-anim -no-snapshot -gpu "${GPU:-lavapipe}" -feature Vulkan -memory 6144 -cores 4 > "$shots/emulator.txt" 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 400 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
grep -iE "vulkan|gpu|renderer" "$shots/emulator.txt" | cut -c1-200 | head -20 || true
adb shell cmd gpu vkjson 2> /dev/null | grep -E 'deviceName|apiVersion|driverVersion|textureCompression|"(vertexPipelineStoresAndAtomics|fragmentStoresAndAtomics|independentBlend|sampleRateShading)' | sort | uniq | head -12 || true
# An imitated graphics chip is slow: Android must not close the app because an answer took long.
adb root > /dev/null; sleep 3; adb wait-for-device
adb shell 'setprop ro.hw_timeout_multiplier 30; stop; setprop sys.boot_completed 0; start'; sleep 5
timeout 200 adb shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 1; done'; echo "Patience: $(adb shell getprop ro.hw_timeout_multiplier)"
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1
adb shell wm size 540x1200; adb shell wm density 210
adb reverse tcp:8137 tcp:8137; adb reverse tcp:8138 tcp:8138
adb install "$apk"; sleep 20; adb logcat -c
adb shell am start -n vn.biti1903.daobian.unity/vn.game3anhem.anh3.GameActivity
ok=0; timeout 1600 node unity/tools/try.mjs "$shots" "${3:-}" || ok=1
# The file for phones, on the released server.
echo "Chips: $(adb shell getprop ro.product.cpu.abilist)"
if [ -n "${4:-}" ] && adb shell getprop ro.product.cpu.abilist | grep -q arm64-v8a; then
  adb uninstall vn.biti1903.daobian.unity > /dev/null || true; adb install --abi arm64-v8a "$4"; adb shell am start -n vn.biti1903.daobian.unity/vn.game3anhem.anh3.GameActivity
  mkdir -p "$shots/phone"; timeout 600 node unity/tools/try.mjs "$shots/phone" live phone || echo "The file for phones did not open"
fi
adb logcat -d > "$shots/logcat.txt"; grep -iE 'vulkan|vk[A-Z]|gralloc|Unity' "$shots/logcat.txt" | grep -vE 'IGameManager|SurfaceFlinger' | cut -c7-260 | head -70 || true
adb shell dumpsys activity exit-info vn.biti1903.daobian.unity | cut -c1-200 | head -30 || true
adb logcat -b crash -d | cut -c1-220 | head -60 || true
grep -E "FATAL|AndroidRuntime|DEBUG +:|vulkan|Vulkan|(ANR|Killing|FATAL).*daobian|daobian.*(died|crash|ANR)|lowmemory|has died|am_proc|CRASH" "$shots/logcat.txt" | cut -c7-300 | uniq | head -160 || true
exit $ok
