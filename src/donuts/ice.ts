import * as THREE from 'three';

const R = 1.0;
const TUBE = 0.46;
const DOUGH_FLAT = 0.85;
const INNER_R = R - TUBE;
const OUTER_R = R + TUBE;
const TOP_Y = TUBE * DOUGH_FLAT;

// ============================================================================
// PRNG DÉTERMINISTE & BRUIT PROCÉDURAL
// ============================================================================

class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }
  next(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
}

function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

function noise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;

  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const uz = fz * fz * (3.0 - 2.0 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(x: number, y: number, z: number, octaves = 3): number {
  let value = 0.0;
  let amplitude = 0.5;
  let frequency = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * (noise3D(x * frequency, y * frequency, z * frequency) * 2.0 - 1.0);
    frequency *= 2.05;
    amplitude *= 0.5;
  }
  return value;
}

// ============================================================================
// TEXTURES PROCÉDURALES (PÂTE AÉRIENNE DORÉE, EMMENTAL FONDANT, LARDONS)
// ============================================================================

function createSavoryDoughTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(1101);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Pâte salée dorée (farine, levure, œufs, lait, huile, muscade)
  ctx.fillStyle = '#d39948';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 380; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(14, 48);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(242, 202, 122, ${rng.range(0.08, 0.18)})`
        : `rgba(166, 102, 36, ${rng.range(0.08, 0.18)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fines alvéoles d'air & épices (muscade / poivre)
  for (let i = 0; i < 4600; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.5, 2.0);
    const kind = rng.next();
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
        if (kind < 0.45) {
          ctx.fillStyle = `rgba(125, 68, 18, ${rng.range(0.2, 0.42)})`;
        } else if (kind < 0.85) {
          ctx.fillStyle = `rgba(250, 224, 158, ${rng.range(0.15, 0.34)})`;
        } else {
          // Micro-grain de poivre ou muscade
          ctx.fillStyle = `rgba(42, 24, 14, ${rng.range(0.35, 0.65)})`;
        }
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMeltedEmmentalTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(1102);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Emmental fondant jaune crème
  ctx.fillStyle = '#f2ce66';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 260; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(16, 54);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(255, 242, 186, ${rng.range(0.1, 0.22)})`
        : `rgba(218, 172, 56, ${rng.range(0.08, 0.18)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Petites touches dorées gratinées
  for (let i = 0; i < 900; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.8, 2.6);
    ctx.fillStyle = `rgba(184, 126, 32, ${rng.range(0.08, 0.22)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLardonTexture(): THREE.CanvasTexture {
  const size = 256;
  const rng = new SeededRandom(1103);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Lardon doré / grillé avec marbrures de gras et zones rissolées
  ctx.fillStyle = '#9e472a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const w = rng.range(10, 38);
    const h = rng.range(4, 14);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(242, 214, 184, ${rng.range(0.16, 0.34)})` // gras fondant
        : `rgba(62, 22, 12, ${rng.range(0.18, 0.38)})`; // grillé
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, rng.range(-0.4, 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// GÉOMÉTRIE DU DONUT SALÉ & DE L'EMMENTAL FONDANT
// ============================================================================

function sampleDonutSurface(u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosV = Math.cos(v);
  const sinV = Math.sin(v);

  const majorVar =
    0.026 * Math.sin(u * 2.0 + 0.35) +
    0.018 * Math.cos(u * 3.0 - 0.85) +
    0.012 * Math.sin(u * 5.0 + 1.5);

  const puffNoise = fbm3D(cosU * 1.9 + 1.2, sinU * 1.9 - 1.6, sinV * 1.6, 3);
  const rMajor = R + majorVar;
  const rMinor = TUBE + puffNoise * 0.028;

  let yScale = DOUGH_FLAT;
  if (sinV < -0.35) {
    const bottomFlatten = (-sinV - 0.35) / 0.65;
    yScale -= bottomFlatten * bottomFlatten * 0.065;
  }

  const radial = rMajor + rMinor * cosV;
  target.set(radial * cosU, rMinor * sinV * yScale, radial * sinU);
  return target;
}

function buildSavoryDonutGeo(uSegs = 128, vSegs = 64): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertCount = (uSegs + 1) * (vSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const p = new THREE.Vector3();
  let ptr = 0;
  let uvPtr = 0;

  for (let iu = 0; iu <= uSegs; iu++) {
    const u = (iu / uSegs) * Math.PI * 2;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = (iv / vSegs) * Math.PI * 2;
      sampleDonutSurface(u, v, p);
      positions[ptr++] = p.x;
      positions[ptr++] = p.y;
      positions[ptr++] = p.z;

      uvs[uvPtr++] = iu / uSegs;
      uvs[uvPtr++] = iv / vSegs;
    }
  }

  const stride = vSegs + 1;
  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getCheeseBounds(u: number): { vInner: number; vOuter: number } {
  const outerDrips =
    0.16 * Math.sin(u * 5.0 + 0.3) +
    0.12 * Math.sin(u * 9.0 - 1.2) +
    0.08 * Math.cos(u * 14.0 + 1.8) +
    0.04 * Math.sin(u * 21.0 - 0.5);
  const vOuter = -0.14 + outerDrips - 0.04 * Math.pow(Math.max(0, Math.sin(u * 7.0 + 1.1)), 2.0);

  const innerDrips =
    0.12 * Math.cos(u * 6.0 - 0.4) +
    0.09 * Math.sin(u * 11.0 + 1.5) +
    0.05 * Math.cos(u * 17.0 - 1.9);
  const vInner = Math.PI + 0.08 + innerDrips;

  return { vInner, vOuter };
}

function sampleCheeseAnchor(
  u: number,
  s: number,
  outPos: THREE.Vector3,
  outNormal: THREE.Vector3
): void {
  const { vInner, vOuter } = getCheeseBounds(u);
  const v = vInner + (vOuter - vInner) * s;
  const eps = 0.005;

  const pU = new THREE.Vector3();
  const pV = new THREE.Vector3();
  sampleDonutSurface(u, v, outPos);
  sampleDonutSurface(u + eps, v, pU);
  sampleDonutSurface(u, v + eps, pV);

  pU.sub(outPos);
  pV.sub(outPos);
  outNormal.crossVectors(pV, pU).normalize();

  const edgeDist = Math.min(s, 1.0 - s) * 2.0;
  const rimRoll = Math.pow(Math.sin(Math.min(1.0, edgeDist * 1.15) * (Math.PI * 0.5)), 0.48);
  const dripBead = Math.exp(-Math.pow((edgeDist - 0.14) / 0.14, 2.0)) * 0.014;
  const wave =
    fbm3D(Math.cos(u) * 2.5 + 1.1, Math.sin(u) * 2.5 - 0.7, s * 3.0, 3) * 0.011 * edgeDist;
  const thickness = 0.042 * rimRoll + dripBead + wave;
  const rimTuck = edgeDist < 0.06 ? -0.003 * (1.0 - edgeDist / 0.06) : 0.0;

  outPos.addScaledVector(outNormal, thickness + rimTuck);
}

function buildMeltedCheeseGeo(uSegs = 160, sSegs = 44): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertCount = (uSegs + 1) * (sSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const pBase = new THREE.Vector3();
  const normal = new THREE.Vector3();
  let ptr = 0;
  let uvPtr = 0;

  for (let iu = 0; iu <= uSegs; iu++) {
    const u = (iu / uSegs) * Math.PI * 2;
    for (let is = 0; is <= sSegs; is++) {
      const s = is / sSegs;
      sampleCheeseAnchor(u, s, pBase, normal);
      positions[ptr++] = pBase.x;
      positions[ptr++] = pBase.y;
      positions[ptr++] = pBase.z;

      uvs[uvPtr++] = iu / uSegs;
      uvs[uvPtr++] = s;
    }
  }

  const stride = sSegs + 1;
  for (let iu = 0; iu < uSegs; iu++) {
    for (let is = 0; is < sSegs; is++) {
      const a = iu * stride + is;
      const b = (iu + 1) * stride + is;
      const c = (iu + 1) * stride + (is + 1);
      const d = iu * stride + (is + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ---- Lardon grillé (bâtonnet rectangulaire arrondi) ----
function buildLardonGeo(length = 0.11, width = 0.034, height = 0.028): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(length, height, width, 6, 3, 3);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Arrondi léger des arêtes et courbure naturelle de cuisson
    const nx = v.x / (length * 0.5);
    const bend = (1.0 - nx * nx) * 0.004;
    v.y += bend;
    v.multiplyScalar(0.96 + 0.04 * Math.sin(v.x * 45.0 + v.z * 45.0));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// CONSTRUCTION & ANIMATION
// ============================================================================

export function buildIce(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'savory-lardon-emmental-donut';

  const rng = new SeededRandom(1202);
  const hero = new THREE.Group();
  hero.name = 'savory-donut-hero';
  hero.rotation.x = 0.25;
  root.add(hero);

  // ---- Pâte salée ultra aérienne cuite au four ----
  const doughGeo = buildSavoryDonutGeo(128, 64);
  const doughMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createSavoryDoughTexture(),
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.35,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xf5cf82),
    sheenRoughness: 0.65,
  });
  hero.add(new THREE.Mesh(doughGeo, doughMat));

  // ---- Emmental fondant sur le dessus ----
  const cheeseGeo = buildMeltedCheeseGeo(160, 44);
  const cheeseMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createMeltedEmmentalTexture(),
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.38,
    clearcoatRoughness: 0.25,
    envMapIntensity: 0.65,
  });
  hero.add(new THREE.Mesh(cheeseGeo, cheeseMat));

  // ---- Lardons bien dorés (120g répartis sur l'emmental fondant) ----
  const lardonCount = 95;
  const lardonGeo = buildLardonGeo(0.115, 0.034, 0.028);
  const lardonMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createLardonTexture(),
    roughness: 0.48,
    metalness: 0.05,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.55,
  });

  const lardons = new THREE.InstancedMesh(lardonGeo, lardonMat, lardonCount);
  lardons.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(lardonCount * 3),
    3
  );

  const cGolden = new THREE.Color(0xd97a48);
  const cCrispy = new THREE.Color(0x9e4224);
  const cLight = new THREE.Color(0xf0a668);
  const tmpColor = new THREE.Color();

  const dummy = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();

  for (let i = 0; i < lardonCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = rng.range(0.12, 0.88);
    sampleCheeseAnchor(u, s, pos, normal);

    dummy.position.copy(pos).addScaledVector(normal, 0.008);
    quat.setFromUnitVectors(up, normal);
    dummy.quaternion.copy(quat);
    dummy.rotateY(rng.range(0, Math.PI * 2));
    dummy.rotateX(rng.range(-0.28, 0.28));
    dummy.rotateZ(rng.range(-0.28, 0.28));

    dummy.scale.set(
      rng.range(0.75, 1.35),
      rng.range(0.8, 1.25),
      rng.range(0.75, 1.3)
    );
    dummy.updateMatrix();
    lardons.setMatrixAt(i, dummy.matrix);

    const pick = rng.next();
    if (pick < 0.5) tmpColor.copy(cGolden);
    else if (pick < 0.8) tmpColor.copy(cCrispy);
    else tmpColor.copy(cLight);

    lardons.setColorAt(i, tmpColor);
  }
  lardons.instanceMatrix.needsUpdate = true;
  if (lardons.instanceColor) lardons.instanceColor.needsUpdate = true;
  hero.add(lardons);

  // ---- Touches d'herbes / poivre apéro (petits éclats verts & foncés) ----
  const herbCount = 140;
  const herbGeo = new THREE.BoxGeometry(0.018, 0.006, 0.012);
  const herbMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e34,
    roughness: 0.7,
  });
  const herbs = new THREE.InstancedMesh(herbGeo, herbMat, herbCount);

  for (let i = 0; i < herbCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = rng.range(0.08, 0.92);
    sampleCheeseAnchor(u, s, pos, normal);

    dummy.position.copy(pos).addScaledVector(normal, 0.004);
    quat.setFromUnitVectors(up, normal);
    dummy.quaternion.copy(quat);
    dummy.rotateY(rng.range(0, Math.PI * 2));
    dummy.scale.setScalar(rng.range(0.7, 1.4));
    dummy.updateMatrix();
    herbs.setMatrixAt(i, dummy.matrix);
  }
  herbs.instanceMatrix.needsUpdate = true;
  hero.add(herbs);

  return root;
}

export function animateIce(
  root: THREE.Group,
  elapsed: number,
  _dt: number
): void {
  const hero = root.getObjectByName('savory-donut-hero');
  if (!hero) return;

  const breathe = 1 + Math.sin(elapsed * 0.6) * 0.012;
  hero.scale.set(breathe, breathe, breathe);
  hero.rotation.y = elapsed * 0.22;
  hero.position.y = Math.sin(elapsed * 1.05) * 0.035;
}