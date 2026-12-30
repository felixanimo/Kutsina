import * as THREE from 'three';
import { buildWedgeFlatQuat, easeOut, lerp, smooth, type Vec3 } from './builders';
import type { Produce3DKind } from './types';

export const WEDGE_REST_SLOTS = [
  // Left half wedges (3, 4, 5) stay strictly on -X (zero crossing)
  { wi: 3, x: -1.72, z: -0.24, yaw: -0.24 },
  { wi: 4, x: -1.08, z: 0.62, yaw: -0.08 },
  { wi: 5, x: -0.46, z: -0.2, yaw: 0.05 },
  // Right half wedges (2, 1, 0) stay strictly on +X
  { wi: 2, x: 0.46, z: -0.2, yaw: -0.05 },
  { wi: 1, x: 1.08, z: 0.62, yaw: 0.08 },
  { wi: 0, x: 1.72, z: -0.24, yaw: 0.24 },
];

export const CARROT_STOPS = [-1.05, -0.7, -0.35, 0.0, 0.35, 0.7, 1.05];
export const CARROT_SLOPES = [0, 0.46, -0.42, 0.46, -0.42, 0.46, 0];
export const CARROT_FLOOR = -0.18;
export const DAIKON_STOPS = [-1.08, -0.72, -0.36, 0.0, 0.36, 0.72, 1.08];

export interface CutSceneRig {
  kind: Produce3DKind;
  knife: THREE.Group;
  knifeParkY: number;
  guideLine: THREE.Mesh;
  safetyGroup: THREE.Group;
  safetyRingMat: THREE.MeshBasicMaterial;
  safetyArchMat: THREE.MeshBasicMaterial;
  halfRightGrp: THREE.Group | null;
  halfLeftGrp: THREE.Group | null;
  wedges: THREE.Group[];
  restQuats: THREE.Quaternion[];
  restYs: number[];
  calyxOrTip: THREE.Group | null;
  calyxRestY: number;
  onionPeel: THREE.Group | null;
  carrotRootGrp: THREE.Group | null;
  carrotChunks: THREE.Group[];
  carrotRestY: number[];
  carrotCrown: THREE.Mesh | null;
  carrotTip: THREE.Mesh | null;
  carrotShave: THREE.Group | null;
  daikonFront: THREE.Group[];
  daikonFrontRestY: number[];
  daikonFlatMoonY: number[];
  daikonBackL: THREE.Group | null;
  daikonBackR: THREE.Group | null;
  daikonReserveY: number;
  daikonCrown: THREE.Mesh | null;
  daikonTail: THREE.Mesh | null;
}

const tmpQ = new THREE.Quaternion();

export function applyStagePose(rig: CutSceneRig, stage: number, t: number, sp: number, mirror: number): void {
  const scrapX = -2.42 * mirror;
  const scrapZ = -1.46;
  const parkX = 2.8 * mirror;
  const parkZ = -0.08;
  const parkRotZ = mirror * (Math.PI / 2); // Spine inward, sharp edge strictly outward away!

  const parkKnife = (blend: number, fromPos: Vec3, fromEuler: Vec3) => {
    const b = easeOut(blend);
    rig.knife.position.set(
      lerp(fromPos.x, parkX, b),
      lerp(fromPos.y, rig.knifeParkY, b) + Math.sin(b * Math.PI) * 0.44,
      lerp(fromPos.z, parkZ, b),
    );
    rig.knife.rotation.set(lerp(fromEuler.x, 0, b), lerp(fromEuler.y, 0, b), lerp(fromEuler.z, parkRotZ, b));
  };

  const setReticle = (visible: boolean, x: number, z: number, showArch: boolean, color: string) => {
    rig.safetyGroup.visible = visible;
    rig.safetyGroup.position.set(x, 0, z);
    rig.safetyArchMat.visible = showArch;
    rig.safetyRingMat.color.set(color);
    rig.safetyArchMat.color.set(color);
  };

  if ((rig.kind === 'tomato' || rig.kind === 'onion') && rig.halfRightGrp && rig.halfLeftGrp) {
    const halfY = 0.04;
    const halfX = 1.02 * Math.max(0.75, sp);
    const resetLocal = () => {
      for (let i = 0; i < 6; i++) {
        rig.wedges[i].position.set(0, 0, 0);
        rig.wedges[i].rotation.set(0, 0, 0);
      }
    };

    if (stage === 0) {
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0);
      resetLocal();
      if (rig.onionPeel) { rig.onionPeel.position.set(0, 0.54, 0); rig.onionPeel.rotation.set(0, 0, 0); }
      const g = easeOut((t - 0.52) / 0.46);
      if (rig.calyxOrTip) {
        const y0 = rig.kind === 'tomato' ? 1.16 : 1.0;
        rig.calyxOrTip.position.set(lerp(0, scrapX, g), lerp(y0, rig.calyxRestY, g) + Math.sin(g * Math.PI) * 0.52, lerp(0, scrapZ, g));
        rig.calyxOrTip.rotation.set(lerp(0, 1.12, g), lerp(0, 0.65 * mirror, g), 0);
      }
      const dip = Math.sin(smooth(t / 0.58) * Math.PI);
      rig.knife.position.set(lerp(0.62 * mirror, -0.18 * mirror, smooth(t / 0.56)), lerp(2.05, 1.15, dip), lerp(0.3, -0.05, smooth(t / 0.56)));
      rig.knife.rotation.set(0.55, mirror * 0.4, mirror * -0.24);
      rig.guideLine.visible = true; rig.guideLine.position.set(0, 1.16, 0); rig.guideLine.rotation.set(0, 0, Math.PI / 2); rig.guideLine.scale.set(1, 1, 0.34);
      setReticle(true, 0, 0, false, '#f5b77b');
    } else if (stage === 1) {
      if (rig.calyxOrTip) { rig.calyxOrTip.position.set(scrapX, rig.calyxRestY, scrapZ); rig.calyxOrTip.rotation.set(1.12, 0.65 * mirror, 0); }
      if (rig.onionPeel) { rig.onionPeel.position.set(0, 0.54, 0); rig.onionPeel.rotation.set(0, 0, 0); }
      resetLocal();
      const descend = smooth(t / 0.42);
      const draw = smooth((t - 0.2) / 0.42);
      const part = easeOut((t - 0.48) / 0.48);
      const sep = 0.54 * sp * part;
      rig.halfRightGrp.position.set(sep, 0, 0); rig.halfRightGrp.rotation.set(0, -0.14 * part, 0);
      rig.halfLeftGrp.position.set(-sep, 0, 0); rig.halfLeftGrp.rotation.set(0, 0.14 * part, 0);
      rig.knife.position.set(0, lerp(2.15, 0.12, descend) + smooth((t - 0.72) / 0.28) * 1.4, lerp(-0.42, 0.34, draw));
      rig.knife.rotation.set(lerp(-0.18, 0.04, draw), 0, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.96);
      setReticle(true, 0, 0, true, '#f4d38c');
    } else if (stage === 2) {
      if (rig.calyxOrTip) rig.calyxOrTip.position.set(scrapX, rig.calyxRestY, scrapZ);
      resetLocal();
      const flip = easeOut(t / 0.75);
      rig.halfRightGrp.position.set(lerp(0.54 * sp, halfX, flip), lerp(0, halfY, flip) + Math.sin(flip * Math.PI) * 0.36, 0);
      rig.halfRightGrp.rotation.set(0, lerp(-0.14, 0, flip), lerp(0, Math.PI / 2, flip));
      rig.halfLeftGrp.position.set(lerp(-0.54 * sp, -halfX, flip), lerp(0, halfY, flip) + Math.sin(flip * Math.PI) * 0.36, 0);
      rig.halfLeftGrp.rotation.set(0, lerp(0.14, 0, flip), lerp(0, -Math.PI / 2, flip));
      if (rig.onionPeel) {
        const pg = easeOut((t - 0.36) / 0.6);
        rig.onionPeel.position.set(lerp(0.45, scrapX + 0.18 * mirror, pg), lerp(0.54, 0.16, pg) + Math.sin(pg * Math.PI) * 0.65, lerp(0, scrapZ + 0.24, pg));
        rig.onionPeel.rotation.set(pg * 1.4, pg * 1.1, pg * 0.4);
      }
      parkKnife(Math.min(1, t * 1.25), { x: 0.9 * mirror, y: 1.45, z: 0.2 }, { x: 0, y: 0, z: 0 });
      rig.guideLine.visible = false;
      setReticle(true, halfX, 0, false, '#f5b77b');
    } else if (stage === 3) {
      if (rig.calyxOrTip) rig.calyxOrTip.position.set(scrapX, rig.calyxRestY, scrapZ);
      if (rig.onionPeel) rig.onionPeel.position.set(scrapX + 0.18 * mirror, 0.16, scrapZ + 0.24);
      rig.halfLeftGrp.position.set(-halfX, halfY, 0); rig.halfLeftGrp.rotation.set(0, 0, -Math.PI / 2);
      rig.halfRightGrp.position.set(halfX, halfY, 0); rig.halfRightGrp.rotation.set(0, 0, Math.PI / 2);
      for (let i = 3; i < 6; i++) { rig.wedges[i].position.set(0, 0, 0); rig.wedges[i].rotation.set(0, 0, 0); }
      const c1 = easeOut((t - 0.22) / 0.26);
      const c2 = easeOut((t - 0.68) / 0.28);
      rig.wedges[0].position.set(0, 0, 0.28 * c1 * sp); rig.wedges[0].rotation.set(0, 0, 0);
      rig.wedges[1].position.set(0, 0, 0); rig.wedges[1].rotation.set(0, 0, 0);
      rig.wedges[2].position.set(0, 0, -0.28 * c2 * sp); rig.wedges[2].rotation.set(0, 0, 0);
      const inFirst = t < 0.5;
      const st = inFirst ? smooth(t / 0.44) : smooth((t - 0.5) / 0.44);
      rig.knife.position.set(halfX + lerp(0.22, -0.22, st), lerp(1.75, 0.26, Math.sin(st * Math.PI)), inFirst ? 0.12 : -0.12);
      rig.knife.rotation.set(inFirst ? Math.PI / 6 : -Math.PI / 6, Math.PI / 2, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(halfX, 0.012, inFirst ? 0.16 : -0.16); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.58);
      setReticle(true, halfX, 0, true, '#7dd3a2');
    } else if (stage === 4) {
      if (rig.calyxOrTip) rig.calyxOrTip.position.set(scrapX, rig.calyxRestY, scrapZ);
      if (rig.onionPeel) rig.onionPeel.position.set(scrapX + 0.18 * mirror, 0.16, scrapZ + 0.24);
      rig.halfRightGrp.position.set(halfX, halfY, 0); rig.halfRightGrp.rotation.set(0, 0, Math.PI / 2);
      rig.wedges[0].position.set(0, 0, 0.28 * sp); rig.wedges[0].rotation.set(0, 0, 0);
      rig.wedges[1].position.set(0, 0, 0); rig.wedges[1].rotation.set(0, 0, 0);
      rig.wedges[2].position.set(0, 0, -0.28 * sp); rig.wedges[2].rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(-halfX, halfY, 0); rig.halfLeftGrp.rotation.set(0, 0, -Math.PI / 2);
      const c1 = easeOut((t - 0.22) / 0.26);
      const c2 = easeOut((t - 0.68) / 0.28);
      rig.wedges[3].position.set(0, 0, -0.28 * c1 * sp); rig.wedges[3].rotation.set(0, 0, 0);
      rig.wedges[4].position.set(0, 0, 0); rig.wedges[4].rotation.set(0, 0, 0);
      rig.wedges[5].position.set(0, 0, 0.28 * c2 * sp); rig.wedges[5].rotation.set(0, 0, 0);
      const inFirst = t < 0.5;
      const st = inFirst ? smooth(t / 0.44) : smooth((t - 0.5) / 0.44);
      rig.knife.position.set(-halfX + lerp(0.22, -0.22, st), lerp(1.75, 0.26, Math.sin(st * Math.PI)), inFirst ? -0.12 : 0.12);
      rig.knife.rotation.set(inFirst ? -Math.PI / 6 : Math.PI / 6, Math.PI / 2, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(-halfX, 0.012, inFirst ? -0.16 : 0.16); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.58);
      setReticle(true, -halfX, 0, true, '#7dd3a2');
    } else {
      if (rig.calyxOrTip) rig.calyxOrTip.position.set(scrapX, rig.calyxRestY, scrapZ);
      if (rig.onionPeel) rig.onionPeel.position.set(scrapX + 0.18 * mirror, 0.16, scrapZ + 0.24);
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0);
      const sort = easeOut(t);
      for (const slot of WEDGE_REST_SLOTS) {
        const w = rig.wedges[slot.wi];
        const isR = slot.wi < 3;
        const startX = isR ? halfX : -halfX;
        const startZ = slot.wi === 0 || slot.wi === 5 ? 0.28 : slot.wi === 2 || slot.wi === 3 ? -0.28 : 0;
        w.position.set(lerp(startX, slot.x * mirror, sort), lerp(0.18, rig.restYs[slot.wi], sort) + Math.sin(sort * Math.PI) * 0.26, lerp(startZ, slot.z, sort));
        tmpQ.setFromEuler(new THREE.Euler(0, 0, isR ? Math.PI / 2 : -Math.PI / 2));
        w.quaternion.slerpQuaternions(tmpQ, rig.restQuats[slot.wi], sort);
      }
      parkKnife(sort, { x: -0.6 * mirror, y: 1.4, z: 0.1 }, { x: 0, y: Math.PI / 2, z: 0 });
      rig.guideLine.visible = false;
      setReticle(false, 0, 0, false, '#7dd3a2');
    }
    return;
  }

  if (rig.kind === 'carrot' && rig.carrotRootGrp && rig.carrotCrown && rig.carrotTip && rig.carrotShave) {
    const baseY = 0.36;
    const flatY = -CARROT_FLOOR;
    const cxAt = (i: number) => (rig.carrotChunks[i].userData.cx as number) ?? 0;

    if (stage === 0) {
      rig.carrotRootGrp.position.set(0, baseY, 0);
      rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      const tr = easeOut((t - 0.45) / 0.5);
      rig.carrotCrown.position.set(lerp(-1.12, scrapX - 0.16, tr), lerp(baseY, 0.14, tr) + Math.sin(tr * Math.PI) * 0.4, lerp(0, scrapZ, tr));
      rig.carrotTip.position.set(lerp(1.18, scrapX + 0.18, tr), lerp(baseY, 0.12, tr) + Math.sin(tr * Math.PI) * 0.44, lerp(0, scrapZ + 0.12, tr));
      rig.carrotShave.position.set(0, baseY + CARROT_FLOOR - 0.02, 0);
      const st = smooth(t / 0.5);
      rig.knife.position.set(lerp(-1.05, 1.05, st), lerp(1.5, 0.38, Math.sin(st * Math.PI)), 0);
      rig.knife.rotation.set(0.04, 0, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(-1.05, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.45);
      setReticle(true, 0.25, 0, false, '#7dd3a2');
    } else if (stage === 1) {
      rig.carrotCrown.position.set(scrapX - 0.16, 0.14, scrapZ);
      rig.carrotTip.position.set(scrapX + 0.18, 0.12, scrapZ + 0.12);
      const sh = easeOut((t - 0.35) / 0.6);
      rig.carrotRootGrp.position.set(0, lerp(baseY, flatY, sh), 0);
      rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      rig.carrotShave.position.set(lerp(0, scrapX, sh), lerp(0.06, 0.03, sh) + Math.sin(sh * Math.PI) * 0.28, lerp(0, scrapZ - 0.18, sh));
      rig.knife.position.set(lerp(1.05, -0.95, smooth(t / 0.52)), 0.16, 0.16);
      rig.knife.rotation.set(0, 0, -Math.PI / 2 + 0.06);
      rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0.18); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.9);
      setReticle(true, 0, -0.1, false, '#f5b77b');
    } else if (stage >= 2 && stage <= 4) {
      rig.carrotCrown.position.set(scrapX - 0.16, 0.14, scrapZ);
      rig.carrotTip.position.set(scrapX + 0.18, 0.12, scrapZ + 0.12);
      rig.carrotShave.position.set(scrapX, 0.03, scrapZ - 0.18);
      rig.carrotRootGrp.position.set(0, flatY, 0);
      const pairStart = stage === 2 ? 0 : stage === 3 ? 2 : 4;
      const activeCut = t < 0.5 ? pairStart : pairStart + 1;
      for (let i = 0; i < 6; i++) {
        const sep = i < pairStart ? 1 : i === pairStart && t > 0.25 ? easeOut((t - 0.25) / 0.25) : i === pairStart + 1 && t > 0.72 ? easeOut((t - 0.72) / 0.25) : 0;
        rig.carrotChunks[i].position.set(cxAt(i) + (i - 2.5) * 0.14 * sep * sp, 0, sep * (i % 2 === 0 ? 0.08 : -0.08));
        rig.carrotChunks[i].rotation.set(stage === 3 && i >= 2 ? 0.2 : 0, 0, 0);
      }
      const cutX = CARROT_STOPS[Math.min(5, activeCut + 1)];
      const slope = CARROT_SLOPES[Math.min(5, activeCut + 1)];
      const st = t < 0.5 ? smooth(t / 0.44) : smooth((t - 0.5) / 0.44);
      rig.knife.position.set(cutX, lerp(1.65, 0.26, Math.sin(st * Math.PI)), lerp(-0.22, 0.22, st));
      rig.knife.rotation.set(0.04, Math.atan(slope), 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, Math.atan(slope), 0); rig.guideLine.scale.set(1, 1, 0.45);
      setReticle(true, Math.max(-0.9, cutX - 0.42), 0, true, '#7dd3a2');
    } else {
      rig.carrotCrown.position.set(scrapX - 0.16, 0.14, scrapZ);
      rig.carrotTip.position.set(scrapX + 0.18, 0.12, scrapZ + 0.12);
      rig.carrotShave.position.set(scrapX, 0.03, scrapZ - 0.18);
      rig.carrotRootGrp.position.set(0, 0, 0);
      const sort = easeOut(t);
      const spots = [
        { x: -1.42, z: -0.34, ry: 0.2 }, { x: -0.22, z: -0.34, ry: 0.08 }, { x: 0.98, z: -0.34, ry: -0.14 },
        { x: -1.24, z: 0.58, ry: 0.16 }, { x: -0.04, z: 0.58, ry: -0.04 }, { x: 1.16, z: 0.58, ry: -0.18 },
      ];
      spots.forEach((p, i) => {
        const ch = rig.carrotChunks[i];
        ch.position.set(lerp(cxAt(i), p.x * mirror, sort), lerp(flatY, rig.carrotRestY[i], sort) + Math.sin(sort * Math.PI) * 0.22, lerp(0, p.z, sort));
        ch.rotation.set(0, lerp(0, p.ry, sort), 0);
      });
      parkKnife(sort, { x: 0.85 * mirror, y: 1.3, z: 0.1 }, { x: 0, y: 0.45, z: 0 });
      rig.guideLine.visible = false;
      setReticle(false, 0, 0, false, '#7dd3a2');
    }
    return;
  }

  if (rig.kind === 'daikon' && rig.daikonBackL && rig.daikonBackR && rig.daikonCrown && rig.daikonTail) {
    const cylY = 0.36;
    const cxAt = (obj: THREE.Object3D) => (obj.userData.cx as number) ?? 0;

    if (stage === 0) {
      rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL), cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR), cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
      const tr = easeOut((t - 0.45) / 0.5);
      rig.daikonCrown.position.set(lerp(-1.14, scrapX - 0.16, tr), lerp(cylY, 0.18, tr) + Math.sin(tr * Math.PI) * 0.4, lerp(0, scrapZ, tr));
      rig.daikonTail.position.set(lerp(1.14, scrapX + 0.2, tr), lerp(cylY, 0.18, tr) + Math.sin(tr * Math.PI) * 0.45, lerp(0, scrapZ + 0.15, tr));
      const st = smooth(t / 0.5);
      rig.knife.position.set(lerp(-1.1, 1.1, st), lerp(1.55, 0.4, Math.sin(st * Math.PI)), 0);
      rig.knife.rotation.set(0.05, 0, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(-1.08, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.48);
      setReticle(true, 0, 0, false, '#7dd3a2');
    } else if (stage === 1) {
      rig.daikonCrown.position.set(scrapX - 0.16, 0.18, scrapZ);
      rig.daikonTail.position.set(scrapX + 0.2, 0.18, scrapZ + 0.15);
      const part = easeOut((t - 0.45) / 0.52);
      const dx = 0.24 * sp * part;
      rig.daikonFront.forEach((s, i) => { s.position.set(cxAt(s) + (i < 3 ? -dx : dx), cylY, 0); s.rotation.set(0, 0, 0); });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - dx, cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + dx, cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
      const st = smooth(t / 0.52);
      rig.knife.position.set(0, lerp(2.0, 0.2, Math.sin(st * Math.PI)), lerp(-0.24, 0.2, st));
      rig.knife.rotation.set(0, 0, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.72);
      setReticle(true, -0.5, 0, true, '#f4d38c');
    } else if (stage === 2) {
      rig.daikonCrown.position.set(scrapX - 0.16, 0.18, scrapZ);
      rig.daikonTail.position.set(scrapX + 0.2, 0.18, scrapZ + 0.15);
      const fl = easeOut(t);
      rig.daikonFront.forEach((s, i) => {
        s.position.set(cxAt(s) + (i < 3 ? -0.28 : 0.28), lerp(cylY, rig.daikonFrontRestY[i], fl), lerp(0, 0.42, fl));
        s.rotation.set(lerp(0, -Math.PI / 2, fl), 0, 0);
      });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - 0.28, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -0.96, fl));
      rig.daikonBackL.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + 0.28, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -0.96, fl));
      rig.daikonBackR.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
      parkKnife(Math.min(1, t * 1.25), { x: 0.7 * mirror, y: 1.5, z: 0.1 }, { x: 0, y: 0, z: 0 });
      rig.guideLine.visible = false;
      setReticle(true, 0.65, 0.42, true, '#f4d38c');
    } else if (stage === 3 || stage === 4) {
      rig.daikonCrown.position.set(scrapX - 0.16, 0.18, scrapZ);
      rig.daikonTail.position.set(scrapX + 0.2, 0.18, scrapZ + 0.15);
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - 0.28, rig.daikonReserveY, -0.96); rig.daikonBackL.rotation.set(Math.PI / 2, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + 0.28, rig.daikonReserveY, -0.96); rig.daikonBackR.rotation.set(Math.PI / 2, 0, 0);
      const cuttingRight = stage === 3;
      const idx = Math.min(2, Math.floor(t * 3));
      const localT = (t * 3) % 1;
      rig.daikonFront.forEach((s, i) => {
        const isR = i >= 3;
        let sep = 0;
        if (!cuttingRight && isR) sep = 1;
        if (cuttingRight && isR && i - 3 <= idx) sep = i - 3 < idx ? 1 : easeOut((localT - 0.45) / 0.5);
        if (!cuttingRight && !isR && i <= idx) sep = i < idx ? 1 : easeOut((localT - 0.45) / 0.5);
        s.position.set(cxAt(s) + (isR ? 0.28 : -0.28) + (isR ? (i - 3) * 0.16 : (i - 2) * 0.16) * sep * sp, rig.daikonFrontRestY[i], 0.42);
        s.rotation.set(-Math.PI / 2, 0, 0);
      });
      const cutX = DAIKON_STOPS[cuttingRight ? 3 + idx : idx] + (cuttingRight ? 0.28 : -0.28);
      rig.knife.position.set(cutX, lerp(1.6, 0.28, Math.sin(smooth(localT) * Math.PI)), 0.42);
      rig.knife.rotation.set(0.02, 0, 0);
      rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0.42); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.42);
      setReticle(true, cutX + (cuttingRight ? -0.32 : 0.32), 0.42, true, '#7dd3a2');
    } else {
      rig.daikonCrown.position.set(scrapX - 0.16, 0.18, scrapZ);
      rig.daikonTail.position.set(scrapX + 0.2, 0.18, scrapZ + 0.15);
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - 0.28, rig.daikonReserveY, -1.04); rig.daikonBackL.rotation.set(Math.PI / 2, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + 0.28, rig.daikonReserveY, -1.04); rig.daikonBackR.rotation.set(Math.PI / 2, 0, 0);
      const sort = easeOut(t);
      const spots = [
        { x: -1.48, z: -0.02 }, { x: -0.68, z: 0.52 }, { x: -0.06, z: -0.02 },
        { x: 0.56, z: 0.52 }, { x: 1.18, z: -0.02 }, { x: 1.72, z: 0.52 },
      ];
      spots.forEach((p, i) => {
        const s = rig.daikonFront[i];
        s.position.set(
          lerp(cxAt(s) + (i < 3 ? -0.28 : 0.28), p.x * mirror, sort),
          lerp(rig.daikonFrontRestY[i], rig.daikonFlatMoonY[i], sort) + Math.sin(sort * Math.PI) * 0.2,
          lerp(0.42, p.z, sort),
        );
        s.rotation.set(lerp(-Math.PI / 2, 0, sort), 0, lerp(0, Math.PI / 2, sort));
      });
      parkKnife(sort, { x: -0.65 * mirror, y: 1.35, z: 0.25 }, { x: 0, y: 0, z: 0 });
      rig.guideLine.visible = false;
      setReticle(false, 0, 0, false, '#7dd3a2');
    }
  }
}

export { buildWedgeFlatQuat };
