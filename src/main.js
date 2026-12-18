import * as THREE from 'three';
import { createLightingRig } from './engine/lighting.js';
import { applyCameraPreset } from './engine/cameraRig.js';
import { buildCaptionTrack, renderCaptionOverlay } from './engine/captions.js';
import { createSceneRegistry } from './scenes/index.js';

async function loadJson(path, optional = false) {
  try {
    const res = await fetch(path);
    if (!res.ok) {
      if (optional) return null;
      throw new Error(`HTTP ${res.status} for ${path}`);
    }
    return await res.json();
  } catch (err) {
    if (optional) return null;
    throw err;
  }
}

async function bootstrap() {
  const stage = document.getElementById('stage');
  const captionsEl = document.getElementById('captions');
  const badgeEl = document.getElementById('badge');

  const project = await loadJson('/project.json');
  const story = await loadJson('/story.json');
  const timings = await loadJson('/timings.json', true);
  const track = buildCaptionTrack(story, timings);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  // Raise camera.near to 0.25 to eliminate depth-buffer Z-fighting flicker
  const camera = new THREE.PerspectiveCamera(42, 9 / 16, 0.25, 100);
  const lighting = createLightingRig(scene);
  const scenes = createSceneRegistry(scene);

  function resize() {
    const w = stage.clientWidth || project.width;
    const h = stage.clientHeight || project.height;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  function renderFrameSync(frameIndex) {
    const clamped = Math.max(0, Math.min(track.totalFrames - 1, frameIndex));
    const seg = track.segments.find((s) => clamped >= s.startFrame && clamped <= s.endFrame) || track.segments[0];
    const localFrame = clamped - seg.startFrame;
    const localSec = localFrame / track.fps;
    const progress = localFrame / Math.max(1, seg.frameCount - 1);

    Object.entries(scenes).forEach(([key, mod]) => {
      mod.group.visible = key === seg.shot.scene;
    });

    lighting.applyMood(seg.shot.mood || 'warm');
    applyCameraPreset(camera, seg.shot.camera, progress);

    const activeScene = scenes[seg.shot.scene];
    if (activeScene) {
      activeScene.update(seg.shot, localSec, progress);
    }

    renderCaptionOverlay(
      captionsEl,
      badgeEl,
      seg,
      localSec,
      project.captionStyle?.maxWordsPerChunk || 4
    );

    renderer.render(scene, camera);
    // Explicit GPU sync prevents partial-frame flicker in headless Playwright capture
    renderer.getContext().finish();
  }

  // Exposed deterministic frame hook for Playwright chunk renderer
  window.__RENDER_FRAME__ = async (frameIndex) => {
    renderFrameSync(frameIndex);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  };

  window.__STORY_ENGINE_READY__ = true;

  const isRenderMode = new URLSearchParams(window.location.search).get('render') === '1';
  if (isRenderMode) {
    renderFrameSync(0);
    return;
  }

  // Interactive preview playback in browser
  let previewFrame = 0;
  let lastTs = performance.now();
  function loop(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    previewFrame = (previewFrame + dt * track.fps) % track.totalFrames;
    renderFrameSync(Math.floor(previewFrame));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

bootstrap().catch((err) => {
  console.error('Failed to initialize story engine:', err);
});
