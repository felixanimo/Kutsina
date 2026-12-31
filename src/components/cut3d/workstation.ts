import * as THREE from 'three';
import {
  makeBrushedSteelMaps,
  makeEndGrainMapleMaps,
  makeLinenTwillMaps,
  makeMoistureDecalTexture,
  makeScraperSteelTexture,
  makeStonewareGlazeTexture,
} from './textures';

/**
 * Frozen single-source-of-truth coordinate contract for ALL 3D workstation zones.
 * Every builder, choreography pose, and headless audit imports WS directly.
 */
export const WS = Object.freeze({
  counterY: -0.26,
  counterW: 15.0,
  counterD: 7.8,
  towelTopY: -0.22,

  // Zone 2 — Sculpted Rounded End-Grain Butcher Block (top strictly y = 0.0)
  boardW: 5.44,
  boardD: 3.6,
  boardH: 0.08,
  boardZ: -0.02,
  boardTopY: 0.0,

  // Zone 1 — Artisan Speckled Stoneware Scrap Bowl (UPPER-LEFT)
  bowlX: -4.28,
  bowlZ: -0.52,
  bowlOuterR: 1.04,
  bowlInnerR: 0.86,
  bowlFloorY: -0.18,
  bowlRimY: 0.44,

  // Zone 3 — Flanged Brushed-Steel Gastro Hotel Pan / Prep Tray (RIGHT)
  trayX: 4.86,
  trayZ: -0.26,
  trayW: 3.36,
  trayD: 3.64,
  trayWall: 0.08,
  trayFloorY: -0.2,
  trayRimY: 0.16,

  // Zone 4 — Sculpted Magnetic Walnut Knife Rest (FRONT-RIGHT)
  restX: 4.86,
  restZ: 2.18,
  restW: 3.24,
  restD: 0.38,
  restTopY: -0.08,

  // Off-board Bench Scraper rest lane (BEHIND cutting board on countertop)
  scraperParkX: 0.0,
  scraperParkZ: -2.42,
} as const);

/** Plateaued rim-clearance arch ensuring pieces clear bowl & tray flanges cleanly. */
export function arcOverRim(
  p0: { x: number; y: number; z: number },
  p1: { x: number; y: number; z: number },
  clearanceY: number,
  u: number,
): { x: number; y: number; z: number } {
  const t = Math.max(0, Math.min(1, u));
  const x = p0.x + (p1.x - p0.x) * t;
  const z = p0.z + (p1.z - p0.z) * t;
  const linearY = p0.y + (p1.y - p0.y) * t;
  const peak = Math.max(p0.y, p1.y, clearanceY);
  const bump = Math.max(0, peak - (p0.y + p1.y) * 0.5);
  return { x, y: linearY + Math.pow(Math.sin(t * Math.PI), 0.52) * bump, z };
}

export function measureAtRot(
  obj: THREE.Object3D,
  q: THREE.Quaternion,
): { min: THREE.Vector3; max: THREE.Vector3; center: THREE.Vector3; size: THREE.Vector3 } {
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

export function restYOn(obj: THREE.Object3D, supportY: number, rx: number, ry: number, rz: number): number {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  return supportY - measureAtRot(obj, q).min.y;
}

export function restYOnQuat(obj: THREE.Object3D, supportY: number, q: THREE.Quaternion): number {
  return supportY - measureAtRot(obj, q).min.y;
}

export function placeCenteredOn(
  obj: THREE.Object3D,
  q: THREE.Quaternion,
  supportY: number,
): { ox: number; oy: number; oz: number } {
  const m = measureAtRot(obj, q);
  return { ox: -m.center.x, oy: supportY - m.min.y, oz: -m.center.z };
}

function roundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function makeCounterTexture(leftHanded: boolean): THREE.CanvasTexture {
  const W = 1024;
  const H = 532;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;

  // Honed dark basalt / smoked slate studio countertop with subtle mineral veining
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#27221d');
  bg.addColorStop(0.5, '#1e1a16');
  bg.addColorStop(1, '#161310');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  for (let v = 0; v < 9; v++) {
    ctx.strokeStyle = `rgba(222, 204, 178, ${0.032 + (v % 3) * 0.014})`;
    ctx.lineWidth = 2 + (v % 3) * 1.4;
    ctx.beginPath();
    const y0 = (v / 9) * H + 20;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(W * 0.32, y0 + Math.sin(v * 1.7) * 28, W * 0.68, y0 - Math.cos(v * 1.3) * 24, W, y0 + 12);
    ctx.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % W;
    const y = (i * 151) % H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 211, 140, 0.045)' : 'rgba(12, 10, 8, 0.22)';
    ctx.fillRect(x, y, 2 + (i % 5), 1 + (i % 2));
  }

  const m = leftHanded ? -1 : 1;
  const wx = (x: number) => ((x + WS.counterW / 2) / WS.counterW) * W;
  const wz = (z: number) => ((z + WS.counterD / 2) / WS.counterD) * H;
  const stamp = (text: string, x: number, z: number, color = 'rgba(244, 211, 140, 0.86)') => {
    ctx.fillStyle = color;
    ctx.font = '700 13px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, wx(x), wz(z));
  };

  stamp('1 · SCRAP BOWL', WS.bowlX * m, WS.bowlZ + WS.bowlOuterR + 0.36, 'rgba(242, 152, 126, 0.92)');
  stamp('2 · CUTTING BOARD', 0, WS.boardZ + WS.boardD / 2 + 0.46, 'rgba(244, 211, 140, 0.9)');
  stamp('3 · PREP TRAY', WS.trayX * m, WS.trayZ - WS.trayD / 2 - 0.24, 'rgba(146, 224, 178, 0.9)');
  stamp('4 · KNIFE REST · EDGE AWAY', WS.restX * m, WS.restZ + 0.48, 'rgba(232, 220, 200, 0.86)');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export interface WorkstationHandle {
  group: THREE.Group;
  scraper: THREE.Group;
  moistureDecal: THREE.Mesh;
  moistureMat: THREE.MeshPhysicalMaterial;
  textures: THREE.Texture[];
  materials: THREE.Material[];
}

export function buildWorkstation(leftHanded: boolean, juiceHex = '#d64532'): WorkstationHandle {
  const m = leftHanded ? -1 : 1;
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  // 1. Honed Limestone Countertop
  const counterTex = makeCounterTexture(leftHanded);
  textures.push(counterTex);
  const counterMat = new THREE.MeshStandardMaterial({ map: counterTex, roughness: 0.78, metalness: 0.02 });
  materials.push(counterMat);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(WS.counterW, 0.24, WS.counterD), counterMat);
  counter.position.set(0, WS.counterY - 0.12, 0);
  counter.receiveShadow = true;
  group.add(counter);

  // 2. Woven Damp Linen Chef Towel (beveled rounded slab + twill bumpMap)
  const linenMaps = makeLinenTwillMaps();
  linenMaps.map.repeat.set(4, 3);
  linenMaps.bumpMap.repeat.set(4, 3);
  textures.push(linenMaps.map, linenMaps.bumpMap);
  const towelMat = new THREE.MeshStandardMaterial({
    map: linenMaps.map,
    bumpMap: linenMaps.bumpMap,
    bumpScale: 0.026,
    roughness: 0.93,
    metalness: 0.0,
  });
  materials.push(towelMat);
  const towelGeo = new THREE.ExtrudeGeometry(roundedRectShape(WS.boardW + 0.36, WS.boardD + 0.36, 0.16), {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  towelGeo.rotateX(Math.PI / 2);
  const towel = new THREE.Mesh(towelGeo, towelMat);
  // Bottom sits flush at WS.counterY (-0.26), top sits flush at WS.towelTopY (-0.22)
  towel.position.set(0, WS.counterY + 0.032, WS.boardZ);
  towel.receiveShadow = true;
  group.add(towel);

  // 3. Sculpted Walnut Base + Beveled End-Grain Butcher Block (top surface strictly y = 0.0)
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.48, metalness: 0.06 });
  const mapleMaps = makeEndGrainMapleMaps();
  textures.push(mapleMaps.map, mapleMaps.bumpMap, mapleMaps.roughnessMap);
  const mapleTopMat = new THREE.MeshStandardMaterial({
    map: mapleMaps.map,
    bumpMap: mapleMaps.bumpMap,
    bumpScale: 0.022,
    roughnessMap: mapleMaps.roughnessMap,
    roughness: 0.72,
    metalness: 0.01,
  });
  const mapleSideMat = new THREE.MeshStandardMaterial({ color: '#d5b787', roughness: 0.68, metalness: 0.01 });
  materials.push(walnutMat, mapleTopMat, mapleSideMat);

  const walnutGeo = new THREE.ExtrudeGeometry(roundedRectShape(WS.boardW + 0.2, WS.boardD + 0.2, 0.18), {
    depth: 0.116,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  walnutGeo.rotateX(Math.PI / 2);
  const walnutBase = new THREE.Mesh(walnutGeo, walnutMat);
  // Bottom sits flush on towel top (-0.22), top sits flush at -0.076
  walnutBase.position.set(0, -0.09, WS.boardZ);
  walnutBase.castShadow = true;
  walnutBase.receiveShadow = true;
  group.add(walnutBase);

  // Beveled rounded maple slab + crisp UV-mapped top plate flush at y = 0.0 (zero micro-gap!)
  const mapleBodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(WS.boardW - 0.04, WS.boardD - 0.04, 0.14), {
    depth: 0.056,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  mapleBodyGeo.rotateX(Math.PI / 2);
  const mapleBody = new THREE.Mesh(mapleBodyGeo, mapleSideMat);
  // Bottom sits flush on walnut top (-0.076), top sits flush at y = 0.0
  mapleBody.position.set(0, -0.01, WS.boardZ);
  mapleBody.receiveShadow = true;
  group.add(mapleBody);

  const mapleSurface = new THREE.Mesh(new THREE.PlaneGeometry(WS.boardW - 0.08, WS.boardD - 0.08), mapleTopMat);
  mapleSurface.rotation.x = -Math.PI / 2;
  mapleSurface.position.set(0, WS.boardTopY + 0.0006, WS.boardZ);
  mapleSurface.receiveShadow = true;
  group.add(mapleSurface);

  // 4. Tactile Cut Moisture Sheen Decal (fades in during fresh cuts, wipes clean on Stage 7!)
  const moistTex = makeMoistureDecalTexture();
  textures.push(moistTex);
  const moistureMat = new THREE.MeshPhysicalMaterial({
    color: juiceHex,
    alphaMap: moistTex,
    transparent: true,
    opacity: 0.0,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  materials.push(moistureMat);
  const moistureDecal = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), moistureMat);
  moistureDecal.rotation.x = -Math.PI / 2;
  moistureDecal.position.set(0, 0.004, 0);
  moistureDecal.castShadow = false;
  moistureDecal.receiveShadow = false;
  group.add(moistureDecal);

  // 5. Artisan Speckled Stoneware SCRAP BOWL (foot ring + curved rim + terracotta glaze lip)
  const stonewareTex = makeStonewareGlazeTexture();
  textures.push(stonewareTex);
  const bowlMat = new THREE.MeshPhysicalMaterial({
    map: stonewareTex,
    roughness: 0.28,
    metalness: 0.0,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
  });
  const rimMat = new THREE.MeshPhysicalMaterial({ color: '#9c432b', roughness: 0.32, clearcoat: 0.42 });
  materials.push(bowlMat, rimMat);

  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.64, 0.0),
    new THREE.Vector2(0.68, 0.06),
    new THREE.Vector2(0.76, 0.1),
    new THREE.Vector2(0.95, 0.3),
    new THREE.Vector2(WS.bowlOuterR, 0.67),
    new THREE.Vector2(WS.bowlOuterR - 0.045, 0.72),
    new THREE.Vector2(WS.bowlInnerR + 0.055, 0.66),
    new THREE.Vector2(0.76, 0.16),
    new THREE.Vector2(0.0, 0.08),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 40), bowlMat);
  bowl.position.set(WS.bowlX * m, WS.counterY, WS.bowlZ);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);

  const bowlStripe = new THREE.Mesh(new THREE.TorusGeometry(WS.bowlOuterR - 0.025, 0.028, 12, 40), rimMat);
  bowlStripe.rotation.x = Math.PI / 2;
  bowlStripe.position.set(WS.bowlX * m, WS.bowlRimY, WS.bowlZ);
  group.add(bowlStripe);

  // 6. Flanged Brushed-Steel Gastro Hotel Pan (PREP TRAY) + Rolled Outer Lip + Parchment Liner
  const steelMaps = makeBrushedSteelMaps();
  textures.push(steelMaps.map, steelMaps.roughnessMap);
  const steelMat = new THREE.MeshStandardMaterial({
    map: steelMaps.map,
    roughnessMap: steelMaps.roughnessMap,
    roughness: 0.32,
    metalness: 0.88,
    envMapIntensity: 1.15,
  });
  const linerMat = new THREE.MeshStandardMaterial({ color: '#fbf5eb', roughness: 0.86, metalness: 0.0 });
  materials.push(steelMat, linerMat);

  const trayGrp = new THREE.Group();
  trayGrp.position.set(WS.trayX * m, WS.counterY, WS.trayZ);
  const floorH = WS.trayFloorY - WS.counterY;
  const wallH = WS.trayRimY - WS.counterY;

  const base = new THREE.Mesh(new THREE.BoxGeometry(WS.trayW, floorH, WS.trayD), steelMat);
  base.position.y = floorH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  trayGrp.add(base);

  const liner = new THREE.Mesh(new THREE.BoxGeometry(WS.trayW - 0.22, 0.008, WS.trayD - 0.22), linerMat);
  liner.position.y = floorH + 0.004;
  liner.receiveShadow = true;
  trayGrp.add(liner);

  const wSide = new THREE.BoxGeometry(WS.trayWall, wallH, WS.trayD);
  const wEnd = new THREE.BoxGeometry(WS.trayW, wallH, WS.trayWall);
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(wSide, steelMat);
    s.position.set(sx * (WS.trayW / 2 - WS.trayWall / 2), wallH / 2, 0);
    s.castShadow = true;
    trayGrp.add(s);
    // Rolled gastro-pan flange lip
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, WS.trayD + 0.16), steelMat);
    lip.position.set(sx * (WS.trayW / 2 + 0.02), wallH - 0.012, 0);
    trayGrp.add(lip);
  }
  for (const sz of [-1, 1]) {
    const e = new THREE.Mesh(wEnd, steelMat);
    e.position.set(0, wallH / 2, sz * (WS.trayD / 2 - WS.trayWall / 2));
    e.castShadow = true;
    trayGrp.add(e);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(WS.trayW + 0.16, 0.024, 0.16), steelMat);
    lip.position.set(0, wallH - 0.012, sz * (WS.trayD / 2 + 0.02));
    trayGrp.add(lip);
  }
  group.add(trayGrp);

  // 7. Sculpted Beveled Walnut Magnetic KNIFE REST + Brass Inlay
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae54', metalness: 0.86, roughness: 0.24, envMapIntensity: 1.15 });
  materials.push(brassMat);
  const restShape = roundedRectShape(WS.restW - 0.06, WS.restD - 0.04, 0.06);
  const restGeo = new THREE.ExtrudeGeometry(restShape, {
    depth: WS.restTopY - WS.counterY - 0.028,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  restGeo.rotateX(Math.PI / 2);
  const restBar = new THREE.Mesh(restGeo, walnutMat);
  restBar.position.set(WS.restX * m, WS.restTopY - 0.014, WS.restZ);
  restBar.castShadow = true;
  restBar.receiveShadow = true;
  group.add(restBar);

  const restStrip = new THREE.Mesh(new THREE.BoxGeometry(WS.restW - 0.2, 0.012, 0.05), brassMat);
  restStrip.position.set(WS.restX * m, WS.restTopY + 0.006, WS.restZ + 0.07);
  group.add(restStrip);

  // 8. Sculpted Etched Stainless-Steel BENCH SCRAPER + Walnut Grip & Brass Caps
  const scraperTex = makeScraperSteelTexture();
  textures.push(scraperTex);
  const scraperBladeMat = new THREE.MeshStandardMaterial({
    map: scraperTex,
    roughnessMap: steelMaps.roughnessMap,
    roughness: 0.28,
    metalness: 0.88,
    envMapIntensity: 1.15,
  });
  materials.push(scraperBladeMat);
  const scraper = new THREE.Group();
  const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.42, 0.9), scraperBladeMat);
  sBlade.position.y = 0.21;
  sBlade.castShadow = true;
  scraper.add(sBlade);
  const sGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.94, 16), walnutMat);
  sGrip.rotation.x = Math.PI / 2;
  sGrip.position.y = 0.44;
  sGrip.castShadow = true;
  scraper.add(sGrip);
  for (const sz of [-0.47, 0.47]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.022, 16), brassMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0, 0.44, sz);
    scraper.add(cap);
  }
  group.add(scraper);

  return { group, scraper, moistureDecal, moistureMat, textures, materials };
}
