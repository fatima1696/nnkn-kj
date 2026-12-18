import * as THREE from 'three';

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  // Smooth mipmap filtering prevents high-frequency shimmer during camera moves
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export function makeSaduCarpetTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#B8292F';
  ctx.fillRect(0, 0, 512, 512);

  // Outer gold & indigo border
  ctx.strokeStyle = '#E8B949';
  ctx.lineWidth = 26;
  ctx.strokeRect(20, 20, 472, 472);

  ctx.strokeStyle = '#1D3557';
  ctx.lineWidth = 14;
  ctx.strokeRect(48, 48, 416, 416);

  // Geometric diamond medallions
  const drawDiamond = (cx, cy, rx, ry, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  };

  drawDiamond(256, 256, 150, 150, '#1D3557');
  drawDiamond(256, 256, 110, 110, '#E8B949');
  drawDiamond(256, 256, 65, 65, '#B8292F');
  drawDiamond(256, 256, 28, 28, '#FFF3D6');

  for (let i = 0; i < 8; i++) {
    const x = 64 + i * 54;
    drawDiamond(x, 82, 16, 16, '#FFF3D6');
    drawDiamond(x, 430, 16, 16, '#FFF3D6');
  }

  return finalizeTexture(c, 1, 1);
}

export function makeSaduBolsterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#EBD9B7';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#A6262C';
  ctx.fillRect(0, 14, 256, 22);
  ctx.fillRect(0, 92, 256, 22);
  ctx.fillStyle = '#1E2A3A';
  ctx.fillRect(0, 52, 256, 24);

  ctx.fillStyle = '#F2C14E';
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 54);
    ctx.lineTo(x + 12, 64);
    ctx.lineTo(x, 74);
    ctx.lineTo(x - 12, 64);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(c, 2, 1);
}

export function makeLatticeWindowTexture(isNight = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  if (isNight) {
    grad.addColorStop(0, '#121E3D');
    grad.addColorStop(1, '#2B4270');
  } else {
    grad.addColorStop(0, '#72B5A4');
    grad.addColorStop(1, '#BCE2C9');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Diagonal mashrabiya lattice
  ctx.strokeStyle = isNight ? '#1D2944' : '#3B5C54';
  ctx.lineWidth = 5;
  for (let i = -384; i < 640; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 384, 384);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, 384);
    ctx.lineTo(i + 384, 0);
    ctx.stroke();
  }

  // Outer frame
  ctx.strokeStyle = '#4A2E1B';
  ctx.lineWidth = 18;
  ctx.strokeRect(0, 0, 256, 384);

  return finalizeTexture(c, 1, 1);
}

export function makeKufiTexture(accentHex = '#1E7E7A') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F3EFE4';
  ctx.fillRect(0, 0, 256, 128);

  // Embroidered zigzag band
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let x = 0; x <= 256; x += 24) {
    ctx.lineTo(x, x % 48 === 0 ? 78 : 54);
  }
  ctx.stroke();

  // Dotted crown row
  ctx.fillStyle = accentHex;
  for (let x = 12; x < 256; x += 24) {
    ctx.beginPath();
    ctx.arc(x, 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark rim
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(0, 108, 256, 20);

  return finalizeTexture(c, 1, 1);
}

export function makeBrickWellTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#C98A52';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#382214';
  ctx.lineWidth = 5;
  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const offset = (r % 2) * 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, 2, 1);
}

export function makeEcgTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#143342';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#225166';
  ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke();
  }
  for (let y = 0; y < 160; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }

  ctx.strokeStyle = '#F4C95D';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(68, 92);
  ctx.lineTo(84, 72);
  ctx.lineTo(98, 124);
  ctx.lineTo(114, 34);
  ctx.lineTo(132, 114);
  ctx.lineTo(148, 92);
  ctx.lineTo(256, 92);
  ctx.stroke();

  return finalizeTexture(c, 1, 1);
}

export function makeUltrasoundTexture() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#182A36';
  ctx.fillRect(0, 0, 384, 256);

  // Subtle scan cone
  ctx.fillStyle = '#2F4F64';
  ctx.beginPath();
  ctx.moveTo(192, 18);
  ctx.lineTo(346, 236);
  ctx.lineTo(38, 236);
  ctx.closePath();
  ctx.fill();

  // Dark womb cavity
  ctx.fillStyle = '#162833';
  ctx.beginPath();
  ctx.ellipse(192, 146, 86, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft stylized fetal silhouette
  ctx.fillStyle = '#D5E5F0';
  ctx.beginPath();
  ctx.arc(178, 126, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(208, 162, 22, 32, -0.35, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(c, 1, 1);
}

export function makeDocumentTexture(isMedical = false) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 480;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F4E7C8';
  ctx.fillRect(0, 0, 384, 480);

  ctx.strokeStyle = '#1B120E';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 364, 460);

  ctx.fillStyle = '#2F2620';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(54, 72 + i * 38, i === 5 ? 180 : 276, 10);
  }

  // Signature curve
  ctx.strokeStyle = '#1B120E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(220, 378);
  ctx.quadraticCurveTo(245, 340, 268, 378);
  ctx.quadraticCurveTo(295, 330, 326, 376);
  ctx.stroke();

  if (isMedical) {
    ctx.fillStyle = '#2A8C7D';
    ctx.fillRect(250, 34, 90, 90);
    ctx.fillStyle = '#F4E7C8';
    ctx.fillRect(286, 50, 18, 58);
    ctx.fillRect(266, 70, 58, 18);
  }

  return finalizeTexture(c, 1, 1);
}
