# CITY RUSH

A browser-based 3D city driving game built with Three.js.

## Play
GitHub Pages: https://almet09-arch.github.io/Spiel-/city-rush/

## Controls
- **W / Arrow Up:** accelerate
- **S / Arrow Down:** brake / reverse
- **A / Arrow Left:** steer left
- **D / Arrow Right:** steer right
- **Space:** handbrake
- **C:** cycle camera (chase / cockpit-style / overhead)
- **Escape:** pause
- **Touch:** on-screen steering and drive buttons on touch devices

## Features
- Procedurally assembled 3D city with roads, blocks, buildings, parks, lamps and trees
- Third-person driving with three camera modes
- Five selectable vehicle classes with different performance stats
- AI traffic cars
- Day/night lighting switch
- Checkpoint, distance and destination missions with cash and XP rewards
- Vehicle purchases and performance upgrades
- LocalStorage save for cash, XP, level, distance, owned cars and selected car

## Technical
- HTML, CSS and JavaScript ES modules
- Three.js loaded from jsDelivr CDN
- No build step required; serve this folder over HTTP or use GitHub Pages

The game uses procedural low-poly vehicle and building meshes rather than external model assets, keeping the project self-contained and quick to load.