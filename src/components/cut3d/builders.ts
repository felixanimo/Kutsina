import * as THREE from 'three';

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

/** Guaranteed outward-winding triangle emitter (zero inside-out black cut faces). */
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

export function computeFlushY(obj: THREE.Object3D, rx: number, ry: number, rz: number): number {
  const prevPos = obj.position.clone();
  const prevQuat = obj.quaternion.clone();
  obj.position.set(0, 0, 0);
  obj.rotation.set(rx, ry, rz);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  obj.position.copy(prevPos);
  obj.quaternion.copy(prevQuat);
  obj.updateMatrixWorld(true);
  return Number.isFinite(box.min.y) ? -box.min.y : 0;
}

export function computeFlushYQuat(obj: THREE.Object3D, q: THREE.Quaternion): number {
  const prevPos = obj.position.clone();
  const prevQuat = obj.quaternion.clone();
  obj.position.set(0, 0, 0);
  obj.quaternion.copy(q);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  obj.position.copy(prevPos);
  obj.quaternion.copy(prevQuat);
  obj.updateMatrixWorld(true);
  return Number.isFinite(box.min.y) ? -box.min.y : 0;
}

/** Exact quaternion seating flat cut face theta0 dead-flat on y=0 with cut face theta1 tilted up 60°. */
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

function buildRadialWedge(
  theta0: number,
  theta1: number,
  profileFn: (t: number) => { r: number; y: number },
  lobeFn: (th: number) => number,
  skinMat: THREE.Material,
  fleshMat: THREE.Material,
): THREE.Group {
  const vSeg = 20;
  const hSeg = 12;
  const skinPos: number[] = [];
  const skinUv: number[] = [];
  const fleshPos: number[] = [];
  const fleshUv: number[] = [];
  const pt = (t: number, th: number): Vec3 => {
    const p = profileFn(t);
    const rr = p.r * lobeFn(th);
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
      const hint = { x: Math.sin(am), y: (p00.y + p11.y) * 0.5 - 0.62, z: Math.cos(am) };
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
    const baseR = 0.84 * Math.cos(phi);
    const dimple = Math.pow(u, 6) * 0.13;
    const y = 0.6 + 0.6 * Math.sin(phi) - dimple;
    return { r: Math.max(0.002, baseR * (1 + 0.06 * Math.sin(u * Math.PI))), y: Math.max(0, y) };
  };
  return buildRadialWedge(th0, th1, profile, (th) => 1 + 0.03 * Math.cos(th * 5) + 0.012 * Math.sin(th * 3), skinMat, fleshMat);
}

export function buildOnionWedge(th0: number, th1: number, skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const profile = (t: number) => {
    const u = Math.max(0.0001, Math.min(0.9999, t));
    const y = u * 1.18;
    const swell = Math.sin(Math.pow(u, 0.72) * Math.PI);
    const tipPinch = Math.pow(1 - u, 0.25);
    const r = Math.max(0.008, 0.76 * swell * (0.35 + 0.65 * tipPinch) + (u < 0.06 ? 0.16 * (1 - u / 0.06) : 0));
    return { r, y };
  };
  return buildRadialWedge(th0, th1, profile, (th) => 1 + 0.018 * Math.cos(th * 4), skinMat, fleshMat);
}

export function buildCalyxStem(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#3b6a2c', roughness: 0.58 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.058, 0.2, 8), mat);
  stem.position.y = 0.09;
  stem.castShadow = true;
  g.add(stem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.26, 5), mat);
    leaf.position.set(Math.sin(a) * 0.11, 0.015, Math.cos(a) * 0.11);
    leaf.rotation.set(Math.PI / 2 - 0.14, a, 0);
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export function buildOnionTipAndPeel(): { tip: THREE.Group; peel: THREE.Group } {
  const tip = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 12), new THREE.MeshStandardMaterial({ color: '#a36b81', roughness: 0.72 }));
  cone.position.y = 0.12;
  cone.castShadow = true;
  tip.add(cone);
  const peel = new THREE.Group();
  const arc = new THREE.Mesh(
    new THREE.SphereGeometry(0.66, 14, 10, 0, Math.PI * 0.6, 0.45, 1.5),
    new THREE.MeshStandardMaterial({ color: '#7f2c52', roughness: 0.85, side: THREE.DoubleSide }),
  );
  arc.scale.set(1.06, 0.74, 1.06);
  arc.castShadow = true;
  peel.add(arc);
  return { tip, peel };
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
  const seg = 28;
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

export function buildCarrotShavePlank(skinMat: THREE.Material, fleshMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.045, 0.34), fleshMat);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.028, 0.28), skinMat);
  bot.position.y = -0.036;
  g.add(bot);
  return g;
}

export function buildDaikonSlab(
  x0: number,
  x1: number,
  radius: number,
  signZ: 1 | -1,
  skinMat: THREE.Material,
  fleshMat: THREE.Material,
): THREE.Group {
  const seg = 22;
  const skinPos: number[] = [];
  const skinUv: number[] = [];
  const fleshPos: number[] = [];
  const fleshUv: number[] = [];
  const arcPt = (x: number, i: number): Vec3 => {
    const a = (i / seg) * Math.PI;
    return { x, y: radius * Math.cos(a), z: signZ * radius * Math.sin(a) };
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

/**
 * Spine = +Y, Sharp Edge = -Y, Handle = +Z, Tip = -Z.
 * Parking with rz = +PI/2 places Spine toward -X (inward) and Sharp Edge toward +X (outward safe!).
 */
export function buildKnife3D(style: 'serrated' | 'chef' | 'nakiri'): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#d8dee3', metalness: 0.88, roughness: 0.19 });
  const handleMat = new THREE.MeshStandardMaterial({ color: '#2d2118', roughness: 0.46, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d2a64c', metalness: 0.82, roughness: 0.28 });
  const bladeLen = style === 'serrated' ? 1.54 : style === 'nakiri' ? 1.58 : 1.72;
  const bladeH = style === 'serrated' ? 0.24 : style === 'nakiri' ? 0.42 : 0.34;
  const shape = new THREE.Shape();
  if (style === 'nakiri') {
    shape.moveTo(0, -bladeH * 0.45);
    shape.lineTo(bladeLen, -bladeH * 0.42);
    shape.quadraticCurveTo(bladeLen + 0.06, -bladeH * 0.1, bladeLen, bladeH * 0.55);
    shape.lineTo(0, bladeH * 0.55);
    shape.closePath();
  } else if (style === 'serrated') {
    shape.moveTo(0, -bladeH * 0.5);
    for (let i = 1; i <= 12; i++) {
      const px = (i / 12) * bladeLen;
      shape.lineTo(px - bladeLen / 24, -bladeH * 0.58);
      shape.lineTo(px, -bladeH * 0.46);
    }
    shape.quadraticCurveTo(bladeLen + 0.08, 0.02, bladeLen - 0.04, bladeH * 0.45);
    shape.lineTo(0, bladeH * 0.5);
    shape.closePath();
  } else {
    shape.moveTo(0, -bladeH * 0.5);
    shape.quadraticCurveTo(bladeLen * 0.72, -bladeH * 0.48, bladeLen + 0.08, bladeH * 0.18);
    shape.quadraticCurveTo(bladeLen * 0.8, bladeH * 0.48, 0, bladeH * 0.5);
    shape.closePath();
  }
  const bladeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  bladeGeo.rotateY(Math.PI / 2);
  bladeGeo.translate(-0.016, 0, 0.34);
  const blade = new THREE.Mesh(bladeGeo, steelMat);
  blade.castShadow = true;
  blade.receiveShadow = true;
  g.add(blade);
  const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.08, bladeH * 0.74, 0.12), steelMat);
  bolster.position.set(0, 0.02, 0.4);
  bolster.castShadow = true;
  g.add(bolster);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.155, 0.92), handleMat);
  handle.position.set(0, 0.06, 0.9);
  handle.castShadow = true;
  g.add(handle);
  for (const rz of [0.6, 0.9, 1.18]) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.106, 12), brassMat);
    rivet.rotation.z = Math.PI / 2;
    rivet.position.set(0, 0.06, rz);
    g.add(rivet);
  }
  return g;
}

export function buildSafetyReticle(): { group: THREE.Group; ringMat: THREE.MeshBasicMaterial; archMat: THREE.MeshBasicMaterial } {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: '#355e47', transparent: true, opacity: 0.72, depthWrite: false });
  const archMat = new THREE.MeshBasicMaterial({ color: '#b9821e', transparent: true, opacity: 0.8 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.38, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.016;
  group.add(ring);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.024, 10, 32, Math.PI), archMat);
  arch.position.y = 0.42;
  group.add(arch);
  for (const sx of [-0.62, 0.62]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), archMat);
    dot.position.set(sx, 0.42, 0);
    group.add(dot);
  }
  return { group, ringMat, archMat };
}
