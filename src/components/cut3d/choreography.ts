import * as THREE from 'three';
import { buildWedgeFlatQuat, easeOut, lerp, smooth, type Vec3 } from './builders';
import { arcOverRim, WS } from './workstation';
import {
  BIAS_SLOPE,
  buildKnifeParkQuat,
  CARROT_FLOOR,
  CARROT_SLOPES,
  CARROT_STOPS,
  culinaryStroke,
  DAIKON_STOPS,
  GATHER_SLOTS,
  setKnifeVertical,
  TRAY_SLOTS,
  type CenterOffset,
  type CutSceneRig,
} from './choreographyTypes';

const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3();

export function applyStagePose(rig: CutSceneRig, stage: number, t: number, sp: number, mirror: number): void {
  const bowlX = WS.bowlX * mirror;
  const bowlZ = WS.bowlZ;
  const bowlArcY = WS.bowlRimY + 0.68;
  const trayX = WS.trayX * mirror;
  const trayZ = WS.trayZ;
  const trayArcY = WS.trayRimY + 0.64;
  const restX = (WS.restX - 0.14) * mirror;
  const restZ = WS.restZ;
  const bladeFloorY = rig.bladeMinOffset + 0.02;

  if (rig.moistureMat) {
    rig.moistureMat.opacity =
      stage <= 1 ? 0.0
      : stage === 2 ? smooth((t - 0.25) / 0.5) * 0.22
      : stage === 3 ? lerp(0.22, 0.34, t)
      : stage === 4 ? lerp(0.34, 0.42, t)
      : stage === 5 ? lerp(0.42, 0.26, t)
      : stage === 6 ? lerp(0.26, 0.12, t)
      : lerp(0.12, 0.0, easeOut(t));
  }

  const parkKnifeStatic = () => {
    rig.knife.position.set(restX, rig.knifeParkY, restZ);
    rig.knife.quaternion.copy(rig.knifeParkQuat);
  };
  const transitionKnifeToRest = (u: number, fromPos: Vec3, fromEuler: Vec3, order: THREE.EulerOrder = 'YXZ') => {
    const b = easeOut(u);
    const p = arcOverRim(fromPos, { x: restX, y: rig.knifeParkY, z: restZ }, 1.15, b);
    rig.knife.position.set(p.x, p.y, p.z);
    tmpQ.setFromEuler(tmpE.set(fromEuler.x, fromEuler.y, fromEuler.z, order));
    rig.knife.quaternion.slerpQuaternions(tmpQ, rig.knifeParkQuat, b);
  };
  const transitionKnifeFromRest = (u: number, toPos: Vec3, toYawY: number, toPitchX = 0) => {
    const b = smooth(u);
    const p = arcOverRim({ x: restX, y: rig.knifeParkY, z: restZ }, toPos, 1.35, b);
    rig.knife.position.set(p.x, p.y, p.z);
    tmpQ.setFromEuler(tmpE.set(toPitchX, toYawY, 0, 'YXZ'));
    rig.knife.quaternion.slerpQuaternions(rig.knifeParkQuat, tmpQ, b);
  };
  const parkScraperIdle = () => {
    rig.scraper.position.set(WS.scraperParkX, WS.counterY, WS.scraperParkZ);
    rig.scraper.rotation.set(0, Math.PI / 2, 0);
  };
  const setReticle = (visible: boolean, x: number, z: number, showArch: boolean, color: string) => {
    rig.safetyGroup.visible = visible;
    rig.safetyGroup.position.set(x, 0, z);
    rig.safetyArchMat.visible = showArch;
    rig.safetyRingMat.color.set(color);
    rig.safetyArchMat.color.set(color);
    const pulse = 1 + Math.sin(t * Math.PI * 2) * 0.035;
    rig.safetyGroup.scale.set(pulse, 1, pulse);
  };

  const isBlockMode =
    rig.cutMode === 'plank-stick' ||
    rig.cutMode === 'dice-grid' ||
    rig.cutMode === 'cheek-cube' ||
    rig.cutMode === 'hasselback';

  if (isBlockMode) {
    if (rig.cutMode === 'hasselback' && rig.hasselBase && rig.hasselChopF && rig.hasselChopB) {
      const fins = rig.blockPieces; // 6 fins parented inside rig.hasselBase
      const setFan = (cutsDone: number[]) => {
        for (let i = 0; i < fins.length; i++) {
          const leftCut = i > 0 ? cutsDone[i - 1] : 0;
          const rightCut = i < 5 ? cutsDone[i] : 0;
          const opened = Math.max(leftCut, rightCut);
          fins[i].position.set(-0.75 + i * 0.3, 0.18, 0);
          fins[i].rotation.set(0, 0, -(i - 2.5) * 0.085 * sp * opened);
        }
      };
      const allOpen = [1, 1, 1, 1, 1];
      const stopFloorY = bladeFloorY + 0.16;

      if (stage === 0) {
        rig.hasselBase.position.set(0, 0, 0); rig.hasselBase.rotation.set(0, 0, 0);
        setFan([0, 0, 0, 0, 0]);
        rig.hasselChopF.position.set(0, 0.06, 1.42); rig.hasselChopB.position.set(0, 0.06, -1.42);
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
      } else if (stage === 1) {
        rig.hasselBase.position.set(0, 0, 0); rig.hasselBase.rotation.set(0, 0, 0);
        setFan([0, 0, 0, 0, 0]);
        const slide = easeOut(t);
        rig.hasselChopF.position.set(0, 0.06, lerp(1.42, 0.56, slide));
        rig.hasselChopB.position.set(0, 0.06, lerp(-1.42, -0.56, slide));
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#f5b77b');
      } else if (stage === 2) {
        rig.hasselBase.position.set(0, 0, 0); rig.hasselBase.rotation.set(0, 0, 0);
        setFan([0, 0, 0, 0, 0]);
        rig.hasselChopF.position.set(0, 0.06, 0.56); rig.hasselChopB.position.set(0, 0.06, -0.56);
        transitionKnifeFromRest(t, { x: 0.6, y: 1.5, z: 0 }, 0);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0.6, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.44);
        setReticle(true, -0.42, 0, true, '#f4d38c');
      } else if (stage === 3 || stage === 4) {
        rig.hasselBase.position.set(0, 0, 0); rig.hasselBase.rotation.set(0, 0, 0);
        rig.hasselChopF.position.set(0, 0.06, 0.56); rig.hasselChopB.position.set(0, 0.06, -0.56);
        const seamXs = [-0.6, -0.3, 0.0, 0.3, 0.6];
        const seq = stage === 3 ? [4, 3, 2] : [1, 0];
        const localIdx = Math.min(seq.length - 1, Math.floor(t * seq.length));
        const u = t >= 1 ? 1 : (t * seq.length) % 1;
        const cuts = [0, 0, 0, 0, 0];
        if (stage === 4) { cuts[4] = 1; cuts[3] = 1; cuts[2] = 1; }
        for (let k = 0; k < localIdx; k++) cuts[seq[k]] = 1;
        const activeSeam = seq[localIdx];
        cuts[activeSeam] = easeOut((u - 0.5) / 0.46);
        setFan(cuts);
        const cutX = seamXs[activeSeam];
        const sk = culinaryStroke(u);
        setKnifeVertical(rig.knife, cutX, lerp(1.55, stopFloorY, sk.depth), sk.draw * 0.45, 0, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.44);
        setReticle(true, Math.max(-0.92, cutX - 0.46), 0, true, '#7dd3a2');
      } else if (stage === 5) {
        rig.hasselBase.position.set(0, 0, 0); rig.hasselBase.rotation.set(0, 0, 0);
        setFan(allOpen);
        const clr = easeOut((t - 0.2) / 0.72);
        rig.hasselChopF.position.set(0, 0.06, lerp(0.56, 1.42, clr));
        rig.hasselChopB.position.set(0, 0.06, lerp(-0.56, -1.42, clr));
        transitionKnifeToRest(Math.min(1, t * 1.45), { x: -0.6, y: 1.45, z: 0 }, { x: 0, y: 0, z: 0 });
        rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, clr), lerp(WS.counterY, 0, Math.min(1, clr * 2.2)), lerp(WS.scraperParkZ, 0, clr));
        rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, clr * 2)), 0);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
      } else if (stage === 6) {
        setFan(allOpen);
        rig.hasselChopF.position.set(0, 0.06, 1.42); rig.hasselChopB.position.set(0, 0.06, -1.42);
        parkKnifeStatic();
        const u = easeOut(t);
        const p = arcOverRim({ x: 0, y: 0, z: 0 }, { x: trayX, y: WS.trayFloorY, z: trayZ }, trayArcY, u);
        rig.hasselBase.position.set(p.x, p.y, p.z); rig.hasselBase.rotation.set(0, 0, 0);
        const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0 }, trayArcY + 0.1, u);
        rig.scraper.position.set(spP.x, spP.y, spP.z);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
      } else {
        setFan(allOpen);
        rig.hasselBase.position.set(trayX, WS.trayFloorY, trayZ); rig.hasselBase.rotation.set(0, 0, 0);
        rig.hasselChopF.position.set(0, 0.06, 1.42); rig.hasselChopB.position.set(0, 0.06, -1.42);
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
      }
      return;
    }

    if (rig.cutMode === 'plank-stick' && rig.blockPieces.length === 6) {
      // 6 batons (indices 0..2 bottom plank, 3..5 top plank; each 1.32 x 0.22 x 0.22)
      const pieces = rig.blockPieces;
      const scrapsBowl = () => {
        if (rig.blockScrapA) rig.blockScrapA.position.set(bowlX - 0.22 * mirror, rig.blockScrapABowlY, bowlZ);
        if (rig.blockScrapB) rig.blockScrapB.position.set(bowlX + 0.22 * mirror, rig.blockScrapBBowlY, bowlZ + 0.16);
      };
      const packedPos = (i: number): Vec3 => ({ x: 0, y: i < 3 ? 0.11 : 0.33, z: ((i % 3) - 1) * 0.22 });
      const plankPos = (i: number, spreadZ: number): Vec3 => {
        const baseZ = i < 3 ? 0.56 : -0.56;
        const stickOff = ((i % 3) - 1) * (0.22 + spreadZ);
        return { x: 0, y: 0.11, z: baseZ + stickOff };
      };
      const gPos = (i: number): Vec3 => {
        const col = i % 2; const row = Math.floor(i / 2);
        return { x: (col === 0 ? 0.36 : 1.88) * mirror + rig.blockBoardOff[i].ox, y: rig.blockBoardOff[i].oy, z: (row - 1) * 0.78 + rig.blockBoardOff[i].oz };
      };
      const tPos = (i: number): Vec3 => {
        const col = i % 2; const row = Math.floor(i / 2);
        return { x: trayX + (col === 0 ? -0.78 : 0.78) * mirror + rig.blockTrayOff[i].ox, y: rig.blockTrayOff[i].oy, z: trayZ + (row - 1) * 0.92 + rig.blockTrayOff[i].oz };
      };
      if (stage === 0) {
        pieces.forEach((p, i) => { const v = packedPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        if (rig.blockScrapA) { rig.blockScrapA.position.set(-0.75, 0.22, 0); rig.blockScrapA.rotation.set(0, 0, 0); }
        if (rig.blockScrapB) { rig.blockScrapB.position.set(0.75, 0.22, 0); rig.blockScrapB.rotation.set(0, 0, 0); }
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
      } else if (stage === 1) {
        pieces.forEach((p, i) => { const v = packedPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        if (rig.blockScrapA) {
          const ap = arcOverRim({ x: -0.75, y: 0.22, z: 0 }, { x: bowlX - 0.22 * mirror, y: rig.blockScrapABowlY, z: bowlZ }, bowlArcY, easeOut((t - 0.34) / 0.3));
          rig.blockScrapA.position.set(ap.x, ap.y, ap.z);
        }
        if (rig.blockScrapB) {
          const bp = arcOverRim({ x: 0.75, y: 0.22, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.blockScrapBBowlY, z: bowlZ + 0.16 }, bowlArcY, easeOut((t - 0.68) / 0.3));
          rig.blockScrapB.position.set(bp.x, bp.y, bp.z);
        }
        if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -0.66, y: 1.45, z: 0 }, 0);
        else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -0.66, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.3); }
        else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, 0.66, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.3); }
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -0.66 : 0.66, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.42);
        setReticle(true, 0, 0, false, '#7dd3a2');
      } else if (stage === 2) {
        scrapsBowl();
        const fl = easeOut((t - 0.45) / 0.52);
        pieces.forEach((p, i) => {
          const a = packedPos(i); const b = plankPos(i, 0);
          p.position.set(lerp(a.x, b.x, fl), lerp(a.y, b.y, fl) + (i >= 3 ? Math.sin(fl * Math.PI) * 0.18 : 0), lerp(a.z, b.z, fl));
          p.rotation.set(0, 0, 0);
        });
        rig.knife.position.set(lerp(0.8, -0.8, smooth(t / 0.42)), 0.22, 0);
        rig.knife.rotation.order = 'XYZ'; rig.knife.rotation.set(0, 0, -Math.PI / 2 + 0.03);
        parkScraperIdle(); rig.guideLine.visible = t < 0.48; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.72);
        setReticle(true, 0, 0, false, '#f5b77b');
      } else if (stage === 3 || stage === 4) {
        scrapsBowl();
        const cuttingFront = stage === 3;
        const cutIdx = Math.min(1, Math.floor(t * 2));
        const u = t >= 1 ? 1 : (t * 2) % 1;
        const spFront = cuttingFront ? (cutIdx === 0 ? easeOut((u - 0.5) / 0.46) * 0.12 : 0.12 + easeOut((u - 0.5) / 0.46) * 0.14) * sp : 0.26 * sp;
        const spBack = cuttingFront ? 0 : (cutIdx === 0 ? easeOut((u - 0.5) / 0.46) * 0.12 : 0.12 + easeOut((u - 0.5) / 0.46) * 0.14) * sp;
        pieces.forEach((p, i) => {
          const v = plankPos(i, i < 3 ? spFront : spBack);
          p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0);
        });
        const baseZ = cuttingFront ? 0.56 : -0.56;
        const cutZ = baseZ + (cutIdx === 0 ? -0.11 : 0.11);
        const sk = culinaryStroke(u);
        setKnifeVertical(rig.knife, sk.draw * 0.8, lerp(1.55, Math.max(bladeFloorY, 0.2), sk.depth), cutZ, Math.PI / 2, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, cutZ); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.66);
        setReticle(true, 0, cutZ + (cuttingFront ? -0.45 : 0.45), true, '#7dd3a2');
      } else if (stage === 5) {
        scrapsBowl();
        transitionKnifeToRest(Math.min(1, t * 1.45), { x: 0, y: 1.45, z: -0.45 }, { x: 0, y: Math.PI / 2, z: 0 });
        const g = easeOut((t - 0.22) / 0.76);
        pieces.forEach((p, i) => {
          const s0 = plankPos(i, 0.26 * sp); const s1 = gPos(i);
          p.position.set(lerp(s0.x, s1.x, g), lerp(s0.y, s1.y, g), lerp(s0.z, s1.z, g)); p.rotation.set(0, 0, 0);
        });
        rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0, g));
        rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
      } else if (stage === 6) {
        scrapsBowl(); parkKnifeStatic();
        pieces.forEach((p, i) => {
          const d = i * 0.05; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
          const v = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0);
        });
        const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0 }, trayArcY + 0.1, easeOut(t));
        rig.scraper.position.set(spP.x, spP.y, spP.z);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
      } else {
        scrapsBowl(); parkKnifeStatic(); parkScraperIdle();
        pieces.forEach((p, i) => { const v = tPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
      }
      return;
    }

    if ((rig.cutMode === 'dice-grid' || rig.cutMode === 'cheek-cube') && rig.blockPieces.length === 8) {
      const pieces = rig.blockPieces;
      const isCheek = rig.cutMode === 'cheek-cube';
      const scrapsBowl = () => {
        if (rig.blockScrapA) rig.blockScrapA.position.set(bowlX - 0.18 * mirror, rig.blockScrapABowlY, bowlZ);
        if (rig.blockScrapB) rig.blockScrapB.position.set(bowlX + 0.22 * mirror, rig.blockScrapBBowlY, bowlZ + 0.18);
      };
      const gPos = (i: number): Vec3 => {
        const col = i % 2; const row = Math.floor(i / 2);
        return { x: (col === 0 ? 0.52 : 1.48) * mirror + rig.blockBoardOff[i].ox, y: rig.blockBoardOff[i].oy, z: -1.05 + row * 0.7 + rig.blockBoardOff[i].oz };
      };
      const tPos = (i: number): Vec3 => {
        const col = i % 2; const row = Math.floor(i / 2);
        return { x: trayX + (col === 0 ? -0.72 : 0.72) * mirror + rig.blockTrayOff[i].ox, y: rig.blockTrayOff[i].oy, z: trayZ - 1.05 + row * 0.7 + rig.blockTrayOff[i].oz };
      };

      if (isCheek) {
        // Mango Cheek-Cube: 0..3 right cheek, 4..7 left cheek; blockScrapA = central flat pit, blockScrapB = stem
        const uprightPos = (i: number): Vec3 => {
          const isR = i < 4; const k = isR ? i : i - 4;
          const rY = k < 2 ? 0.27 : 0.61; const rZ = k % 2 === 0 ? -0.17 : 0.17;
          return { x: isR ? 0.28 : -0.28, y: rY, z: rZ };
        };
        const flatPos = (i: number, spread: number): Vec3 => {
          const isR = i < 4; const k = isR ? i : i - 4;
          const cx = isR ? 0.92 : -0.92;
          const dx = (k < 2 ? -0.17 : 0.17) * (1 + spread * 0.9);
          const dz = (k % 2 === 0 ? -0.17 : 0.17) * (1 + spread * 0.9);
          return { x: cx + dx, y: 0.17, z: dz };
        };
        if (stage === 0) {
          pieces.forEach((p, i) => { const v = uprightPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
          if (rig.blockScrapA) { rig.blockScrapA.position.set(0, 0.44, 0); rig.blockScrapA.rotation.set(0, 0, 0); }
          if (rig.blockScrapB) { rig.blockScrapB.position.set(0, 0.78, 0); rig.blockScrapB.rotation.set(0, 0, 0); }
          parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
        } else if (stage === 1) {
          pieces.forEach((p, i) => { const v = uprightPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
          if (rig.blockScrapA) { rig.blockScrapA.position.set(0, 0.44, 0); rig.blockScrapA.rotation.set(0, 0, 0); }
          if (rig.blockScrapB) {
            const spB = arcOverRim({ x: 0, y: 0.78, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.blockScrapBBowlY, z: bowlZ + 0.18 }, bowlArcY, easeOut((t - 0.5) / 0.48));
            rig.blockScrapB.position.set(spB.x, spB.y, spB.z);
          }
          if (t < 0.25) transitionKnifeFromRest(t / 0.25, { x: 0.22 * mirror, y: 1.5, z: 0.12 }, mirror * 0.3, 0.38);
          else { const sk = culinaryStroke((t - 0.25) / 0.55); setKnifeVertical(rig.knife, lerp(0.22 * mirror, -0.08 * mirror, smooth((t - 0.25) / 0.55)), lerp(1.5, 0.84, sk.depth), sk.draw * 0.45, mirror * 0.3, 0.38 + sk.rockPitch); }
          parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.78, 0); rig.guideLine.rotation.set(0, mirror * 0.3, 0); rig.guideLine.scale.set(1, 1, 0.32);
          setReticle(true, 0, 0, false, '#f5b77b');
        } else if (stage === 2) {
          if (rig.blockScrapB) rig.blockScrapB.position.set(bowlX + 0.22 * mirror, rig.blockScrapBBowlY, bowlZ + 0.18);
          const fl = easeOut((t - 0.56) / 0.42);
          pieces.forEach((p, i) => {
            const a = uprightPos(i); const b = flatPos(i, 0);
            p.position.set(lerp(a.x, b.x, fl), lerp(a.y, b.y, fl) + Math.sin(fl * Math.PI) * 0.25, lerp(a.z, b.z, fl));
            p.rotation.set(0, 0, lerp(0, i < 4 ? Math.PI / 2 : -Math.PI / 2, fl));
          });
          if (rig.blockScrapA) {
            const pp = arcOverRim({ x: 0, y: 0.48, z: 0 }, { x: bowlX - 0.18 * mirror, y: rig.blockScrapABowlY, z: bowlZ }, bowlArcY, fl);
            rig.blockScrapA.position.set(pp.x, pp.y, pp.z);
          }
          // Two vertical pit-bypass cuts at x = +0.12 and x = -0.12
          if (t < 0.3) { const sk = culinaryStroke(t / 0.3); setKnifeVertical(rig.knife, 0.12, lerp(1.65, bladeFloorY, sk.depth), sk.draw * 0.65, 0, sk.rockPitch * 0.3); rig.guideLine.visible = true; rig.guideLine.position.set(0.12, 0.012, 0); }
          else if (t < 0.6) { const sk = culinaryStroke((t - 0.3) / 0.3); setKnifeVertical(rig.knife, -0.12, lerp(1.65, bladeFloorY, sk.depth), sk.draw * 0.65, 0, sk.rockPitch * 0.3); rig.guideLine.visible = true; rig.guideLine.position.set(-0.12, 0.012, 0); }
          else { setKnifeVertical(rig.knife, lerp(-0.12, 0.92, smooth((t - 0.6) / 0.38)), 1.55, 0, 0, 0); rig.guideLine.visible = false; }
          rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.62);
          parkScraperIdle(); setReticle(true, 0, 0, t < 0.6, '#f4d38c');
        } else if (stage === 3 || stage === 4) {
          scrapsBowl();
          const cuttingR = stage === 3;
          const inFirst = t < 0.5;
          const u = inFirst ? t / 0.48 : (t - 0.5) / 0.48;
          const spR = cuttingR ? easeOut((t - 0.3) / 0.65) * sp : sp;
          const spL = cuttingR ? 0 : easeOut((t - 0.3) / 0.65) * sp;
          pieces.forEach((p, i) => {
            const v = flatPos(i, i < 4 ? spR : spL);
            p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, i < 4 ? Math.PI / 2 : -Math.PI / 2);
          });
          const tx = cuttingR ? 0.92 : -0.92;
          const sk = culinaryStroke(u);
          if (inFirst) {
            setKnifeVertical(rig.knife, tx, lerp(1.5, Math.max(bladeFloorY, 0.2), sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.25);
            rig.guideLine.visible = true; rig.guideLine.position.set(tx, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0);
          } else {
            setKnifeVertical(rig.knife, tx + sk.draw * 0.55, lerp(1.5, Math.max(bladeFloorY, 0.2), sk.depth), 0, Math.PI / 2, sk.rockPitch * 0.25);
            rig.guideLine.visible = true; rig.guideLine.position.set(tx, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0);
          }
          rig.guideLine.scale.set(1, 1, 0.42); parkScraperIdle(); setReticle(true, tx, 0, true, '#7dd3a2');
        } else if (stage === 5) {
          scrapsBowl();
          transitionKnifeToRest(Math.min(1, t * 1.45), { x: -0.92, y: 1.45, z: 0 }, { x: 0, y: Math.PI / 2, z: 0 });
          const g = easeOut((t - 0.22) / 0.76);
          pieces.forEach((p, i) => {
            const s0 = flatPos(i, sp); const s1 = gPos(i);
            p.position.set(lerp(s0.x, s1.x, g), lerp(s0.y, s1.y, g), lerp(s0.z, s1.z, g));
            p.rotation.set(0, 0, lerp(i < 4 ? Math.PI / 2 : -Math.PI / 2, 0, g));
          });
          rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0, g));
          rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
          rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
        } else if (stage === 6) {
          scrapsBowl(); parkKnifeStatic();
          pieces.forEach((p, i) => {
            const d = i * 0.04; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
            const v = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0);
          });
          const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0 }, trayArcY + 0.1, easeOut(t));
          rig.scraper.position.set(spP.x, spP.y, spP.z);
          rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
        } else {
          scrapsBowl(); parkKnifeStatic(); parkScraperIdle();
          pieces.forEach((p, i) => { const v = tPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
          rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
        }
        return;
      }

      // dice-grid: 2 rows Z (0..3 back, 4..7 front) x 4 cols X (each 0.36 cube)
      const cubePos = (i: number, splitZ: number, splitX: number): Vec3 => {
        const row = i < 4 ? -1 : 1;
        const col = (i % 4) - 1.5;
        return { x: col * (0.36 + splitX), y: 0.18, z: row * (0.18 + splitZ) };
      };
      if (stage === 0) {
        pieces.forEach((p, i) => { const v = cubePos(i, 0, 0); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        if (rig.blockScrapA) { rig.blockScrapA.position.set(-0.8, 0.18, 0); rig.blockScrapA.rotation.set(0, 0, 0); }
        if (rig.blockScrapB) { rig.blockScrapB.position.set(0.8, 0.18, 0); rig.blockScrapB.rotation.set(0, 0, 0); }
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
      } else if (stage === 1) {
        pieces.forEach((p, i) => { const v = cubePos(i, 0, 0); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        if (rig.blockScrapA) {
          const ap = arcOverRim({ x: -0.8, y: 0.18, z: 0 }, { x: bowlX - 0.18 * mirror, y: rig.blockScrapABowlY, z: bowlZ }, bowlArcY, easeOut((t - 0.34) / 0.3));
          rig.blockScrapA.position.set(ap.x, ap.y, ap.z);
        }
        if (rig.blockScrapB) {
          const bp = arcOverRim({ x: 0.8, y: 0.18, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.blockScrapBBowlY, z: bowlZ + 0.18 }, bowlArcY, easeOut((t - 0.68) / 0.3));
          rig.blockScrapB.position.set(bp.x, bp.y, bp.z);
        }
        if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -0.72, y: 1.45, z: 0 }, 0);
        else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -0.72, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.3); }
        else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, 0.72, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.3); }
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -0.72 : 0.72, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.42);
        setReticle(true, 0, 0, false, '#7dd3a2');
      } else if (stage === 2) {
        scrapsBowl();
        pieces.forEach((p, i) => { const v = cubePos(i, 0, 0); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        setKnifeVertical(rig.knife, lerp(0.72, 0, smooth(t)), 1.5, 0, lerp(0, Math.PI / 2, smooth(t)), 0);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.68);
        setReticle(true, 0, -0.42, true, '#f4d38c');
      } else if (stage === 3) {
        scrapsBowl();
        const sk = culinaryStroke(t);
        const sz = easeOut((t - 0.48) / 0.48) * 0.16 * sp;
        pieces.forEach((p, i) => { const v = cubePos(i, sz, 0); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        setKnifeVertical(rig.knife, sk.draw * 0.85, lerp(1.55, Math.max(bladeFloorY, 0.2), sk.depth), 0, Math.PI / 2, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.68);
        setReticle(true, 0, -0.46, true, '#7dd3a2');
      } else if (stage === 4) {
        scrapsBowl();
        const seamXs = [0.36, 0.0, -0.36];
        const cutIdx = Math.min(2, Math.floor(t * 3));
        const u = t >= 1 ? 1 : (t * 3) % 1;
        const sx = ((cutIdx + easeOut((u - 0.5) / 0.46)) / 3) * 0.24 * sp;
        pieces.forEach((p, i) => { const v = cubePos(i, 0.16 * sp, sx); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        const cutX = seamXs[cutIdx];
        const sk = culinaryStroke(u);
        setKnifeVertical(rig.knife, cutX, lerp(1.55, Math.max(bladeFloorY, 0.2), sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.52);
        setReticle(true, Math.max(-0.92, cutX - 0.46), 0, true, '#7dd3a2');
      } else if (stage === 5) {
        scrapsBowl();
        transitionKnifeToRest(Math.min(1, t * 1.45), { x: -0.36, y: 1.45, z: 0 }, { x: 0, y: 0, z: 0 });
        const g = easeOut((t - 0.22) / 0.76);
        pieces.forEach((p, i) => {
          const s0 = cubePos(i, 0.16 * sp, 0.24 * sp); const s1 = gPos(i);
          p.position.set(lerp(s0.x, s1.x, g), lerp(s0.y, s1.y, g), lerp(s0.z, s1.z, g)); p.rotation.set(0, 0, 0);
        });
        rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0, g));
        rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
      } else if (stage === 6) {
        scrapsBowl(); parkKnifeStatic();
        pieces.forEach((p, i) => {
          const d = i * 0.04; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
          const v = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0);
        });
        const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0 }, trayArcY + 0.1, easeOut(t));
        rig.scraper.position.set(spP.x, spP.y, spP.z);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
      } else {
        scrapsBowl(); parkKnifeStatic(); parkScraperIdle();
        pieces.forEach((p, i) => { const v = tPos(i); p.position.set(v.x, v.y, v.z); p.rotation.set(0, 0, 0); });
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
      }
      return;
    }
  }

  const isRadial =
    rig.cutMode !== 'rounds' &&
    !isBlockMode &&
    (rig.kind === 'tomato' ||
      rig.kind === 'onion' ||
      rig.kind === 'potato' ||
      rig.kind === 'mango' ||
      rig.kind === 'bell-pepper' ||
      rig.kind === 'orange' ||
      rig.kind === 'lemon');

  if (isRadial && rig.halfRightGrp && rig.halfLeftGrp) {
    const totalWedges = rig.wedges.length;
    const perHalf = Math.max(1, Math.floor(totalWedges / 2));
    const isPoleToPole = rig.cutMode === 'pole-to-pole';
    const rTargetX = 1.18 * Math.max(0.85, sp);
    const lTargetX = -1.18 * Math.max(0.85, sp);
    const rGrpX = rTargetX + rig.halfRightFlatOff.ox;
    const lGrpX = lTargetX + rig.halfLeftFlatOff.ox;
    const rGrpY = rig.halfRightFlatOff.oy;
    const lGrpY = rig.halfLeftFlatOff.oy;
    const rGrpZ = rig.halfRightFlatOff.oz;
    const lGrpZ = rig.halfLeftFlatOff.oz;
    // Exact profile-matched crown seat heights (eliminates floating stems / sunk tips!)
    const topScrapY =
      rig.kind === 'tomato' ? 0.915
      : rig.kind === 'onion' ? 0.985
      : rig.kind === 'potato' ? 0.97
      : rig.kind === 'mango' ? 1.07
      : rig.kind === 'bell-pepper' ? 0.915
      : rig.kind === 'orange' ? 1.0
      : 1.14;
    const resetW = () => { for (let i = 0; i < totalWedges; i++) { rig.wedges[i].position.set(0, 0, 0); rig.wedges[i].rotation.set(0, 0, 0); } };
    const placeScrap = () => {
      if (rig.calyxOrTip) {
        rig.calyxOrTip.position.set(bowlX - 0.16 * mirror + rig.calyxBowlOff.ox, rig.calyxBowlOff.oy, bowlZ - 0.08 + rig.calyxBowlOff.oz);
        rig.calyxOrTip.rotation.set(1.12, 0.65 * mirror, 0);
      }
    };
    const placePeel = () => {
      if (rig.onionPeel) {
        rig.onionPeel.position.set(bowlX + 0.16 * mirror + rig.onionPeelBowlOff.ox, rig.onionPeelBowlOff.oy, bowlZ + 0.12 + rig.onionPeelBowlOff.oz);
        rig.onionPeel.rotation.set(1.1, 0.5, 0.25);
      }
    };
    const wedgeSpreadZ = (i: number): number => {
      const isR = i < perHalf;
      const localIdx = isR ? i : i - perHalf;
      const mid = (perHalf - 1) / 2;
      const stepZ = isPoleToPole ? 0.22 : 0.44;
      return (isR ? -(localIdx - mid) : (localIdx - mid)) * stepZ * sp;
    };
    const s4End = (i: number) => {
      const isR = i < perHalf;
      const lz = wedgeSpreadZ(i);
      const gp = new THREE.Vector3(isR ? rGrpX : lGrpX, isR ? rGrpY : lGrpY, isR ? rGrpZ : lGrpZ);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, isR ? Math.PI / 2 : -Math.PI / 2));
      gp.add(tmpV.set(0, 0, lz).applyQuaternion(q));
      return { pos: { x: gp.x, y: gp.y, z: gp.z }, quat: q.clone() };
    };
    const gPos = (i: number): Vec3 => {
      if (totalWedges <= 6) {
        return { x: GATHER_SLOTS[i].x * mirror + rig.wedgeBoardOff[i].ox, y: rig.wedgeBoardOff[i].oy, z: GATHER_SLOTS[i].z + rig.wedgeBoardOff[i].oz };
      }
      const col = i % 2;
      const row = Math.floor(i / 2);
      const gx = (col === 0 ? 0.36 : 1.72) * mirror;
      const gz = -1.14 + row * 0.76;
      return { x: gx + rig.wedgeBoardOff[i].ox, y: rig.wedgeBoardOff[i].oy, z: gz + rig.wedgeBoardOff[i].oz };
    };
    const tPos = (i: number): Vec3 => {
      if (totalWedges <= 6) {
        return { x: trayX + TRAY_SLOTS[i].dx * mirror + rig.wedgeTrayOff[i].ox, y: rig.wedgeTrayOff[i].oy, z: trayZ + TRAY_SLOTS[i].dz + rig.wedgeTrayOff[i].oz };
      }
      const col = i % 2;
      const row = Math.floor(i / 2);
      const dx = (col === 0 ? -0.78 : 0.78) * mirror;
      const dz = -1.14 + row * 0.76;
      return { x: trayX + dx + rig.wedgeTrayOff[i].ox, y: rig.wedgeTrayOff[i].oy, z: trayZ + dz + rig.wedgeTrayOff[i].oz };
    };

    if (stage === 0) {
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0); resetW();
      if (rig.calyxOrTip) { rig.calyxOrTip.position.set(0, topScrapY, 0); rig.calyxOrTip.rotation.set(0, 0, 0); }
      if (rig.onionPeel) { rig.onionPeel.position.set(0, 0.46, 0); rig.onionPeel.rotation.set(0, 0, 0); }
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
    } else if (stage === 1) {
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0); resetW();
      if (rig.onionPeel) { rig.onionPeel.position.set(0, 0.46, 0); rig.onionPeel.rotation.set(0, 0, 0); }
      const g = easeOut((t - 0.5) / 0.48);
      if (rig.calyxOrTip) {
        const dst = { x: bowlX - 0.16 * mirror + rig.calyxBowlOff.ox, y: rig.calyxBowlOff.oy, z: bowlZ - 0.08 + rig.calyxBowlOff.oz };
        const p = arcOverRim({ x: 0, y: topScrapY, z: 0 }, dst, bowlArcY, g);
        rig.calyxOrTip.position.set(p.x, p.y, p.z); rig.calyxOrTip.rotation.set(lerp(0, 1.12, g), lerp(0, 0.65 * mirror, g), 0);
      }
      const trimTargetY = Math.max(bladeFloorY, topScrapY + rig.bladeMinOffset * 0.55);
      if (t < 0.25) transitionKnifeFromRest(t / 0.25, { x: 0.24 * mirror, y: 1.5, z: 0.14 }, mirror * 0.3, 0.42);
      else {
        const sk = culinaryStroke((t - 0.25) / 0.55);
        setKnifeVertical(rig.knife, lerp(0.24 * mirror, -0.08 * mirror, smooth((t - 0.25) / 0.55)), lerp(1.5, trimTargetY, sk.depth), sk.draw * 0.5, mirror * 0.3, 0.42 + sk.rockPitch);
      }
      parkScraperIdle();
      rig.guideLine.visible = true;
      rig.guideLine.position.set(0, topScrapY, 0);
      rig.guideLine.rotation.set(0, mirror * 0.3, 0);
      rig.guideLine.scale.set(1, 1, 0.32);
      setReticle(true, 0, 0, false, '#f5b77b');
    } else if (stage === 2) {
      placeScrap(); resetW();
      const sk = culinaryStroke(t / 0.46);
      const fl = easeOut((t - 0.48) / 0.5);
      const sep = 0.52 * sp * smooth((t - 0.26) / 0.22);
      rig.halfRightGrp.position.set(lerp(sep, rGrpX, fl), lerp(0, rGrpY, fl) + Math.sin(fl * Math.PI) * 0.36, lerp(0, rGrpZ, fl));
      rig.halfRightGrp.rotation.set(0, lerp(-0.1 * smooth((t - 0.26) / 0.22), 0, fl), lerp(0, Math.PI / 2, fl));
      rig.halfLeftGrp.position.set(lerp(-sep, lGrpX, fl), lerp(0, lGrpY, fl) + Math.sin(fl * Math.PI) * 0.36, lerp(0, lGrpZ, fl));
      rig.halfLeftGrp.rotation.set(0, lerp(0.1 * smooth((t - 0.26) / 0.22), 0, fl), lerp(0, -Math.PI / 2, fl));
      if (rig.onionPeel) {
        const pg = easeOut((t - 0.52) / 0.46);
        const pp = arcOverRim({ x: 0, y: 0.46, z: 0 }, { x: bowlX + 0.16 * mirror + rig.onionPeelBowlOff.ox, y: rig.onionPeelBowlOff.oy, z: bowlZ + 0.12 + rig.onionPeelBowlOff.oz }, bowlArcY + 0.25, pg);
        rig.onionPeel.position.set(pp.x, pp.y, pp.z); rig.onionPeel.rotation.set(pg * 1.1, pg * 0.5, pg * 0.25);
      }
      const kL = smooth((t - 0.46) / 0.28);
      setKnifeVertical(rig.knife, lerp(0, rTargetX, kL), lerp(1.75, bladeFloorY, sk.depth) + kL * 1.05, sk.draw, kL * (Math.PI / 2), sk.rockPitch);
      parkScraperIdle(); rig.guideLine.visible = t < 0.52; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.88);
      setReticle(true, 0, 0, t < 0.52, '#f4d38c');
    } else if (stage === 3 || stage === 4) {
      placeScrap(); placePeel();
      const cuttingR = stage === 3;
      const cutsPerHalf = Math.max(1, perHalf - 1);
      const cutIdx = Math.min(cutsPerHalf - 1, Math.floor(t * cutsPerHalf));
      const localT = t >= 1 ? 1 : (t * cutsPerHalf) % 1;
      rig.halfRightGrp.position.set(rGrpX, rGrpY, rGrpZ); rig.halfRightGrp.rotation.set(0, 0, Math.PI / 2);
      rig.halfLeftGrp.position.set(lGrpX, lGrpY, lGrpZ); rig.halfLeftGrp.rotation.set(0, 0, -Math.PI / 2);
      const cutProgress = (k: number) =>
        k < cutIdx ? 1 : k === cutIdx ? easeOut((localT - 0.48) / 0.48) : 0;
      for (let i = 0; i < totalWedges; i++) {
        const isR = i < perHalf;
        const localIdx = isR ? i : i - perHalf;
        let prog = 0;
        if (isR && !cuttingR) {
          prog = 1;
        } else if ((isR && cuttingR) || (!isR && !cuttingR)) {
          // Each piece separates once its bordering cut pass completes
          const borderCut = Math.min(cutsPerHalf - 1, localIdx === perHalf - 1 ? cutsPerHalf - 1 : localIdx);
          prog = cutProgress(borderCut);
        }
        rig.wedges[i].position.set(0, 0, wedgeSpreadZ(i) * prog);
        rig.wedges[i].rotation.set(0, 0, 0);
      }
      const sk = culinaryStroke(localT);
      const tx = cuttingR ? rTargetX : lTargetX;
      // Exact radial seam tilt from dome top: for perHalf=3 -> ±30° (±PI/6); for perHalf=5 -> ±54°, ±18°
      const rawRoll = (0.5 - (cutIdx + 1) / perHalf) * Math.PI;
      const rollZ = (cuttingR ? 1 : -1) * rawRoll;
      const ky = lerp(1.45, Math.max(bladeFloorY, 0.22), sk.depth);
      const clampedTan = Math.max(-0.85, Math.min(0.85, Math.tan(rollZ)));
      const kz = ky * clampedTan;
      setKnifeVertical(rig.knife, tx + sk.draw, ky, kz, Math.PI / 2, sk.rockPitch * 0.7, rollZ);
      parkScraperIdle();
      rig.guideLine.visible = true;
      rig.guideLine.position.set(tx, 0.012, 0);
      rig.guideLine.rotation.set(0, Math.PI / 2, 0);
      rig.guideLine.scale.set(1, 1, 0.52);
      setReticle(true, tx, 0, true, '#7dd3a2');
    } else if (stage === 5) {
      placeScrap(); placePeel();
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0);
      transitionKnifeToRest(Math.min(1, t * 1.45), { x: lTargetX, y: 1.45, z: 0.14 }, { x: 0, y: Math.PI / 2, z: 0 });
      const g = easeOut((t - 0.22) / 0.76);
      for (let i = 0; i < totalWedges; i++) {
        const s0 = s4End(i); const s1 = gPos(i);
        rig.wedges[i].position.set(lerp(s0.pos.x, s1.x, g), lerp(s0.pos.y, s1.y, g) + Math.sin(g * Math.PI) * 0.24, lerp(s0.pos.z, s1.z, g));
        tmpQ2.slerpQuaternions(s0.quat, rig.restQuats[i], g); rig.wedges[i].quaternion.copy(tmpQ2);
      }
      rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0.0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0.0, g));
      rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
      rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
    } else if (stage === 6) {
      placeScrap(); placePeel();
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0); parkKnifeStatic();
      for (let i = 0; i < totalWedges; i++) {
        const d = i * (0.3 / Math.max(1, totalWedges));
        const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
        const p = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u));
        rig.wedges[i].position.set(p.x, p.y, p.z); rig.wedges[i].quaternion.copy(rig.restQuats[i]);
      }
      const spP = arcOverRim({ x: -0.35 * mirror, y: 0.0, z: 0.0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0.0 }, trayArcY + 0.1, easeOut(t));
      rig.scraper.position.set(spP.x, spP.y, spP.z); rig.scraper.rotation.set(0, 0, -0.25 * Math.sin(easeOut(t) * Math.PI) * mirror);
      rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
    } else {
      placeScrap(); placePeel();
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0);
      for (let i = 0; i < totalWedges; i++) { const p1 = tPos(i); rig.wedges[i].position.set(p1.x, p1.y, p1.z); rig.wedges[i].quaternion.copy(rig.restQuats[i]); }
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
    }
    return;
  }

  if (rig.kind === 'carrot' && rig.carrotRootGrp && rig.carrotCrown && rig.carrotTip && rig.carrotShave) {
    const flatY = -CARROT_FLOOR;
    const shaveH = 0.025;
    const cxAt = (i: number) => (rig.carrotChunks[i].userData.cx as number) ?? 0;
    const endsBowl = () => {
      rig.carrotCrown!.position.set(bowlX - 0.24 * mirror, rig.carrotCrownBowlY, bowlZ + 0.08);
      rig.carrotTip!.position.set(bowlX + 0.22 * mirror, rig.carrotTipBowlY, bowlZ + 0.24);
    };
    const shaveBowl = () => { rig.carrotShave!.position.set(bowlX, rig.carrotShaveBowlY, bowlZ - 0.14); rig.carrotShave!.rotation.set(0.06, 0.35, 0.02); };
    const gPos = (i: number): Vec3 => ({ x: GATHER_SLOTS[i].x * mirror + rig.carrotBoardOff[i].ox, y: rig.carrotBoardOff[i].oy, z: GATHER_SLOTS[i].z + rig.carrotBoardOff[i].oz });
    const tPos = (i: number): Vec3 => ({ x: trayX + TRAY_SLOTS[i].dx * mirror + rig.carrotTrayOff[i].ox, y: rig.carrotTrayOff[i].oy, z: trayZ + TRAY_SLOTS[i].dz + rig.carrotTrayOff[i].oz });

    if (stage === 0) {
      rig.carrotRootGrp.position.set(0, flatY, 0);
      rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      // Seat carrot crown & tip dead-center on carrot axis (y = flatY = 0.18, x = ±1.05) — ZERO vertical offset gap!
      rig.carrotCrown.position.set(-1.05, flatY, 0); rig.carrotTip.position.set(1.18, flatY, 0);
      rig.carrotShave.position.set(0, 0.016, 0); rig.carrotShave.rotation.set(0, 0, 0);
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
    } else if (stage === 1) {
      rig.carrotRootGrp.position.set(0, flatY, 0);
      rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      rig.carrotShave.position.set(0, 0.016, 0); rig.carrotShave.rotation.set(0, 0, 0);
      const cp = arcOverRim({ x: -1.05, y: flatY, z: 0 }, { x: bowlX - 0.24 * mirror, y: rig.carrotCrownBowlY, z: bowlZ + 0.08 }, bowlArcY, easeOut((t - 0.34) / 0.32));
      const tp = arcOverRim({ x: 1.18, y: flatY, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.carrotTipBowlY, z: bowlZ + 0.24 }, bowlArcY, easeOut((t - 0.7) / 0.3));
      rig.carrotCrown.position.set(cp.x, cp.y, cp.z); rig.carrotTip.position.set(tp.x, tp.y, tp.z);
      if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -1.05, y: 1.45, z: 0 }, 0);
      else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -1.05, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.7, 0, sk.rockPitch); }
      else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, 1.05, lerp(1.45, bladeFloorY, sk.depth), sk.draw * 0.7, 0, sk.rockPitch); }
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -1.05 : 1.05, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.42);
      setReticle(true, 0.25, 0, false, '#7dd3a2');
    } else if (stage === 2) {
      endsBowl(); const sh = easeOut((t - 0.42) / 0.54);
      rig.carrotRootGrp.position.set(0, flatY, 0); rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      const spP = arcOverRim({ x: 0, y: shaveH, z: 0 }, { x: bowlX, y: rig.carrotShaveBowlY, z: bowlZ - 0.14 }, bowlArcY, sh);
      rig.carrotShave.position.set(spP.x, spP.y, spP.z); rig.carrotShave.rotation.set(lerp(0, 0.06, sh), lerp(0, 0.35, sh), lerp(0, 0.02, sh));
      rig.knife.position.set(lerp(0.85, -0.85, smooth(t / 0.42)), 0.042, 0);
      rig.knife.rotation.order = 'XYZ'; rig.knife.rotation.set(0, 0, -Math.PI / 2 + 0.04);
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.8);
      setReticle(true, 0, -0.1, false, '#f5b77b');
    } else if (stage === 3 || stage === 4) {
      endsBowl(); shaveBowl(); rig.carrotRootGrp.position.set(0, flatY, 0);
      const isF = stage === 3; const cutStart = isF ? 0 : 3; const nCuts = isF ? 3 : 2;
      const localCut = Math.min(nCuts - 1, Math.floor(t * nCuts));
      const u = t >= 1 ? 1 : (t * nCuts) % 1;
      const cutsDone = (i: number) => {
        let g = 0;
        for (let k = 0; k < i; k++) {
          if (k < cutStart || k - cutStart < localCut) g += 1;
          else if (k - cutStart === localCut) g += easeOut((u - 0.5) / 0.46);
        }
        return g;
      };
      for (let i = 0; i < 6; i++) { rig.carrotChunks[i].position.set(cxAt(i) + (cutsDone(i) - 2.0) * 0.34 * sp, 0, 0); rig.carrotChunks[i].rotation.set(0, 0, 0); }
      const seamIdx = Math.min(5, cutStart + localCut + 1);
      const cutX = CARROT_STOPS[seamIdx] + ((cutsDone(seamIdx - 1) + cutsDone(seamIdx)) * 0.5 - 2.0) * 0.34 * sp;
      const slope = CARROT_SLOPES[seamIdx];
      const yaw = Math.atan(slope);
      const sk = culinaryStroke(u);
      const drawDist = sk.draw * 0.85;
      setKnifeVertical(rig.knife, cutX + Math.sin(yaw) * drawDist, lerp(1.6, Math.max(bladeFloorY, 0.24), sk.depth), Math.cos(yaw) * drawDist, yaw, sk.rockPitch);
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, yaw, 0); rig.guideLine.scale.set(1, 1, 0.44);
      setReticle(true, Math.max(-0.9, cutX - 0.45), 0, true, '#7dd3a2');
    } else if (stage === 5) {
      endsBowl(); shaveBowl(); rig.carrotRootGrp.position.set(0, 0, 0);
      transitionKnifeToRest(Math.min(1, t * 1.45), { x: 0.7, y: 1.4, z: 0.1 }, { x: 0, y: 0.45, z: 0 });
      const g = easeOut((t - 0.22) / 0.76);
      rig.carrotChunks.forEach((ch, i) => {
        const gp = gPos(i);
        ch.position.set(lerp(cxAt(i) + (Math.min(i, 5) - 2.0) * 0.34 * sp, gp.x, g), lerp(flatY, gp.y, g), lerp(0, gp.z, g));
        ch.rotation.set(0, 0, 0);
      });
      rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0, g));
      rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
      rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
    } else if (stage === 6) {
      endsBowl(); shaveBowl(); rig.carrotRootGrp.position.set(0, 0, 0); parkKnifeStatic();
      rig.carrotChunks.forEach((ch, i) => {
        const d = i * 0.05; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
        const p = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); ch.position.set(p.x, p.y, p.z); ch.rotation.set(0, 0, 0);
      });
      const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0 }, trayArcY + 0.1, easeOut(t));
      rig.scraper.position.set(spP.x, spP.y, spP.z);
      rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
    } else {
      endsBowl(); shaveBowl(); rig.carrotRootGrp.position.set(0, 0, 0);
      rig.carrotChunks.forEach((ch, i) => { const tp = tPos(i); ch.position.set(tp.x, tp.y, tp.z); ch.rotation.set(0, 0, 0); });
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
    }
    return;
  }

  const isCylinderOrRounds =
    rig.cutMode === 'rounds' ||
    rig.kind === 'daikon' ||
    rig.kind === 'cucumber' ||
    rig.kind === 'zucchini' ||
    rig.kind === 'eggplant';

  if (isCylinderOrRounds && rig.daikonCrown && rig.daikonTail) {
    const isRounds = rig.cutMode === 'rounds';
    const isBias = rig.cutMode === 'bias-halfmoon';
    const endX = rig.kind === 'tomato' ? 0.96 : 1.08;
    const cylY =
      rig.kind === 'tomato' ? 0.52
      : rig.kind === 'cucumber' ? 0.33
      : rig.kind === 'zucchini' ? 0.34
      : rig.kind === 'eggplant' ? 0.35
      : 0.36;
    const cxAt = (o: THREE.Object3D) => (o.userData.cx as number) ?? 0;
    const endsBowl = () => {
      rig.daikonCrown!.position.set(bowlX - 0.24 * mirror, rig.daikonCrownBowlY, bowlZ);
      rig.daikonTail!.position.set(bowlX + 0.22 * mirror, rig.daikonTailBowlY, bowlZ + 0.18);
    };
    const parkRes = () => {
      if (rig.daikonBackL && rig.daikonBackR) {
        rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - 0.28, rig.daikonReserveY, -1.34); rig.daikonBackL.rotation.set(Math.PI / 2, 0, 0);
        rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + 0.28, rig.daikonReserveY, -1.34); rig.daikonBackR.rotation.set(Math.PI / 2, 0, 0);
      }
    };
    const dShiftX = (i: number, cR0: number, cR1: number, cL0: number, cL1: number) =>
      i === 3 ? 0.28 : i === 4 ? 0.28 + 0.22 * cR0 * sp : i === 5 ? 0.28 + 0.22 * (cR0 + cR1) * sp
      : i === 2 ? -0.28 : i === 1 ? -0.28 - 0.22 * cL1 * sp : -0.28 - 0.22 * (cL0 + cL1) * sp;
    const DZ = [-0.28, -0.28, 0.36, 0.36, 1.0, 1.0];
    const gPos = (i: number): Vec3 => ({
      x: GATHER_SLOTS[i].x * mirror + rig.daikonTrayMoonOff[i].ox,
      y: rig.daikonTrayMoonOff[i].oy - WS.trayFloorY,
      z: (isRounds ? GATHER_SLOTS[i].z : DZ[i]) + rig.daikonTrayMoonOff[i].oz,
    });
    const tPos = (i: number): Vec3 => ({ x: trayX + TRAY_SLOTS[i].dx * mirror + rig.daikonTrayMoonOff[i].ox, y: rig.daikonTrayMoonOff[i].oy, z: trayZ + TRAY_SLOTS[i].dz + rig.daikonTrayMoonOff[i].oz });

    if (isRounds) {
      // Whole un-halved 90° circular rounds choreography (NO lengthwise split!)
      const stops = rig.kind === 'tomato'
        ? [-0.96, -0.64, -0.32, 0.0, 0.32, 0.64, 0.96]
        : DAIKON_STOPS;
      const roundGap = 0.22 * sp;
      const roundShiftX = (i: number, cuts: number[]) => {
        let s = 0;
        for (let k = 0; k < i; k++) s += cuts[k] * roundGap;
        return s - 2.5 * roundGap * (cuts.reduce((a, b) => a + b, 0) / 5);
      };
      if (stage === 0) {
        rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
        rig.daikonCrown.position.set(-endX, cylY, 0); rig.daikonTail.position.set(endX, cylY, 0);
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
      } else if (stage === 1) {
        rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
        const cp = arcOverRim({ x: -endX, y: cylY, z: 0 }, { x: bowlX - 0.24 * mirror, y: rig.daikonCrownBowlY, z: bowlZ }, bowlArcY, easeOut((t - 0.34) / 0.3));
        const tp = arcOverRim({ x: endX, y: cylY, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.daikonTailBowlY, z: bowlZ + 0.18 }, bowlArcY, easeOut((t - 0.68) / 0.3));
        rig.daikonCrown.position.set(cp.x, cp.y, cp.z); rig.daikonTail.position.set(tp.x, tp.y, tp.z);
        if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -endX, y: 1.5, z: 0 }, 0);
        else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -endX, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
        else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, endX, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -endX : endX, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.46);
        setReticle(true, 0, 0, false, '#7dd3a2');
      } else if (stage === 2) {
        // Keep produce WHOLE & anchored (no lengthwise split!), slide knife to first coin mark
        endsBowl();
        rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
        const kx = lerp(endX, stops[5], smooth(t));
        setKnifeVertical(rig.knife, kx, lerp(1.5, 1.38, smooth(t)), 0, 0, 0);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(stops[5], 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.46);
        setReticle(true, -0.32, 0, true, '#f4d38c');
      } else if (stage === 3 || stage === 4) {
        endsBowl();
        // Stage 3 slices seams 4, 3, 2 (from right); Stage 4 slices seams 1, 0
        const cutSeq = stage === 3 ? [4, 3, 2] : [1, 0];
        const localIdx = Math.min(cutSeq.length - 1, Math.floor(t * cutSeq.length));
        const u = t >= 1 ? 1 : (t * cutSeq.length) % 1;
        const cuts = [0, 0, 0, 0, 0];
        if (stage === 4) { cuts[4] = 1; cuts[3] = 1; cuts[2] = 1; }
        for (let k = 0; k < localIdx; k++) cuts[cutSeq[k]] = 1;
        const activeSeam = cutSeq[localIdx];
        cuts[activeSeam] = easeOut((u - 0.5) / 0.46);
        rig.daikonFront.forEach((s, i) => {
          s.position.set(cxAt(s) + roundShiftX(i, cuts), cylY, 0);
          s.rotation.set(0, 0, 0);
        });
        const leftSeamShift = roundShiftX(activeSeam, cuts);
        const rightSeamShift = roundShiftX(activeSeam + 1, cuts);
        const cutX = stops[activeSeam + 1] + (leftSeamShift + rightSeamShift) * 0.5;
        const sk = culinaryStroke(u);
        setKnifeVertical(rig.knife, cutX, lerp(1.6, Math.max(bladeFloorY, 0.22), sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.46);
        setReticle(true, Math.max(-0.95, cutX - 0.42), 0, true, '#7dd3a2');
      } else if (stage === 5) {
        endsBowl();
        const doneCuts = [1, 1, 1, 1, 1];
        transitionKnifeToRest(Math.min(1, t * 1.45), { x: stops[1], y: 1.4, z: 0 }, { x: 0, y: 0, z: 0 });
        const g = easeOut((t - 0.22) / 0.76);
        rig.daikonFront.forEach((s, i) => {
          const gp = gPos(i);
          s.position.set(lerp(cxAt(s) + roundShiftX(i, doneCuts), gp.x, g), lerp(cylY, gp.y, g), lerp(0, gp.z, g));
          s.rotation.set(0, 0, lerp(0, Math.PI / 2, g));
        });
        rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0.1, g));
        rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
      } else if (stage === 6) {
        endsBowl(); parkKnifeStatic();
        rig.daikonFront.forEach((s, i) => {
          const d = i * 0.05; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
          const p = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); s.position.set(p.x, p.y, p.z); s.rotation.set(0, 0, Math.PI / 2);
        });
        const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0.1 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0.0 }, trayArcY + 0.1, easeOut(t));
        rig.scraper.position.set(spP.x, spP.y, spP.z);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
      } else {
        endsBowl(); parkKnifeStatic(); parkScraperIdle();
        rig.daikonFront.forEach((s, i) => { const tp = tPos(i); s.position.set(tp.x, tp.y, tp.z); s.rotation.set(0, 0, Math.PI / 2); });
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
      }
      return;
    }

    if (rig.daikonBackL && rig.daikonBackR) {
      const isPai = rig.cutMode === 'pai-smash';
      const biasYaw = isBias || isPai ? Math.atan(BIAS_SLOPE) : 0;
      if (stage === 0) {
        rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
        rig.daikonBackL.position.set(cxAt(rig.daikonBackL), cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
        rig.daikonBackR.position.set(cxAt(rig.daikonBackR), cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
        rig.daikonCrown.position.set(-1.08, cylY, 0); rig.daikonTail.position.set(1.08, cylY, 0);
        parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
      } else if (stage === 1) {
        rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
        rig.daikonBackL.position.set(cxAt(rig.daikonBackL), cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
        rig.daikonBackR.position.set(cxAt(rig.daikonBackR), cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
        const cp = arcOverRim({ x: -1.08, y: cylY, z: 0 }, { x: bowlX - 0.24 * mirror, y: rig.daikonCrownBowlY, z: bowlZ }, bowlArcY, easeOut((t - 0.34) / 0.3));
        const tp = arcOverRim({ x: 1.08, y: cylY, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.daikonTailBowlY, z: bowlZ + 0.18 }, bowlArcY, easeOut((t - 0.68) / 0.3));
        rig.daikonCrown.position.set(cp.x, cp.y, cp.z); rig.daikonTail.position.set(tp.x, tp.y, tp.z);
        if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -1.08, y: 1.5, z: 0 }, 0);
        else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -1.08, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
        else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, 1.08, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -1.08 : 1.08, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.46);
        setReticle(true, 0, 0, false, '#7dd3a2');
      } else if (stage === 2) {
        endsBowl();
        const dx = 0.28 * smooth((t - 0.22) / 0.14);
        const fl = easeOut((t - 0.62) / 0.36);
        rig.daikonFront.forEach((s, i) => { s.position.set(cxAt(s) + (i < 3 ? -dx : dx), lerp(cylY, rig.daikonFrontBoardY[i], fl), lerp(0, 0.42, fl)); s.rotation.set(lerp(0, -Math.PI / 2, fl), 0, 0); });
        rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - dx, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -1.34, fl)); rig.daikonBackL.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
        rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + dx, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -1.34, fl)); rig.daikonBackR.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
        if (isPai) {
          // 0° flat Cai Dao cleaver smash directly atop the cucumber, cracking it open!
          const smashDown = t < 0.48 ? smooth(t / 0.35) : 1 - smooth((t - 0.48) / 0.32);
          rig.knife.position.set(0, lerp(1.25, 0.46, smashDown), 0.1);
          rig.knife.rotation.order = 'YXZ';
          rig.knife.rotation.set(0, Math.PI / 2, -Math.PI / 2);
          rig.guideLine.visible = t < 0.56; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.88);
        } else if (t < 0.34) {
          // Pass 1: crosswise halve at x = 0
          const sk = culinaryStroke(t / 0.34);
          setKnifeVertical(rig.knife, 0, lerp(1.85, Math.max(bladeFloorY, 0.24), sk.depth), sk.draw * 0.7, 0, sk.rockPitch * 0.3);
          rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.72);
        } else if (t < 0.64) {
          // Pass 2: lengthwise split along z = 0
          const sk = culinaryStroke((t - 0.34) / 0.3);
          setKnifeVertical(rig.knife, sk.draw * 0.8, lerp(1.75, Math.max(bladeFloorY, 0.24), sk.depth), 0, Math.PI / 2, sk.rockPitch * 0.25);
          rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.92);
        } else {
          // Lift blade clear while halves seat flat
          const lift = smooth((t - 0.64) / 0.34);
          setKnifeVertical(rig.knife, lerp(0, 0.64, lift), 1.65, lerp(0, 0.42, lift), lerp(Math.PI / 2, biasYaw, lift), 0);
          rig.guideLine.visible = false;
        }
        parkScraperIdle();
        setReticle(true, -0.5, 0, t < 0.62, '#f4d38c');
      } else if (stage === 3 || stage === 4) {
        endsBowl(); parkRes(); const cuttingR = stage === 3; const cutIdx = Math.min(1, Math.floor(t * 2)); const localT = t >= 1 ? 1 : (t * 2) % 1;
        const cR0 = !cuttingR ? 1 : cutIdx === 0 ? easeOut((localT - 0.5) / 0.46) : 1;
        const cR1 = !cuttingR ? 1 : cutIdx === 1 ? easeOut((localT - 0.5) / 0.46) : 0;
        const cL1 = cuttingR ? 0 : cutIdx === 0 ? easeOut((localT - 0.5) / 0.46) : 1;
        const cL0 = cuttingR ? 0 : cutIdx === 1 ? easeOut((localT - 0.5) / 0.46) : 0;
        rig.daikonFront.forEach((s, i) => { s.position.set(cxAt(s) + dShiftX(i, cR0, cR1, cL0, cL1), rig.daikonFrontBoardY[i], 0.42); s.rotation.set(-Math.PI / 2, 0, 0); });
        const cutX = cuttingR ? (cutIdx === 0 ? 0.64 : 1.0 + 0.22 * cR0 * sp) : (cutIdx === 0 ? -0.64 : -1.0 - 0.22 * cL1 * sp);
        const sk = culinaryStroke(localT);
        const drawDist = sk.draw * 0.55;
        setKnifeVertical(rig.knife, cutX + Math.sin(biasYaw) * drawDist, lerp(1.6, Math.max(bladeFloorY, 0.24), sk.depth), 0.42 + Math.cos(biasYaw) * drawDist, biasYaw, sk.rockPitch * 0.25);
        parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0.42); rig.guideLine.rotation.set(0, biasYaw, 0); rig.guideLine.scale.set(1, 1, 0.42);
        setReticle(true, cutX + (cuttingR ? -0.36 : 0.36), 0.42, true, '#7dd3a2');
      } else if (stage === 5) {
        endsBowl(); parkRes();
        transitionKnifeToRest(Math.min(1, t * 1.45), { x: -1.0 - 0.22 * sp, y: 1.4, z: 0.42 }, { x: 0, y: biasYaw, z: 0 });
        const g = easeOut((t - 0.22) / 0.76);
        rig.daikonFront.forEach((s, i) => {
          const gp = gPos(i);
          s.position.set(lerp(cxAt(s) + dShiftX(i, 1, 1, 1, 1), gp.x, g), lerp(rig.daikonFrontBoardY[i], gp.y, g), lerp(0.42, gp.z, g));
          s.rotation.set(lerp(-Math.PI / 2, 0, g), 0, lerp(0, Math.PI / 2, g));
        });
        rig.scraper.position.set(lerp(WS.scraperParkX, -0.35 * mirror, g), lerp(WS.counterY, 0, Math.min(1, g * 2.2)), lerp(WS.scraperParkZ, 0.1, g));
        rig.scraper.rotation.set(0, lerp(Math.PI / 2, 0, Math.min(1, g * 2)), 0);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#9ed2f6');
      } else if (stage === 6) {
        endsBowl(); parkRes(); parkKnifeStatic();
        rig.daikonFront.forEach((s, i) => {
          const d = i * 0.05; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
          const p = arcOverRim(gPos(i), tPos(i), trayArcY, easeOut(u)); s.position.set(p.x, p.y, p.z); s.rotation.set(0, 0, Math.PI / 2);
        });
        const spP = arcOverRim({ x: -0.35 * mirror, y: 0, z: 0.1 }, { x: (WS.trayX - WS.trayW / 2 - 0.35) * mirror, y: 0.06, z: 0.0 }, trayArcY + 0.1, easeOut(t));
        rig.scraper.position.set(spP.x, spP.y, spP.z);
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#86e3b0');
      } else {
        endsBowl(); parkRes(); parkKnifeStatic(); parkScraperIdle();
        rig.daikonFront.forEach((s, i) => { const tp = tPos(i); s.position.set(tp.x, tp.y, tp.z); s.rotation.set(0, 0, Math.PI / 2); });
        rig.guideLine.visible = false; setReticle(false, 0, 0, false, '#e5e0d8');
      }
    }
  }
}

export { buildKnifeParkQuat, buildWedgeFlatQuat, CARROT_FLOOR, CARROT_SLOPES, CARROT_STOPS, DAIKON_STOPS, GATHER_SLOTS, TRAY_SLOTS };
export type { CenterOffset, CutSceneRig };
