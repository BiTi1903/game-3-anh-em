#!/usr/bin/env bash
set -euo pipefail
apk=$1
out=$2
mkdir -p "$out"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
export ANDROID_USER_HOME="$RUNNER_TEMP/android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
sudo chmod 666 /dev/kvm
image='system-images;android-36;google_apis;x86_64'
{ yes 2>/dev/null || true; } | sdkmanager --install emulator platform-tools "$image" > /dev/null
echo no | avdmanager create avd --force -n bench -k "$image" -d pixel_6 >/dev/null
emulator -avd bench -no-window -no-audio -no-boot-anim -no-snapshot -gpu lavapipe -feature Vulkan -memory 6144 -cores 4 > "$out/emulator.txt" 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 400 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global hide_error_dialogs 1
adb shell wm size 540x1200
adb shell wm density 210
adb install "$apk"
adb shell am start -n vn.biti1903.daobian.unity/vn.game3anhem.anh3.GameActivity
node unity/tools/benchmark-android.mjs "$out"
