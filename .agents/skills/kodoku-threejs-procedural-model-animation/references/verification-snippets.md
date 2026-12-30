# Procedural Three.js Model & Animation — Verification Snippets

Companion reference for `kodoku-threejs-procedural-model-animation`.

## 1. Guaranteed Outward-Winding Triangle Emitter (`pushCheckedTri`)

```ts
export function pushCheckedTri(
  pos: number[],
  uv: number[],
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  c: { x: number; y: number; z: number },
  uva: [number, number],
  uvb: [number, number],
  uvc: [number, number],
  outwardHint: { x: number; y: number; z: number },
): void {
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
  const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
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
```

## 2. Exact World-Space `Box3` Seating & Centering (`placeCenteredOn`)

```ts
export function measureAtRot(obj: THREE.Object3D, q: THREE.Quaternion) {
  const prevP = obj.position.clone();
  const prevQ = obj.quaternion.clone();
  obj.position.set(0, 0, 0);
  obj.quaternion.copy(q);
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  obj.position.copy(prevP);
  obj.quaternion.copy(prevQ);
  obj.updateMatrixWorld(true);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  if (!box.isEmpty()) {
    box.getCenter(center);
    box.getSize(size);
  }
  return { min: box.min.clone(), max: box.max.clone(), center, size };
}

export function placeCenteredOn(obj: THREE.Object3D, q: THREE.Quaternion, supportY: number) {
  const m = measureAtRot(obj, q);
  return { ox: -m.center.x, oy: supportY - m.min.y, oz: -m.center.z };
}
```

## 3. Plateaued Rim-Clearance Transfer Arc (`arcOverRim`)

```ts
export function arcOverRim(
  p0: { x: number; y: number; z: number },
  p1: { x: number; y: number; z: number },
  clearanceY: number,
  u: number,
) {
  const t = Math.max(0, Math.min(1, u));
  const x = p0.x + (p1.x - p0.x) * t;
  const z = p0.z + (p1.z - p0.z) * t;
  const linearY = p0.y + (p1.y - p0.y) * t;
  const peak = Math.max(p0.y, p1.y, clearanceY);
  const bump = Math.max(0, peak - (p0.y + p1.y) * 0.5);
  return { x, y: linearY + Math.pow(Math.sin(t * Math.PI), 0.52) * bump, z };
}
```

## 4. Signed-Volume Check

```ts
export function computeSignedVolume(geometry: THREE.BufferGeometry): number {
  const pos = geometry.getAttribute('position');
  const idx = geometry.getIndex();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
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
```

## 5. Headless Node + `esbuild` Canvas Stub Pattern

```ts
// Stub canvas before importing any module calling document.createElement('canvas')
(globalThis as any).document = {
  createElement: () => ({
    width: 512,
    height: 512,
    getContext: () =>
      new Proxy(
        {},
        {
          get: (_, prop) =>
            prop === 'createLinearGradient' || prop === 'createRadialGradient'
              ? () => ({ addColorStop: () => {} })
              : () => {},
        },
      ),
  }),
};
```

Bundle and execute inside a temporary directory:
```powershell
node "node_modules\esbuild\bin\esbuild" ".vite-tmp\audit3d.ts" --bundle --platform=node --format=esm --outfile=".vite-tmp\audit3d.mjs"
node ".vite-tmp\audit3d.mjs"
```

## 6. Subdivided Stage Endpoint Guard

```ts
// Prevents frame-0 snap-back when t reaches exactly 1.0
const localCut = Math.min(nCuts - 1, Math.floor(t * nCuts));
const u = t >= 1 ? 1 : (t * nCuts) % 1;
```
