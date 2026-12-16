# RoadWarrior Offline 3D — Roadmap

## Phase 1 — Planning and protection
- [x] Inspect existing repository and key source files.
- [x] Record the current application architecture.
- [x] Define offline-first game scope.
- [x] Create a separate development branch.
- [ ] Finalize the first 3D prototype requirements.

## Phase 2 — Safe modularization
- [x] Extract CSS from the HTML document into `app/src/main/assets/css/game.css`.
- [x] Extract the existing gameplay script into `app/src/main/assets/js/game.js` as a classic script, preserving its global runtime behavior.
- [ ] Split the extracted script into ES modules after the compatibility baseline is tested.
- [ ] Keep existing 2D behavior working during refactoring.
- [ ] Add basic checks and update the build workflow if needed.

## Phase 3 — 3D foundation
- [ ] Add a locally packaged Three.js dependency.
- [ ] Create renderer, scene, camera, and resize handling.
- [ ] Add a simple road and placeholder environment.
- [ ] Add a placeholder 3D car.

## Phase 4 — Driving prototype
- [ ] Add vehicle movement and steering.
- [ ] Add follow camera.
- [ ] Add touch and keyboard input adapters.
- [ ] Add collision boundaries and simple obstacles.
- [ ] Tune performance on Android.

## Phase 5 — Race loop
- [ ] Add checkpoints and timer.
- [ ] Add finish and results screens.
- [ ] Add pause and restart.
- [ ] Add versioned local save support.

## Phase 6 — Game content
- [ ] Add traffic behavior.
- [ ] Add multiple tracks/environments.
- [ ] Add garage and car selection.
- [ ] Add upgrades, missions, and progression.
- [ ] Add sound and visual effects.

## Phase 7 — Polish and release
- [ ] Optimize assets and memory use.
- [ ] Test on several Android screen sizes and performance levels.
- [ ] Test offline behavior.
- [ ] Produce and validate Android release builds.

## Phase 8 — Desktop
- [ ] Add keyboard/controller settings.
- [ ] Test desktop browser build.
- [ ] Consider installable PWA or desktop packaging.

## Explicitly excluded
Online multiplayer, accounts, cloud saves, server-hosted leaderboards, and required backend services.
