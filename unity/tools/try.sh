#!/usr/bin/env bash
# Opens the trial on an Android emulator without a graphics chip and says in words whether
# it draws: how bright, how many colours, how much of the pink that Unity shows for a
# broken shader. The frame rate there says nothing about a phone.
set -euo pipefail
apk=$1 shots=$2
mkdir -p "$shots"
image='system-images;android-34;google_apis;x86_64'
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
sudo chmod 666 /dev/kvm
sudo chown -R "$(id -u)" "$HOME/.android" 2> /dev/null || true
{ yes 2> /dev/null || true; } | sdkmanager --install emulator platform-tools "$image" > /dev/null
# The editor's container leaves ~/.android to root.
export ANDROID_USER_HOME="${RUNNER_TEMP:-/tmp}/android" ANDROID_AVD_HOME="${RUNNER_TEMP:-/tmp}/android/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd --force -n trial -k "$image" -d pixel_6 > /dev/null
emulator -avd trial -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 6144 -cores 4 > "$shots/emulator.txt" 2>&1 &
trap 'adb emu kill || true' EXIT
timeout 400 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb install "$apk"
package=vn.biti1903.daobian.unity
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell wm size 540x1200; adb shell wm density 210
# The launcher starts again after a new size, and a slow one brings up a box over the game.
adb shell settings put global hide_error_dialogs 1
sleep 30
adb logcat -c
# This emulator has no Vulkan, and its OpenGL has too little room for the lamps, so the home
# stays dark here. What it shows is that the app opens and stays open; Trial.Look has the look.
adb shell am start -n $package/com.unity3d.player.UnityPlayerGameActivity
sleep 90
picture() { adb exec-out screencap -p > "$shots/$1.png"; }
picture 1-ngay
# The first button at the bottom left turns day into night.
adb shell input tap 95 1140; sleep 25; picture 2-dem
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 25; picture 3-ngang
adb logcat -d > "$shots/logcat.txt"
adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp" || true
grep -E "ActivityManager|ActivityTaskManager|lowmemorykiller|am_|libc +:|DEBUG +:" "$shots/logcat.txt" | grep -iE "unity|anr|kill|fatal|died" | cut -c1-240 | head -40 || true
grep -iE "vulkan|GfxDevice|Renderer:|OpenGL" "$shots/logcat.txt" | grep -v "GL_MAX" | cut -c1-240 | head -30 || true
grep -v "Handle cmd" "$shots/logcat.txt" | grep -E " Unity +:|FATAL|AndroidRuntime: FATAL|CRASH" | cut -c32-260 | uniq | head -50 || true
python3 -c 'import PIL' 2> /dev/null || pip install --quiet --break-system-packages pillow
python3 - "$shots" <<'P'
import base64, sys
from PIL import Image
bad = False
for name in ('1-ngay', '2-dem', '3-ngang'):
    im = Image.open(f'{sys.argv[1]}/{name}.png').convert('RGB')
    small = im.resize((im.width // 4, im.height // 4)); px = list(small.getdata()); n = len(px)
    pink = sum(r > 220 and g < 60 and b > 220 for r, g, b in px) / n
    mean = [round(sum(p[i] for p in px) / n) for i in range(3)]
    print(name, im.size, 'mean', mean, 'colours', len({(r >> 4, g >> 4, b >> 4) for r, g, b in px}), f'pink {pink:.1%}')
    tiny = im.resize((6, 12) if im.height > im.width else (12, 6), Image.BOX)
    for y in range(tiny.height): print('  ', ' '.join('%02x%02x%02x' % tiny.getpixel((x, y)) for x in range(tiny.width)))
    bad |= pink > .02 or len({(r >> 4, g >> 4, b >> 4) for r, g, b in px}) < 40
    im.resize((im.width * 3 // 4, im.height * 3 // 4)).save(f'{sys.argv[1]}/{name}.jpg', quality=62)
    # The log is the only thing some readers can open, so the picture goes there too.
    print('PICTURE', name, base64.b64encode(open(f'{sys.argv[1]}/{name}.jpg', 'rb').read()).decode())
sys.exit('The picture looks broken' if bad else 0)
P
adb shell pidof $package
