import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import { ToonCharacter } from '../characters/ToonCharacter.js';

export class CityHighwayScene {
  constructor() {
    this.group = new THREE.Group();
    this._buildMountainCity();
    this._buildDesertHighway();
  }

  _buildMountainCity() {
    this.cityGroup = new THREE.Group();
    const ground = createOutlinedMesh(new THREE.BoxGeometry(16, 0.4, 14), 0xd88c3a, { noOutline: true, castShadow: false });
    ground.position.y = -0.2;
    this.cityGroup.add(ground);

    const specs = [
      [-2.3, 4.4, -3.4, 2.2],
      [0.1, 5.4, -3.8, 2.5],
      [2.5, 4.1, -3.2, 2.1]
    ];
    for (const [x, h, z, w] of specs) {
      const b = createOutlinedMesh(new THREE.BoxGeometry(w, h, 2.0), 0xb87654);
      b.position.set(x, h / 2, z);
      this.cityGroup.add(b);
      for (let row = 0; row < 3; row++) {
        for (const wx of [-0.45, 0.45]) {
          const win = createOutlinedMesh(new THREE.BoxGeometry(0.42, 0.62, 0.1), 0x4e7999, { isThin: true });
          win.position.set(x + wx, 1.2 + row * 1.15, z + 1.02);
          this.cityGroup.add(win);
        }
      }
    }

    this.cityWoman = new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'teal' });
    this.cityWoman.group.position.set(0, 0, 0.6);
    this.cityGroup.add(this.cityWoman.group);
    this.group.add(this.cityGroup);
  }

  _buildDesertHighway() {
    this.roadGroup = new THREE.Group();
    const sand = createOutlinedMesh(new THREE.BoxGeometry(26, 0.4, 24), 0xf09c2b, { noOutline: true, castShadow: false });
    sand.position.y = -0.2;
    const road = createOutlinedMesh(new THREE.BoxGeometry(26, 0.08, 2.6), 0x3b3532, { noOutline: true, castShadow: false });
    road.position.set(0, 0.04, 0.6);
    this.roadGroup.add(sand, road);

    // Yellow dashed road stripes
    for (let x = -10; x <= 10; x += 2.2) {
      const dash = createOutlinedMesh(new THREE.BoxGeometry(1.1, 0.09, 0.14), 0xf2c94c, { noOutline: true, isThin: true });
      dash.position.set(x, 0.06, 0.6);
      this.roadGroup.add(dash);
    }

    // Vintage boxy teal sedan
    this.car = new THREE.Group();
    const chassis = createOutlinedMesh(new THREE.BoxGeometry(2.8, 0.65, 1.2), 0x268b8c);
    chassis.position.y = 0.65;
    const cabin = createOutlinedMesh(new THREE.BoxGeometry(1.5, 0.55, 1.12), 0x1e7273);
    cabin.position.set(-0.1, 1.22, 0);
    this.car.add(chassis, cabin);
    for (const wx of [-0.85, 0.85]) {
      const wheel = createOutlinedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 14), 0x222222);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.34, 0.6);
      this.car.add(wheel);
    }
    this.car.position.set(0, 0, 0.6);
    this.roadGroup.add(this.car);

    // Iconic Kingdom Centre Tower silhouette for Riyadh return shot
    this.skylineGroup = new THREE.Group();
    const leftLeg = createOutlinedMesh(new THREE.BoxGeometry(0.65, 7.2, 0.6), 0xb8c4cc);
    leftLeg.position.set(-0.65, 3.6, -7.5);
    const rightLeg = createOutlinedMesh(new THREE.BoxGeometry(0.65, 7.2, 0.6), 0xb8c4cc);
    rightLeg.position.set(0.65, 3.6, -7.5);
    const bridge = createOutlinedMesh(new THREE.BoxGeometry(1.9, 0.42, 0.62), 0xcfdbe3);
    bridge.position.set(0, 6.95, -7.5);
    this.skylineGroup.add(leftLeg, rightLeg, bridge);
    this.roadGroup.add(this.skylineGroup);

    this.group.add(this.roadGroup);
  }

  update(shot, localTime, progress) {
    const mode = shot.roadMode || 'desert_drive';
    const isCity = mode === 'mountain_city';
    this.cityGroup.visible = isCity;
    this.roadGroup.visible = !isCity;

    if (isCity) {
      this.cityWoman.setExpression({ emotion: 'gentle', speaking: false, time: localTime });
      this.cityWoman.setGesture('rest', localTime);
    } else {
      this.skylineGroup.visible = mode === 'city_skyline';
      this.car.position.x = -3.8 + progress * 7.6;
      this.car.position.y = Math.sin(localTime * 18) * 0.025;
    }
  }
}
