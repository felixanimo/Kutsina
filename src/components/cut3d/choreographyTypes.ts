import * as THREE from 'three';
import { clamp01, lerp, smooth } from './builders';
import type { Cut3DMode, Produce3DKind } from './types';

export const CARROT_STOPS = [-1.05, -0.7, -0.35, 0.0, 0.35, 0.7, 1.05];
export const CARROT_SLOPES = [0, 0.46, -0.42, 0.46, -0.42, 0.46, 0];
export const CARROT_FLOOR = -0.18;
export const DAIKON_STOPS = [-1.08, -0.72, -0.36, 0.0, 0.36, 0.72, 1.08];
export const BIAS_SLOPE = 0.45;

// Off-board PREP TRAY 2x3 organized mise-en-place slots (relative to WS.trayX, WS.trayZ)
export const TRAY_SLOTS = [
  { dx: -0.78, dz: -1.08, yaw: 0.0 },
  { dx: 0.78, dz: -1.08, yaw: 0.0 },
  { dx: -0.78, dz: 0.0, yaw: 0.0 },
  { dx: 0.78, dz: 0.0, yaw: 0.0 },
  { dx: -0.78, dz: 1.08, yaw: 0.0 },
  { dx: 0.78, dz: 1.08, yaw: 0.0 },
];

export const GATHER_SLOTS = [
  { x: 0.46, z: -1.06 },
  { x: 1.88, z: -1.06 },
  { x: 0.46, z: 0.0 },
  { x: 1.88, z: 0.0 },
  { x: 0.46, z: 1.06 },
  { x: 1.88, z: 1.06 },
];

export interface CenterOffset {
  ox: number;
  oy: number;
  oz: number;
}

export interface CutSceneRig {
  kind: Produce3DKind;
  cutMode: Cut3DMode;
  knife: THREE.Group;
  bladeMinOffset: number;
  knifeParkQuat: THREE.Quaternion;
  knifeParkY: number;
  scraper: THREE.Group;
  moistureMat: THREE.MeshPhysicalMaterial | null;
  guideLine: THREE.Mesh;
  safetyGroup: THREE.Group;
  safetyRingMat: THREE.MeshBasicMaterial;
  safetyArchMat: THREE.MeshBasicMaterial;
  // Radial 6-wedge family (tomato, onion, potato)
  halfRightGrp: THREE.Group | null;
  halfLeftGrp: THREE.Group | null;
  halfRightFlatOff: CenterOffset;
  halfLeftFlatOff: CenterOffset;
  wedges: THREE.Group[];
  restQuats: THREE.Quaternion[];
  wedgeBoardOff: CenterOffset[];
  wedgeTrayOff: CenterOffset[];
  calyxOrTip: THREE.Group | null;
  calyxBowlOff: CenterOffset;
  onionPeel: THREE.Group | null;
  onionPeelBowlOff: CenterOffset;
  // Carrot 45° oblique bias family
  carrotRootGrp: THREE.Group | null;
  carrotChunks: THREE.Group[];
  carrotBoardOff: CenterOffset[];
  carrotTrayOff: CenterOffset[];
  carrotCrown: THREE.Object3D | null;
  carrotCrownBowlY: number;
  carrotTip: THREE.Object3D | null;
  carrotTipBowlY: number;
  carrotShave: THREE.Group | null;
  carrotShaveBowlY: number;
  // Half-moon family (daikon, cucumber)
  daikonFront: THREE.Group[];
  daikonFrontBoardY: number[];
  daikonTrayMoonOff: CenterOffset[];
  daikonBackL: THREE.Group | null;
  daikonBackR: THREE.Group | null;
  daikonReserveY: number;
  daikonCrown: THREE.Object3D | null;
  daikonCrownBowlY: number;
  daikonTail: THREE.Object3D | null;
  daikonTailBowlY: number;
  // New recipe-accurate cut families (plank-stick, dice-grid, cheek-cube, hasselback)
  blockPieces: THREE.Group[];
  blockBoardOff: CenterOffset[];
  blockTrayOff: CenterOffset[];
  blockScrapA: THREE.Object3D | null;
  blockScrapABowlY: number;
  blockScrapB: THREE.Object3D | null;
  blockScrapBBowlY: number;
  hasselBase: THREE.Group | null;
  hasselChopF: THREE.Mesh | null;
  hasselChopB: THREE.Mesh | null;
}

export function buildKnifeParkQuat(mirror: number): THREE.Quaternion {
  const qFlat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), mirror * (Math.PI / 2));
  const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), mirror * (Math.PI / 2));
  return qSpin.multiply(qFlat);
}

export function setKnifeVertical(knife: THREE.Group, x: number, y: number, z: number, yawY: number, pitchX = 0, rollZ = 0) {
  knife.position.set(x, y, z);
  knife.rotation.order = 'YXZ';
  knife.rotation.set(pitchX, yawY, rollZ);
}

/**
 * Tactile 4-beat culinary stroke curve:
 *  0.00..0.16 anticipation hover -> 0.16..0.64 forward-down slicing draw ->
 *  0.64..0.72 crisp board-kiss beat -> 0.72..1.00 clean lift-out.
 */
export function culinaryStroke(u: number): { depth: number; draw: number; rockPitch: number } {
  const t = clamp01(u);
  if (t < 0.16) {
    const a = smooth(t / 0.16);
    return { depth: a * 0.08, draw: -0.22 * (1 - a * 0.25), rockPitch: -0.06 * a };
  }
  if (t < 0.64) {
    const s = smooth((t - 0.16) / 0.48);
    return { depth: lerp(0.08, 1.0, s), draw: lerp(-0.16, 0.24, s), rockPitch: lerp(-0.11, 0.05, s) };
  }
  if (t < 0.72) {
    return { depth: 1.0, draw: 0.24, rockPitch: 0.04 };
  }
  const l = smooth((t - 0.72) / 0.28);
  return { depth: 1.0 - l, draw: lerp(0.24, 0.0, l), rockPitch: lerp(0.04, 0.0, l) };
}
