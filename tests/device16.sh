#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:?Set ANDROID_HOME first}"
export PATH="$sdk/platform-tools:$sdk/emulator:$sdk/cmdline-tools/latest/bin:$PATH"
image='system-images;android-34;google_apis;x86_64'
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p device "$ANDROID_AVD_HOME"
for attempt in 1 2 3; do
  if [[ -n "${RUSH_RENDERER:-}" ]] || sdkmanager "$image" platform-tools emulator >/dev/null; then break; fi
  if [[ "$attempt" == 3 ]]; then exit 1; fi
  sleep 4
done
# A software GPU crash can tear down the entire virtual device on hosted
# runners. Retry on the other renderer only if the emulator itself died.
ulimit -c 0
if [[ -z "${RUSH_RENDERER:-}" ]]; then
  marker="$RUNNER_TEMP/rush-emulator-died"
  rm -f "$marker"
  if RUSH_RENDERER=lavapipe bash "$0"; then exit 0; fi
  if [[ ! -f "$marker" ]]; then exit 1; fi
  echo 'Virtual device exited unexpectedly. Trying SwiftShader on a fresh device.'
  RUSH_RENDERER=swiftshader bash "$0"
  exit
fi
echo no | avdmanager create avd -n rush -k "$image" --force -p "$ANDROID_AVD_HOME/rush.avd"
if [[ ! -f "$ANDROID_AVD_HOME/rush.ini" ]]; then
  printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-34\n' "$ANDROID_AVD_HOME/rush.avd" > "$ANDROID_AVD_HOME/rush.ini"
fi
emulator -list-avds
# Grant the current hosted runner access to this disposable emulator's accelerator.
if [[ "${GITHUB_ACTIONS:-}" == true && ! -w /dev/kvm ]]; then
  sudo chgrp "$(id -gn)" /dev/kvm
  sudo chmod g+rw /dev/kvm
fi
echo "Testing on Android 14 with $RUSH_RENDERER"
emulator -avd rush -wipe-data -no-snapshot -no-window -no-audio -no-boot-anim -gpu "$RUSH_RENDERER" -feature -Vulkan -camera-back none -camera-front none -memory 3072 -cores 2 >"$RUNNER_TEMP/rush-emulator.log" 2>&1 &
pid=$!
function stop_emulator() {
  if (( $? != 0 )); then
    if ! kill -0 "$pid" 2>/dev/null; then touch "$RUNNER_TEMP/rush-emulator-died"; fi
    tail -n 35 "$RUNNER_TEMP/rush-emulator.log"
    timeout 8 adb logcat -d -s RushWeb:E RushAudio:I || true
    timeout 8 adb logcat -d -b crash -t 60 || true
    timeout 8 adb logcat -d -s ActivityManager:I chromium:E AndroidRuntime:E | tail -70 || true
  fi
  timeout 8 adb emu kill >/dev/null 2>&1 || true
}
trap stop_emulator EXIT
for i in $(seq 1 100); do
  if ! kill -0 "$pid"; then tail -n 40 "$RUNNER_TEMP/rush-emulator.log"; exit 1; fi
  if [[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; then break; fi
  sleep 2
done
timeout 20 adb wait-for-device
adb shell getprop sys.boot_completed | grep 1
# Give Package Manager and the emulator display a chance to finish initial setup.
for i in $(seq 1 30); do
  if adb shell pm path com.android.settings | grep -q 'package:'; then break; fi
  sleep 2
done
adb shell wm size 720x1440
adb shell wm density 300
sleep 6
adb shell input keyevent 82
adb install -r app-debug.apk
pkg=com.appo.roadwarrior.kigalirush.appo1801
for attempt in 1 2; do
  if timeout 50 adb shell am start -W -n "$pkg/com.appo.roadwarrior.MainActivity"; then break; fi
  if [[ "$attempt" == 2 ]]; then exit 1; fi
  if ! kill -0 "$pid" 2>/dev/null; then exit 1; fi
  timeout 30 adb wait-for-device
  adb shell am force-stop "$pkg"
done
for i in $(seq 1 24); do
  sleep 5
  adb shell pidof "$pkg" >/dev/null || exit 1
  if adb logcat -d -s RushWeb:E | grep -q ' E RushWeb'; then
    adb logcat -d -s RushWeb:E
    exit 1
  fi
  if adb logcat -d -s Appo16:I | grep -q 'Menu ready'; then
    adb exec-out screencap -p > device/start.png
    echo "V18.0.1 loaded the WebView menu"
    exit 0
  fi
done
echo 'No menu confirmation'
exit 1
