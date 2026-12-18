# Cel-Shaded 3D Story Engine (9:16 Vertical)

A GitHub-ready **Three.js + Vite + Playwright + `edge-tts` + FFmpeg + 6-job GitHub Actions** codebase reverse-engineered from cel-shaded 3D vertical storytelling shorts, paired with an original, copyright-safe narrative (*The Empty Swing: 22 Years of Waiting*).

## Key Features
- **3-Band Cel-Shaded 3D Renderer (`src/engine/toonMaterials.js`)**: `MeshToonMaterial` + nearest-filtered `DataTexture` gradient map + inverted-hull black ink outlines.
- **Anti-Flicker WebGL Pipeline**: `camera.near = 0.25`, `PCFSoftShadowMap`, shadows disabled on thin bars/ropes, mipmap-smoothed procedural canvas textures, and `gl.finish()` + double `requestAnimationFrame` synchronization.
- **Modular Toon Character Rig (`src/characters/ToonCharacter.js`)**: Expressive 2D canvas face overlay (emotions, teardrop, lip-sync visemes, aging brown-to-silver beard), embroidered Kufi / hooded abaya cloaks, and procedural curved tube arms.
- **7 Reusable 3D Environments (`src/scenes/`)**: Arabian Majlis, Starry Ring Void, Desert Farm Courtyard (well, swing, windmill, palms), Medical Clinic & Ultrasound, Mountain Mud-Brick City & Desert Highway (with skyline), Official Document Stamp Desk, and Candlelit Night Prayer Room.
- **Audio-Driven Shot Timing (`scripts/generate-audio.py`)**: Synthesizes per-shot narration via `edge-tts`, captures exact word-boundary timestamps for lower-third yellow-highlighted captions, and calculates frame counts directly from real audio length.
- **6-Job Parallel GitHub Actions Rendering (`.github/workflows/render.yml`)**: Installs `ffmpeg`, generates audio once, renders 6 frame chunks in parallel with clean detached Vite teardown (`process.exit(0)`), and merges everything into a 1080x1920 30fps MP4 artifact.

## Quick Start (Local Preview)
```bash
npm install
pip install edge-tts numpy
npm run audio
npm run dev
```
Open `http://127.0.0.1:5173` to preview the live 9:16 animation in your browser.

## Render Locally
```bash
npx playwright install chromium
npm run render:local
```
Output is written to `out/final_video.mp4`.

## Render on GitHub Actions (Recommended)
1. Push this repository to GitHub (e.g., `github.com/fatima1696/cel-story-3d-engine`).
2. Open **Actions → Render 9x16 Cel-Shaded 3D Story Video → Run workflow**.
3. Download the finished `cel-story-final-1080p` artifact when the `assemble` job finishes.

## Reuse for New Episodes
Edit `config/story.json` to swap narration lines, scenes, moods, camera presets, actor expressions, and SFX cues—then re-run `npm run audio` or trigger the GitHub Actions workflow. See `docs/DECODE_ANALYSIS.md` for the full reverse-engineering breakdown of the reference video.
