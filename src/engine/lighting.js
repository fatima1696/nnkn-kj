import * as THREE from 'three';

const MOOD_PRESETS = {
  warm: {
    bg: 0xf6c373,
    fog: 0xf4bd6e,
    ambientColor: 0xfff1d6,
    ambientInt: 1.05,
    keyColor: 0xffd28a,
    keyInt: 1.45,
    keyPos: [6, 10, 7]
  },
  cool: {
    bg: 0x3b4e74,
    fog: 0x3b4e74,
    ambientColor: 0x9bb2da,
    ambientInt: 0.9,
    keyColor: 0xc2d4f5,
    keyInt: 1.15,
    keyPos: [-5, 9, 6]
  },
  night: {
    bg: 0x162142,
    fog: 0x162142,
    ambientColor: 0x5c73ad,
    ambientInt: 0.78,
    keyColor: 0xffc773,
    keyInt: 1.25,
    keyPos: [3, 6, 5]
  },
  clinical: {
    bg: 0x7cb8bd,
    fog: 0x7cb8bd,
    ambientColor: 0xe6f6f7,
    ambientInt: 1.15,
    keyColor: 0xffffff,
    keyInt: 1.1,
    keyPos: [4, 10, 8]
  },
  sunset: {
    bg: 0xf29f58,
    fog: 0xf29f58,
    ambientColor: 0xffe0b5,
    ambientInt: 1.1,
    keyColor: 0xffb35c,
    keyInt: 1.55,
    keyPos: [-7, 7, 8]
  }
};

export function createLightingRig(scene) {
  const ambient = new THREE.AmbientLight(0xfff1d6, 1.0);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffd28a, 1.4);
  keyLight.position.set(6, 10, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 35;
  keyLight.shadow.camera.left = -9;
  keyLight.shadow.camera.right = 9;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -9;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.35);
  rimLight.position.set(-6, 5, -6);
  scene.add(rimLight);

  function applyMood(moodName = 'warm') {
    const p = MOOD_PRESETS[moodName] || MOOD_PRESETS.warm;
    scene.background = new THREE.Color(p.bg);
    scene.fog = new THREE.Fog(p.fog, 16, 42);
    ambient.color.setHex(p.ambientColor);
    ambient.intensity = p.ambientInt;
    keyLight.color.setHex(p.keyColor);
    keyLight.intensity = p.keyInt;
    keyLight.position.set(...p.keyPos);
  }

  applyMood('warm');
  return { ambient, keyLight, rimLight, applyMood };
}
