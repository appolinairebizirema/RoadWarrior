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
pkg=com.appo.roadwarrior.kigalirush.appo10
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
# Wait for a visible game pedal. A tap can be lost on the first WebView frame.
function check_pedals() {
  adb exec-out screencap | python3 -c '
import sys,struct
data=sys.stdin.buffer.read()
w,h,fmt=struct.unpack_from("<III",data)
assert (w,h)==(720,1440)
def pixel(x,y):
    start=len(data)-w*h*4+(w*y+x)*4
    return data[start:start+3]
# Each shoe has a bright, neutral metal face and dark grip rows.
def metallic(x0,x1):
    colors=[pixel(x,y) for x in range(x0,x1,4) for y in range(1270,1390,4)]
    silver=sum(1 for c in colors if min(c)>120 and max(c)-min(c)<43)
    rubber=sum(1 for c in colors if max(c)<63)
    return silver>140 and rubber>110
sys.exit(0 if metallic(40,180) and metallic(550,665) else 1)'
}
for attempt in 1 2 3; do
  adb shell input tap 360 1220
  sleep 15
  if check_pedals; then break; fi
  if [[ "$attempt" == 3 ]]; then
    adb exec-out screencap -p > device/unexpected.png
    echo "Could not confirm that Free Roam started"
    exit 1
  fi
done
# Shader compilation on a software GPU can lag behind the touch controls.
# Wait for the road and the blue starter car before accepting an idle frame.
function check_view() {
  adb exec-out screencap | python3 -c '
import sys
data=sys.stdin.buffer.read()
start=len(data)-720*1440*4
def pixel(x,y):
    i=start+(720*y+x)*4
    return data[i:i+3]
if sys.argv[1]=="chase":
    zone=[pixel(x,y) for x in range(200,520,6) for y in range(760,1000,6)]
    sys.exit(0 if sum(b>r+60 and b>130 for r,g,b in zone)>220 else 1)
# The yellow A on a black hub is distinct from the yellow rear plate.
hub=[pixel(x,y) for x in range(310,410,2) for y in range(913,1033,2)]
dark=sum(max(p)<94 for p in hub)
gold=sum(r>125 and g>70 and b<104 and r>b+50 for r,g,b in hub)
sys.exit(0 if dark>1500 and 6<gold<300 else 1)' "$1"
}
for frame in $(seq 1 15); do
  sleep 3
  if check_view chase; then break; fi
  if [[ "$frame" == 15 ]]; then echo "Missing city render"; exit 1; fi
done
adb exec-out screencap -p > device/idle.png
adb logcat -d -s RushWeb:E RushAudio:I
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
sleep 3
# Holding the brake at rest can put the car in R. The direct R/D
# button is orange only when R is engaged. Test the new control itself.
function in_reverse() {
  adb exec-out screencap | python3 -c '
import sys
data=sys.stdin.buffer.read()
start=len(data)-720*1440*4
def lit(x,y):
    i=start+(720*y+x)*4
    r,g,b=data[i:i+3]
    return r>155 and r>g+64 and b<66
sys.exit(0 if sum(lit(x,y) for x in range(70,150,3) for y in range(1123,1183,3))>225 else 1)'
}
adb exec-out screencap -p > device/brake-hold.png
if ! in_reverse; then
  adb shell input tap 111 1152
  sleep 6
fi
if ! in_reverse; then
  echo 'Reverse did not engage'
  adb exec-out screencap -p > device/unexpected.png
  exit 1
fi
adb exec-out screencap -p > device/reverse.png
for attempt in 1 2 3; do
  adb shell input tap 111 1152
  sleep 5
  if ! in_reverse; then break; fi
done
if in_reverse; then echo 'Drive did not engage'; exit 1; fi
adb exec-out screencap -p > device/forward.png
for camera in 1 2 3 4; do
  adb shell input tap 552 65
  for frame in 1 2 3 4 5; do
    sleep 4
    if ! adb shell pidof "$pkg" >/dev/null; then
      adb shell dumpsys activity exit-info "$pkg" | head -30 || true
      echo "Game process exited during the camera check"
      exit 1
    fi
    if check_view cabin; then break 2; fi
  done
  if [[ "$camera" == 4 ]]; then
    adb exec-out screencap -p > device/unexpected.png
    echo "Missing cockpit wheel"
    exit 1
  fi
done
adb exec-out screencap -p > device/cockpit.png
adb emu sensor set acceleration 9.7:0:1
sleep 7
adb exec-out screencap -p > device/landscape.png
python3 - <<'PY'
import struct
w,h=struct.unpack('>II',open('device/landscape.png','rb').read(24)[16:])
print('Rotated screen',w,h)
assert w>h
PY
adb emu sensor set acceleration 0:9.7:1
sleep 5
adb shell input keyevent 4
sleep 3
adb exec-out screencap -p > device/back.png
adb logcat -d -s RushWeb:E RushAudio:I chromium:E AndroidRuntime:E
adb shell pidof "$pkg"
