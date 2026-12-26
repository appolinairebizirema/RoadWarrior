# Appo Kigali Rush V29.0.1 · Kigali Living World
Appolinaire Bizi-P

- Map / M. Search named roads or stops, touch a road to place a pin, drag to pan and use + or − to zoom. Aho ndi centres on the driver. A paid job keeps its assigned destination.
- Akazi → BUS. Select simulated service 31 Nyabugogo–Kimironko Market, 32 Downtown–Kanombe, 33 Nyamirambo–Remera or 34 Kicukiro Centre–Masaka. Service 27 retains multiple stops. Align with the painted bay and brake before opening. A bell and STOP indicate a passenger request.
- SIGANWA. In addition to the original events, try the 800 m duel, Time Trial, Drift and Endurance. In Drift, slide through a bend at speed then regain control on the road to bank points. Endurance requires a three-second stop within 32 m of the first lap gate. Release the pedals while stopped. Watch fuel and PIT on the HUD.
- Garage → Pro → Test drive. Drive the displayed vehicle from Nyabugogo to Muhima, stay under 50 km/h, avoid damage and stop within 6 m. This uses the game’s speed challenge, not an official driving test.
- Garage → Pro. Fit wet or sport tyres and change springs for the selected car. Use View to inspect the front, rear, side or roof. Repair, wash and fuel use simulated fleet money. Akazi → Fleet offers five-job insurance and a workshop upgrade.
- Walk → Lock to secure the vehicle, then Unlock and Enter near the car.

The road graph is an offline OSM snapshot with partial coverage. Street searches use a representative segment. The hubs, district scenes, bus lines, driving physics and traffic are simulations. Existing GLB and CC0 models have new detail and variants. No claim of exact buildings, official routes or measured frame rates.

[PC ZIP](https://github.com/appolinairebizirema/RoadWarrior/releases/download/kigali-v29.0.1/Appo-Kigali-Rush-29.0.1-PC.zip) · [Android test APK](https://github.com/appolinairebizirema/RoadWarrior/releases/download/kigali-v29.0.1/Appo-Kigali-Rush-29.0.1.apk)

Extract the complete ZIP and open Play.html. The Android package is separate from V28.

## Exploring the hills

Use Drone or Cam at Rebero and Gisozi. The near surface blends road slopes with a 20 m grid estimated from the bundled road elevations. Distant terrain stays fixed in world coordinates. Roofs, colours, shop names and street details are illustrative. Visibility depends on fog, rain and device settings.

The two Metro GLBs now include shaped seating. In a GLB car, select cockpit view to see the on-board display follow the route. Switch GPS off to display speed and vehicle readings. Higher graphics presets use a shadow map and a cube map for wet asphalt.

## Builds

The release job checks PC, mobile Chrome and Android emulator results before publishing the test files.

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

Route 27 uses through stops on KN 11 in Muhima, KG 644 by the Convention Centre and KG 109 in Remera. These are in-game stops chosen to avoid forced U-turns. The marathon uses a separate racing loop.

Roads and selected footprints © OpenStreetMap contributors under [ODbL 1.0](https://www.openstreetmap.org/copyright). The offline data is included in pc/kigali151.zlib and pc/city19-*.b64. Terrain uses Mapzen/Skadi. See [credits](pc/Readme.txt) for asset sources and modifications.

City Tower, Kigali Heights and BK Arena use the bundled footprint centres. KCC and Amahoro are original approximate models on open parcels near the stops. Nyabugogo is an illustrative terminal next to the service lane, with decorative traffic. This is not a street survey. The fleet retains the V26 CC0 Mint models, described by their asset types. No manufacturer replicas or photos are bundled as new artwork.
