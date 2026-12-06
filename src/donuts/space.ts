import * as THREE from "three";

const R = 1.0;
const TUBE = 0.52;
const DOUGH_FLAT = 0.88;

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
// TEXTURES PROCÉDURALES (PÂTE UBE KINAMPAY, GLAÇAGE UBE)
// ============================================================================

function createUbeDoughTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(901);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Violet ube Kinampay cuit au four avec beurre & œuf
  ctx.fillStyle = "#7c4d9e";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 380; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(14, 50);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(176, 128, 214, ${rng.range(0.08, 0.18)})`
        : `rgba(88, 46, 122, ${rng.range(0.08, 0.18)})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fines alvéoles de levure chimique
  for (let i = 0; i < 4800; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(0.5, 2.1);
    const isPore = rng.next() > 0.42;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r < 0 || px - r > size || py + r < 0 || py - r > size) continue;
        ctx.fillStyle = isPore
          ? `rgba(58, 26, 84, ${rng.range(0.22, 0.45)})`
          : `rgba(206, 166, 236, ${rng.range(0.16, 0.34)})`;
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

function createUbeGlazeTexture(): THREE.CanvasTexture {
  const size = 512;
  const rng = new SeededRandom(902);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Glaçage sucre glace + poudre d'ube + lait
  ctx.fillStyle = "#b87ee0";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 260; i++) {
    const x = rng.next() * size;
    const y = rng.next() * size;
    const r = rng.range(16, 56);
    ctx.fillStyle =
      rng.next() > 0.5
        ? `rgba(222, 186, 248, ${rng.range(0.1, 0.22)})`
        : `rgba(142, 86, 186, ${rng.range(0.08, 0.16)})`;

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
// GÉOMÉTRIE ORGANIQUE DU DONUT & DU GLAÇAGE UBE
// ============================================================================

function sampleDonutSurface(u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosV = Math.cos(v);
  const sinV = Math.sin(v);

  const majorVar =
    0.024 * Math.sin(u * 2.0 + 0.3) +
    0.016 * Math.cos(u * 3.0 - 0.8) +
    0.01 * Math.sin(u * 5.0 + 1.4);

  const puffNoise = fbm3D(cosU * 1.9 + 1.4, sinU * 1.9 - 1.9, sinV * 1.6, 3);
  const rMajor = R + majorVar;
  const rMinor = TUBE + puffNoise * 0.024;

  let yScale = DOUGH_FLAT;
  if (sinV < -0.35) {
    const bottomFlatten = (-sinV - 0.35) / 0.65;
    yScale -= bottomFlatten * bottomFlatten * 0.06;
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

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function getUbeGlazeBounds(u: number): { vInner: number; vOuter: number } {
  const outerDrips =
    0.16 * Math.sin(u * 5.0 + 0.25) +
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

function sampleGlazeAnchor(
  u: number,
  s: number,
  outPos: THREE.Vector3,
  outNormal: THREE.Vector3
): void {
  const { vInner, vOuter } = getUbeGlazeBounds(u);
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

function buildUbeGlazeGeometry(uSegs = 160, sSegs = 44): THREE.BufferGeometry {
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
      sampleGlazeAnchor(u, s, pBase, normal);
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

// ============================================================================
// CONSTRUCTION & ANIMATION
// ============================================================================

const activeDisposables: Array<{ dispose: () => void }> = [];

function track<T extends { dispose: () => void }>(item: T): T {
  activeDisposables.push(item);
  return item;
}

export function buildSpace(): THREE.Group {
  const root = new THREE.Group();
  root.name = "ube-donut-scene";

  const rng = new SeededRandom(909);
  const hero = new THREE.Group();
  hero.name = "ube-donut-hero";
  hero.rotation.x = 0.24;
  root.add(hero);

  // ---- Pâte à l'ube cuite au four ----
  const doughGeo = track(buildDonutGeometry(128, 64));
  const doughTex = track(createUbeDoughTexture());
  const doughMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: doughTex,
      roughness: 0.85,
      metalness: 0.0,
      envMapIntensity: 0.35,
      sheen: 0.4,
      sheenColor: new THREE.Color(0xcfa3eb),
      sheenRoughness: 0.65,
    })
  );
  hero.add(new THREE.Mesh(doughGeo, doughMat));

  // ---- Glaçage à l'ube (sucre glace, poudre d'ube, lait) ----
  const glazeGeo = track(buildUbeGlazeGeometry(160, 44));
  const glazeTex = track(createUbeGlazeTexture());
  const glazeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: glazeTex,
      roughness: 0.35,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.6,
    })
  );
  hero.add(new THREE.Mesh(glazeGeo, glazeMat));

  // ---- Éclats de noix de coco & miettes d'ube sur le glaçage ----
  const flakeCount = 420;
  const flakeGeo = track(new THREE.ConeGeometry(0.014, 0.048, 6));
  flakeGeo.rotateX(Math.PI * 0.5);
  const flakeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.0,
    })
  );
  const flakes = track(new THREE.InstancedMesh(flakeGeo, flakeMat, flakeCount));
  flakes.name = "ube-coconut-flakes";

  const dummy = new THREE.Object3D();
  const pos = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();

  const cCoconut = new THREE.Color(0xfaf5ff);
  const cToasted = new THREE.Color(0xd9b882);
  const cUbeCrumb = new THREE.Color(0x69388c);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < flakeCount; i++) {
    const u = rng.next() * Math.PI * 2;
    const s = rng.range(0.08, 0.92);
    sampleGlazeAnchor(u, s, pos, normal);

    dummy.position.copy(pos).addScaledVector(normal, 0.004);
    quat.setFromUnitVectors(up, normal);
    dummy.quaternion.copy(quat);
    dummy.rotateY(rng.range(0, Math.PI * 2));
    dummy.rotateX(rng.range(-1.35, 1.35));
    dummy.scale.set(
      rng.range(0.75, 1.35),
      rng.range(0.75, 1.35),
      rng.range(0.7, 1.45)
    );
    dummy.updateMatrix();
    flakes.setMatrixAt(i, dummy.matrix);

    const pick = rng.next();
    if (pick < 0.55) tmpColor.copy(cCoconut);
    else if (pick < 0.8) tmpColor.copy(cToasted);
    else tmpColor.copy(cUbeCrumb);

    flakes.setColorAt(i, tmpColor);
  }
  flakes.instanceMatrix.needsUpdate = true;
  if (flakes.instanceColor) flakes.instanceColor.needsUpdate = true;
  hero.add(flakes);

  return root;
}

export function animateSpace(root: THREE.Group, elapsed: number, _dt: number): void {
  const hero = root.getObjectByName("ube-donut-hero");
  if (!hero) return;

  const breathe = 1 + Math.sin(elapsed * 0.6) * 0.012;
  hero.scale.set(breathe, breathe, breathe);
  hero.rotation.y = elapsed * 0.22;
  hero.position.y = Math.sin(elapsed * 1.05) * 0.035;
}

export function disposeSpace(): void {
  while (activeDisposables.length > 0) {
    const item = activeDisposables.pop();
    item?.dispose();
  }
}