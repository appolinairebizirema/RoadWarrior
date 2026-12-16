#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:?Set ANDROID_HOME first}"
export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
image='system-images;android-34;google_apis;x86_64'
mkdir -p device
sdkmanager "$image" platform-tools emulator >/dev/null
echo no | avdmanager create avd -n rush -k "$image" --force
# Grant the current hosted runner access to this disposable emulator's accelerator.
if [[ "${GITHUB_ACTIONS:-}" == true && ! -w /dev/kvm ]]; then
  sudo chgrp "$(id -gn)" /dev/kvm
  sudo chmod g+rw /dev/kvm
fi
emulator -avd rush -no-snapshot -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -camera-back none -camera-front none -cores 2 >"$RUNNER_TEMP/rush-emulator.log" 2>&1 &
pid=$!
trap 'adb emu kill >/dev/null 2>&1 || true' EXIT
for i in $(seq 1 100); do
  if ! kill -0 "$pid"; then tail -n 40 "$RUNNER_TEMP/rush-emulator.log"; exit 1; fi
  if [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; then break; fi
  sleep 2
done
adb wait-for-device
adb shell wm size 720x1440
adb shell wm density 300
adb shell input keyevent 82
adb install -r app-debug.apk
pkg=com.appo.roadwarrior.kigalirush
adb shell am start -W -n "$pkg/com.appo.roadwarrior.MainActivity"
sleep 12
adb exec-out screencap -p > device/start.png
adb shell input tap 360 1210
sleep 13
adb exec-out screencap -p > device/track.png
adb shell input keyevent 4
sleep 3
adb exec-out screencap -p > device/back.png
adb logcat -d -s chromium:E AndroidRuntime:E
adb shell pidof "$pkg"
