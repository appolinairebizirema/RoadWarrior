# RoadWarrior — Technical Architecture

**Edition:** Offline 3D  
**Status:** Initial architecture proposal

## 1. Existing application baseline
The repository currently contains:
- Android Java Activity hosting a local HTML game in WebView.
- The original gameplay JavaScript is now a separate local classic script at `app/src/main/assets/js/game.js`; it is still one file and has not yet been split into ES modules.
- Canvas 2D rendering and existing arcade game systems.
- LocalStorage-based progress.
- GitHub Actions workflow that builds a debug APK.

The current game is not a 3D game yet. The first technical task is to introduce a modular 3D runtime without removing the working original game.

## 2. Runtime architecture

```text
Android APK
  Android MainActivity (Java)
    WebView
      Local packaged HTML / CSS / JavaScript
        Game bootstrap
          Core state + event loop
          Three.js renderer and scene
          Vehicle controller
          Camera controller
          Track / environment
          Traffic and obstacle systems
          Race / mission systems
          UI and audio
          Local save adapter

Desktop (later)
  Same web game modules
  Desktop browser / installable PWA
  Keyboard and controller input adapter
```

## 3. Proposed source layout

```text
app/src/main/assets/
  index.html
  css/
    game.css
  js/
    game.js              (current compatibility baseline; classic script)
    main.js              (future module bootstrap)
    core/
      Game.js
      GameState.js
      EventBus.js
      Config.js
    rendering/
      Renderer.js
      SceneManager.js
      Lighting.js
    vehicles/
      Vehicle.js
      VehicleController.js
      VehicleConfig.js
    camera/
      FollowCamera.js
    world/
      Track.js
      Environment.js
      RoadSegment.js
    gameplay/
      RaceManager.js
      Checkpoint.js
      TrafficManager.js
      MissionManager.js
    input/
      InputManager.js
      TouchInput.js
      KeyboardInput.js
    ui/
      HUD.js
      MenuManager.js
      ResultsScreen.js
    audio/
      AudioManager.js
    storage/
      SaveManager.js
  vendor/
    three/
      (locally packaged Three.js runtime)
  models/
  textures/
  audio/

Documentation/
  GDD.md
  Architecture.md
  ROADMAP.md
```

## 4. Safe migration status
- The HTML loads the extracted script using the relative local path `js/game.js`.
- The script remains a classic script for now. This preserves global names such as `window.onBack` and avoids breaking the current Android Java-to-WebView back-button bridge.
- The CSS and JavaScript extractions are structural changes only; they do not add 3D rendering or change the existing Canvas gameplay.
- Do not convert to ES modules until the current game is smoke-tested on Android and dependencies on global variables / inline handlers have been mapped.

## 5. Architectural rules
- Keep game logic independent from rendering wherever practical.
- Use small ES modules with one clear responsibility.
- Keep Android-specific behavior in the Java shell or a narrow platform adapter.
- Use local assets and a locally packaged Three.js runtime so gameplay does not need a CDN or internet connection.
- Do not add server-dependent features.
- Preserve the current save key/data through a migration adapter; never silently discard existing progress.
- Keep the old 2D build recoverable on the `main` branch.
- Avoid large assets and unnecessary dependencies because device storage is limited.

## 6. Rendering and performance
- Use WebGL through Three.js.
- Begin with simple geometry and placeholder materials.
- Use a capped device pixel ratio and adaptive render quality.
- Prefer baked lighting, texture atlases, instancing, and object reuse where useful.
- Limit transparent effects and dynamic shadows.
- Test on a real Android device early; desktop performance is not a substitute.

## 7. Offline data
- Save local progress using a versioned save schema.
- Use LocalStorage for small settings/progress initially.
- Consider IndexedDB for larger local data only if required.
- Package required models, textures, fonts, and audio with the application.

## 8. Desktop strategy
Keep gameplay modules platform-neutral. Add keyboard/controller input and desktop layout after Android is stable. The desktop version can initially run in a modern browser; an installable PWA or desktop wrapper can be considered later.

## 9. Online features
Online multiplayer, accounts, cloud saves, and server leaderboards are explicitly excluded from this edition.
