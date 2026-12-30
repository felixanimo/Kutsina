import * as THREE from 'three';
import { makeDamascusRoughnessTexture, makeTsuchimeBumpTexture } from './textures';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Guaranteed finite-guarded outward-winding triangle emitter (zero black/inside-out cut faces). */
export function pushCheckedTri(
  pos: number[],
  uv: number[],
  a: Vec3,
  b: Vec3,
  c: Vec3,
  uva: [number, number],
  uvb: [number, number],
  uvc: [number, number],
  outwardHint: Vec3,
): void {
  if (
    !Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isFinite(a.z) ||
    !Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.z) ||
    !Number.isFinite(c.x) || !Number.isFinite(c.y) || !Number.isFinite(c.z)
  ) {
    return;
  }
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const uz = b.z - a.z;
  const vx = c.x - a.x;
  const vy = c.y - a.y;
  const vz = c.z - a.z;
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const dot = nx * outwardHint.x + ny * outwardHint.y + nz * outwardHint.z;
  if (dot >= 0) {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    uv.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]);
  } else {
    pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z);
    uv.push(uva[0], uva[1], uvc[0], uvc[1], uvb[0], uvb[1]);
  }
}

export function computeSignedVolume(geometry: THREE.BufferGeometry): number {
  const pos = geometry.getAttribute('position');
  if (!pos) return 0;
  const idx = geometry.getIndex();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cb = new THREE.Vector3();
  let vol = 0;
  const triCount = idx ? idx.count / 3 : pos.count / 3;
  for (let t = 0; t < triCount; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    vol += a.dot(cb.crossVectors(b, c)) / 6;
  }
  return vol;
}

/** Exact quaternion seating cut face theta0 dead-flat on support plane with theta1 tilted up 60°. */
export function buildWedgeFlatQuat(theta0: number, yawOnBoard: number): THREE.Quaternion {
  const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -theta0);
  const qTip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawOnBoard);
  return qYaw.multiply(qTip).multiply(qSpin);
}

function makeMesh(pos: number[], uv: number[], mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ---------------------------------------------------------------------
   6 SCULPTED WATERTIGHT PRODUCE BUILDERS (Zero Primitive Slop)
   --------------------------------------------------------------------- */

function buildRadialWedge(
  theta0: number,
  theta1: number,
  profileFn: (t: number) => { r: number; y: number },
  lobeFn: (th: number, t: number) => number,
  skinMat: THREE.Material,
  fleshMat: THREE.Material,
): THREE.Group {
  const vSeg = 24;
  const hSeg = 14;
  const skinPos: number[] = [];
  const skinUv: number[] = [];
  const fleshPos: number[] = [];
  const fleshUv: number[] = [];
  const pt = (t: number, th: number): Vec3 => {
    const p = profileFn(t);
    const rr = p.r * lobeFn(th, t);
    return { x: rr * Math.sin(th), y: p.y, z: rr * Math.cos(th) };
  };
  for (let i = 0; i < vSeg; i++) {
    const t0 = i / vSeg;
    const t1 = (i + 1) / vSeg;
    for (let j = 0; j < hSeg; j++) {
      const a0 = lerp(theta0, theta1, j / hSeg);
      const a1 = lerp(theta0, theta1, (j + 1) / hSeg);
      const p00 = pt(t0, a0);
      const p10 = pt(t1, a0);
      const p11 = pt(t1, a1);
      const p01 = pt(t0, a1);
      const am = (a0 + a1) * 0.5;
      const hint = { x: Math.sin(am), y: (p00.y + p11.y) * 0.5 - 0.52, z: Math.cos(am) };
      pushCheckedTri(skinPos, skinUv, p00, p10, p11, [a0 / (Math.PI * 2), t0], [a0 / (Math.PI * 2), t1], [a1 / (Math.PI * 2), t1], hint);
      pushCheckedTri(skinPos, skinUv, p00, p11, p01, [a0 / (Math.PI * 2), t0], [a1 / (Math.PI * 2), t1], [a1 / (Math.PI * 2), t0], hint);
    }
  }
  const makeFace = (th: number, sign: -1 | 1) => {
    const hint: Vec3 = { x: sign * Math.cos(th), y: 0, z: -sign * Math.sin(th) };
    for (let i = 0; i < vSeg; i++) {
      const t0 = i / vSeg;
      const t1 = (i + 1) / vSeg;
      const pr0 = profileFn(t0);
      const pr1 = profileFn(t1);
      const c0: Vec3 = { x: 0, y: pr0.y, z: 0 };
      const c1: Vec3 = { x: 0, y: pr1.y, z: 0 };
      const o0 = pt(t0, th);
      const o1 = pt(t1, th);
      pushCheckedTri(fleshPos, fleshUv, c0, c1, o1, [0, t0], [0, t1], [1, t1], hint);
      pushCheckedTri(fleshPos, fleshUv, c0, o1, o0, [0, t0], [1, t1], [1, t0], hint);
    }
  };
  makeFace(theta0, -1);
  makeFace(theta1, +1);
  const g = new THREE.Group();
  g.add(makeMesh(skinPos, skinUv, skinMat), makeMesh(fleshPos, fleshUv, fleshMat));
  return g;
}

export function buildTomatoWedge(th0: number, th1: number, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const profile = (t: number) => {
    const u = Math.max(0.0001, Math.min(0.9999, t));
    const phi = -Math.PI / 2 + u * Math.PI;
    const baseR = 0.72 * Math.cos(phi);
    const crownDimple = Math.pow(u, 6) * 0.12;
    const baseDimple = Math.pow(1 - u, 8) * 0.03;
    const y = 0.52 + 0.52 * Math.sin(phi) - crownDimple + baseDimple;
    return { r: Math.max(0.002, baseR * (1 + 0.065 * Math.sin(u * Math.PI))), y: Math.max(0, y) };
  };
  const lobe = (th: number, t: number) => 1 + (0.045 * Math.cos(th * 5) + 0.015 * Math.sin(th * 3)) * Math.sin(t * Math.PI);
  return buildRadialWedge(th0, th1, profile, lobe, skinMat, fleshMat);
}

export function buildOnionWedge(th0: number, th1: number, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const profile = (t: number) => {
    const u = Math.max(0.0001, Math.min(0.9999, t));
    const y = u * 1.02;
    const swell = Math.sin(Math.pow(u, 0.72) * Math.PI);
    const tipPinch = Math.pow(1 - u, 0.25);
    const r = Math.max(0.008, 0.66 * swell * (0.35 + 0.65 * tipPinch) + (u < 0.06 ? 0.16 * (1 - u / 0.06) : 0));
    return { r, y };
  };
  return buildRadialWedge(th0, th1, profile, (th) => 1 + 0.022 * Math.cos(th * 6), skinMat, fleshMat);
}

export function buildPotatoWedge(th0: number, th1: number, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const profile = (t: number) => {
    const u = Math.max(0.0001, Math.min(0.9999, t));
    const phi = -Math.PI / 2 + u * Math.PI;
    const y = 0.51 + 0.51 * Math.sin(phi);
    const bulge = 1 + 0.08 * Math.sin(u * Math.PI * 1.6);
    const r = Math.max(0.004, 0.64 * Math.cos(phi) * bulge);
    return { r, y: Math.max(0, y) };
  };
  // Organic asymmetric Yukon Gold tuber silhouette
  const lobe = (th: number, t: number) => 1 + (0.075 * Math.cos(th * 2 + 0.4) + 0.03 * Math.sin(th * 3 - t * 2)) * Math.sin(t * Math.PI);
  return buildRadialWedge(th0, th1, profile, lobe, skinMat, fleshMat);
}

export function buildCalyxStem(): THREE.Group {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: '#39682a', roughness: 0.55 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#427630', roughness: 0.52 });
  // Curved stem stalk via TubeGeometry (zero straight cylinder slop!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, 0),
    new THREE.Vector3(0.02, 0.1, 0.01),
    new THREE.Vector3(0.06, 0.21, -0.02),
  ]);
  const stalk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.034, 8, false), stemMat);
  stalk.castShadow = true;
  g.add(stalk);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(Math.sin(a) * 0.12, 0.04, Math.cos(a) * 0.12),
      new THREE.Vector3(Math.sin(a) * 0.24, -0.03, Math.cos(a) * 0.24),
    ]);
    const leaf = new THREE.Mesh(new THREE.TubeGeometry(lCurve, 6, 0.026, 6, false), leafMat);
    leaf.castShadow = false;
    g.add(leaf);
  }
  return g;
}

export function buildOnionTipAndPeel(): { tip: THREE.Group; peel: THREE.Group } {
  const tip = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.12, 0.09),
    new THREE.Vector2(0.04, 0.24),
    new THREE.Vector2(0.0, 0.26),
  ];
  const crown = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), new THREE.MeshStandardMaterial({ color: '#9c5d78', roughness: 0.72 }));
  crown.castShadow = true;
  tip.add(crown);

  const peel = new THREE.Group();
  const arc = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 0.56, 0.55, 1.15),
    new THREE.MeshStandardMaterial({ color: '#7b284e', roughness: 0.78, side: THREE.DoubleSide }),
  );
  arc.scale.set(1.02, 0.68, 1.02);
  arc.castShadow = true;
  peel.add(arc);
  return { tip, peel };
}

export function buildPotatoEyeScrap(): THREE.Group {
  const g = new THREE.Group();
  const chip = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#bd904a', roughness: 0.72 }),
  );
  chip.scale.set(1.25, 0.42, 0.95);
  chip.castShadow = true;
  g.add(chip);
  return g;
}

export function carrotRadiusAt(x: number): number {
  return lerp(0.36, 0.18, clamp01((x + 1.2) / 2.4));
}

export function buildCarrotChunk(
  s0: number,
  m0: number,
  s1: number,
  m1: number,
  yFloor: number,
  skinMat: THREE.Material,
  fleshMat: THREE.Material,
): THREE.Group {
  const seg = 30;
  const skinPos: number[] = [];
  const skinUv: number[] = [];
  const fleshPos: number[] = [];
  const fleshUv: number[] = [];
  const ringPt = (a: number, s: number, m: number): Vec3 => {
    const r0 = carrotRadiusAt(s);
    const z0 = r0 * Math.sin(a);
    const x = s + m * z0;
    const r = carrotRadiusAt(x);
    return { x, y: Math.max(yFloor, r * Math.cos(a)), z: r * Math.sin(a) };
  };
  const c0: Vec3 = { x: s0, y: Math.max(yFloor, 0), z: 0 };
  const c1: Vec3 = { x: s1, y: Math.max(yFloor, 0), z: 0 };
  const h0: Vec3 = { x: -1, y: 0, z: m0 };
  const h1: Vec3 = { x: 1, y: 0, z: -m1 };
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2;
    const a1 = ((i + 1) / seg) * Math.PI * 2;
    const p00 = ringPt(a0, s0, m0);
    const p01 = ringPt(a1, s0, m0);
    const p10 = ringPt(a0, s1, m1);
    const p11 = ringPt(a1, s1, m1);
    const flat = p00.y <= yFloor + 0.001 && p01.y <= yFloor + 0.001 && p10.y <= yFloor + 0.001 && p11.y <= yFloor + 0.001;
    if (flat) {
      pushCheckedTri(fleshPos, fleshUv, p00, p10, p11, [0.2, 0.2], [0.8, 0.2], [0.8, 0.8], { x: 0, y: -1, z: 0 });
      pushCheckedTri(fleshPos, fleshUv, p00, p11, p01, [0.2, 0.2], [0.8, 0.8], [0.2, 0.8], { x: 0, y: -1, z: 0 });
    } else {
      const hint: Vec3 = { x: 0, y: (p00.y + p11.y) * 0.5, z: (p00.z + p11.z) * 0.5 };
      const u0 = (s0 + 1.2) / 2.4;
      const u1 = (s1 + 1.2) / 2.4;
      pushCheckedTri(skinPos, skinUv, p00, p10, p11, [u0, i / seg], [u1, i / seg], [u1, (i + 1) / seg], hint);
      pushCheckedTri(skinPos, skinUv, p00, p11, p01, [u0, i / seg], [u1, (i + 1) / seg], [u0, (i + 1) / seg], hint);
    }
    const uva: [number, number] = [0.5 + 0.45 * Math.sin(a0), 0.5 + 0.45 * Math.cos(a0)];
    const uvb: [number, number] = [0.5 + 0.45 * Math.sin(a1), 0.5 + 0.45 * Math.cos(a1)];
    pushCheckedTri(fleshPos, fleshUv, c0, p01, p00, [0.5, 0.5], uvb, uva, h0);
    pushCheckedTri(fleshPos, fleshUv, c1, p10, p11, [0.5, 0.5], uva, uvb, h1);
  }
  const cx = (s0 + s1) * 0.5;
  const g = new THREE.Group();
  const sM = makeMesh(skinPos, skinUv, skinMat);
  const fM = makeMesh(fleshPos, fleshUv, fleshMat);
  sM.geometry.translate(-cx, 0, 0);
  fM.geometry.translate(-cx, 0, 0);
  g.userData.cx = cx;
  g.add(sM, fM);
  return g;
}

/** Sculpted curved cylindrical arc-strip (NOT a flat box!) representing the shaved anti-roll carrot facet. */
export function buildCarrotShavePlank(skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, 0.036);
  shape.lineTo(0.18, 0.036);
  shape.quadraticCurveTo(0.0, -0.025, -0.18, 0.036);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.08,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-0.54, 0, 0);
  const g = new THREE.Group();
  const strip = new THREE.Mesh(geo, [fleshMat, skinMat]);
  strip.castShadow = true;
  strip.receiveShadow = true;
  g.add(strip);
  return g;
}

export function buildCarrotCrownWithStem(skinMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.35, 0.0),
    new THREE.Vector2(0.34, 0.09),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.0, 0.15),
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), skinMat);
  cap.rotation.z = Math.PI / 2;
  cap.castShadow = true;
  g.add(cap);
  const greenMat = new THREE.MeshStandardMaterial({ color: '#4d7f36', roughness: 0.56 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.14, 6), greenMat);
    twig.position.set(-0.18, Math.sin(a) * 0.04, Math.cos(a) * 0.04);
    twig.rotation.z = Math.PI / 2 + (i - 1) * 0.22;
    g.add(twig);
  }
  return g;
}

export function buildHalfMoonSlab(
  x0: number,
  x1: number,
  radius: number,
  signZ: 1 | -1,
  skinMat: THREE.Material,
  fleshMat: THREE.Material,
  fluteAmp = 0,
): THREE.Group {
  const seg = 26;
  const skinPos: number[] = [];
  const skinUv: number[] = [];
  const fleshPos: number[] = [];
  const fleshUv: number[] = [];
  const arcPt = (x: number, i: number): Vec3 => {
    const a = (i / seg) * Math.PI;
    const rib = fluteAmp > 0 ? 1 + fluteAmp * Math.cos(a * 8) : 1;
    const rr = radius * rib;
    return { x, y: rr * Math.cos(a), z: signZ * rr * Math.sin(a) };
  };
  for (let i = 0; i < seg; i++) {
    const p00 = arcPt(x0, i);
    const p01 = arcPt(x0, i + 1);
    const p10 = arcPt(x1, i);
    const p11 = arcPt(x1, i + 1);
    const u0 = (x0 + 1.2) / 2.4;
    const u1 = (x1 + 1.2) / 2.4;
    const skinHint: Vec3 = { x: 0, y: (p00.y + p11.y) * 0.5, z: (p00.z + p11.z) * 0.5 };
    pushCheckedTri(skinPos, skinUv, p00, p10, p11, [u0, i / seg], [u1, i / seg], [u1, (i + 1) / seg], skinHint);
    pushCheckedTri(skinPos, skinUv, p00, p11, p01, [u0, i / seg], [u1, (i + 1) / seg], [u0, (i + 1) / seg], skinHint);
    const c0: Vec3 = { x: x0, y: 0, z: 0 };
    const c1: Vec3 = { x: x1, y: 0, z: 0 };
    const a0 = (i / seg) * Math.PI;
    const a1 = ((i + 1) / seg) * Math.PI;
    const uv0: [number, number] = [0.5 + 0.45 * signZ * Math.sin(a0), 0.5 + 0.45 * Math.cos(a0)];
    const uv1: [number, number] = [0.5 + 0.45 * signZ * Math.sin(a1), 0.5 + 0.45 * Math.cos(a1)];
    pushCheckedTri(fleshPos, fleshUv, c0, p01, p00, [0.5, 0.5], uv1, uv0, { x: -1, y: 0, z: 0 });
    pushCheckedTri(fleshPos, fleshUv, c1, p10, p11, [0.5, 0.5], uv0, uv1, { x: 1, y: 0, z: 0 });
  }
  const fA: Vec3 = { x: x0, y: -radius, z: 0 };
  const fB: Vec3 = { x: x1, y: -radius, z: 0 };
  const fC: Vec3 = { x: x1, y: radius, z: 0 };
  const fD: Vec3 = { x: x0, y: radius, z: 0 };
  const flatHint: Vec3 = { x: 0, y: 0, z: -signZ };
  pushCheckedTri(fleshPos, fleshUv, fA, fB, fC, [0.2, 0.1], [0.8, 0.1], [0.8, 0.9], flatHint);
  pushCheckedTri(fleshPos, fleshUv, fA, fC, fD, [0.2, 0.1], [0.8, 0.9], [0.2, 0.9], flatHint);

  const cx = (x0 + x1) * 0.5;
  const g = new THREE.Group();
  const sM = makeMesh(skinPos, skinUv, skinMat);
  const fM = makeMesh(fleshPos, fleshUv, fleshMat);
  sM.geometry.translate(-cx, 0, 0);
  fM.geometry.translate(-cx, 0, 0);
  g.userData.cx = cx;
  g.add(sM, fM);
  return g;
}

export function buildDaikonSlab(x0: number, x1: number, r: number, sz: 1 | -1, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  return buildHalfMoonSlab(x0, x1, r, sz, skinMat, fleshMat, 0);
}

export function buildCucumberSlab(x0: number, x1: number, r: number, sz: 1 | -1, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  return buildHalfMoonSlab(x0, x1, r, sz, skinMat, fleshMat, 0.045);
}

/* ---------------------------------------------------------------------
   3 SCULPTED FORGED KNIVES (Zero Boxy Handles! Full-Tang & Wa-Handle)
   Spine = +Y, Sharp Edge = -Y, Handle = +Z, Blade Tip = -Z.
   --------------------------------------------------------------------- */

export function buildKnife3D(style: 'serrated' | 'chef' | 'nakiri'): THREE.Group {
  const g = new THREE.Group();
  const bladeTex = style === 'nakiri' ? makeTsuchimeBumpTexture() : style === 'chef' ? makeDamascusRoughnessTexture() : null;

  const steelMat = new THREE.MeshStandardMaterial({
    color: style === 'nakiri' ? '#dfe5ea' : '#e4e9ee',
    metalness: 0.92,
    roughness: style === 'chef' ? 0.24 : 0.22,
    envMapIntensity: 1.25,
    ...(style === 'chef' && bladeTex ? { roughnessMap: bladeTex } : {}),
    ...(style === 'nakiri' && bladeTex ? { bumpMap: bladeTex, bumpScale: 0.018 } : {}),
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: style === 'nakiri' ? '#523421' : '#2a1d15',
    roughness: 0.44,
    metalness: 0.06,
  });
  const ferruleMat = new THREE.MeshStandardMaterial({ color: '#181412', roughness: 0.3, metalness: 0.12 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#dfb458', metalness: 0.88, roughness: 0.22, envMapIntensity: 1.2 });

  const bladeLen = style === 'serrated' ? 1.54 : style === 'nakiri' ? 1.58 : 1.74;
  const bladeH = style === 'serrated' ? 0.23 : style === 'nakiri' ? 0.44 : 0.36;

  // 1. Sculpted Forged Blade
  const shape = new THREE.Shape();
  if (style === 'nakiri') {
    shape.moveTo(0, -bladeH * 0.44);
    shape.lineTo(bladeLen - 0.08, -bladeH * 0.42);
    shape.quadraticCurveTo(bladeLen + 0.06, -bladeH * 0.24, bladeLen + 0.02, bladeH * 0.46);
    shape.quadraticCurveTo(bladeLen - 0.04, bladeH * 0.56, 0, bladeH * 0.54);
    shape.closePath();
  } else if (style === 'serrated') {
    shape.moveTo(0, -bladeH * 0.48);
    for (let i = 1; i <= 14; i++) {
      const px = (i / 14) * bladeLen;
      shape.lineTo(px - bladeLen / 28, -bladeH * 0.58);
      shape.lineTo(px, -bladeH * 0.45);
    }
    shape.quadraticCurveTo(bladeLen + 0.09, 0.04, bladeLen - 0.04, bladeH * 0.44);
    shape.lineTo(0, bladeH * 0.5);
    shape.closePath();
  } else {
    // Classic French Gyuto swept belly curve
    shape.moveTo(0, -bladeH * 0.52);
    shape.quadraticCurveTo(bladeLen * 0.68, -bladeH * 0.48, bladeLen + 0.1, bladeH * 0.16);
    shape.quadraticCurveTo(bladeLen * 0.82, bladeH * 0.48, 0, bladeH * 0.5);
    shape.closePath();
  }

  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  bladeGeo.rotateY(Math.PI / 2);
  bladeGeo.translate(-0.013, 0, 0.34);
  const blade = new THREE.Mesh(bladeGeo, steelMat);
  blade.castShadow = true;
  blade.receiveShadow = true;
  g.add(blade);

  if (style === 'nakiri') {
    // Authentic Japanese Nakiri: tapered machi tang -> black buffalo-horn ferrule -> octagonal walnut wa-handle!
    const machi = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.16), steelMat);
    machi.position.set(0, 0.08, 0.41);
    g.add(machi);

    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.22, 8), ferruleMat);
    ferrule.rotation.x = Math.PI / 2;
    ferrule.position.set(0, 0.08, 0.56);
    ferrule.castShadow = true;
    g.add(ferrule);

    const brassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.022, 8), brassMat);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.set(0, 0.08, 0.675);
    g.add(brassRing);

    const waHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.092, 0.72, 8), handleMat);
    waHandle.rotation.x = Math.PI / 2;
    waHandle.position.set(0, 0.08, 1.04);
    waHandle.castShadow = true;
    g.add(waHandle);
  } else {
    // Western Forged Full-Tang Ergonomic Handle (beveled contoured profile + sloped integral bolster + 3 rivets)
    const bolsterShape = new THREE.Shape();
    bolsterShape.moveTo(0, -bladeH * 0.42);
    bolsterShape.quadraticCurveTo(0.06, -bladeH * 0.18, 0.14, -0.02);
    bolsterShape.lineTo(0.14, bladeH * 0.44);
    bolsterShape.lineTo(0, bladeH * 0.48);
    bolsterShape.closePath();
    const bolsterGeo = new THREE.ExtrudeGeometry(bolsterShape, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    bolsterGeo.rotateY(-Math.PI / 2);
    bolsterGeo.translate(0.036, 0, 0.34);
    const bolster = new THREE.Mesh(bolsterGeo, steelMat);
    bolster.castShadow = true;
    g.add(bolster);

    // Sculpted palm-swell handle side silhouette (x = along handle +Z, y = height)
    const hShape = new THREE.Shape();
    hShape.moveTo(0.0, 0.15);
    hShape.quadraticCurveTo(0.42, 0.175, 0.86, 0.13);
    hShape.quadraticCurveTo(0.95, 0.08, 0.92, -0.05);
    hShape.quadraticCurveTo(0.74, -0.03, 0.48, -0.015);
    hShape.quadraticCurveTo(0.2, -0.04, 0.0, 0.0);
    hShape.closePath();
    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: 0.076,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    hGeo.rotateY(-Math.PI / 2);
    hGeo.translate(0.038, 0, 0.46);
    const handle = new THREE.Mesh(hGeo, handleMat);
    handle.castShadow = true;
    g.add(handle);

    // Proud full-tang steel spine visible along handle top
    const tang = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.022, 0.88), steelMat);
    tang.position.set(0, 0.16, 0.9);
    g.add(tang);

    // 3 flush brass pins
    for (const rz of [0.64, 0.92, 1.2]) {
      const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.116, 14), brassMat);
      rivet.rotation.z = Math.PI / 2;
      rivet.position.set(0, 0.075, rz);
      g.add(rivet);
    }
  }

  return g;
}

export function buildSafetyReticle(): { group: THREE.Group; ringMat: THREE.MeshBasicMaterial; archMat: THREE.MeshBasicMaterial } {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: '#355e47', transparent: true, opacity: 0.72, depthWrite: false });
  const archMat = new THREE.MeshBasicMaterial({ color: '#b9821e', transparent: true, opacity: 0.82 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.37, 40), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.016;
  group.add(ring);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 10, 36, Math.PI), archMat);
  arch.position.y = 0.4;
  group.add(arch);
  for (const sx of [-0.58, 0.58]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), archMat);
    dot.position.set(sx, 0.4, 0);
    group.add(dot);
  }
  return { group, ringMat, archMat };
}
