import * as THREE from 'three';
import { createOutlinedMesh, makeToonMaterial } from '../engine/toonMaterials.js';
import { makeKufiTexture } from '../engine/textures.js';

const CLOAK_PALETTE = {
  burgundy: { outer: 0x8d1f3a, inner: 0xd97d65 },
  purple: { outer: 0x452c7a, inner: 0x9b82c7 },
  teal: { outer: 0x0f767e, inner: 0x3ea8a8 },
  ochre: { outer: 0x8f4e22, inner: 0xdba55a },
  thobe: { outer: 0xebe6d8, inner: 0xd9d2c0 },
  doctor: { outer: 0xeaf2f5, inner: 0x3b788a },
  carpenter: { outer: 0x9db58d, inner: 0x2d5e3b }
};

export class ToonCharacter {
  constructor(options = {}) {
    this.role = options.role || 'hero';
    this.gender = options.gender || 'male';
    this.cloakKey = options.cloak || (this.gender === 'female' ? 'burgundy' : 'thobe');
    this.scaleFactor = options.scale || 1.0;
    this.skinColor = options.skinColor || 0xe89451;
    this.kufiAccent = options.kufiAccent || '#1E7E7A';

    this.group = new THREE.Group();
    this.group.scale.setScalar(this.scaleFactor);

    this._buildBody();
    this._buildHead();
    this._buildArms();

    this.lastFaceKey = '';
    this.setExpression({ emotion: 'calm', age: 'young', speaking: false, time: 0 });
  }

  _buildBody() {
    const pal = CLOAK_PALETTE[this.cloakKey] || CLOAK_PALETTE.thobe;

    if (this.gender === 'female') {
      // Draped hooded abaya cloak
      const cloakGeo = new THREE.CylinderGeometry(0.46, 0.72, 1.52, 24);
      this.torso = createOutlinedMesh(cloakGeo, pal.outer, { outlineScale: 1.045 });
      this.torso.position.y = 0.78;
      this.group.add(this.torso);

      // Center inner panel
      const panelGeo = new THREE.CylinderGeometry(0.14, 0.24, 1.48, 12, 1, false, -0.35, 0.7);
      const panel = createOutlinedMesh(panelGeo, pal.inner, { noOutline: true, castShadow: false });
      panel.position.set(0, 0.78, 0.04);
      this.group.add(panel);
    } else {
      // Men's thobe / lab coat
      const robeGeo = new THREE.CylinderGeometry(0.36, 0.62, 1.48, 22);
      this.torso = createOutlinedMesh(robeGeo, pal.outer, { outlineScale: 1.045 });
      this.torso.position.y = 0.75;
      this.group.add(this.torso);

      // Collar placket line
      const placketGeo = new THREE.BoxGeometry(0.05, 0.34, 0.04);
      const placket = createOutlinedMesh(placketGeo, 0x3b312a, { noOutline: true, isThin: true });
      placket.position.set(0, 1.24, 0.41);
      this.group.add(placket);

      // Optional stethoscope for doctors
      if (this.cloakKey === 'doctor') {
        const stethCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, 1.46, 0.24),
          new THREE.Vector3(-0.25, 1.15, 0.43),
          new THREE.Vector3(0.0, 1.02, 0.47),
          new THREE.Vector3(0.25, 1.15, 0.43),
          new THREE.Vector3(0.22, 1.46, 0.24)
        ]);
        const steth = createOutlinedMesh(new THREE.TubeGeometry(stethCurve, 20, 0.035, 8, false), 0x265b73, {
          isThin: true,
          outlineScale: 1.25
        });
        this.group.add(steth);
      }
    }
  }

  _buildHead() {
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.92, 0);
    this.group.add(this.headGroup);

    const headGeo = new THREE.SphereGeometry(0.56, 26, 20);
    this.headMesh = createOutlinedMesh(headGeo, this.skinColor, { outlineScale: 1.055 });
    this.headMesh.scale.set(1.04, 0.96, 0.94);
    this.headGroup.add(this.headMesh);

    if (this.gender === 'female') {
      const pal = CLOAK_PALETTE[this.cloakKey] || CLOAK_PALETTE.burgundy;
      // Outer hijab hood framing the face
      const hoodGeo = new THREE.SphereGeometry(0.66, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.78);
      const hood = createOutlinedMesh(hoodGeo, pal.outer, { outlineScale: 1.045 });
      hood.position.set(0, 0.02, -0.07);
      this.headGroup.add(hood);
    } else if (this.cloakKey !== 'doctor') {
      // Embroidered Kufi skullcap
      const kufiGeo = new THREE.SphereGeometry(0.575, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44);
      const kufi = createOutlinedMesh(kufiGeo, 0xffffff, {
        map: makeKufiTexture(this.kufiAccent),
        outlineScale: 1.05
      });
      kufi.position.y = 0.04;
      this.headGroup.add(kufi);
    }

    // Dynamic 2D canvas face overlay (prevents Z-fighting with polygonOffset)
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = 256;
    this.faceCanvas.height = 256;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;

    const faceMat = new THREE.MeshBasicMaterial({
      map: this.faceTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2
    });
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), faceMat);
    facePlane.position.set(0, -0.02, 0.54);
    this.headGroup.add(facePlane);

    // Optional glasses for male doctor
    if (this.cloakKey === 'doctor' && this.gender === 'male') {
      const rimMat = makeToonMaterial(0x1f2f46);
      const leftRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 20), rimMat);
      leftRim.position.set(-0.16, 0.03, 0.56);
      const rightRim = leftRim.clone();
      rightRim.position.x = 0.16;
      this.headGroup.add(leftRim, rightRim);
    }
  }

  _buildArms() {
    this.armGroup = new THREE.Group();
    this.group.add(this.armGroup);
    const pal = CLOAK_PALETTE[this.cloakKey] || CLOAK_PALETTE.thobe;
    this.armColor = this.gender === 'female' ? pal.outer : pal.outer;

    this.leftArmMesh = null;
    this.rightArmMesh = null;
    this.leftHand = createOutlinedMesh(new THREE.SphereGeometry(0.068, 12, 12), 0x2a1c15, {
      noOutline: true,
      isThin: true
    });
    this.rightHand = this.leftHand.clone();
    this.armGroup.add(this.leftHand, this.rightHand);

    // Optional coffee mug prop for morning routine shot
    this.cupMesh = createOutlinedMesh(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 14), 0xe6d6b8, {
      outlineScale: 1.12,
      isThin: true
    });
    this.cupMesh.visible = false;
    this.armGroup.add(this.cupMesh);
  }

  _rebuildTubeArm(side, p0, p1, p2) {
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const geo = new THREE.TubeGeometry(curve, 12, 0.048, 8, false);
    const mesh = createOutlinedMesh(geo, this.armColor, {
      isThin: true,
      outlineScale: 1.24
    });

    if (side === 'left') {
      if (this.leftArmMesh) {
        this.armGroup.remove(this.leftArmMesh);
        this.leftArmMesh.geometry.dispose();
      }
      this.leftArmMesh = mesh;
      this.leftHand.position.copy(p2);
    } else {
      if (this.rightArmMesh) {
        this.armGroup.remove(this.rightArmMesh);
        this.rightArmMesh.geometry.dispose();
      }
      this.rightArmMesh = mesh;
      this.rightHand.position.copy(p2);
    }
    this.armGroup.add(mesh);
  }

  setGesture(gesture = 'rest', time = 0) {
    const bob = Math.sin(time * 4.5) * 0.06;
    let l1 = new THREE.Vector3(-0.56, 1.05, 0.12);
    let l2 = new THREE.Vector3(-0.32, 0.88, 0.42);
    let r1 = new THREE.Vector3(0.56, 1.05, 0.12);
    let r2 = new THREE.Vector3(0.32, 0.88, 0.42);

    this.cupMesh.visible = false;

    if (gesture === 'wave') {
      r1.set(0.66, 1.45, 0.16);
      r2.set(0.76 + Math.sin(time * 8) * 0.14, 1.88, 0.24);
    } else if (gesture === 'talk_left') {
      l1.set(-0.62, 1.15, 0.25);
      l2.set(-0.48, 1.26 + bob, 0.56);
    } else if (gesture === 'talk_right') {
      r1.set(0.62, 1.15, 0.25);
      r2.set(0.48, 1.26 + bob, 0.56);
    } else if (gesture === 'plead') {
      l1.set(-0.52, 1.08, 0.34);
      l2.set(-0.22, 1.16 + bob * 0.5, 0.58);
      r1.set(0.52, 1.08, 0.34);
      r2.set(0.22, 1.16 + bob * 0.5, 0.58);
    } else if (gesture === 'pray') {
      l1.set(-0.44, 1.18, 0.38);
      l2.set(-0.22, 1.42 + Math.sin(time * 2) * 0.03, 0.58);
      r1.set(0.44, 1.18, 0.38);
      r2.set(0.22, 1.42 + Math.sin(time * 2) * 0.03, 0.58);
    } else if (gesture === 'hold_cup') {
      r1.set(0.55, 1.18, 0.32);
      r2.set(0.24, 1.32 + bob * 0.5, 0.58);
      this.cupMesh.visible = true;
      this.cupMesh.position.set(0.24, 1.38 + bob * 0.5, 0.62);
    }

    this._rebuildTubeArm('left', new THREE.Vector3(-0.36, 1.32, 0.08), l1, l2);
    this._rebuildTubeArm('right', new THREE.Vector3(0.36, 1.32, 0.08), r1, r2);

    // Subtle idle breathing & head nod
    this.headGroup.position.y = 1.92 + Math.sin(time * 2.2) * 0.015;
    this.headGroup.rotation.z = Math.sin(time * 1.8) * 0.035;
  }

  setExpression({ emotion = 'calm', age = 'young', speaking = false, time = 0 }) {
    const mouthStep = speaking ? Math.floor(time * 8) % 3 : 0;
    const key = `${emotion}|${age}|${mouthStep}|${this.gender}|${this.role}`;
    if (key === this.lastFaceKey) return;
    this.lastFaceKey = key;

    const ctx = this.faceCtx;
    ctx.clearRect(0, 0, 256, 256);

    // Beard for male characters (ages from brown -> silver-white)
    if (this.gender === 'male' && this.role !== 'doctor' && this.role !== 'kid') {
      const beardColor = age === 'elder' ? '#E8E3D5' : age === 'middle' ? '#8C7A6B' : '#5E3822';
      ctx.fillStyle = beardColor;
      ctx.strokeStyle = '#1B120E';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 146, 98, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.lineTo(66, 174);
      ctx.quadraticCurveTo(128, 198, 190, 174);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mustache arch
      ctx.fillStyle = beardColor;
      ctx.beginPath();
      ctx.arc(128, 170, 28, Math.PI, 2 * Math.PI);
      ctx.fill();
    }

    // Eyebrows
    ctx.strokeStyle = '#1B120E';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    const sadTilt = emotion === 'sad' || emotion === 'tearful' || emotion === 'shocked' ? 12 : 0;
    ctx.beginPath();
    ctx.moveTo(74, 88 + sadTilt);
    ctx.lineTo(106, 84 - sadTilt * 0.5);
    ctx.moveTo(182, 88 + sadTilt);
    ctx.lineTo(150, 84 - sadTilt * 0.5);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#1B120E';
    if (emotion === 'joyous') {
      ctx.lineWidth = 8;
      // Joyous > < squint eyes
      ctx.beginPath();
      ctx.moveTo(82, 108); ctx.lineTo(104, 120); ctx.lineTo(82, 132);
      ctx.moveTo(174, 108); ctx.lineTo(152, 120); ctx.lineTo(174, 132);
      ctx.stroke();
    } else if (emotion === 'happy' || emotion === 'gentle') {
      ctx.lineWidth = 8;
      // Happy ^ ^ arcs
      ctx.beginPath();
      ctx.arc(92, 124, 14, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(164, 124, 14, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      // Expressive oval eyes
      const eyeRy = emotion === 'tired' ? 8 : 16;
      ctx.beginPath();
      ctx.ellipse(92, 120, 10, eyeRy, 0, 0, Math.PI * 2);
      ctx.ellipse(164, 120, 10, eyeRy, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tear drop for emotional beats
    if (emotion === 'tearful' || emotion === 'tearful_happy') {
      ctx.fillStyle = '#6BD4FF';
      ctx.strokeStyle = '#1B120E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(184, 136);
      ctx.quadraticCurveTo(198, 158, 184, 168);
      ctx.quadraticCurveTo(170, 158, 184, 136);
      ctx.fill();
      ctx.stroke();
    }

    // Mouth / Viseme
    ctx.strokeStyle = '#1B120E';
    ctx.fillStyle = '#6B2428';
    ctx.lineWidth = 7;
    if (speaking && mouthStep === 1) {
      ctx.beginPath();
      ctx.ellipse(128, 168, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (emotion === 'joyous' || emotion === 'happy' || emotion === 'tearful_happy') {
      ctx.beginPath();
      ctx.arc(128, 156, 22, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (emotion === 'sad' || emotion === 'tearful' || emotion === 'tired') {
      ctx.beginPath();
      ctx.arc(128, 180, 18, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (emotion === 'shocked' || emotion === 'curious') {
      ctx.beginPath();
      ctx.arc(128, 168, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(112, 166);
      ctx.lineTo(144, 166);
      ctx.stroke();
    }

    this.faceTex.needsUpdate = true;
  }
}
