import * as THREE from "three";

// ============================================================================
// PRNG DÉTERMINISTE & BRUIT PROCÉDURAL 3D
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
// TEXTURES PROCÉDURALES (PÂTE DORÉE, GLAÇAGE FRAISE, FRAISE)
// ============================================================================

function createGoldenDoughTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(501);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c88644";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 400; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(14, 52);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(222, 166, 96, ${rng.range(0.08, 0.18)})`
        : `rgba(148, 86, 36, ${rng.range(0.08, 0.18)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  for (let i = 0; i < 5500; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.6, 2.3);
    const pore = rng.next() > 0.4;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
        ctx.fillStyle = pore
          ? `rgba(110, 58, 20, ${rng.range(0.2, 0.5)})`
          : `rgba(242, 196, 132, ${rng.range(0.16, 0.35)})`;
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

function createStrawberryGlazeTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(502);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f47c9b";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 280; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(18, 60);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(255, 166, 188, ${rng.range(0.08, 0.18)})`
        : `rgba(214, 88, 124, ${rng.range(0.07, 0.16)})`;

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

function createStrawberryTexture(): THREE.CanvasTexture {
  const size = 256;
  const rng = new SeededRandom(503);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#d92b42";
  ctx.fillRect(0, 0, size, size);

  // Petits akènes (graines jaunes/dorées)
  for (let y = 16; y < size; y += 22) {
    for (let x = 16; x < size; x += 22) {
      const jx = x + rng.range(-4, 4);
      const jy = y + rng.range(-4, 4);
      ctx.fillStyle = "#f7d560";
      ctx.beginPath();
      ctx.ellipse(jx, jy, 2.2, 3.6, rng.range(-0.3, 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// GÉOMÉTRIE DU DONUT & DU GLAÇAGE FRAISE
// ============================================================================

const DONUT_MAJOR_R = 1.04;
const DONUT_MINOR_R = 0.52;
const DONUT_SQUASH_Y = 0.88;

function sampleDonutSurface(u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosV = Math.cos(v);
  const sinV = Math.sin(v);

  const majorVar =
    0.028 * Math.sin(u * 2.0 + 0.5) +
    0.018 * Math.cos(u * 3.0 - 0.9) +
    0.012 * Math.sin(u * 5.0 + 1.7);

  const equatorSwell = 0.016 * Math.exp(-Math.pow(sinV * 2.4, 2.0));
  const macroNoise = fbm3D(cosU * 1.8 + 2.1, sinU * 1.8 - 1.3, sinV * 1.6, 3);
  const microCrumb = fbm3D(cosU * 9.0 + cosV * 3.0, sinU * 9.0 + sinV * 3.0, sinV * 9.0, 2);

  const rMajor = DONUT_MAJOR_R + majorVar;
  const rMinor = DONUT_MINOR_R + equatorSwell + macroNoise * 0.03 + microCrumb * 0.008;

  let yScale = DONUT_SQUASH_Y;
  if (sinV < -0.35) {
    const bottomFlatten = (-sinV - 0.35) / 0.65;
    yScale -= bottomFlatten * bottomFlatten * 0.07;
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

function getGlazeBounds(u: number): { vInner: number; vOuter: number } {
  const outerDrips =
    0.18 * Math.sin(u * 5.0 + 0.4) +
    0.14 * Math.sin(u * 9.0 - 1.2) +
    0.09 * Math.cos(u * 14.0 + 1.9) +
    0.05 * Math.sin(u * 21.0 - 0.6);
  const shapedOuter = outerDrips - 0.05 * Math.pow(Math.max(0, Math.sin(u * 7.0 + 1.1)), 2.0);
  const vOuter = -0.15 + shapedOuter;

  const innerDrips =
    0.13 * Math.cos(u * 6.0 - 0.4) +
    0.10 * Math.sin(u * 11.0 + 1.6) +
    0.06 * Math.cos(u * 17.0 - 2.0);
  const vInner = Math.PI + 0.08 + innerDrips;

  return { vInner, vOuter };
}

function buildStrawberryGlazeGeometry(uSegs = 160, sSegs = 44): THREE.BufferGeometry {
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
    const { vInner, vOuter } = getGlazeBounds(u);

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
      const wave =
        fbm3D(Math.cos(u) * 2.6 + 1.4, Math.sin(u) * 2.6 - 0.8, s * 3.2, 3) * 0.012 * edgeDist;

      const thickness = 0.044 * rimRoll + dripBead + wave;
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

function sampleGlazeAnchor(
  u: number,
  s: number,
  outPos: THREE.Vector3,
  outNormal: THREE.Vector3
): void {
  const { vInner, vOuter } = getGlazeBounds(u);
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
  const wave =
    fbm3D(Math.cos(u) * 2.6 + 1.4, Math.sin(u) * 2.6 - 0.8, s * 3.2, 3) * 0.012 * edgeDist;

  const thickness = 0.044 * rimRoll + dripBead + wave;
  outPos.addScaledVector(outNormal, thickness);
}

// ============================================================================
// GARNITURES : TRANCHES DE FRAISES & GUIMAUVES
// ============================================================================

function buildStrawberrySlice(
  scale: number,
  berryMat: THREE.Material,
  fleshMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // Demi-tranche en forme d'éventail / goutte
  const shape = new THREE.Shape();
  const r = scale;
  shape.moveTo(0, -r * 0.75);
  shape.bezierCurveTo(r * 0.85, -r * 0.25, r * 0.72, r * 0.65, 0, r * 0.75);
  shape.bezierCurveTo(-r * 0.72, r * 0.65, -r * 0.85, -r * 0.25, 0, -r * 0.75);

  const depth = scale * 0.26;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: scale * 0.04,
    bevelSize: scale * 0.04,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);

  const body = new THREE.Mesh(geo, berryMat);
  group.add(body);

  // Cœur clair de fraise tranchée sur le dessus
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(scale * 0.34, 16, 12),
    fleshMat
  );
  core.scale.set(1.0, 0.35, 1.15);
  core.position.set(0, depth + scale * 0.02, -scale * 0.05);
  group.add(core);

  // Petite feuille verte à la base
  const leaf = new THREE.Mesh(
    new THREE.ConeGeometry(scale * 0.24, scale * 0.35, 5),
    leafMat
  );
  leaf.rotation.x = Math.PI * 0.42;
  leaf.position.set(0, depth + scale * 0.04, -r * 0.62);
  group.add(leaf);

  return group;
}

function buildMarshmallow(
  scale: number,
  seed: number,
  marshmallowMat: THREE.Material
): THREE.Group {
  const rng = new SeededRandom(seed);
  const group = new THREE.Group();

  const w = scale * rng.range(0.88, 1.12);
  const h = scale * rng.range(0.62, 0.82);
  const d = scale * rng.range(0.88, 1.12);

  // Cylindre arrondi / coussin moelleux type guimauve
  const geo = new THREE.CylinderGeometry(w * 0.55, w * 0.58, h, 24, 6);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const puff = 1.0 + 0.08 * Math.sin((v.y / h + 0.5) * Math.PI);
    v.x *= puff * (d / w);
    v.z *= puff;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, marshmallowMat);
  mesh.position.y = h * 0.45;
  group.add(mesh);

  return group;
}

// ============================================================================
// API PUBLIQUE (COMPATIBLE AVEC L'EXISTANT)
// ============================================================================

let cachedRenderer: THREE.WebGLRenderer | null = null;
const activeDisposables: Array<{ dispose: () => void }> = [];

function track<T extends { dispose: () => void }>(item: T): T {
  activeDisposables.push(item);
  return item;
}

export function setEarthRenderer(r: THREE.WebGLRenderer): void {
  cachedRenderer = r;
}

export function buildEarth(): THREE.Group {
  if (!cachedRenderer) throw new Error("Donut: renderer not set");

  const root = new THREE.Group();
  root.name = "strawberry-marshmallow-donut";

  const rng = new SeededRandom(808);

  const doughMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: track(createGoldenDoughTexture()),
    })
  );

  const glazeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: track(createStrawberryGlazeTexture()),
    })
  );

  const strawberryBerryMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: track(createStrawberryTexture()),
    })
  );

  const strawberryFleshMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffd6dc,
    })
  );

  const leafMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x3b8c3e,
    })
  );

  const marshmallowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfffaf7,
    })
  );

  const miniMarshmallowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xffe6ee,
    })
  );

  const hero = new THREE.Group();
  hero.name = "donut-hero";
  hero.rotation.x = 0.25;
  root.add(hero);

  const donutGeo = track(buildOrganicDonutGeometry(128, 64));
  const donutMesh = new THREE.Mesh(donutGeo, doughMat);
  donutMesh.name = "golden-dough";
  hero.add(donutMesh);

  const glazeGeo = track(buildStrawberryGlazeGeometry(160, 44));
  const glazeMesh = new THREE.Mesh(glazeGeo, glazeMat);
  glazeMesh.name = "strawberry-glaze";
  hero.add(glazeMesh);

  const toppings = new THREE.Group();
  toppings.name = "strawberry-marshmallow-toppings";
  hero.add(toppings);

  const pos = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();
  const placed: THREE.Vector3[] = [];

  // 1. Tranches de fraises réparties sur le glaçage
  const sliceCount = 10;
  for (let i = 0; i < sliceCount; i++) {
    let valid = false;
    let attempts = 0;
    while (!valid && attempts < 25) {
      attempts++;
      const u = (i / sliceCount) * Math.PI * 2 + rng.range(-0.28, 0.28);
      const s = rng.range(0.25, 0.75);
      sampleGlazeAnchor(u, s, pos, normal);
      valid = placed.every((p) => p.distanceTo(pos) >= 0.34);
    }
    placed.push(pos.clone());

    const slice = buildStrawberrySlice(
      rng.range(0.14, 0.2),
      strawberryBerryMat,
      strawberryFleshMat,
      leafMat
    );
    slice.position.copy(pos).addScaledVector(normal, -0.005);
    quat.setFromUnitVectors(up, normal);
    slice.quaternion.copy(quat);
    slice.rotateY(rng.range(0, Math.PI * 2));
    slice.rotateX(rng.range(-0.35, 0.35));
    slice.rotateZ(rng.range(-0.35, 0.35));
    toppings.add(slice);
  }

  // 2. Guimauves moelleuses réparties entre les tranches de fraises
  const mallowCount = 14;
  for (let i = 0; i < mallowCount; i++) {
    let valid = false;
    let attempts = 0;
    while (!valid && attempts < 25) {
      attempts++;
      const u = ((i + 0.5) / mallowCount) * Math.PI * 2 + rng.range(-0.25, 0.25);
      const s = rng.range(0.2, 0.8);
      sampleGlazeAnchor(u, s, pos, normal);
      valid = placed.every((p) => p.distanceTo(pos) >= 0.26);
    }
    placed.push(pos.clone());

    const mat = i % 2 === 0 ? marshmallowMat : miniMarshmallowMat;
    const mallow = buildMarshmallow(rng.range(0.12, 0.17), 900 + i * 19, mat);
    mallow.position.copy(pos).addScaledVector(normal, -0.004);
    quat.setFromUnitVectors(up, normal);
    mallow.quaternion.copy(quat);
    mallow.rotateY(rng.range(0, Math.PI * 2));
    mallow.rotateX(rng.range(-0.25, 0.25));
    mallow.rotateZ(rng.range(-0.25, 0.25));
    toppings.add(mallow);
  }

  // 3. Mini-guimauves instanciées pour plus de densité
  const miniCount = 80;
  const miniGeo = track(new THREE.SphereGeometry(1.0, 14, 12));
  miniGeo.scale(1.0, 0.75, 1.0);
  const miniInstanced = track(new THREE.InstancedMesh(miniGeo, miniMarshmallowMat, miniCount));
  miniInstanced.name = "mini-marshmallows";

  const scaleVec = new THREE.Vector3();
  const euler = new THREE.Euler();
  const mat4 = new THREE.Matrix4();

  for (let i = 0; i < miniCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = rng.range(0.1, 0.9);
    sampleGlazeAnchor(u, s, pos, normal);

    const r = rng.range(0.022, 0.042);
    pos.addScaledVector(normal, r * 0.45);

    quat.setFromUnitVectors(up, normal);
    euler.set(rng.range(-0.4, 0.4), rng.range(0, Math.PI * 2), rng.range(-0.4, 0.4));
    quat.multiply(new THREE.Quaternion().setFromEuler(euler));
    scaleVec.set(r * rng.range(0.9, 1.25), r * rng.range(0.8, 1.1), r * rng.range(0.9, 1.25));

    mat4.compose(pos, quat, scaleVec);
    miniInstanced.setMatrixAt(i, mat4);
  }
  miniInstanced.instanceMatrix.needsUpdate = true;
  toppings.add(miniInstanced);

  return root;
}

export function animateEarth(root: THREE.Group, elapsed: number, _dt: number): void {
  const hero = root.getObjectByName("donut-hero");
  if (hero) {
    hero.rotation.y = elapsed * 0.25;
    hero.position.y = Math.sin(elapsed * 1.1) * 0.04;
  }
}

export function disposeEarth(): void {
  while (activeDisposables.length > 0) {
    const item = activeDisposables.pop();
    item?.dispose();
  }
}