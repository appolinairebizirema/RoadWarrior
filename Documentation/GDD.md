# RoadWarrior — Game Design Document

**Project:** RoadWarrior  
**Edition:** Offline 3D  
**Document version:** 1.0  
**Status:** Initial plan

## 1. Vision
Evolve the existing Android arcade driving game into an offline-first 3D arcade driving experience. Preserve the existing game's identity and progression while replacing the 2D Canvas presentation with a performant 3D world.

## 2. Target platforms
- Primary: Android (existing Java + WebView shell).
- Secondary: desktop browser / installable offline web build, after Android is stable.
- No online multiplayer, accounts, remote leaderboards, or required game server in this project scope.

## 3. Core pillars
1. Responsive, enjoyable driving controls.
2. Readable 3D roads and environments.
3. Short, replayable offline sessions.
4. Progression through cars, upgrades, missions, and rewards.
5. Reliable performance on mid-range Android devices.

## 4. Core gameplay loop
Choose a car → select an offline event → drive and complete objectives → receive score and rewards → upgrade or unlock content → play the next event.

## 5. Initial game modes
- Endless Drive: survive and travel as far as possible.
- Time Trial: reach checkpoints before the timer expires.
- Mission Run: complete defined driving objectives.
- Boss Challenge: an arcade-style special encounter.
- Free Drive: explore a selected road without a score target (later milestone).

## 6. MVP (first playable 3D milestone)
- One controllable 3D car.
- One optimized road environment.
- Follow camera.
- Touch steering, acceleration, and brake controls.
- Keyboard controls for desktop testing.
- Basic traffic/obstacles.
- Checkpoints, timer, finish state, and results screen.
- Pause, restart, and local save.
- Runs without an internet connection once installed.

## 7. Progression
- Keep coins, best score, owned cars, and upgrades.
- Add player level and event progression after the core race loop is stable.
- Save progress locally on the device.
- Provide a safe reset-save option in settings.

## 8. Visual direction
Aim for a grounded, realistic-inspired 3D look while prioritizing frame rate:
- URP-like lightweight rendering principles, implemented with Three.js/WebGL.
- Baked or simple lighting where practical.
- Limited real-time shadows and effects.
- Level-of-detail and texture-size budgets.
- Scalable quality settings for low, medium, and high devices.

## 9. Audio
Use locally packaged engine, environment, UI, and event audio. Include independent music and effects volume controls. Audio must not require network access.

## 10. Accessibility and usability
- Clear touch targets.
- Adjustable steering sensitivity.
- Optional tilt steering only if reliable.
- Remappable keyboard controls for desktop.
- Pause/resume and sound controls.
- Avoid pay-to-win and gambling mechanics; the initial game has no purchases.

## 11. Out of scope
- Online multiplayer.
- Online accounts and cloud saves.
- Server-hosted leaderboards.
- Live events requiring a server.
- Unity installation or Unity project migration.

## 12. Success criteria
The first 3D prototype is successful when the player can drive one car around one track, collide with simple obstacles, complete a timed event, see results, restart, and retain local progress without internet access.
