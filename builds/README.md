# Builds

The playable site is the current export in [`docs/`](../docs/). GitHub Pages serves that folder at <https://chexwave.github.io/neon-canyon/>.

This directory is only the version log. Do not commit a second copy of the export here.

| Version | Godot | Web export | Published files | Wasm |
| --- | --- | --- | --- | --- |
| 0.1.5-m1.5 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. Chaos Edition UI/UX: live-canyon title screen, neon-glass HUD with a Chaos/Vibe meter, Dialogue card with clean/bleeped text and a hidden Uncensored Mode, Goblin OS v9.0 settings drawer. Web-only pass. | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 1,830,908 bytes, SHA-256 `b6477b70fb972d1b17d3b45900a877bb411c18ac523d558318985bae70712633`. Cache-bust `?v=0.1.5-m1.5`. |
| 0.1.4-m1.4 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. Mobile touch camera fix, wider portrait/landscape framing, HUD thumb-arc layout, and a CAM recenter button. Web-only pass (no APK). | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 1,787,764 bytes, SHA-256 `dad4de88f2c1028bef8248ced5decd2a97975c8f1368d895d807af092377ac3c`. Cache-bust `?v=0.1.4-m1.4`. |
| 0.1.3.1-m1.3.1 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. 180° character facing fix: Goblin and Grok-9 face their movement direction. | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 1,784,132 bytes, SHA-256 `22339f0a048bbfeb926702c9b0a7a4d7af8e9041b0d318240cc34c2e4cbf5447`. |
| 0.1.3-m1.3 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. Canyon visuals pass 3: textured sandstone strata walls, packed-dirt road, night contrast lighting, balanced neon glow. | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 1,783,972 bytes, SHA-256 `b8a1fc4c51795da87254f3341c079af01da0f4d2e9db92078c7b50b551498b8a`. |
| 0.1.2.1-m1.2.1 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. Fixed walk and run cycles. | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 2,096,948 bytes, SHA-256 `b16649009b94aac5029e5a3eb962183b6eee2dbd06ebc18ef9bd9f514bae7526`. |
| 0.1.2-m1.2 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. M1.2 visuals pass: skinned Goblin and Grok-9 models, canyon art polish. | `docs/` | Engine wasm unchanged, 37,902,138 bytes, SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack `index.pck` 1,358,412 bytes, SHA-256 `b2b8ac91e796d3683b25dd2db6ce2610c4c75ecce50dccbf3ed1cb94c9afc61f`. |
| 0.1.1-m1.1 | 4.7.2 | Single-threaded. No SharedArrayBuffer. Viewport 1280×720, stretch `viewport` / `expand`, handheld orientation `sensor_landscape`. | `docs/` (replaced) | 37,902,138 bytes. SHA-256 `11ea19645368f8e73cf337b59cfd7ceeb4ebb51f7a3bbf77d1a5c3ddfedbc522`. Pack was 99,200 bytes. |

37,902,138 bytes is under GitHub’s 100 MB file limit (and under the 50 MB warning). The wasm is a normal git blob. Do not put it on Git LFS: Pages serves the file in the repository, not the LFS pointer.

## Update the site

1. Export **Web** from Godot with thread support off. A threaded export needs `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy`, and GitHub Pages cannot send those headers, so the game would stop on the missing-features screen.
2. Replace the Godot files in `docs/` (`index.html`, `index.js`, `index.wasm`, `index.pck`, `index.png`, `index.icon.png`, `index.apple-touch-icon.png`, `index.audio.worklet.js`, `index.audio.position.worklet.js`). Leave `docs/.nojekyll` in place.
3. The exporter overwrites `index.html`. Put back the block marked `neon-canyon: mobile` (viewport, fullscreen page CSS, portrait landscape hint, `#build-badge`) and the hint and badge elements inside `<body>`. The project asks for landscape (`sensor_landscape`); the hint is non-blocking. The badge is `pointer-events: none` and shows the short version (`v0.1.5`).
4. Cache-bust the files a phone would otherwise keep. Godot’s `Engine.startGame` fetches `mainPack` and looks up that exact string in `fileSizes` (a missing key makes the progress total unknown). The wasm size key stays `index.wasm` because that is the string `Engine.load` looks up. Set all of these to the new version, for example `0.1.5-m1.5`:
   - `<script src="index.js?v=VERSION">`
   - `"mainPack": "index.pck?v=VERSION"`
   - `"fileSizes": { "index.pck?v=VERSION": <pck bytes>, "index.wasm": <wasm bytes> }`
   The wasm URL stays `index.wasm` because `executable` is still `index`. The engine binary has not changed between these builds, so that cache is fine. The pack must carry `?v=`.
5. Add a row to the table above and to the versions list in the root README. Record the wasm byte size and SHA-256 (`sha256sum docs/index.wasm`).
6. Commit and push to `main`. [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) uploads `docs/` and deploys it. No other copy step.
