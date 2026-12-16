# RoadWarrior — Technical Architecture

**Edition:** Offline 3D  
**Status:** Initial architecture proposal

## 1. Existing application baseline
The repository currently contains:
- Android Java Activity hosting a local HTML game in WebView.
- One large JavaScript file in `app/src/main/assets/index.html`.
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
    main.js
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

## 4. Architectural rules
- Keep game logic independent from rendering wherever practical.
- Use small ES modules with one clear responsibility.
- Keep Android-specific behavior in the Java shell or a narrow platform adapter.
- Use local assets and a locally packaged Three.js runtime so gameplay does not need a CDN or internet connection.
- Do not add server-dependent features.
- Preserve the current save key/data through a migration adapter; never silently discard existing progress.
- Keep the old 2D build recoverable on the `main` branch.
- Avoid large assets and unnecessary dependencies because device storage is limited.

## 5. Rendering and performance
- Use WebGL through Three.js.
- Begin with simple geometry and placeholder materials.
- Use a capped device pixel ratio and adaptive render quality.
- Prefer baked lighting, texture atlases, instancing, and object reuse where useful.
- Limit transparent effects and dynamic shadows.
- Test on a real Android device early; desktop performance is not a substitute.

## 6. Offline data
- Save local progress using a versioned save schema.
- Use LocalStorage for small settings/progress initially.
- Consider IndexedDB for larger local data only if required.
- Package required models, textures, fonts, and audio with the application.

## 7. Desktop strategy
Keep gameplay modules platform-neutral. Add keyboard/controller input and desktop layout after Android is stable. The desktop version can initially run in a modern browser; an installable PWA or desktop wrapper can be considered later.

## 8. Online features
Online multiplayer, accounts, cloud saves, and server leaderboards are explicitly excluded from this edition.
