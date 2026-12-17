# Appo Kigali Rush

An Android arcade driving game set on eight fictional routes. The Android package opens local HTML, Three.js and procedural 3D models. The offline game needs no account, downloads or network access.

## Appo Kigali Rush 7.0 · Open World

Install **Appo Kigali Rush 7** alongside 6.0. This is a separate Android test package with its own local progress. The developer portrait, Garage, touch controls, tilt calibration, graphics presets and the eight highway courses remain available.

- **Tangira** starts in the fictional city. The **Open World** bar selects a mode. To return from a highway, open **Amarushanwa → Kigali · Open World**.
- **Gutembera / Free roam** uses a 448 m by 448 m street grid inspired by Kigali. Drive in any direction. Tap **GPS** to select one of nine places. The mini map follows the car, the full map points north. Follow turquoise arrows to the gold ring. This local route planner uses no network or real GPS location. Position, heading and destination are saved every three simulation seconds and on pause.
- **City race** has two rivals and seven ordered gates. **Time trial** gives you 82 seconds for five gates. **Parking** starts beside the yellow bay. Centre the car parallel to its long edges, brake and hold still until the timer completes. Wins earn coins for Garage.
- Hold **GAZI** to accelerate and **FERI** to brake. Slow before turning. Stop before switching R or D. Hold the circled **P** for the handbrake. Arrow buttons on the right toggle indicators. The lamp icon changes the headlights. Cycle the camera through chase, cabin and high view. The camera looks back in reverse. Use **Pause → Subira mu muhanda** if stuck.
- Keyboard controls on desktop include arrows or WASD, Space to handbrake, R to shift, L for lamps, H for horn, C for camera and M for map.
- The city uses its own two-way traffic. Observe signals when driving. The existing automatic crossing brake and the one-way setting apply to highway modes. Buildings and petrol stations are scenery. Refuelling and police pursuits in the district are outside this version.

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

Install **Appo Kigali Rush 6** alongside **Appo Kigali Rush** (version 5). Test builds use temporary signing keys. Appo has separate progress.

The Android app measures screen-relative tilt with the gravity sensor or accelerometer. The sensor shuts off on pause. A centre dead zone and smoothing reduce jitter. Tilt works in the portrait Android app. Use the touch arrows on a phone without a sensor, in a browser, or after turning off tilt. The Classic 2D game retains the original controls.

The engine uses 12 recorded loops, seven under load and five on overrun. The six-speed automatic transmission controls pitch, crossfades and torque dips. The recordings are stored as 24 kHz companded mono inside local scripts and play without a network request. See [credits and CC BY 3.0 sources](app/src/main/assets/audio/credits.txt) or Settings → Engine credits. Original recordings by Hungarian Supercar Spotters, FiExhaust and Supercars67. The preview sound file in Rush-checks is rendered with the same Web Audio engine.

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
