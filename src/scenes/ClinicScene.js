import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import { makeEcgTexture, makeUltrasoundTexture } from '../engine/textures.js';
import { ToonCharacter } from '../characters/ToonCharacter.js';

export class ClinicScene {
  constructor() {
    this.group = new THREE.Group();
    this._buildClinic();
    this._buildActors();
  }

  _buildClinic() {
    const floor = createOutlinedMesh(new THREE.BoxGeometry(12, 0.3, 10), 0x8fc3c7, { noOutline: true, castShadow: false });
    floor.position.y = -0.15;
    const wall = createOutlinedMesh(new THREE.BoxGeometry(12, 8, 0.4), 0x9bd2d6, { noOutline: true, castShadow: false });
    wall.position.set(0, 4, -2.6);
    this.group.add(floor, wall);

    // Wall ECG Monitor
    const ecg = createOutlinedMesh(new THREE.BoxGeometry(2.1, 1.3, 0.14), 0xffffff, {
      map: makeEcgTexture(),
      castShadow: false
    });
    ecg.position.set(2.0, 3.3, -2.3);
    this.group.add(ecg);

    // Desk
    const desk = createOutlinedMesh(new THREE.BoxGeometry(4.2, 0.9, 1.3), 0x5aa3a8);
    desk.position.set(0, 0.45, 0.9);
    this.group.add(desk);

    // Ultrasound Monitor (shown in ultrasound mode)
    this.ultrasoundGroup = new THREE.Group();
    const monitorFrame = createOutlinedMesh(new THREE.BoxGeometry(2.6, 1.8, 0.2), 0x456073);
    const screen = createOutlinedMesh(new THREE.PlaneGeometry(2.25, 1.48), 0xffffff, {
      map: makeUltrasoundTexture(),
      noOutline: true,
      castShadow: false
    });
    screen.position.z = 0.12;
    this.ultrasoundGroup.add(monitorFrame, screen);
    this.ultrasoundGroup.position.set(0, 1.78, -0.75);
    this.ultrasoundGroup.visible = false;
    this.group.add(this.ultrasoundGroup);
  }

  _buildActors() {
    this.hero = new ToonCharacter({ role: 'hero', gender: 'male', cloak: 'thobe' });
    this.hero.group.position.set(-1.35, 0.05, -0.35);
    this.wife = new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'teal' });
    this.wife.group.position.set(-1.35, 0.05, -0.35);
    this.maleDoc = new ToonCharacter({ role: 'doctor', gender: 'male', cloak: 'doctor' });
    this.maleDoc.group.position.set(1.35, 0.05, -0.35);
    this.femaleDoc = new ToonCharacter({ role: 'doctor', gender: 'female', cloak: 'teal' });
    this.femaleDoc.group.position.set(1.35, 0.05, -0.35);

    this.group.add(this.hero.group, this.wife.group, this.maleDoc.group, this.femaleDoc.group);
  }

  update(shot, localTime) {
    const isUltra = shot.clinicMode === 'ultrasound';
    this.ultrasoundGroup.visible = isUltra;

    const actors = shot.actors || {};
    this.hero.group.visible = !isUltra && Boolean(actors.hero?.present);
    this.wife.group.visible = !isUltra && Boolean(actors.partner?.present);
    this.maleDoc.group.visible = !isUltra && actors.doctor?.gender === 'male';
    this.femaleDoc.group.visible = !isUltra && actors.doctor?.gender === 'female';

    if (this.hero.group.visible) {
      this.hero.setExpression({
        emotion: actors.hero.emotion || 'sad',
        age: actors.hero.age || 'young',
        speaking: Boolean(actors.hero.speaking),
        time: localTime
      });
      this.hero.setGesture(actors.hero.gesture || 'rest', localTime);
    }
    if (this.maleDoc.group.visible) {
      this.maleDoc.setExpression({
        emotion: actors.doctor.emotion || 'serious',
        speaking: Boolean(actors.doctor.speaking),
        time: localTime
      });
      this.maleDoc.setGesture(actors.doctor.gesture || 'talk_right', localTime);
    }
  }
}
