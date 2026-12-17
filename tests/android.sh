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
    timeout 8 adb logcat -d -t 120 -s chromium:E AndroidRuntime:E || true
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
pkg=com.appo.roadwarrior.kigalirush.appo6
for attempt in 1 2; do
  if timeout 50 adb shell am start -W -n "$pkg/com.appo.roadwarrior.MainActivity"; then break; fi
  if [[ "$attempt" == 2 ]]; then exit 1; fi
  if ! kill -0 "$pid" 2>/dev/null; then exit 1; fi
  timeout 30 adb wait-for-device
  adb shell am force-stop "$pkg"
done
# Capture the native portrait before WebGL finishes launching.
sleep 0.45
timeout 15 adb exec-out screencap -p > device/cover.png
sleep 32
timeout 20 adb exec-out screencap -p > device/start.png
for shot in cover start; do
  if (( $(stat -c %s "device/$shot.png") < 30000 )); then
    echo "Unexpected blank frame on $shot"
    exit 1
  fi
done
adb emu sensor set acceleration 0:9.7:1
adb shell input tap 360 1210
sleep 16
adb exec-out screencap -p > device/idle.png
# Hold the right pedal with a real Android pointer and tilt the emulated device.
adb shell input swipe 592 1320 592 1320 15500 &
pedal=$!
sleep 6
adb emu sensor set acceleration -2.2:9.4:1
sleep 2
adb exec-out screencap -p > device/track.png
adb emu sensor set acceleration 1.7:9.5:1
sleep 2
adb exec-out screencap -p > device/left.png
adb emu sensor set acceleration 0:9.7:1
wait "$pedal"
adb shell input swipe 113 1320 113 1320 7500 &
pedal=$!
sleep 6
adb exec-out screencap -p > device/stop.png
wait "$pedal"
adb shell input tap 535 65
sleep 7
adb exec-out screencap -p > device/cockpit.png
adb shell input keyevent 4
sleep 3
adb exec-out screencap -p > device/back.png
adb logcat -d -s chromium:E AndroidRuntime:E
adb shell pidof "$pkg"
