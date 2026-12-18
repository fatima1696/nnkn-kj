import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import { makeDocumentTexture } from '../engine/textures.js';

export class DocumentScene {
  constructor() {
    this.group = new THREE.Group();

    const desk = createOutlinedMesh(new THREE.BoxGeometry(10, 0.4, 8), 0x2a696e, { noOutline: true, castShadow: false });
    desk.position.y = -0.2;
    this.group.add(desk);

    const paper = createOutlinedMesh(new THREE.BoxGeometry(2.6, 0.06, 3.2), 0xffffff, {
      map: makeDocumentTexture(false),
      outlineScale: 1.03
    });
    paper.position.set(0, 0.05, 0);
    paper.rotation.y = -0.1;
    this.group.add(paper);

    // Animated wooden rubber stamp
    this.stamp = new THREE.Group();
    const base = createOutlinedMesh(new THREE.CylinderGeometry(0.45, 0.48, 0.22, 16), 0xc45c2b);
    const handle = createOutlinedMesh(new THREE.SphereGeometry(0.32, 16, 12), 0xd46d35);
    handle.position.y = 0.48;
    this.stamp.add(base, handle);
    this.stamp.position.set(-0.55, 1.4, 0.4);
    this.group.add(this.stamp);

    // Red ink seal revealed after stamp press
    this.seal = createOutlinedMesh(new THREE.TorusGeometry(0.28, 0.045, 8, 24), 0xc1272d, { noOutline: true, isThin: true });
    this.seal.rotation.x = Math.PI / 2;
    this.seal.position.set(-0.55, 0.1, 0.4);
    this.seal.visible = false;
    this.group.add(this.seal);
  }

  update(_shot, _localTime, progress) {
    if (progress < 0.35) {
      this.stamp.position.y = 1.4 - (progress / 0.35) * 1.15;
      this.seal.visible = false;
    } else if (progress < 0.5) {
      this.stamp.position.y = 0.25;
      this.seal.visible = true;
    } else {
      this.stamp.position.y = 0.25 + ((progress - 0.5) / 0.5) * 1.3;
      this.seal.visible = true;
    }
  }
}
