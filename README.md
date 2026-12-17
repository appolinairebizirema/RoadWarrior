# RoadWarrior — Kigali Rush GT

An Android arcade driving game set on eight fictional routes. The Android package opens local HTML, Three.js and procedural 3D models. The offline game needs no account, downloads or network access.

## GT graphics preview

This is an offline Three.js build for Android. Install **Kigali Rush GT** alongside the original **Kigali Rush**. Test builds use temporary signing keys. GT has its own progress and does not need any data from the previous app.

- Smooth body panels, reflective glass, turning wheels, brake lights, and a low lip or raised spoiler in Garage.
- The in-car camera adds a 3D dashboard with needles, steering animation and vents. The chase camera shows tyre spray in rain while the car is moving at speed.
- Gradual changes in light and fog, layered hills, lit windows, headlight falloff and wet asphalt. Reflections approximate the road with a tangent plane near the car. They can drift on hills.
- **Settings → Graphics** selects Low, Medium, High or Ultra. Fresh installs and existing saves are upgraded to Ultra once; preferences selected afterward are kept. Low skips rain particles and the mirror pass. Medium projects reflections at reduced resolution every second frame. High and Ultra refresh them on every driving frame. Sustained frame drops reduce resolution and switch off the mirror. Change the quality to reset.
- The garage/player car now uses a licensed, textured Car Concept glTF model with runtime paint, wheel-finish and tint choices. AI traffic and most scenery remain lightweight procedural models; the environment map and wet-road effects are still approximations.
- The game uses higher-resolution procedural foliage and road-grain textures, with clear-coated metallic paint shading. High and Ultra increase the reflection capture resolution; Ultra adds a five-tap environment reflection, higher render resolution and longer scenery draw distance. These effects can be demanding on older phones.
- On software-only WebGL renderers (such as emulator SwiftShader), the game automatically uses a lightweight render profile; GPU-backed devices keep the selected graphics level.
- The licensed car model is a substantial visual upgrade, but the game is not fully photorealistic: routes, buildings, foliage and traffic are still fictional/procedural rather than scanned real-world assets. See `app/src/main/assets/models/CarConcept.CREDITS.txt` for attribution and license.

## Uko ukina

Kanda **Tangira**. Imodoka izihuta ubwayo. Koresha imyambi cyangwa unyereze urutoki kuri ecran. Fata **Nitro** wongere umuvuduko. **Drift** ni feri. Yifate ukanakanda umwambi kugira ngo imodoka inyereze mu ikoni. Muri **Amarushanwa** hitamo ubwoko bw’umukino n’umuhanda. Muri **Garage** hindura imodoka, uzungurutse ishusho yayo n’urutoki, cyangwa ugure ibindi bikoresho ukoresheje coins.

**Babiri** bituma abantu babiri bakina basimburana kuri telefone imwe. **Rush Club** ikenera seriveri ya HTTPS itandukanye. Uhitamo ururimi, amajwi na graphics muri **Igenamiterere**. Niba telefone yawe itihanganira 3D, hitamo Low cyangwa Classic 2D.

## Android test build

The minimum supported Android version is Android 10 (API 29).
The Android launch smoke test uses an Android 10 emulator.

Open the [Kigali Rush build runs](https://github.com/appolinairebizirema/RoadWarrior/actions/workflows/build.yml?query=branch%3Akigali-rush-3d), select a successful push and download the RoadWarrior-apk artifact. Extract app-debug.apk to install. This test package uses com.appo.roadwarrior.kigalirush.gt and keeps the original installation separate. Local progress is scoped to the app. No existing installation is modified or imported automatically. Each fresh CI runner generates its own debug signing key. A future build with a different signer cannot upgrade this one in place. Retain a consistent private release key before distribution.

For a local build, use JDK 17, Gradle 8.7 and Android SDK 34. Run `gradle assembleDebug --no-daemon`. For offline game tests use Node 22 or newer with `node --test tests/drive.cjs`. The CI smoke test uses Chrome and playwright-core for touch, WebGL and small-screen layouts.

## Driving

| Action | Touch | Keyboard |
| --- | --- | --- |
| Steer | Hold an arrow or drag the road | A / D or arrows |
| Boost | Hold Nitro | Shift |
| Brake or drift | Drift alone or while steering | S or down |
| Accelerate | Automatic | W or up for extra throttle |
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
