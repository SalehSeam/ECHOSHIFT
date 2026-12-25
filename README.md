# ECHO//SHIFT

*The world only exists when you listen.*

Created and developed by Abu Saleh Seam.

A first-person 3D puzzle adventure across ten levels of hidden, shifting and four-dimensional architecture.

## Features
Echo Pulse, gravity switching, time control, two dimensions, 4D slicing with a projected tesseract, checkpoints, progressive hints, saved progress, touch controls.

## Screenshots
Add your own: screenshots/01-main-menu.png, screenshots/02-gameplay.png, screenshots/03-tesseract.png

## Levels
1. Awakening: Listen for the hidden path.
2. Moving Silence: The hidden path drifts.
3. Gravity Well: The ceiling is also a floor.
4. False Reality: Not everything you see is there.
5. The Last Signal: Everything you have learned.
6. Broken Timeline: Stop time, then let it run.
7. Parallel Echoes: Two realities, one path.
8. Event Horizon: Ride the orbit around the void.
9. Beyond Reality: Reality is collapsing.
10. The Fourth Dimension: A direction you cannot point to.

## How to play
See [HOW_TO_PLAY.md](HOW_TO_PLAY.md).

## Controls
Desktop: WASD move, mouse look, Space jump, E echo, F gravity, T time, Q dimension, R 4D slice, H hint, N next hint, Esc pause.

Mobile: Left stick moves, drag to look. Buttons: Jump, Echo, Flip, Time, Dim, 4D, Hint, Pause.

## Run and deploy
No installation or build step. Drag this folder onto https://app.netlify.com/drop and open the address it gives. Opening index.html directly does not work, because browsers block ES modules on file://.

## Structure
- index.html, styles/main.css
- src/main.js (game loop, rendering, UI), src/player.js (movement, collision, time, dimensions, 4D), src/levels.js, src/audio.js, src/config.js

## Technology
HTML, CSS, JavaScript ES modules, Three.js 0.160.0, Web Audio API, LocalStorage.

## Credits and copyright
See CREDITS.md, COPYRIGHT.md and LICENSE. Copyright (c) 2026 Abu Saleh Seam.
