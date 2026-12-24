# Appo Kigali Rush V27.0.3 · Real Kigali Experience

Three.js preview for PC browsers and Android. Start with **Akazi → BUS → 27**. On a new save the bus starts about 14 m from the platform at Nyabugogo.

1. Drive to the bay and brake within 3.6 m. Select **Fungura inzugi**.
2. Watch boarding, then choose **Funga inzugi** and **Erekana · Sohoka**. Steer out yourself. At intermediate stops passengers leave and board before you close up.
3. Follow Muhima → Downtown → Convention Centre → Remera → BK Arena. Select **GPS −** to hide the mini-map, arrows and spoken cues. Cam changes view. Open **•••** for map, seat, walk and camera tools. Use **8 · Seat** to see riders. Payment uses simulated RWF.
4. **SIGANWA** offers seven routes and eight drivers. Championship saves the next round and points locally after each finish. Replay changes viewpoint. In Garage try Lift and the individual door switches.

Use WASD or arrows, Space for handbrake, C for camera and M for the map. Android has touch steering and pedals. Settings includes manual gears. Kinyarwanda navigation depends on device speech support.

Route 27 has 44 roadside signs with a direction and remaining distance. They stay visible with GPS off. When stopped near a landmark during a job, **Reba Kigali** frames the building without turning your vehicle. Select **Subira** or drive away to return to the road.

## Exploring the hills

Use Drone or Cam at Rebero and Gisozi. The near surface blends road slopes with a 20 m grid estimated from the bundled road elevations. Distant terrain stays fixed in world coordinates. Roofs, colours, shop names and street details are illustrative. Visibility depends on fog, rain and device settings.

The two Metro GLBs now include shaped seating. In a GLB car, select cockpit view to see the on-board display follow the route. Switch GPS off to display speed and vehicle readings. Higher graphics presets use a shadow map and a cube map for wet asphalt.

## Builds

On GitHub Actions open the V27 run for this branch. When successful, extract pc27 and then extract its inner ZIP completely before opening Play.html. apk27 is a debug APK for testing. No store signing or public release is configured for V27.

Local build with Node 22, curl, ImageMagick (convert), JDK 17, Android SDK 34 and Gradle 8.7. First assembly needs internet for verified assets.

```sh
node pc/build.mjs
node pc/android16.mjs
node pc/test27.cjs build/PC/Game --races
node pc/test27.cjs build/mobile16 --races
gradle --no-daemon :app:assembleDebug
```

The four springs use a damped model with approximate wheelbase, surface roughness, shoulders and bumps. The terminal mixes a generated ambience loop with synthesized door and engine effects. Route 27 saves the boarding phase on page exit.

The tests isolate stop transitions, route connectivity, steering input, braking and scene geometry. They simulate arrival and use a mock renderer. They cannot establish frame rates, real-device performance or that a human can drive every junction.

## Map and art

Route 27 uses through stops on KN 11 in Muhima, KG 644 by the Convention Centre and KG 109 in Remera. These are in-game stops chosen to avoid forced U-turns. The marathon shares the same through route.

Roads and selected footprints © OpenStreetMap contributors under [ODbL 1.0](https://www.openstreetmap.org/copyright). The offline data is included in pc/kigali151.zlib and pc/city19-*.b64. Terrain uses Mapzen/Skadi. See [credits](pc/Readme.txt) for asset sources and modifications.

City Tower, Kigali Heights and BK Arena use the bundled footprint centres. KCC and Amahoro are original approximate models on open parcels near the stops. Nyabugogo is an illustrative terminal next to the service lane, with decorative traffic. This is not a street survey. The fleet retains the V26 CC0 Mint models, described by their asset types. No manufacturer replicas or photos are bundled as new artwork.
