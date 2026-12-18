import * as THREE from 'three';
import { createOutlinedMesh } from '../engine/toonMaterials.js';
import {
  makeSaduCarpetTexture,
  makeSaduBolsterTexture,
  makeLatticeWindowTexture
} from '../engine/textures.js';
import { ToonCharacter } from '../characters/ToonCharacter.js';

export class MajlisScene {
  constructor() {
    this.group = new THREE.Group();
    this._buildRoom();
    this._buildActors();
  }

  _buildRoom() {
    // Floor + Sadu Arabian Carpet
    const floor = createOutlinedMesh(new THREE.BoxGeometry(14, 0.3, 12), 0xd8a35d, {
      noOutline: true,
      castShadow: false
    });
    floor.position.y = -0.15;
    this.group.add(floor);

    const carpet = createOutlinedMesh(new THREE.BoxGeometry(7.2, 0.05, 5.4), 0xffffff, {
      map: makeSaduCarpetTexture(),
      noOutline: true,
      castShadow: false
    });
    carpet.position.set(0, 0.03, 0.6);
    this.group.add(carpet);

    // Back Majlis wall
    const wall = createOutlinedMesh(new THREE.BoxGeometry(14, 8, 0.4), 0xd9a86c, {
      noOutline: true,
      castShadow: false
    });
    wall.position.set(0, 4, -2.6);
    this.group.add(wall);

    // Tall Mashrabiya lattice window
    const winTex = makeLatticeWindowTexture(false);
    const windowPanel = createOutlinedMesh(new THREE.BoxGeometry(4.4, 3.6, 0.14), 0xffffff, {
      map: winTex,
      outlineScale: 1.03,
      castShadow: false
    });
    windowPanel.position.set(0, 3.2, -2.35);
    this.group.add(windowPanel);

    // Left & Right Majlis Sofas with Sadu bolsters
    const bolsterTex = makeSaduBolsterTexture();
    for (const side of [-1, 1]) {
      const sofa = new THREE.Group();
      const seat = createOutlinedMesh(new THREE.BoxGeometry(2.3, 0.58, 1.4), 0x2c7a6b);
      seat.position.y = 0.3;
      const back = createOutlinedMesh(new THREE.BoxGeometry(2.3, 1.0, 0.35), 0x25685b);
      back.position.set(0, 0.9, -0.52);
      const bolster = createOutlinedMesh(new THREE.BoxGeometry(2.1, 0.42, 0.25), 0xffffff, {
        map: bolsterTex,
        outlineScale: 1.04
      });
      bolster.position.set(0, 0.78, -0.25);
      sofa.add(seat, back, bolster);
      sofa.position.set(side * 1.45, 0, -0.35);
      this.group.add(sofa);
    }

    // Center round coffee table with brass Dallah pot and Finjan cups
    const tableTop = createOutlinedMesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 22), 0x9c5a2c);
    tableTop.position.set(0, 0.52, 0.85);
    const tableLeg = createOutlinedMesh(new THREE.CylinderGeometry(0.18, 0.32, 0.5, 14), 0x6b3b1c);
    tableLeg.position.set(0, 0.25, 0.85);
    this.group.add(tableTop, tableLeg);

    // Dallah brass teapot
    const dallah = createOutlinedMesh(new THREE.CylinderGeometry(0.12, 0.2, 0.44, 16), 0xe6b43c);
    dallah.position.set(0, 0.8, 0.82);
    this.group.add(dallah);

    for (const cx of [-0.36, 0.36]) {
      const cup = createOutlinedMesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12), 0xf6f0e1, {
        isThin: true,
        outlineScale: 1.12
      });
      cup.position.set(cx, 0.65, 0.95);
      this.group.add(cup);
    }
  }

  _buildActors() {
    this.hero = new ToonCharacter({ role: 'hero', gender: 'male', cloak: 'thobe' });
    this.hero.group.position.set(-1.45, 0.22, -0.22);
    this.group.add(this.hero.group);

    this.partners = {
      burgundy: new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'burgundy' }),
      purple: new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'purple' }),
      teal: new ToonCharacter({ role: 'partner', gender: 'female', cloak: 'teal' }),
      ochre: new ToonCharacter({ role: 'neighbor', gender: 'female', cloak: 'ochre' })
    };
    Object.values(this.partners).forEach((p) => {
      p.group.position.set(1.45, 0.22, -0.22);
      p.group.visible = false;
      this.group.add(p.group);
    });
  }

  update(shot, localTime) {
    const actors = shot.actors || {};
    this.hero.group.visible = Boolean(actors.hero?.present);
    if (actors.hero?.present) {
      this.hero.setExpression({
        emotion: actors.hero.emotion || 'calm',
        age: actors.hero.age || 'young',
        speaking: Boolean(actors.hero.speaking),
        time: localTime
      });
      this.hero.setGesture(actors.hero.gesture || 'rest', localTime);
    }

    Object.values(this.partners).forEach((p) => (p.group.visible = false));

    if (actors.partner?.present) {
      const p = this.partners[actors.partner.cloak || 'burgundy'];
      p.group.visible = true;
      p.group.position.set(actors.hero?.present ? 1.45 : -1.1, 0.22, -0.22);
      p.setExpression({
        emotion: actors.partner.emotion || 'calm',
        speaking: Boolean(actors.partner.speaking),
        time: localTime
      });
      p.setGesture(actors.partner.gesture || 'rest', localTime);
    }

    if (actors.neighbor?.present) {
      const n = this.partners.ochre;
      n.group.visible = true;
      n.group.position.set(1.35, 0.22, -0.22);
      n.setExpression({
        emotion: actors.neighbor.emotion || 'happy',
        speaking: Boolean(actors.neighbor.speaking),
        time: localTime
      });
      n.setGesture(actors.neighbor.gesture || 'talk_right', localTime);
    }
  }
}
