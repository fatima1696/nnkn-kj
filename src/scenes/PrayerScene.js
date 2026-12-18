import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import { makeLatticeWindowTexture } from '../engine/textures.js';
import { ToonCharacter } from '../characters/ToonCharacter.js';

export class PrayerScene {
  constructor() {
    this.group = new THREE.Group();

    const floor = createOutlinedMesh(new THREE.BoxGeometry(12, 0.3, 10), 0x1b264f, { noOutline: true, castShadow: false });
    floor.position.y = -0.15;
    const wall = createOutlinedMesh(new THREE.BoxGeometry(12, 8, 0.4), 0x223061, { noOutline: true, castShadow: false });
    wall.position.set(0, 4, -2.5);
    this.group.add(floor, wall);

    const win = createOutlinedMesh(new THREE.BoxGeometry(3.2, 3.6, 0.12), 0xffffff, {
      map: makeLatticeWindowTexture(true),
      castShadow: false
    });
    win.position.set(-1.3, 3.2, -2.25);
    this.group.add(win);

    // Crescent moon glow in window
    const moon = createOutlinedMesh(new THREE.TorusGeometry(0.32, 0.09, 10, 20, Math.PI * 1.35), 0xffe484, {
      noOutline: true,
      isThin: true
    });
    moon.position.set(-1.7, 3.85, -2.15);
    moon.rotation.z = 0.5;
    this.group.add(moon);

    // Oil lamp with flickering warm flame
    const lampBase = createOutlinedMesh(new THREE.CylinderGeometry(0.28, 0.38, 0.32, 14), 0x7c8a9e);
    lampBase.position.set(1.25, 0.16, 1.15);
    this.flame = createOutlinedMesh(new THREE.ConeGeometry(0.14, 0.42, 10), 0xffb733, { noOutline: true, isThin: true });
    this.flame.position.set(1.25, 0.54, 1.15);
    this.lampLight = new THREE.PointLight(0xffb74d, 2.2, 6);
    this.lampLight.position.set(1.25, 0.85, 1.25);
    this.group.add(lampBase, this.flame, this.lampLight);

    this.partner = new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'teal' });
    this.partner.group.position.set(0, 0, -0.2);
    this.group.add(this.partner.group);
  }

  update(_shot, localTime) {
    this.partner.setExpression({ emotion: 'tearful', speaking: false, time: localTime });
    this.partner.setGesture('pray', localTime);
    const flicker = 0.92 + Math.sin(localTime * 11) * 0.1;
    this.flame.scale.set(1, flicker, 1);
    this.lampLight.intensity = 2.0 + Math.sin(localTime * 11) * 0.35;
  }
}
