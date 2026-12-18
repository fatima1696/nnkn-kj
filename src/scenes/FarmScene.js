import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import { makeBrickWellTexture } from '../engine/textures.js';
import { ToonCharacter } from '../characters/ToonCharacter.js';

export class FarmScene {
  constructor() {
    this.group = new THREE.Group();
    this._buildCourtyard();
    this._buildSwing();
    this._buildWindmill();
    this._buildActors();
  }

  _buildCourtyard() {
    // Warm ochre sand floor
    const ground = createOutlinedMesh(new THREE.BoxGeometry(24, 0.4, 24), 0xf09c2b, {
      noOutline: true,
      castShadow: false
    });
    ground.position.y = -0.2;
    this.group.add(ground);

    // Mud-brick fortress courtyard wall + blue gate
    const backWall = createOutlinedMesh(new THREE.BoxGeometry(14, 3.6, 0.6), 0xdba063);
    backWall.position.set(0, 1.8, -5.2);
    this.group.add(backWall);

    for (let x = -6.2; x <= 6.2; x += 1.24) {
      const merlon = createOutlinedMesh(new THREE.BoxGeometry(0.65, 0.55, 0.62), 0xdba063);
      merlon.position.set(x, 3.85, -5.2);
      this.group.add(merlon);
    }

    const gate = createOutlinedMesh(new THREE.BoxGeometry(2.4, 2.8, 0.25), 0x3b6e8c);
    gate.position.set(0, 1.4, -4.85);
    this.group.add(gate);

    // Circular stone well with water disc
    const wellWall = createOutlinedMesh(new THREE.CylinderGeometry(1.15, 1.2, 1.05, 18), 0xffffff, {
      map: makeBrickWellTexture()
    });
    wellWall.position.set(-2.3, 0.52, -0.9);
    const wellWater = createOutlinedMesh(new THREE.CylinderGeometry(0.98, 0.98, 0.08, 18), 0x2b9eb3, {
      noOutline: true,
      castShadow: false
    });
    wellWater.position.set(-2.3, 0.96, -0.9);
    this.group.add(wellWall, wellWater);

    // Stylized low-poly date palm trees
    for (const [px, pz] of [[-4.0, -3.2], [4.1, -3.0]]) {
      const trunk = createOutlinedMesh(new THREE.CylinderGeometry(0.18, 0.3, 4.6, 8), 0x8d572a);
      trunk.position.set(px, 2.3, pz);
      this.group.add(trunk);
      for (let i = 0; i < 6; i++) {
        const frond = createOutlinedMesh(new THREE.ConeGeometry(0.45, 2.2, 5), 0x2e8b57, { isThin: true });
        const ang = (i / 6) * Math.PI * 2;
        frond.position.set(px + Math.cos(ang) * 0.85, 4.5, pz + Math.sin(ang) * 0.85);
        frond.rotation.set(Math.sin(ang) * 0.9, 0, -Math.cos(ang) * 0.9);
        this.group.add(frond);
      }
    }
  }

  _buildSwing() {
    this.swingFrame = new THREE.Group();
    const postL = createOutlinedMesh(new THREE.CylinderGeometry(0.1, 0.12, 3.6, 10), 0x8f4d22);
    postL.position.set(-1.35, 1.8, -1.6);
    const postR = postL.clone();
    postR.position.x = 1.35;
    const beam = createOutlinedMesh(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 10), 0x8f4d22);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 3.55, -1.6);
    this.swingFrame.add(postL, postR, beam);

    this.swingPivot = new THREE.Group();
    this.swingPivot.position.set(0, 3.5, -1.6);

    // Disable shadows on thin ropes to avoid WebGL shadow flicker
    const ropeGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.25, 6);
    const ropeL = createOutlinedMesh(ropeGeo, 0x5c3a1e, { isThin: true, noOutline: true });
    ropeL.position.set(-0.62, -1.12, 0);
    const ropeR = ropeL.clone();
    ropeR.position.x = 0.62;
    const seat = createOutlinedMesh(new THREE.BoxGeometry(1.5, 0.12, 0.45), 0xd96b27);
    seat.position.set(0, -2.25, 0);

    this.swingPivot.add(ropeL, ropeR, seat);
    this.swingFrame.add(this.swingPivot);
    this.group.add(this.swingFrame);
  }

  _buildWindmill() {
    const tower = createOutlinedMesh(new THREE.CylinderGeometry(0.22, 0.55, 5.2, 6), 0x876247, { isThin: true });
    tower.position.set(2.3, 2.6, -4.1);
    this.group.add(tower);

    this.windmillHub = new THREE.Group();
    this.windmillHub.position.set(2.3, 5.1, -3.85);
    for (let i = 0; i < 8; i++) {
      const blade = createOutlinedMesh(new THREE.BoxGeometry(0.24, 1.35, 0.05), 0xd9534f, { isThin: true });
      const ang = (i / 8) * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 0.72, Math.sin(ang) * 0.72, 0);
      blade.rotation.z = ang - Math.PI / 2;
      this.windmillHub.add(blade);
    }
    this.group.add(this.windmillHub);
  }

  _buildActors() {
    this.hero = new ToonCharacter({ role: 'hero', gender: 'male', cloak: 'thobe' });
    this.hero.group.position.set(-1.1, 0, 0.5);
    this.friend = new ToonCharacter({ role: 'friend', gender: 'male', cloak: 'carpenter', kufiAccent: '#C86D2D' });
    this.friend.group.position.set(1.15, 0, 0.5);
    this.wife = new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'teal' });
    this.wife.group.position.set(1.35, 0, 0.35);

    this.boy = new ToonCharacter({ role: 'kid', gender: 'male', cloak: 'thobe', scale: 0.62 });
    this.boy.group.position.set(-0.55, 0, 1.65);
    this.girl = new ToonCharacter({ role: 'kid', gender: 'female', cloak: 'burgundy', scale: 0.56 });
    this.girl.group.position.set(0.65, 0, 1.75);

    this.ball = createOutlinedMesh(new THREE.SphereGeometry(0.26, 16, 14), 0xe63946);
    this.ball.position.set(0.05, 0.26, 2.2);

    this.group.add(
      this.hero.group,
      this.friend.group,
      this.wife.group,
      this.boy.group,
      this.girl.group,
      this.ball
    );
  }

  update(shot, localTime) {
    this.windmillHub.rotation.z = -localTime * 1.1;
    this.swingPivot.rotation.x = Math.sin(localTime * 1.8) * 0.16;

    const mode = shot.farmMode || 'empty_swing';
    this.hero.group.visible = false;
    this.friend.group.visible = false;
    this.wife.group.visible = false;
    this.boy.group.visible = false;
    this.girl.group.visible = false;
    this.ball.visible = false;

    if (mode === 'courtyard_talk') {
      this.hero.group.visible = true;
      this.friend.group.visible = true;
      this.hero.group.position.set(-0.95, 0, 0.7);
      this.friend.group.position.set(1.0, 0, 0.7);
      this.hero.setExpression({ emotion: 'tired', age: 'elder', speaking: true, time: localTime });
      this.hero.setGesture('talk_left', localTime);
      this.friend.setExpression({ emotion: 'happy', age: 'young', speaking: false, time: localTime });
      this.friend.setGesture('wave', localTime);
    } else if (mode === 'family_finale') {
      this.hero.group.visible = true;
      this.wife.group.visible = true;
      this.boy.group.visible = true;
      this.girl.group.visible = true;
      this.ball.visible = true;

      this.hero.group.position.set(-1.15, 0, 0.35);
      this.hero.setExpression({ emotion: 'joyous', age: 'elder', speaking: false, time: localTime });
      this.hero.setGesture('wave', localTime);

      this.wife.setExpression({ emotion: 'joyous', speaking: false, time: localTime });
      this.wife.setGesture('wave', localTime);

      this.boy.setExpression({ emotion: 'joyous', speaking: false, time: localTime });
      this.boy.setGesture('wave', localTime);
      this.girl.setExpression({ emotion: 'joyous', speaking: false, time: localTime });
      this.girl.setGesture('wave', localTime);

      this.ball.position.y = 0.28 + Math.abs(Math.sin(localTime * 4.5)) * 0.55;
      this.ball.position.x = Math.sin(localTime * 2.2) * 0.5;
    }
  }
}
