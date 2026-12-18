import * as THREE from 'three';

let sharedGradientMap = null;
const outlineMaterialCache = new Map();

export function getToonGradientMap() {
  if (sharedGradientMap) return sharedGradientMap;
  // Crisp 3-band cel-shading ramp (shadow, midtone, lit highlight)
  const data = new Uint8Array([
    105, 105, 105, 255,
    195, 195, 195, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedGradientMap = tex;
  return tex;
}

export function makeToonMaterial(color, options = {}) {
  const mat = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: getToonGradientMap(),
    map: options.map || null,
    transparent: Boolean(options.transparent),
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide
  });
  return mat;
}

export function getOutlineMaterial(colorHex = 0x1b120e) {
  if (!outlineMaterialCache.has(colorHex)) {
    outlineMaterialCache.set(
      colorHex,
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.BackSide
      })
    );
  }
  return outlineMaterialCache.get(colorHex);
}

/**
 * Create a cel-shaded mesh with an inverted-hull ink outline.
 * Thin bars/ropes disable shadows to prevent WebGL shadow-map flicker.
 */
export function createOutlinedMesh(geometry, color, options = {}) {
  const {
    map = null,
    outlineScale = 1.045,
    outlineColor = 0x1b120e,
    castShadow = true,
    receiveShadow = true,
    isThin = false,
    noOutline = false,
    transparent = false,
    opacity = 1
  } = options;

  const mesh = new THREE.Mesh(
    geometry,
    makeToonMaterial(color, { map, transparent, opacity })
  );
  mesh.castShadow = isThin ? false : castShadow;
  mesh.receiveShadow = receiveShadow;

  if (!noOutline) {
    const outline = new THREE.Mesh(geometry, getOutlineMaterial(outlineColor));
    outline.scale.setScalar(outlineScale);
    outline.castShadow = false;
    outline.receiveShadow = false;
    mesh.add(outline);
  }

  return mesh;
}
