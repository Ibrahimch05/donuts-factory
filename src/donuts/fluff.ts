import * as THREE from 'three';

const R = 1.0;
const TUBE = 0.48;
const DOUGH_FLAT = 0.87;
const ZEST_STRANDS = 14000;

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
// TEXTURES PROCÉDURALES (PÂTE DORÉE AU BEURRE, GLAÇAGE CITRON)
// ============================================================================

function createLemonDoughTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(701);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Pâte moelleuse dorée au beurre, lait et œufs
  ctx.fillStyle = '#d79b44';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(14, 48);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(244, 206, 126, ${rng.range(0.08, 0.18)})`
        : `rgba(176, 112, 42, ${rng.range(0.08, 0.16)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fines alvéoles d'air (levure + eau pétillante)
  for (let i = 0; i < 4500; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.5, 2.0);
    const isHole = rng.next() > 0.45;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
        ctx.fillStyle = isHole
          ? `rgba(135, 78, 24, ${rng.range(0.18, 0.42)})`
          : `rgba(252, 226, 162, ${rng.range(0.15, 0.35)})`;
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

function createLemonGlazeTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(702);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Glaçage sucre glace + jus & zeste de citron
  ctx.fillStyle = '#f6e386';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 260; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(16, 56);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(255, 250, 212, ${rng.range(0.1, 0.22)})`
        : `rgba(226, 194, 78, ${rng.range(0.08, 0.18)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// GÉOMÉTRIES ORGANIQUES (DONUT, GLAÇAGE, ZESTE, MYRTILLE)
// ============================================================================

function sampleDonutSurface(u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosV = Math.cos(v);
  const sinV = Math.sin(v);

  const majorVar =
    0.025 * Math.sin(u * 2.0 + 0.3) +
    0.016 * Math.cos(u * 3.0 - 0.8) +
    0.01 * Math.sin(u * 5.0 + 1.4);

  const puffNoise = fbm3D(cosU * 1.9 + 1.7, sinU * 1.9 - 2.2, sinV * 1.6, 3);
  const rMajor = R + majorVar;
  const rMinor = TUBE + puffNoise * 0.026;

  let yScale = DOUGH_FLAT;
  if (sinV < -0.35) {
    const bottomFlatten = (-sinV - 0.35) / 0.65;
    yScale -= bottomFlatten * bottomFlatten * 0.065;
  }

  const radial = rMajor + rMinor * cosV;
  target.set(radial * cosU, rMinor * sinV * yScale, radial * sinU);
  return target;
}

function buildDonutGeometry(uSegs = 128, vSegs = 64): THREE.BufferGeometry {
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

function getLemonGlazeBounds(u: number): { vInner: number; vOuter: number } {
  const outerDrips =
    0.16 * Math.sin(u * 5.0 + 0.2) +
    0.12 * Math.sin(u * 9.0 - 1.1) +
    0.08 * Math.cos(u * 14.0 + 1.8) +
    0.04 * Math.sin(u * 21.0 - 0.5);
  const vOuter = -0.14 + outerDrips - 0.04 * Math.pow(Math.max(0, Math.sin(u * 7.0 + 1.0)), 2.0);

  const innerDrips =
    0.12 * Math.cos(u * 6.0 - 0.4) +
    0.09 * Math.sin(u * 11.0 + 1.5) +
    0.05 * Math.cos(u * 17.0 - 1.9);
  const vInner = Math.PI + 0.08 + innerDrips;

  return { vInner, vOuter };
}

function sampleGlazeSurface(
  u: number,
  s: number,
  outPos: THREE.Vector3,
  outNormal: THREE.Vector3
): void {
  const { vInner, vOuter } = getLemonGlazeBounds(u);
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
    fbm3D(Math.cos(u) * 2.5 + 1.1, Math.sin(u) * 2.5 - 0.7, s * 3.0, 3) * 0.01 * edgeDist;
  const thickness = 0.04 * rimRoll + dripBead + wave;
  const rimTuck = edgeDist < 0.06 ? -0.003 * (1.0 - edgeDist / 0.06) : 0.0;

  outPos.addScaledVector(outNormal, thickness + rimTuck);
}

function buildLemonGlazeGeometry(uSegs = 160, sSegs = 44): THREE.BufferGeometry {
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
      sampleGlazeSurface(u, s, pBase, normal);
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

// ---- Ruban de zeste de citron râpé ----
function makeCurvedZestGeo(length = 0.11): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * length;
    const x = Math.pow(t, 1.8) * length * 0.32;
    const z = Math.sin(t * Math.PI) * length * 0.12;
    points.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 8, 0.0028, 4, false);

  const pos = tubeGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.max(0, Math.min(1, v.y / length));
    const taper = 1.0 - t * 0.65;
    v.x *= taper;
    v.z *= taper;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  tubeGeo.computeVertexNormals();
  return tubeGeo;
}

// ---- Myrtille fraîche avec petite couronne ----
function buildBlueberry(scale: number, berryMat: THREE.Material, crownMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const bodyGeo = new THREE.SphereGeometry(scale, 18, 14);
  const pos = bodyGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Légère forme de myrtille légèrement aplatie aux pôles
    v.y *= 0.88;
    if (v.y > scale * 0.65) {
      // Petit creux au sommet de la myrtille
      v.y -= (v.y - scale * 0.65) * 0.45;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  bodyGeo.computeVertexNormals();

  const body = new THREE.Mesh(bodyGeo, berryMat);
  body.position.y = scale * 0.72;
  group.add(body);

  // Petite couronne / calice au sommet de la myrtille
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(scale * 0.28, scale * 0.14, 5),
    crownMat
  );
  crown.rotation.x = Math.PI;
  crown.position.y = scale * 1.48;
  group.add(crown);

  return group;
}

// ============================================================================
// CONSTRUCTION & ANIMATION
// ============================================================================

export function buildFluff(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'lemon-blueberry-donut';

  const rng = new SeededRandom(777);

  // ---- Pâte dorée au citron ----
  const doughGeo = buildDonutGeometry(128, 64);
  const doughMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createLemonDoughTexture(),
    roughness: 0.85,
    metalness: 0.0,
    envMapIntensity: 0.35,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xf7d78c),
    sheenRoughness: 0.65,
  });
  root.add(new THREE.Mesh(doughGeo, doughMat));

  // ---- Glaçage au citron ----
  const glazeGeo = buildLemonGlazeGeometry(160, 44);
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: createLemonGlazeTexture(),
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.6,
  });
  root.add(new THREE.Mesh(glazeGeo, glazeMat));

  // ---- Zestes de citron râpés (InstancedMesh) ----
  const zestGeo = makeCurvedZestGeo(0.11);
  const zestMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.05,
  });

  const zestInst = new THREE.InstancedMesh(zestGeo, zestMat, ZEST_STRANDS);
  zestInst.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(ZEST_STRANDS * 3),
    3
  );

  const brightZest = new THREE.Color(0xffe438);
  const goldenZest = new THREE.Color(0xf4c418);
  const limeZest = new THREE.Color(0xdbe848);
  const tmpColor = new THREE.Color();

  const dummy = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();

  // Quelques zones plus riches en zestes sur le glaçage
  const clusterAngles = Array.from({ length: 8 }, (_, k) =>
    (k / 8) * Math.PI * 2 + rng.range(-0.35, 0.35)
  );

  for (let i = 0; i < ZEST_STRANDS; i++) {
    let u: number;
    let s: number;
    if (rng.next() < 0.65) {
      u = rng.next() * Math.PI * 2;
      s = rng.range(0.08, 0.92);
    } else {
      const centerU = clusterAngles[i % clusterAngles.length];
      u = centerU + rng.range(-0.28, 0.28);
      s = THREE.MathUtils.clamp(0.5 + rng.range(-0.32, 0.32), 0.08, 0.92);
    }

    sampleGlazeSurface(u, s, pos, normal);
    dummy.position.copy(pos).addScaledVector(normal, 0.003);

    quat.setFromUnitVectors(upVec, normal);
    const tilt = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        rng.range(-1.2, 1.2),
        rng.range(0, Math.PI * 2),
        rng.range(-1.2, 1.2)
      )
    );
    quat.multiply(tilt);
    dummy.quaternion.copy(quat);

    const lenScale = rng.range(0.45, 1.25);
    const widthScale = rng.range(0.75, 1.35);
    dummy.scale.set(widthScale, lenScale, widthScale);
    dummy.updateMatrix();
    zestInst.setMatrixAt(i, dummy.matrix);

    const pick = rng.next();
    if (pick < 0.55) tmpColor.copy(brightZest);
    else if (pick < 0.85) tmpColor.copy(goldenZest);
    else tmpColor.copy(limeZest);

    tmpColor.offsetHSL(
      rng.range(-0.015, 0.015),
      rng.range(-0.04, 0.04),
      rng.range(-0.05, 0.05)
    );
    zestInst.setColorAt(i, tmpColor);
  }

  zestInst.instanceMatrix.needsUpdate = true;
  if (zestInst.instanceColor) zestInst.instanceColor.needsUpdate = true;
  root.add(zestInst);

  // ---- Myrtilles fraîches (150g dans la pâte) ----
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b336b,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    envMapIntensity: 0.75,
  });

  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x564c7d,
    roughness: 0.75,
  });

  const berryCount = 16;
  const placedBerries: THREE.Vector3[] = [];

  for (let i = 0; i < berryCount; i++) {
    let valid = false;
    let attempts = 0;
    while (!valid && attempts < 25) {
      attempts++;
      const u = (i / berryCount) * Math.PI * 2 + rng.range(-0.22, 0.22);
      const s = rng.range(0.24, 0.76);
      sampleGlazeSurface(u, s, pos, normal);
      valid = placedBerries.every((p) => p.distanceTo(pos) >= 0.28);
    }
    placedBerries.push(pos.clone());

    const berry = buildBlueberry(rng.range(0.068, 0.092), berryMat, crownMat);
    berry.position.copy(pos).addScaledVector(normal, -0.008);
    quat.setFromUnitVectors(upVec, normal);
    berry.quaternion.copy(quat);
    berry.rotateY(rng.range(0, Math.PI * 2));
    berry.rotateX(rng.range(-0.28, 0.28));
    berry.rotateZ(rng.range(-0.28, 0.28));
    root.add(berry);
  }

  return root;
}

export function animateFluff(
  root: THREE.Group,
  elapsed: number,
  _dt: number
): void {
  const breathe = 1 + Math.sin(elapsed * 0.6) * 0.012;
  root.scale.set(breathe, breathe, breathe);
  root.rotation.y = Math.sin(elapsed * 0.12) * 0.04;
}