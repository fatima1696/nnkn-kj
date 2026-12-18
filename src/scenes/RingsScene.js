import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';

export class RingsScene {
  constructor() {
    this.group = new THREE.Group();

    const ledge = createOutlinedMesh(new THREE.BoxGeometry(10, 0.6, 5), 0x8f4321, { outlineScale: 1.02 });
    ledge.position.set(0, -0.3, 0);
    this.group.add(ledge);

    const ringGeo = new THREE.TorusGeometry(0.95, 0.14, 14, 36);
    this.ringA = createOutlinedMesh(ringGeo, 0xf2c144, { outlineScale: 1.07 });
    this.ringB = createOutlinedMesh(ringGeo, 0xe8ad2d, { outlineScale: 1.07 });
    this.ringA.position.set(-0.35, 1.3, 0);
    this.ringB.position.set(0.35, 1.3, -0.15);
    this.group.add(this.ringA, this.ringB);

    // Stylized floating night stars
    this.stars = [];
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const coords = [
      [-2.2, 3.2, -3.5], [1.9, 3.5, -3.8], [-1.3, 2.3, -3.2],
      [2.3, 2.0, -3.4], [0.2, 3.9, -4.0], [-2.5, 1.2, -3.6]
    ];
    for (const [x, y, z] of coords) {
      const s = createOutlinedMesh(starGeo, 0xffe999, { noOutline: true, isThin: true });
      s.position.set(x, y, z);
      this.group.add(s);
      this.stars.push(s);
    }
  }

  update(shot, localTime, progress) {
    if (shot.ringMode === 'separate') {
      const sep = Math.min(1, progress * 1.25);
      this.ringA.position.set(-0.35 - sep * 1.4, 1.25, 0);
      this.ringB.position.set(0.35 + sep * 1.5, 1.25, -0.15);
      this.ringA.rotation.set(0, localTime * 1.8, sep * 0.65);
      this.ringB.rotation.set(0, -localTime * 1.9, -sep * 0.75);
    } else {
      this.ringA.position.set(-0.32, 1.32 + Math.sin(localTime * 2) * 0.06, 0);
      this.ringB.position.set(0.32, 1.32 + Math.cos(localTime * 2) * 0.06, -0.15);
      this.ringA.rotation.set(0.15, localTime * 1.3, 0.2);
      this.ringB.rotation.set(-0.15, localTime * 1.3 + 0.6, -0.2);
    }

    this.stars.forEach((s, idx) => {
      const pulse = 0.75 + 0.35 * Math.sin(localTime * 3.2 + idx);
      s.scale.setScalar(pulse);
      s.rotation.y = localTime + idx;
    });
  }
}
