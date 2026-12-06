// src/donuts/donttouch.ts
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// CONSTANTES GÉOMÉTRIQUES
// ---------------------------------------------------------------------------
const R = 1.0;
const TUBE = 0.48;
const DOUGH_FLAT = 0.86;

// ---------------------------------------------------------------------------
// COMPATIBILITÉ main.ts
// Ces fonctions sont conservées pour ne pas casser les imports existants,
// mais elles ne font plus rien (le donut n'utilise plus de HDRI).
// ---------------------------------------------------------------------------
export function setDontTouchRenderer(_r: THREE.WebGLRenderer): void {
  // no-op
}

export function getDontTouchEnv(): THREE.Texture | null {
  return null;
}

export function setOnHDRIReady(
  _fn: ((env: THREE.Texture) => void) | null
): void {
  // no-op
}

// ---------------------------------------------------------------------------
// TEXTURES CANVAS PROCÉDURALES
// ---------------------------------------------------------------------------

/** Pâte dorée pour la base du donut. */
function makeDoughTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c8955a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.5 + Math.random() * 1.8;
    ctx.fillStyle =
      Math.random() > 0.5
        ? `rgba(160, 110, 60, ${0.2 + Math.random() * 0.3})`
        : `rgba(200, 150, 90, ${0.15 + Math.random() * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Glaçage caramel lisse. */
function makeCaramelTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    20,
    size / 2,
    size / 2,
    size
  );
  grad.addColorStop(0, '#e0a73c');
  grad.addColorStop(0.6, '#c88820');
  grad.addColorStop(1, '#a06818');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 80; i++) {
    ctx.strokeStyle = `rgba(255, 220, 160, ${0.1 + Math.random() * 0.15})`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    const x = Math.random() * size;
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + Math.random() * 40 - 20,
      size / 3,
      x + Math.random() * 40 - 20,
      (2 * size) / 3,
      x + Math.random() * 40 - 20,
      size
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Éclats de spéculoos. */
function makeSpeculoosTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 2 + Math.random() * 6;
    const h = 2 + Math.random() * 4;
    const angle = Math.random() * Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle =
      Math.random() > 0.4
        ? `rgba(120, 75, 35, ${0.5 + Math.random() * 0.4})`
        : `rgba(180, 130, 80, ${0.4 + Math.random() * 0.4})`;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// GÉOMÉTRIE
// ---------------------------------------------------------------------------

function makeDoughGeo(): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(R, TUBE, 128, 256);
  geo.rotateX(Math.PI / 2);
  geo.scale(1, DOUGH_FLAT, 1);
  geo.computeVertexNormals();
  return geo;
}

function makeCrumbGeo(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 0);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.multiplyScalar(0.7 + rand() * 0.6);
    v.y *= 0.5;
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// BUILD
// ---------------------------------------------------------------------------

export function buildDontTouch(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'lotus-crunch-donut';

  // Base pâte dorée
  const doughMat = new THREE.MeshBasicMaterial({
    map: makeDoughTexture(),
    color: 0xffffff,
  });
  const dough = new THREE.Mesh(makeDoughGeo(), doughMat);
  root.add(dough);

  // Glaçage caramel
  const caramelMat = new THREE.MeshBasicMaterial({
    map: makeCaramelTexture(),
    color: 0xffffff,
  });
  const icingGeo = new THREE.TorusGeometry(R, TUBE + 0.02, 128, 256);
  icingGeo.rotateX(Math.PI / 2);
  icingGeo.scale(1, DOUGH_FLAT * 0.98, 1);
  const icing = new THREE.Mesh(icingGeo, caramelMat);
  icing.position.y = 0.02;
  root.add(icing);

  // Éclats de spéculoos
  const crumbMat = new THREE.MeshBasicMaterial({
    map: makeSpeculoosTexture(),
    color: 0xffffff,
  });

  const crumbGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    crumbGeos.push(makeCrumbGeo(1000 + i * 37));
  }

  const crumbCount = 120;
  for (let i = 0; i < crumbCount; i++) {
    const geo = crumbGeos[i % crumbGeos.length];
    const crumb = new THREE.Mesh(geo, crumbMat);

    const angle = (i / crumbCount) * Math.PI * 2 + Math.random() * 0.3;
    const dist = R + (Math.random() * 0.6 - 0.3) * TUBE;
    const y = DOUGH_FLAT * TUBE + 0.02 + Math.random() * 0.06;

    crumb.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist);

    const scale = 0.02 + Math.random() * 0.035;
    crumb.scale.set(
      scale * (0.8 + Math.random() * 0.4),
      scale * (0.5 + Math.random() * 0.3),
      scale * (0.8 + Math.random() * 0.4)
    );
    crumb.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    root.add(crumb);
  }

  // Petits drips de caramel
  const dripMat = new THREE.MeshBasicMaterial({ color: 0xd4902c });
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + 0.3;
    const dripGeo = new THREE.SphereGeometry(0.03 + Math.random() * 0.02, 8, 8);
    const drip = new THREE.Mesh(dripGeo, dripMat);
    const dist = R + TUBE * 0.6;
    drip.position.set(
      Math.cos(angle) * dist,
      Math.random() * 0.04,
      Math.sin(angle) * dist
    );
    drip.scale.y = 1.5 + Math.random();
    root.add(drip);
  }

  return root;
}

export function animateDontTouch(
  _root: THREE.Group,
  _elapsed: number,
  _dt: number
): void {
  // Rotation gérée par le spinner global.
}