import * as THREE from 'three';
import { buildWedgeFlatQuat, easeOut, lerp, smooth, type Vec3 } from './builders';
import { arcOverRim, WS } from './workstation';
import {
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

  if ((rig.kind === 'tomato' || rig.kind === 'onion' || rig.kind === 'potato') && rig.halfRightGrp && rig.halfLeftGrp) {
    const rTargetX = 1.18 * Math.max(0.85, sp);
    const lTargetX = -1.18 * Math.max(0.85, sp);
    const rGrpX = rTargetX + rig.halfRightFlatOff.ox;
    const lGrpX = lTargetX + rig.halfLeftFlatOff.ox;
    const rGrpY = rig.halfRightFlatOff.oy;
    const lGrpY = rig.halfLeftFlatOff.oy;
    const rGrpZ = rig.halfRightFlatOff.oz;
    const lGrpZ = rig.halfLeftFlatOff.oz;
    const topScrapY = rig.kind === 'tomato' ? 1.0 : rig.kind === 'onion' ? 0.9 : 0.94;
    const resetW = () => { for (let i = 0; i < 6; i++) { rig.wedges[i].position.set(0, 0, 0); rig.wedges[i].rotation.set(0, 0, 0); } };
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
    const s4End = (i: number) => {
      const isR = i < 3;
      const lz = i === 0 || i === 5 ? 0.44 * sp : i === 2 || i === 3 ? -0.44 * sp : 0;
      const gp = new THREE.Vector3(isR ? rGrpX : lGrpX, isR ? rGrpY : lGrpY, isR ? rGrpZ : lGrpZ);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, isR ? Math.PI / 2 : -Math.PI / 2));
      gp.add(tmpV.set(0, 0, lz).applyQuaternion(q));
      return { pos: { x: gp.x, y: gp.y, z: gp.z }, quat: q.clone() };
    };
    const gPos = (i: number): Vec3 => ({ x: GATHER_SLOTS[i].x * mirror + rig.wedgeBoardOff[i].ox, y: rig.wedgeBoardOff[i].oy, z: GATHER_SLOTS[i].z + rig.wedgeBoardOff[i].oz });
    const tPos = (i: number): Vec3 => ({ x: trayX + TRAY_SLOTS[i].dx * mirror + rig.wedgeTrayOff[i].ox, y: rig.wedgeTrayOff[i].oy, z: trayZ + TRAY_SLOTS[i].dz + rig.wedgeTrayOff[i].oz });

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
      if (t < 0.25) transitionKnifeFromRest(t / 0.25, { x: 0.24 * mirror, y: 1.5, z: 0.14 }, mirror * 0.3, 0.42);
      else {
        const sk = culinaryStroke((t - 0.25) / 0.55);
        setKnifeVertical(rig.knife, lerp(0.24 * mirror, -0.08 * mirror, smooth((t - 0.25) / 0.55)), lerp(1.5, 1.02, sk.depth), sk.draw * 0.5, mirror * 0.3, 0.42 + sk.rockPitch);
      }
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 1.02, 0); rig.guideLine.rotation.set(0, 0, Math.PI / 2); rig.guideLine.scale.set(1, 1, 0.32);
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
      rig.halfRightGrp.position.set(rGrpX, rGrpY, rGrpZ); rig.halfRightGrp.rotation.set(0, 0, Math.PI / 2);
      rig.halfLeftGrp.position.set(lGrpX, lGrpY, lGrpZ); rig.halfLeftGrp.rotation.set(0, 0, -Math.PI / 2);
      const c1 = easeOut((t - 0.26) / 0.22);
      const c2 = easeOut((t - 0.74) / 0.24);
      rig.wedges[0].position.set(0, 0, 0.44 * (cuttingR ? c1 : 1) * sp); rig.wedges[0].rotation.set(0, 0, 0);
      rig.wedges[1].position.set(0, 0, 0); rig.wedges[1].rotation.set(0, 0, 0);
      rig.wedges[2].position.set(0, 0, -0.44 * (cuttingR ? c2 : 1) * sp); rig.wedges[2].rotation.set(0, 0, 0);
      rig.wedges[3].position.set(0, 0, cuttingR ? 0 : -0.44 * c1 * sp); rig.wedges[3].rotation.set(0, 0, 0);
      rig.wedges[4].position.set(0, 0, 0); rig.wedges[4].rotation.set(0, 0, 0);
      rig.wedges[5].position.set(0, 0, cuttingR ? 0 : 0.44 * c2 * sp); rig.wedges[5].rotation.set(0, 0, 0);
      const inFirst = t < 0.5;
      const sk = culinaryStroke(inFirst ? t / 0.48 : (t - 0.5) / 0.48);
      const tx = cuttingR ? rTargetX : lTargetX;
      const sign = (cuttingR ? 1 : -1) * (inFirst ? 1 : -1);
      setKnifeVertical(rig.knife, tx + sk.draw, lerp(1.62, Math.max(bladeFloorY, 0.24), sk.depth), sign * 0.2, Math.PI / 2, sk.rockPitch * 0.7, sign * (Math.PI / 6));
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(tx, 0.012, sign * 0.14); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.5);
      setReticle(true, tx, 0, true, '#7dd3a2');
    } else if (stage === 5) {
      placeScrap(); placePeel();
      rig.halfRightGrp.position.set(0, 0, 0); rig.halfRightGrp.rotation.set(0, 0, 0);
      rig.halfLeftGrp.position.set(0, 0, 0); rig.halfLeftGrp.rotation.set(0, 0, 0);
      transitionKnifeToRest(Math.min(1, t * 1.45), { x: lTargetX, y: 1.45, z: 0.14 }, { x: 0, y: Math.PI / 2, z: 0 });
      const g = easeOut((t - 0.22) / 0.76);
      for (let i = 0; i < 6; i++) {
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
      for (let i = 0; i < 6; i++) {
        const d = i * 0.05; const u = Math.max(0, Math.min(1, (t - d) / (1 - d)));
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
      for (let i = 0; i < 6; i++) { const p1 = tPos(i); rig.wedges[i].position.set(p1.x, p1.y, p1.z); rig.wedges[i].quaternion.copy(rig.restQuats[i]); }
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
      rig.carrotCrown.position.set(-1.08, 0.36, 0); rig.carrotTip.position.set(1.18, 0.18, 0);
      rig.carrotShave.position.set(0, shaveH, 0); rig.carrotShave.rotation.set(0, 0, 0);
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
    } else if (stage === 1) {
      rig.carrotRootGrp.position.set(0, flatY, 0);
      rig.carrotChunks.forEach((ch, i) => { ch.position.set(cxAt(i), 0, 0); ch.rotation.set(0, 0, 0); });
      rig.carrotShave.position.set(0, shaveH, 0); rig.carrotShave.rotation.set(0, 0, 0);
      const cp = arcOverRim({ x: -1.08, y: 0.36, z: 0 }, { x: bowlX - 0.24 * mirror, y: rig.carrotCrownBowlY, z: bowlZ + 0.08 }, bowlArcY, easeOut((t - 0.34) / 0.32));
      const tp = arcOverRim({ x: 1.18, y: 0.18, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.carrotTipBowlY, z: bowlZ + 0.24 }, bowlArcY, easeOut((t - 0.7) / 0.3));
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
      rig.knife.position.set(lerp(0.85, -0.85, smooth(t / 0.42)), Math.max(bladeFloorY, 0.19), 0.18);
      rig.knife.rotation.order = 'XYZ'; rig.knife.rotation.set(0, 0, -Math.PI / 2 + 0.05);
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(0, 0.012, 0.18); rig.guideLine.rotation.set(0, Math.PI / 2, 0); rig.guideLine.scale.set(1, 1, 0.8);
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
      const cutX = CARROT_STOPS[seamIdx] + (cutsDone(seamIdx) - 2.0) * 0.34 * sp;
      const slope = CARROT_SLOPES[seamIdx];
      const sk = culinaryStroke(u);
      setKnifeVertical(rig.knife, cutX, lerp(1.6, Math.max(bladeFloorY, 0.24), sk.depth), sk.draw * 0.85, Math.atan(slope), sk.rockPitch);
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0); rig.guideLine.rotation.set(0, Math.atan(slope), 0); rig.guideLine.scale.set(1, 1, 0.44);
      setReticle(true, Math.max(-0.9, cutX - 0.45), 0, true, '#7dd3a2');
    } else if (stage === 5) {
      endsBowl(); shaveBowl(); rig.carrotRootGrp.position.set(0, 0, 0);
      transitionKnifeToRest(Math.min(1, t * 1.45), { x: 0.7 * mirror, y: 1.4, z: 0.1 }, { x: 0, y: 0.45, z: 0 });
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

  if ((rig.kind === 'daikon' || rig.kind === 'cucumber') && rig.daikonBackL && rig.daikonBackR && rig.daikonCrown && rig.daikonTail) {
    const cylY = rig.kind === 'cucumber' ? 0.33 : 0.36;
    const cxAt = (o: THREE.Object3D) => (o.userData.cx as number) ?? 0;
    const endsBowl = () => {
      rig.daikonCrown!.position.set(bowlX - 0.24 * mirror, rig.daikonCrownBowlY, bowlZ);
      rig.daikonTail!.position.set(bowlX + 0.22 * mirror, rig.daikonTailBowlY, bowlZ + 0.18);
    };
    const parkRes = () => {
      rig.daikonBackL!.position.set(cxAt(rig.daikonBackL!) - 0.28, rig.daikonReserveY, -1.34); rig.daikonBackL!.rotation.set(Math.PI / 2, 0, 0);
      rig.daikonBackR!.position.set(cxAt(rig.daikonBackR!) + 0.28, rig.daikonReserveY, -1.34); rig.daikonBackR!.rotation.set(Math.PI / 2, 0, 0);
    };
    const dShiftX = (i: number, cR0: number, cR1: number, cL0: number, cL1: number) =>
      i === 3 ? 0.28 : i === 4 ? 0.28 + 0.22 * cR0 * sp : i === 5 ? 0.28 + 0.22 * (cR0 + cR1) * sp
      : i === 2 ? -0.28 : i === 1 ? -0.28 - 0.22 * cL1 * sp : -0.28 - 0.22 * (cL0 + cL1) * sp;
    const DZ = [-0.28, -0.28, 0.36, 0.36, 1.0, 1.0];
    const gPos = (i: number): Vec3 => ({ x: GATHER_SLOTS[i].x * mirror + rig.daikonTrayMoonOff[i].ox, y: rig.daikonTrayMoonOff[i].oy - WS.trayFloorY, z: DZ[i] + rig.daikonTrayMoonOff[i].oz });
    const tPos = (i: number): Vec3 => ({ x: trayX + TRAY_SLOTS[i].dx * mirror + rig.daikonTrayMoonOff[i].ox, y: rig.daikonTrayMoonOff[i].oy, z: trayZ + TRAY_SLOTS[i].dz + rig.daikonTrayMoonOff[i].oz });

    if (stage === 0) {
      rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL), cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR), cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
      rig.daikonCrown.position.set(-1.14, cylY, 0); rig.daikonTail.position.set(1.14, cylY, 0);
      parkKnifeStatic(); parkScraperIdle(); rig.guideLine.visible = false; setReticle(true, 0, 0, false, '#e5e0d8');
    } else if (stage === 1) {
      rig.daikonFront.forEach((s) => { s.position.set(cxAt(s), cylY, 0); s.rotation.set(0, 0, 0); });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL), cylY, 0); rig.daikonBackL.rotation.set(0, 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR), cylY, 0); rig.daikonBackR.rotation.set(0, 0, 0);
      const cp = arcOverRim({ x: -1.14, y: cylY, z: 0 }, { x: bowlX - 0.24 * mirror, y: rig.daikonCrownBowlY, z: bowlZ }, bowlArcY, easeOut((t - 0.34) / 0.3));
      const tp = arcOverRim({ x: 1.14, y: cylY, z: 0 }, { x: bowlX + 0.22 * mirror, y: rig.daikonTailBowlY, z: bowlZ + 0.18 }, bowlArcY, easeOut((t - 0.68) / 0.3));
      rig.daikonCrown.position.set(cp.x, cp.y, cp.z); rig.daikonTail.position.set(tp.x, tp.y, tp.z);
      if (t < 0.22) transitionKnifeFromRest(t / 0.22, { x: -1.08, y: 1.5, z: 0 }, 0);
      else if (t < 0.56) { const sk = culinaryStroke((t - 0.22) / 0.34); setKnifeVertical(rig.knife, -1.08, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
      else { const sk = culinaryStroke((t - 0.56) / 0.4); setKnifeVertical(rig.knife, 1.08, lerp(1.5, bladeFloorY, sk.depth), sk.draw * 0.55, 0, sk.rockPitch * 0.4); }
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(t < 0.56 ? -1.08 : 1.08, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.46);
      setReticle(true, 0, 0, false, '#7dd3a2');
    } else if (stage === 2) {
      endsBowl(); const sk = culinaryStroke(t / 0.42); const fl = easeOut((t - 0.45) / 0.52); const dx = 0.28 * smooth((t - 0.25) / 0.2);
      rig.daikonFront.forEach((s, i) => { s.position.set(cxAt(s) + (i < 3 ? -dx : dx), lerp(cylY, rig.daikonFrontBoardY[i], fl), lerp(0, 0.42, fl)); s.rotation.set(lerp(0, -Math.PI / 2, fl), 0, 0); });
      rig.daikonBackL.position.set(cxAt(rig.daikonBackL) - dx, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -1.34, fl)); rig.daikonBackL.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
      rig.daikonBackR.position.set(cxAt(rig.daikonBackR) + dx, lerp(cylY, rig.daikonReserveY, fl), lerp(0, -1.34, fl)); rig.daikonBackR.rotation.set(lerp(0, Math.PI / 2, fl), 0, 0);
      setKnifeVertical(rig.knife, 0, lerp(1.85, Math.max(bladeFloorY, 0.24), sk.depth), sk.draw * 0.7, 0, sk.rockPitch * 0.3);
      parkScraperIdle(); rig.guideLine.visible = t < 0.45; rig.guideLine.position.set(0, 0.012, 0); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.72);
      setReticle(true, -0.5, 0, t < 0.45, '#f4d38c');
    } else if (stage === 3 || stage === 4) {
      endsBowl(); parkRes(); const cuttingR = stage === 3; const cutIdx = Math.min(1, Math.floor(t * 2)); const localT = t >= 1 ? 1 : (t * 2) % 1;
      const cR0 = !cuttingR ? 1 : cutIdx === 0 ? easeOut((localT - 0.5) / 0.46) : 1;
      const cR1 = !cuttingR ? 1 : cutIdx === 1 ? easeOut((localT - 0.5) / 0.46) : 0;
      const cL1 = cuttingR ? 0 : cutIdx === 0 ? easeOut((localT - 0.5) / 0.46) : 1;
      const cL0 = cuttingR ? 0 : cutIdx === 1 ? easeOut((localT - 0.5) / 0.46) : 0;
      rig.daikonFront.forEach((s, i) => { s.position.set(cxAt(s) + dShiftX(i, cR0, cR1, cL0, cL1), rig.daikonFrontBoardY[i], 0.42); s.rotation.set(-Math.PI / 2, 0, 0); });
      const cutX = cuttingR ? (cutIdx === 0 ? 0.64 : 1.0 + 0.22 * cR0 * sp) : (cutIdx === 0 ? -0.64 : -1.0 - 0.22 * cL1 * sp);
      const sk = culinaryStroke(localT);
      setKnifeVertical(rig.knife, cutX, lerp(1.6, Math.max(bladeFloorY, 0.24), sk.depth), 0.42 + sk.draw * 0.55, 0, sk.rockPitch * 0.25);
      parkScraperIdle(); rig.guideLine.visible = true; rig.guideLine.position.set(cutX, 0.012, 0.42); rig.guideLine.rotation.set(0, 0, 0); rig.guideLine.scale.set(1, 1, 0.42);
      setReticle(true, cutX + (cuttingR ? -0.36 : 0.36), 0.42, true, '#7dd3a2');
    } else if (stage === 5) {
      endsBowl(); parkRes();
      transitionKnifeToRest(Math.min(1, t * 1.45), { x: -1.0 * mirror, y: 1.4, z: 0.42 }, { x: 0, y: 0, z: 0 });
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

export { buildKnifeParkQuat, buildWedgeFlatQuat, CARROT_FLOOR, CARROT_SLOPES, CARROT_STOPS, DAIKON_STOPS, GATHER_SLOTS, TRAY_SLOTS };
export type { CenterOffset, CutSceneRig };
