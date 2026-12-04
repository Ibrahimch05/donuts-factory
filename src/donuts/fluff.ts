import * as THREE from 'three';

const R = 1.0;
const TUBE = 0.46;
const DOUGH_FLAT = 0.85;

const STRANDS = 55000;

// ---- Mèches courbées (style vermicelle chocolat) ----
function makeCurvedStrandGeo(length = 0.13): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * length;
    // Courbure plus marquée pour un effet "vermicelle" chocolat
    const x = Math.pow(t, 2) * length * 0.35;
    const z = Math.sin(t * Math.PI) * length * 0.12;
    points.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 8, 0.0032, 4, false);

  // Affinage progressif vers le bout
  const pos = tubeGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = Math.max(0, Math.min(1, v.y / length));
    const taper = 1.0 - t * 0.7;
    v.x *= taper;
    v.z *= taper;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  tubeGeo.computeVertexNormals();
  return tubeGeo;
}

export function buildFluff(): THREE.Group {
  const root = new THREE.Group();

  // ---- Base torus (donut chocolat) ----
  // Brun chocolat au lait, avec un sheen chaud pour la gourmandise
  const baseGeo = new THREE.TorusGeometry(R, TUBE, 96, 192);
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.scale(1, DOUGH_FLAT, 1);
  root.add(
    new THREE.Mesh(
      baseGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x5a3a24,        // ← chocolat au lait
        roughness: 0.85,
        metalness: 0.0,
        envMapIntensity: 0.4,
        sheen: 0.7,
        sheenColor: new THREE.Color(0xc08850),
        sheenRoughness: 0.6,
      }),
    ),
  );

  // ---- Instanced strands (vermicelles chocolat) ----
  const strandGeo = makeCurvedStrandGeo(0.13);

  // Matériau chocolat, légèrement brillant
  const strandMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,  // la couleur vient des instances
    roughness: 0.55,
    metalness: 0.1,
  });

  const inst = new THREE.InstancedMesh(strandGeo, strandMat, STRANDS);
  inst.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(STRANDS * 3),
    3,
  );

  const dummy = new THREE.Object3D();

  // ---- Palette chocolat & noisette ----
  const chocoDark = new THREE.Color(0x3a1f0f);     // chocolat noir
  const chocoMilk = new THREE.Color(0x7a4a2a);     // chocolat au lait
  const chocoLight = new THREE.Color(0xa87048);    // chocolat clair
  const caramel = new THREE.Color(0xc08040);       // caramel
  const hazelnut = new THREE.Color(0x9a6238);      // noisette
  const hazelnutLight = new THREE.Color(0xc08858); // noisette claire
  const cream = new THREE.Color(0xe8d0a8);         // crème
  const tmpColor = new THREE.Color();

  // ---- Amas de vermicelles (effet "nid" de chocolat) ----
  const clusterCount = 10;
  const clusterCenters: THREE.Vector3[] = [];
  for (let c = 0; c < clusterCount; c++) {
    const angle = (c / clusterCount) * Math.PI * 2 + Math.random() * 0.6;
    const tubeAngle = (Math.random() - 0.5) * Math.PI * 1.2;
    const cx = Math.cos(angle) * (R + TUBE * Math.cos(tubeAngle));
    const cy = Math.sin(tubeAngle) * TUBE * DOUGH_FLAT;
    const cz = Math.sin(angle) * (R + TUBE * Math.cos(tubeAngle));
    clusterCenters.push(new THREE.Vector3(cx, cy, cz));
  }

  for (let i = 0; i < STRANDS; i++) {
    // 65% distribution normale, 35% en amas (plus d'amas pour effet gourmand)
    let u: number, v: number;
    if (Math.random() < 0.65) {
      u = Math.random() * Math.PI * 2;
      v = Math.random() * Math.PI * 2;
    } else {
      const center = clusterCenters[Math.floor(Math.random() * clusterCount)];
      const noise = 0.4;
      u =
        Math.atan2(center.z, center.x) +
        (Math.random() - 0.5) * noise * 2;
      v =
        Math.asin(Math.max(-1, Math.min(1, center.y / TUBE))) +
        (Math.random() - 0.5) * noise * 2;
    }

    const cx = Math.cos(u) * (R + TUBE * Math.cos(v));
    const cy = Math.sin(v) * TUBE * DOUGH_FLAT;
    const cz = Math.sin(u) * (R + TUBE * Math.cos(v));

    const nx = Math.cos(u) * Math.cos(v);
    const ny = Math.sin(v);
    const nz = Math.sin(u) * Math.cos(v);

    dummy.position.set(cx, cy, cz);

    const up = new THREE.Vector3(nx, ny, nz).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      up,
    );

    // Inclinaison variée (plus "vermicelle" que "barbe à papa")
    const tilt = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.6,
      ),
    );
    q.multiply(tilt);
    dummy.quaternion.copy(q);

    // Taille : vermicelles de 0.3 à 1.4 (plus courts que la barbe à papa)
    const baseLen = 0.3 + Math.random() * 1.1;
    const widthScale = 0.8 + Math.random() * 0.7;
    dummy.scale.set(widthScale, baseLen, widthScale);

    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    // ---- Couleur : dégradé chocolat-noisette ----
    const topness = (cy + TUBE) / (TUBE * 2);
    const radialness = (Math.abs(cx) + Math.abs(cz)) / (2 * (R + TUBE));

    // Base : chocolat noir en bas → chocolat au lait en haut
    tmpColor.copy(chocoDark).lerp(chocoMilk, topness);
    tmpColor.lerp(chocoLight, Math.pow(topness, 2));

    // Noisette sur les bords
    tmpColor.lerp(hazelnut, radialness * 0.4);

    // Éclaircissement aléatoire pour effet "noisette concassée"
    const roll = Math.random();
    if (roll < 0.15) tmpColor.lerp(cream, 0.4);          // 15% de crème
    else if (roll < 0.3) tmpColor.lerp(caramel, 0.5);   // 15% de caramel
    else if (roll < 0.4) tmpColor.lerp(hazelnutLight, 0.3); // 10% de noisette claire

    // Petite variation aléatoire pour un effet organique
    tmpColor.offsetHSL(
      (Math.random() - 0.5) * 0.02,
      (Math.random() - 0.5) * 0.05,
      (Math.random() - 0.5) * 0.06,
    );

    inst.setColorAt(i, tmpColor);
  }

  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  root.add(inst);

  // ---- Noisettes concassées (petites sphères brun clair) ----
  const hazelnutCount = 800;
  const hazelnutGeo = new THREE.SphereGeometry(0.018, 6, 5);
  const hazelnutMat = new THREE.MeshPhysicalMaterial({
    color: 0xb8804a,
    roughness: 0.4,
    metalness: 0.0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.8,
  });
  const hazelnuts = new THREE.InstancedMesh(
    hazelnutGeo,
    hazelnutMat,
    hazelnutCount,
  );

  let placed = 0;
  let attempts = 0;
  while (placed < hazelnutCount && attempts < hazelnutCount * 4) {
    attempts++;
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const cx = Math.cos(u) * (R + TUBE * Math.cos(v));
    const cy = Math.sin(v) * TUBE * DOUGH_FLAT;
    const cz = Math.sin(u) * (R + TUBE * Math.cos(v));
    const nx = Math.cos(u) * Math.cos(v);
    const ny = Math.sin(v);
    const nz = Math.sin(u) * Math.cos(v);

    // Uniquement sur le dessus (comme une vraie noisette concassée)
    if (ny < -0.1) continue;

    dummy.position.set(
      cx + nx * 0.03,
      cy + ny * 0.03,
      cz + nz * 0.03,
    );
    dummy.scale.setScalar(0.5 + Math.random() * 1.2);
    dummy.rotation.set(
      Math.random() * 6,
      Math.random() * 6,
      Math.random() * 6,
    );
    dummy.updateMatrix();
    hazelnuts.setMatrixAt(placed, dummy.matrix);
    placed++;
  }
  hazelnuts.count = placed;
  hazelnuts.instanceMatrix.needsUpdate = true;
  root.add(hazelnuts);

  // ---- Pépites de chocolat (tétraèdres irréguliers) ----
  const chipCount = 400;
  const chipGeo = new THREE.TetrahedronGeometry(0.022, 0);
  const chipMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a1508,
    roughness: 0.35,
    metalness: 0.2,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.0,
  });
  const chips = new THREE.InstancedMesh(chipGeo, chipMat, chipCount);

  let placed2 = 0;
  let attempts2 = 0;
  while (placed2 < chipCount && attempts2 < chipCount * 4) {
    attempts2++;
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const cx = Math.cos(u) * (R + TUBE * Math.cos(v));
    const cy = Math.sin(v) * TUBE * DOUGH_FLAT;
    const cz = Math.sin(u) * (R + TUBE * Math.cos(v));
    const nx = Math.cos(u) * Math.cos(v);
    const ny = Math.sin(v);
    const nz = Math.sin(u) * Math.cos(v);

    if (ny < -0.05) continue;

    dummy.position.set(
      cx + nx * 0.04,
      cy + ny * 0.04,
      cz + nz * 0.04,
    );
    dummy.scale.setScalar(0.6 + Math.random() * 1.4);
    dummy.rotation.set(
      Math.random() * 6,
      Math.random() * 6,
      Math.random() * 6,
    );
    dummy.updateMatrix();
    chips.setMatrixAt(placed2, dummy.matrix);
    placed2++;
  }
  chips.count = placed2;
  chips.instanceMatrix.needsUpdate = true;
  root.add(chips);

  return root;
}

// ============================================================
// Animation : respiration + rotation lente
// ============================================================
export function animateFluff(
  root: THREE.Group,
  elapsed: number,
  _dt: number,
): void {
  // Respiration douce
  const breathe = 1 + Math.sin(elapsed * 0.6) * 0.012;
  root.scale.set(breathe, breathe, breathe);

  // Rotation très lente
  root.rotation.y = Math.sin(elapsed * 0.12) * 0.04;
}