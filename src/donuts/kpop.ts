import * as THREE from "three";

// ============================================================================
// DETERMINISTIC PRNG & PROCEDURAL NOISE UTILITIES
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
  gaussian(): number {
    const u = Math.max(1e-6, this.next());
    const v = this.next();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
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

function fbm3D(x: number, y: number, z: number, octaves = 4): number {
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
// PROCEDURAL CANVAS TEXTURES — SANS AUCUNE ZONE LUMINEUSE
// ============================================================================

function createBakedChocolateTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(101);

  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = size;
  mapCanvas.height = size;
  const mapCtx = mapCanvas.getContext("2d")!;

  // Base chocolat brun sombre et uniforme — AUCUN highlight
  mapCtx.fillStyle = "#2a130a";
  mapCtx.fillRect(0, 0, size, size);

  // Nuances SOMBRES uniquement (pas de taches claires)
  for (let i = 0; i < 450; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(12, 48);
    // Uniquement des tons plus sombres que la base
    mapCtx.fillStyle = `rgba(16, 7, 3, ${rng.range(0.10, 0.22)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
        mapCtx.beginPath();
        mapCtx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        mapCtx.fill();
      }
    }
  }

  // Pores sombres uniquement — pas de grain clair
  for (let i = 0; i < 6500; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const radius = rng.range(0.6, 2.6);

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + radius < 0 || px - radius > size || py + radius < 0 || py - radius > size) continue;

        mapCtx.fillStyle = `rgba(8, 3, 1, ${rng.range(0.35, 0.75)})`;

        mapCtx.beginPath();
        mapCtx.arc(px, py, radius, 0, Math.PI * 2);
        mapCtx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(mapCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCreamCheeseTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(202);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Base ivoire légèrement plus terne — PAS de blanc lumineux
  ctx.fillStyle = "#e8e0d2";
  ctx.fillRect(0, 0, size, size);

  // Traits de spatule SOMBRES uniquement (pas de reflets blancs)
  for (let i = 0; i < 240; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const len = rng.range(20, 70);
    const angle = rng.range(-0.35, 0.35);

    // Uniquement des tons plus sombres/ternes
    ctx.strokeStyle = `rgba(198, 186, 168, ${rng.range(0.18, 0.30)})`;
    ctx.lineWidth = rng.range(3, 10);
    ctx.lineCap = "round";

    for (const ox of [-size, 0, size]) {
      ctx.beginPath();
      ctx.moveTo(x + ox, y);
      ctx.quadraticCurveTo(
        x + ox + len * 0.5,
        y + Math.sin(angle) * 14,
        x + ox + len,
        y + Math.sin(angle) * 6
      );
      ctx.stroke();
    }
  }

  // Petits points sombres (pas de reflets)
  for (let i = 0; i < 1800; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.5, 1.8);
    ctx.fillStyle = `rgba(185, 172, 155, ${rng.range(0.15, 0.30)})`;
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

function createOreoBiscuitTexture(): THREE.CanvasTexture {
  const size = 256;
  const rng = new SeededRandom(303);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1a100c";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.5, 2.0);
    // Uniquement des tons sombres — pas de grain clair
    ctx.fillStyle = `rgba(8, 5, 3, ${rng.range(0.35, 0.75)})`;

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(35, 22, 16, 0.35)";
  ctx.lineWidth = 2;
  for (let y = 16; y < size; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// DONUT & FROSTING ORGANIC PARAMETRIC SURFACE
// ============================================================================

const DONUT_MAJOR_R = 1.04;
const DONUT_MINOR_R = 0.51;
const DONUT_SQUASH_Y = 0.86;

function sampleDonutSurface(u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosV = Math.cos(v);
  const sinV = Math.sin(v);

  const majorVar =
    0.032 * Math.sin(u * 2.0 + 0.4) +
    0.022 * Math.cos(u * 3.0 - 1.1) +
    0.015 * Math.sin(u * 5.0 + 2.3);

  const equatorSwell = 0.018 * Math.exp(-Math.pow(sinV * 2.4, 2.0));
  const macroNoise = fbm3D(cosU * 1.8 + 3.1, sinU * 1.8 - 1.7, sinV * 1.6, 3);
  const microCrumb = fbm3D(cosU * 9.5 + cosV * 3.2, sinU * 9.5 + sinV * 3.2, sinV * 9.5, 2);

  const rMajor = DONUT_MAJOR_R + majorVar;
  const rMinor = DONUT_MINOR_R + equatorSwell + macroNoise * 0.034 + microCrumb * 0.009;

  let yScale = DONUT_SQUASH_Y;
  if (sinV < -0.35) {
    const bottomFlatten = (-sinV - 0.35) / 0.65;
    yScale -= bottomFlatten * bottomFlatten * 0.075;
  }

  const radial = rMajor + rMinor * cosV;
  target.set(radial * cosU, rMinor * sinV * yScale, radial * sinU);
  return target;
}

function buildOrganicDonutGeometry(uSegs = 128, vSegs = 64): THREE.BufferGeometry {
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

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getFrostingBounds(u: number): { vInner: number; vOuter: number } {
  const outerDrips =
    0.16 * Math.sin(u * 5.0 + 0.3) +
    0.13 * Math.sin(u * 9.0 - 1.4) +
    0.09 * Math.cos(u * 14.0 + 2.1) +
    0.05 * Math.sin(u * 21.0 - 0.7);
  const shapedOuter = outerDrips - 0.05 * Math.pow(Math.max(0, Math.sin(u * 7.0 + 1.2)), 2.0);
  const vOuter = -0.14 + shapedOuter;

  const innerDrips =
    0.13 * Math.cos(u * 6.0 - 0.5) +
    0.10 * Math.sin(u * 11.0 + 1.8) +
    0.06 * Math.cos(u * 17.0 - 2.2);
  const vInner = Math.PI + 0.08 + innerDrips;

  return { vInner, vOuter };
}

function buildCreamCheeseFrostingGeometry(uSegs = 160, sSegs = 44): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertCount = (uSegs + 1) * (sSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const pBase = new THREE.Vector3();
  const pU = new THREE.Vector3();
  const pV = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const eps = 0.005;

  let ptr = 0;
  let uvPtr = 0;

  for (let iu = 0; iu <= uSegs; iu++) {
    const u = (iu / uSegs) * Math.PI * 2;
    const { vInner, vOuter } = getFrostingBounds(u);

    for (let is = 0; is <= sSegs; is++) {
      const s = is / sSegs;
      const v = vInner + (vOuter - vInner) * s;

      sampleDonutSurface(u, v, pBase);
      sampleDonutSurface(u + eps, v, pU);
      sampleDonutSurface(u, v + eps, pV);

      pU.sub(pBase);
      pV.sub(pBase);
      normal.crossVectors(pV, pU).normalize();

      const edgeDist = Math.min(s, 1.0 - s) * 2.0;
      const rimRoll = Math.pow(Math.sin(Math.min(1.0, edgeDist * 1.15) * (Math.PI * 0.5)), 0.48);
      const dripBead = Math.exp(-Math.pow((edgeDist - 0.14) / 0.14, 2.0)) * 0.015;
      const spatulaWave =
        fbm3D(Math.cos(u) * 2.6 + 1.4, Math.sin(u) * 2.6 - 0.8, s * 3.2, 3) * 0.013 * edgeDist;

      const thickness = 0.044 * rimRoll + dripBead + spatulaWave;
      const rimTuck = edgeDist < 0.06 ? -0.004 * (1.0 - edgeDist / 0.06) : 0.0;

      pBase.addScaledVector(normal, thickness + rimTuck);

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

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function sampleFrostingAnchor(
  u: number,
  s: number,
  outPos: THREE.Vector3,
  outNormal: THREE.Vector3
): void {
  const { vInner, vOuter } = getFrostingBounds(u);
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
  const dripBead = Math.exp(-Math.pow((edgeDist - 0.14) / 0.14, 2.0)) * 0.015;
  const spatulaWave =
    fbm3D(Math.cos(u) * 2.6 + 1.4, Math.sin(u) * 2.6 - 0.8, s * 3.2, 3) * 0.013 * edgeDist;

  const thickness = 0.044 * rimRoll + dripBead + spatulaWave;
  outPos.addScaledVector(outNormal, thickness);
}

// ============================================================================
// OREO COOKIE CRUMB & CHUNK GEOMETRY BUILDERS
// ============================================================================

function buildCrumbChunkGeometry(seed: number, flatness = 0.65): THREE.BufferGeometry {
  const rng = new SeededRandom(seed);
  const geo = new THREE.IcosahedronGeometry(1.0, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  const planes: Array<{ n: THREE.Vector3; d: number }> = [];
  for (let i = 0; i < 4; i++) {
    const n = new THREE.Vector3(rng.gaussian(), rng.gaussian(), rng.gaussian()).normalize();
    planes.push({ n, d: rng.range(0.58, 0.85) });
  }

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nVal = fbm3D(v.x * 2.5 + seed, v.y * 2.5, v.z * 2.5, 2);
    v.multiplyScalar(0.85 + nVal * 0.25);

    for (const pl of planes) {
      const proj = v.dot(pl.n);
      if (proj > pl.d) {
        v.addScaledVector(pl.n, -(proj - pl.d) * 0.85);
      }
    }
    v.y *= flatness;
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildOreoSandwichFragment(
  seed: number,
  scale: number,
  biscuitMat: THREE.Material,
  creamMat: THREE.Material
): THREE.Group {
  const rng = new SeededRandom(seed);
  const group = new THREE.Group();

  const arcSpan = rng.range(Math.PI * 0.55, Math.PI * 1.15);
  const radius = 1.0 * scale;
  const shape = new THREE.Shape();

  const arcSteps = 14;
  for (let i = 0; i <= arcSteps; i++) {
    const t = i / arcSteps;
    const angle = -arcSpan * 0.5 + t * arcSpan;
    const ridge = 1.0 + 0.025 * Math.sin(angle * 28.0);
    const x = Math.cos(angle) * radius * ridge;
    const y = Math.sin(angle) * radius * ridge;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  const breakSteps = 6;
  const endAngle = arcSpan * 0.5;
  const startAngle = -arcSpan * 0.5;
  const pEnd = new THREE.Vector2(Math.cos(endAngle) * radius, Math.sin(endAngle) * radius);
  const pStart = new THREE.Vector2(Math.cos(startAngle) * radius, Math.sin(startAngle) * radius);

  for (let i = 1; i < breakSteps; i++) {
    const t = i / breakSteps;
    const pt = new THREE.Vector2().lerpVectors(pEnd, pStart, t);
    const perp = new THREE.Vector2(-(pStart.y - pEnd.y), pStart.x - pEnd.x).normalize();
    const jag = rng.range(-0.14, 0.14) * radius * Math.sin(t * Math.PI);
    pt.addScaledVector(perp, jag);
    shape.lineTo(pt.x, pt.y);
  }
  shape.closePath();

  const waferThickness = 0.15 * scale;
  const creamThickness = 0.12 * scale;

  const waferGeo = new THREE.ExtrudeGeometry(shape, {
    depth: waferThickness,
    bevelEnabled: true,
    bevelThickness: 0.02 * scale,
    bevelSize: 0.02 * scale,
    bevelSegments: 2,
  });
  waferGeo.rotateX(-Math.PI / 2);

  const bottomWafer = new THREE.Mesh(waferGeo, biscuitMat);
  group.add(bottomWafer);

  const creamGeo = new THREE.ExtrudeGeometry(shape, {
    depth: creamThickness,
    bevelEnabled: true,
    bevelThickness: 0.025 * scale,
    bevelSize: -0.04 * scale,
    bevelSegments: 2,
  });
  creamGeo.rotateX(-Math.PI / 2);

  const creamMesh = new THREE.Mesh(creamGeo, creamMat);
  creamMesh.position.set(
    rng.range(-0.03, 0.03) * scale,
    waferThickness * 0.95,
    rng.range(-0.03, 0.03) * scale
  );
  group.add(creamMesh);

  if (rng.next() > 0.42) {
    const topWafer = new THREE.Mesh(waferGeo, biscuitMat);
    topWafer.position.set(
      rng.range(-0.06, 0.06) * scale,
      waferThickness + creamThickness * 0.85,
      rng.range(-0.06, 0.06) * scale
    );
    topWafer.rotation.y = rng.range(-0.22, 0.22);
    group.add(topWafer);
  }

  return group;
}

// ============================================================================
// MAIN BUILD & ANIMATION EXPORTS
// ============================================================================

export function buildKpop(): THREE.Group {
  const root = new THREE.Group();
  root.name = "oreo-chocolate-donut-scene";

  const rng = new SeededRandom(4242);

  // ---- 1. Matériaux sans éclairage ni reflet (MeshBasicMaterial uniquement) ----
  const chocolateDoughMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: createBakedChocolateTexture(),
  });

  const creamCheeseMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: createCreamCheeseTexture(),
  });

  const oreoBiscuitTex = createOreoBiscuitTexture();
  const oreoBiscuitMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: oreoBiscuitTex,
  });

  const oreoCreamMat = new THREE.MeshBasicMaterial({
    color: 0xd8d2c8, // crème terne, pas blanc lumineux
  });

  const fineCrumbMat = new THREE.MeshBasicMaterial({
    color: 0x1a110d,
    map: oreoBiscuitTex,
  });

  // ---- 2. Hero Donut Assembly ----
  const donutHero = new THREE.Group();
  donutHero.name = "oreo-donut-hero";
  donutHero.rotation.x = 0.26;
  root.add(donutHero);

  const donutGeo = buildOrganicDonutGeometry(128, 64);
  const donutMesh = new THREE.Mesh(donutGeo, chocolateDoughMat);
  donutMesh.name = "chocolate-dough";
  donutHero.add(donutMesh);

  const frostingGeo = buildCreamCheeseFrostingGeometry(160, 44);
  const frostingMesh = new THREE.Mesh(frostingGeo, creamCheeseMat);
  frostingMesh.name = "cream-cheese-frosting";
  donutHero.add(frostingMesh);

  // ---- 3. Multi-Scale Oreo Cookie Decoration System ----
  const oreoSystem = new THREE.Group();
  oreoSystem.name = "oreo-toppings";
  donutHero.add(oreoSystem);

  const pos = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scaleVec = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();

  const placedChunkPositions: THREE.Vector3[] = [];

  const largeFragmentCount = 11;
  for (let i = 0; i < largeFragmentCount; i++) {
    let attempts = 0;
    let valid = false;

    while (!valid && attempts < 25) {
      attempts++;
      const baseU = (i / largeFragmentCount) * Math.PI * 2 + rng.range(-0.32, 0.32);
      const s = rng.range(0.24, 0.76);
      sampleFrostingAnchor(baseU, s, pos, normal);

      valid = true;
      for (const existing of placedChunkPositions) {
        if (existing.distanceTo(pos) < 0.34) {
          valid = false;
          break;
        }
      }
    }

    placedChunkPositions.push(pos.clone());

    const fragScale = rng.range(0.16, 0.23);
    const fragment = buildOreoSandwichFragment(900 + i * 37, fragScale, oreoBiscuitMat, oreoCreamMat);

    fragment.position.copy(pos).addScaledVector(normal, -0.008);

    quat.setFromUnitVectors(up, normal);
    fragment.quaternion.copy(quat);
    fragment.rotateY(rng.range(0, Math.PI * 2));
    fragment.rotateX(rng.range(-0.48, 0.48));
    fragment.rotateZ(rng.range(-0.42, 0.42));

    oreoSystem.add(fragment);
  }

  const mediumCrumbCount = 165;
  const mediumGeo = buildCrumbChunkGeometry(505, 0.58);
  const mediumInstanced = new THREE.InstancedMesh(mediumGeo, oreoBiscuitMat, mediumCrumbCount);
  mediumInstanced.name = "oreo-medium-chunks";

  for (let i = 0; i < mediumCrumbCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = THREE.MathUtils.clamp(0.5 + rng.gaussian() * 0.22, 0.05, 0.95);
    sampleFrostingAnchor(u, s, pos, normal);

    const sx = rng.range(0.026, 0.056);
    const sy = rng.range(0.016, 0.036);
    const sz = rng.range(0.026, 0.054);

    pos.addScaledVector(normal, sy * 0.35);

    quat.setFromUnitVectors(up, normal);
    euler.set(rng.range(-0.6, 0.6), rng.range(0, Math.PI * 2), rng.range(-0.6, 0.6));
    quat.multiply(new THREE.Quaternion().setFromEuler(euler));

    scaleVec.set(sx, sy, sz);
    mat4.compose(pos, quat, scaleVec);
    mediumInstanced.setMatrixAt(i, mat4);
  }
  mediumInstanced.instanceMatrix.needsUpdate = true;
  oreoSystem.add(mediumInstanced);

  const fineCrumbCount = 540;
  const fineGeo = buildCrumbChunkGeometry(707, 0.72);
  const fineInstanced = new THREE.InstancedMesh(fineGeo, fineCrumbMat, fineCrumbCount);
  fineInstanced.name = "oreo-fine-crumbs";

  for (let i = 0; i < fineCrumbCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = rng.range(0.03, 0.97);
    sampleFrostingAnchor(u, s, pos, normal);

    const r = rng.range(0.007, 0.021);
    pos.addScaledVector(normal, r * 0.3);

    euler.set(rng.range(0, Math.PI), rng.range(0, Math.PI), rng.range(0, Math.PI));
    quat.setFromEuler(euler);
    scaleVec.set(r * rng.range(0.8, 1.3), r * rng.range(0.6, 1.1), r * rng.range(0.8, 1.3));

    mat4.compose(pos, quat, scaleVec);
    fineInstanced.setMatrixAt(i, mat4);
  }
  fineInstanced.instanceMatrix.needsUpdate = true;
  oreoSystem.add(fineInstanced);

  return root;
}

export function animateKpop(root: THREE.Group, elapsed: number, _dt: number): void {
  const donutHero = root.getObjectByName("oreo-donut-hero");
  if (donutHero) {
    donutHero.rotation.y = elapsed * 0.28;
    donutHero.position.y = Math.sin(elapsed * 1.15) * 0.045;
    donutHero.rotation.x = 0.26 + Math.sin(elapsed * 0.75) * 0.035;
    donutHero.rotation.z = Math.cos(elapsed * 0.62) * 0.025;
  }
}