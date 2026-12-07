# neon-canyon

Browser test builds of **Grok & Goblin: Neon Canyon**. The game source lives in another repository. This one only serves the exported web build.

**Play:** <https://chexwave.github.io/neon-canyon/>

The current build is **0.1.2.1-m1.2.1** (Godot 4.7.2, single-threaded web export). Version history and the update steps are in [`builds/README.md`](builds/README.md).

## What is published

[`docs/`](docs/) is the site. `index.html` is the game. [`.github/workflows/pages.yml`](.github/workflows/pages.yml) deploys that folder on every push to `main` (`actions/configure-pages` with `enablement: true`, `actions/upload-pages-artifact`, `actions/deploy-pages`).

`docs/index.wasm` is 37,902,138 bytes, under GitHub’s 100 MB limit, stored as a normal git file. Git LFS is not used, because Pages would serve the pointer text instead of the wasm.

`docs/.nojekyll` is there so a branch-based Pages source would not run Jekyll over the export. The Actions deploy does not run Jekyll either.

The page is set up for phones: viewport (including `viewport-fit=cover`), a fixed fullscreen canvas, and a portrait hint. The game viewport is 1280×720 with handheld orientation `sensor_landscape`, so the hint asks for landscape and does not block touch input.

Pages is already set to **GitHub Actions**, so replacing `docs/` and pushing to `main` deploys the new export. If a deploy fails because `pages: write` was dropped, set **Settings → Actions → General → Workflow permissions** to **Read and write permissions**.
