# Appo Kigali Rush V11 · PC Edition

[PC builds](https://github.com/appolinairebizirema/RoadWarrior/actions/workflows/build.yml?query=branch%3Akigali-rush-pc-v11) · [Controls in Kinyarwanda and English](pc/Readme.txt)

Open a successful PC Edition run and download **Appo-Kigali-Rush-11-PC**. GitHub may require sign-in. Extract the whole ZIP. Run **Appo-Kigali-Rush-11-PC.exe** on Windows x64 with WebView2 or open **Play.html** in Chrome or Edge. The Windows binary is unsigned. Solo play is offline. V11 uses its own save area. The V10 branch, Android assets and APK are independent.

* **Enter** starts driving. **F1** shows controls, **F** toggles fullscreen, **F2** shows FPS and **C** changes cameras. Hold the right mouse button and drag in the cockpit. Use **M** for GPS.
* **S / Down / LT** brakes. Holding through a stop automatically reverses after 0.8 seconds, or 1.4 seconds in jobs and parking. Release to stop and return to D. Use Space for a long stop. Disable this shortcut in Settings if desired. **R** at rest still toggles manual reverse.
* **Graphics** defaults to High, 900p and adaptive resolution. Low and Medium favor speed. High adds an HDR path when supported, camera effects, shadows and a live reflection probe. Ultra increases update rates and shadow detail. Cinematic and Extreme trace wet reflections in screen space. The draw buffer follows the selected resolution within the display aspect ratio. Adaptive mode scales it down under load. Presets and frame limits are targets.
* **City** has 14 destinations on a compact fictional grid. Stands, pedestrians, birds, a moving plane, arena, terminals, offices, animated dome lighting and a lookout interpret Kigali. The map does not represent actual driving distances.
* **Vehicles and weather** include glowing hot discs, surface dirt, a live dashboard, navigation, tyre marks, adjustable rain and intermittent wipers. The existing garage uses stylized cars and shared assets. Lighting and reflections are approximations. Some effects depend on the camera, hardware, scene or preset.

## Desktop code

The build copies assets to an isolated output and checks source markers before applying the PC integration in `pc/wire.mjs` and `pc/edition.mjs`. The simulation input adapter is in `pc/reverse.mjs`. Lighting and camera passes are in `pc/lighting.js`, `pc/surfaces.mjs` and `pc/lens.js`. Vehicle and city details live in `pc/detail.js`, `pc/citylife.js` and `pc/verge.js`. Only this branch runs the V11 PC workflow.

## Build and test the PC edition

* With Node 22, run `node pc/build.mjs`. Open `build/PC/Play.html`. The assembly process reads the Android assets and applies desktop changes only to the generated copy. If V10 source markers change, the build stops.
* On Windows x64 with .NET Framework 4.8 and WebView2 installed, run `./pc/windows.ps1` from Windows PowerShell after building the HTML. This retrieves the pinned WebView2 SDK from NuGet, compiles the player, and tests startup and driving. Distribute the whole `build/PC` directory.
* Run `node --test pc/handling.cjs` after building. The PC workflow runs the V10 simulation suite on the generated game plus an offline Chrome test with simulated gamepad input. No Android package is built by this workflow.

## Android V10 reference

An Android arcade driving game set on eight fictional routes. The Android package opens local HTML, Three.js and procedural 3D models. The offline game needs no account, downloads or network access.

## Appo Kigali Rush 10.0 · Real Drive

Install the debug APK as a separate app (package suffix appo10). V9 progress stays with V9.

* **Akazi / Jobs** offers five paid offline drives. Stop inside the ring for 1.1 seconds to load or unload a taxi, van or bus. In Police, keep the siren on and follow the red car in the same direction within 15 m for 1.6 seconds at a similar speed. Off-road has 17 mountain gates. Tap the 4×4 selector in Jobs to cycle between a trail-only Wrangler and the Range Rover and G 63. The Wrangler uses the G 63 sound profile. A clean job earns 25 extra coins.
* Tap **R** just above the brake at a standstill, then use the accelerator to reverse. Tap **D** to drive forward. Settings include tilt, a touch wheel, arrows, manual shift (hold CLUTCH and press + or −), time of day, weather and a 30/60 fps target. Parking provides 50 lessons and projected reversing guides. Visual detail and mirrors depend on device performance.
* Open **Radio** for a licensed instrumental excerpt of Outfoxing the Fox or pick your own track through Android. The game stores the selected document reference on the device. No music upload is needed. Use the music note during play to mute the track independently of engine sound.
* The 12 garage cars are stylized interpretations. Six new bodies use procedural geometry. The new Ferrari audio includes recordings of the 458 and F430. Other new cars reuse the existing banks with different tuning. See app/src/main/assets/audio/credits.txt for attribution.
* Rush Link remains the existing V9 feature. This version adds no matchmaking service.

## Appo Kigali Rush 9.0

Install the **RoadWarrior-apk** artifact from Build APK on this branch. The debug APK has package `com.appo.roadwarrior.kigalirush.appo9`. It can coexist with V8, which keeps its own progress. Open **Igenamiterere → Uko V9 ikora** for the in-game guide.

- **Garage → Moteri** previews each of the six cars. New players start with all six unlocked. The McLaren 765LT, Lamborghini Huracán Performante, Porsche 911 Turbo, Porsche 911 GT3 RS, Lamborghini Temerario and Lamborghini Aventador SVJ entries are artistic interpretations. Each uses a reshaped version of the [credited Car Concept mesh](app/src/main/assets/models/CarConcept.CREDITS.txt) with custom lamps, aero and exhaust parts. These are unofficial approximations. The six local engine banks use 69 recorded loops in total. Some mix multiple years or variants of the same car family. See the [recording credits and modifications](app/src/main/assets/audio/credits.txt).
- **Open World → Irushanwa mu mujyi** runs a street circuit with seven named AI rivals and ordered gates. **Amarushanwa → Race** uses consecutive highway sectors of 3.75 km or longer as laps. Pick 3, 5 (default) or 10 and Easy, Medium, Hard or Extreme. The time depends on driving speed. Single timed challenges and campaign chapters retain their shorter distances.
- Drivers change lanes around traffic, compete for position and carry helmet icons, names and country codes. Damage affects the detailed body and lights. Cross a highway lap line for a partial repair. The digital gauge includes an amber speed arc to 350 km/h. Results show best lap, a podium on victory and **Ongera urebe** to replay the final seconds. The replay is temporary and holds up to 360 snapshots.
- **Open World → Gupaka** has 50 lessons across ten sections including reverse, parallel, garage, night, rain and SUV practice. Aim the nose along the yellow chevron, stop inside the bay and hold for just over 1.2 seconds. Finish to unlock the next lesson. Earn bonus stars for avoiding bumps and beating the target time.
- Turn the phone during play for portrait or landscape. Hold it steady, then use **Gorora** to re-centre steering if needed. Stop, select **R** (in the city, tap **D** first), then press **GAZI**. Holding the touch brake for two seconds at rest also selects reverse. Select **D** at rest to go forward. The highway start line limits reverse travel.
- **Amarushanwa → Rush Link → Telefone ebyiri** connects two human players for five laps in Kigali. One creates an invite and sends the code privately. The friend pastes it, answers, and sends the response back. The first player pastes that response and taps Connect. Both devices need to keep the game open. Only share with a trusted opponent. The invite can contain network addresses and the feature uses Google STUN. Direct WebRTC can fail on restrictive networks. There is no relay, public matchmaking or hosted server included. The optional account-based Rush Club needs its own HTTPS deployment of the updated [server](club/server.cjs). Older servers have a different finish distance.
- Run `node --test tests/drive.cjs` for gameplay and local club checks. Browser checks also connect two local Chrome peers, render the scene at both orientations and save a six-car audio comparison in Garage order. The Android check installs the APK on an Android 14 emulator and rotates its virtual accelerometer.

## Driver controls retained from 8.0

The portrait, Garage, touch controls, tilt calibration, graphics presets and all eight highway courses remain available.

- Both city and highway controls have animated metal pedals, a tachometer, digital speed and simulated engine temperature. Pressing both pedals gives braking priority. The brake requests a short vibration on supported phones. Switch cameras for the moving 3D wheel and gauges. Body pitch, roll and vertical travel react to acceleration, steering, hills and landings.
- In the city, start in **D** with the engine running. Stop before using **START STOP** or selecting **P** (Park). Tap the gear letter to choose **R** (Reverse), **N** (coast), **D** (Drive) or **S** (Sport). Stop before changing direction. Sport accelerates harder and shifts later. The circled **Ⓟ** is the handbrake.
- In Free Roam, tap the fuel percentage for directions to **Lake Fuel**. Stop within 12 m and tap it again to refill for free. Below 20% the gauge turns amber. If stranded, stop and tap the empty gauge for a 15% reserve, then press **START STOP**. Fuel is saved with the car. Other city modes use a fixed full tank. Highway events retain automatic shifting and nitro.
- At low speed, a distance indicator and increasingly frequent beeps warn of nearby vehicles, curb boundaries and parking stops in front, or behind when reversing. These are approximate game distances. The sound setting controls the beeps.

## Driving in the city

- **Tangira** starts in the fictional city. The **Open World** bar selects a mode. To return from a highway, open **Amarushanwa → Kigali · Open World**.
- **Gutembera / Free roam** uses a 448 m by 448 m street grid inspired by Kigali. Drive in any direction. Tap **GPS** to select one of nine places. The mini map follows the car, the full map points north. Follow turquoise arrows to the gold ring. This local route planner uses no network or real GPS location. Position, heading and destination are saved every three simulation seconds and on pause.
- **City race** has seven rivals and seven ordered gates per lap. **Time trial** gives you 82 seconds for five gates. **Parking** starts beside the yellow bay. Centre the car parallel to its long edges, brake and hold still until the timer completes. Wins earn coins for Garage.
- Hold **GAZI** to accelerate and **FERI** to brake. Slow before turning. Hold the circled **P** for the handbrake. Arrow buttons on the right toggle indicators. The lamp icon changes the headlights. Cycle the camera through chase, cabin and high view. The camera looks back in reverse. Use **Pause → Subira mu muhanda** if stuck.
- Keyboard controls on desktop include arrows or WASD, Space to handbrake, R to toggle reverse, E for ignition, L for lamps, H for horn, C for camera and M for map.
- The city uses its own two-way traffic. Observe signals when driving. The existing automatic crossing brake and the one-way setting apply to highway modes.

## Earlier highway features · Appo 6.0

The portrait and developer page remain available. The Android app uses a separate test package to keep version 5 installed. On first launch the lightweight car appears until the detailed model is decoded offline.

- Garage → **Fungura inzugi** opens the doors. Drag to orbit. The six variants use the same detailed body, with different proportions, sound tuning, trim and performance. Choose **Igenamiterere → Imodoka → Yoroheje** for the original lighter cars.
- **Ibyerekezo** toggles one-way and two-way traffic. The left outside lane has opposing traffic when enabled. Traffic watches the car ahead, signals and changes lanes. Buses, bikes, taxis and trucks have distinct bodies.
- In **Amarushanwa → Gutembera** in Kigali, Nairobi, Tokyo or New York, the car brakes automatically at a red pedestrian signal. Hold GAZI to continue on green. Timed competition has no auto-stop.
- Tap the speaker on the left or hold H for the horn. Ignition, passing vehicles, tyre squeal, induction whistle, rain and exhaust blend with the recorded engine. Use the camera for a live rear-view mirror on Medium or above.
- The model and textures by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, come from the project's GT branch. [Source and CC BY 4.0 credit](app/src/main/assets/models/CarConcept.CREDITS.txt). The updated renderer re-centres wheels and doors, omits the steering badge, adds a local plate and changes materials. The bundled reader supports this particular static GLB only.

## Android launch

**Developer · Appolinaire Bizi-P**

The Android launcher uses the Appo emblem. The local splash screen shows **Appo Kigali Rush** and the developer credit while the 3D menu initializes. It closes automatically or on tap when ready. Open **Igenamiterere → Uwayikoze** (Settings → Developer) to view the cover again. Tap the back arrow to return. The Classic mode link remains in Settings.

The personalized cover in `app/src/main/assets/kigali.webp` is an AI-assisted edit of the developer's own portrait. The original photo is not part of the repository. The app displays the prepared image offline, with the title and credit positioned independently of the photograph. An illustrated cover remains available if the WebP fails to load.

Test builds use temporary signing keys.

The Android app measures screen-relative tilt with the gravity sensor or accelerometer. The sensor shuts off on pause. A centre dead zone and smoothing reduce jitter. Tilt works in both orientations. Use the touch arrows on a phone without a sensor, in a browser, or after turning off tilt. The Classic 2D game retains the original controls.

The McLaren pack uses 12 recorded loops, seven under load and five on overrun. The six-speed automatic transmission controls pitch, crossfades and torque dips. The recordings are stored as 24 kHz companded mono inside local scripts and play without a network request. See [credits and CC BY 3.0 sources](app/src/main/assets/audio/credits.txt) or Settings → Engine credits. Original recordings by Hungarian Supercar Spotters, FiExhaust and Supercars67. The preview sound file in Rush-checks is rendered with the same Web Audio engine.

- Smooth body panels, reflective glass, turning wheels, brake lights, and a low lip or raised spoiler in Garage.
- The in-car camera adds a 3D dashboard with needles, steering animation and vents. The chase camera shows tyre spray in rain while the car is moving at speed.
- Gradual changes in light and fog, layered hills, lit windows, headlight falloff and wet asphalt. Reflections approximate the road with a tangent plane near the car. They can drift on hills.
- **Settings → Graphics** selects Low, Medium, High or Ultra. Low skips rain particles and the mirror pass. Medium projects reflections at reduced resolution every second frame. High and Ultra refresh them on every driving frame. Sustained frame drops reduce resolution and switch off the mirror. Change the quality to reset.
- The three-dimensional car paint uses a synthetic environment map. Scenery is fictional and the trees use crossed foliage cards.

## Uko ukina

Kanda **Tangira**. Banza ufate telefone igororotse. Fata **GAZI** iburyo kugira ngo ugende. Yirekure ugabanye umuvuduko, ukande **FERI** ibumoso uhagarare. Bogamisha telefone iburyo cyangwa ibumoso. Kanda **Gorora** usubize icyerekezo hagati. Kanda feri gato ukata ikoni kugira ngo ukore drift. Fata **NITRO** na **GAZI** icyarimwe wongere umuvuduko. Mu Igenamiterere, **Kuyobora** bigufasha guhitamo telefone cyangwa imyambi. Muri **Amarushanwa** hitamo ubwoko bw’umukino n’umuhanda. Muri **Garage** hindura imodoka, uzungurutse ishusho yayo n’urutoki, cyangwa ugure ibindi bikoresho ukoresheje coins.

**Babiri** bituma abantu babiri bakina basimburana kuri telefone imwe. **Rush Club** ikenera seriveri ya HTTPS itandukanye. Uhitamo ururimi, amajwi na graphics muri **Igenamiterere**. Niba telefone yawe itihanganira 3D, hitamo Low cyangwa Classic 2D.

## Android test build

Open the [Kigali Rush build runs](https://github.com/appolinairebizirema/RoadWarrior/actions/workflows/build.yml?query=branch%3Akigali-rush-drive), select a successful push and download the RoadWarrior-apk artifact. Extract app-debug.apk to install. This test package uses com.appo.roadwarrior.kigalirush.appo6 and keeps the original installation separate. Local progress is scoped to the app. No existing installation is modified or imported automatically. Each fresh CI runner generates its own debug signing key. A future build with a different signer cannot upgrade this one in place. Retain a consistent private release key before distribution.

For a local build, use JDK 17, Gradle 8.7 and Android SDK 34. Run `gradle assembleDebug --no-daemon`. For offline game tests use Node 22 or newer with `node --test tests/drive.cjs`. The CI smoke test uses Chrome and playwright-core for touch, WebGL and small-screen layouts.

## Driving

| Action | Touch | Keyboard |
| --- | --- | --- |
| Steer | Tilt, hold an arrow or drag the road | A / D or arrows |
| Boost | Hold Gas + Nitro | W + Shift |
| Brake or drift | Brake alone or while steering | S or down |
| Accelerate | Hold Gas | Hold W or up |
| Camera | Camera icon | C |
| Pause | Pause or Android Back | P or Escape |
| Energy pulse | Pulse or automatic assist | Space |

Career follows five stages. Select a race, checkpoint run, chase, survival, drift goal, boss event, free drive or local duel separately. A full boost earns a bonus. Close passes build combos. Green pads on the middle lanes launch the car. Finish a kilometre for the daily mission. Earn 4,000 points in a single run for the weekly bonus. The coin shop has no real-money purchases.

## Implementation

- `app/src/main/assets/js/race.js` contains physics, events, scoring, progression and local saves.
- `models.js`, `landscape.js` `optics.js` and `view.js` generate vehicles, road segments, dynamic scenery and cameras. The routes are stylized and do not model real street layouts.
- `app.js` handles touch, menus, languages, rewards and results. `sound.js` synthesizes music and effects. Optional English voice cues depend on device support.
- `classic.html` is the earlier Canvas game with Back navigation to the 3D menu.
- The local vendor directory includes Three.js r152 under MIT and Barlow Condensed ExtraBold Italic under SIL OFL. License texts are included.

## Optional private Rush Club

No production server is bundled or configured. The optional game service is intended for private tests. Run `node club/server.cjs` with a persistent, private CLUB_DB path outside the repository, behind an HTTPS reverse proxy at a dedicated origin. The service binds to loopback on PORT (default 8787). Allow POST and OPTIONS, limit requests at the proxy, and keep the data directory private. Use a separate test alias and a unique password. Session tokens stay in memory. Server restarts invalidate sessions and rooms.

Enter the trusted HTTPS origin on both devices. Create two accounts, then create a room and enter its code on the second device. Room play shares positions on the Kigali course. Cloud uploads and restores need confirmation. Only completed online runs submit scores for that server's top ten. Scores are client-reported. There is no anti-cheat, payment processing, hosted global service, or recovery for forgotten passwords. Do not use this test service for public competitive rankings or paid events.
