import * as THREE from 'three';

function smoothstep(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

const CAMERA_PRESETS = {
  closeup_hero: {
    startPos: [-1.45, 2.25, 3.65],
    endPos: [-1.42, 2.22, 3.15],
    startLook: [-1.45, 1.85, 0],
    endLook: [-1.45, 1.88, 0]
  },
  closeup_partner: {
    startPos: [1.45, 2.25, 3.65],
    endPos: [1.42, 2.22, 3.12],
    startLook: [1.45, 1.85, 0],
    endLook: [1.45, 1.88, 0]
  },
  two_shot_wide: {
    startPos: [0, 2.45, 6.2],
    endPos: [0, 2.35, 5.5],
    startLook: [0, 1.45, 0],
    endLook: [0, 1.45, 0]
  },
  three_shot_coffee: {
    startPos: [0.25, 2.45, 6.4],
    endPos: [-0.15, 2.35, 5.8],
    startLook: [0.1, 1.4, 0],
    endLook: [0.1, 1.4, 0]
  },
  rings_together: {
    startPos: [0, 1.8, 5.4],
    endPos: [0.35, 1.9, 4.7],
    startLook: [0, 1.25, 0],
    endLook: [0, 1.25, 0]
  },
  rings_split: {
    startPos: [0, 1.85, 5.1],
    endPos: [0, 1.75, 5.8],
    startLook: [0, 1.2, 0],
    endLook: [0, 1.2, 0]
  },
  swing_pan: {
    startPos: [-1.4, 2.5, 6.8],
    endPos: [1.2, 2.2, 6.0],
    startLook: [0, 1.7, -0.5],
    endLook: [0, 1.6, -0.5]
  },
  courtyard_walk: {
    startPos: [0.3, 3.6, 8.2],
    endPos: [0.1, 2.4, 5.7],
    startLook: [0, 1.5, 0],
    endLook: [0, 1.6, 0]
  },
  clinic_two_shot: {
    startPos: [0, 2.35, 5.8],
    endPos: [0, 2.25, 5.1],
    startLook: [0, 1.5, 0],
    endLook: [0, 1.55, 0]
  },
  ultrasound_zoom: {
    startPos: [0, 2.15, 5.2],
    endPos: [0, 1.95, 3.2],
    startLook: [0, 1.65, -0.5],
    endLook: [0, 1.72, -0.8]
  },
  city_reveal: {
    startPos: [0, 3.8, 8.5],
    endPos: [0, 2.25, 4.6],
    startLook: [0, 1.6, 0],
    endLook: [0, 1.65, 0]
  },
  car_track: {
    startPos: [-1.2, 2.3, 7.6],
    endPos: [1.4, 2.2, 7.2],
    startLook: [0, 1.2, 0],
    endLook: [0.4, 1.2, 0]
  },
  car_skyline: {
    startPos: [-0.8, 2.4, 8.2],
    endPos: [0.8, 2.6, 7.6],
    startLook: [0, 2.0, -3],
    endLook: [0, 2.2, -3]
  },
  doc_overhead: {
    startPos: [0, 4.4, 2.4],
    endPos: [0, 3.6, 1.9],
    startLook: [0, 0.2, 0],
    endLook: [0, 0.2, 0]
  },
  prayer_push: {
    startPos: [0, 2.25, 4.6],
    endPos: [0, 2.15, 3.6],
    startLook: [0, 1.6, 0],
    endLook: [0, 1.65, 0]
  },
  finale_pullback: {
    startPos: [0, 2.15, 5.2],
    endPos: [0, 2.75, 7.8],
    startLook: [0, 1.55, 0],
    endLook: [0, 1.65, 0]
  }
};

const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _lStart = new THREE.Vector3();
const _lEnd = new THREE.Vector3();

export function applyCameraPreset(camera, presetName, progress) {
  const p = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.two_shot_wide;
  const k = smoothstep(progress);

  _vStart.set(...p.startPos);
  _vEnd.set(...p.endPos);
  camera.position.lerpVectors(_vStart, _vEnd, k);

  _lStart.set(...p.startLook);
  _lEnd.set(...p.endLook);
  _lStart.lerp(_lEnd, k);
  camera.lookAt(_lStart);
}
