import * as THREE from 'three';
import {
  buildBellPepperWedge,
  buildCalyxStem,
  buildCarrotChunk,
  buildCarrotCrownWithStem,
  buildCarrotShavePlank,
  buildChopstickGuard,
  buildCucumberSlab,
  buildCylinderEndCap,
  buildCylinderRound,
  buildDaikonSlab,
  buildEggplantSlab,
  buildHasselbackFin,
  buildKnife3D,
  buildLemonWedge,
  buildMangoPit,
  buildMangoWedge,
  buildObliqueHalfMoonSlab,
  buildOnionTipAndPeel,
  buildOnionWedge,
  buildOrangeWedge,
  buildPotatoEyeScrap,
  buildPotatoWedge,
  buildProduceBlockPiece,
  buildSafetyReticle,
  buildStemButton,
  buildTomatoWedge,
  buildWedgeFlatQuat,
  buildZucchiniSlab,
  computeSignedVolume,
} from '../src/components/cut3d/builders';
import {
  makeBellPepperFleshTexture,
  makeBellPepperSkinTexture,
  makeBrushedSteelMaps,
  makeCarrotFleshTexture,
  makeCarrotSkinTexture,
  makeCucumberFleshTexture,
  makeCucumberSkinTexture,
  makeDaikonFleshTexture,
  makeDaikonSkinTexture,
  makeDamascusRoughnessTexture,
  makeEggplantFleshTexture,
  makeEggplantSkinTexture,
  makeEndGrainMapleMaps,
  makeLemonFleshTexture,
  makeLemonSkinTexture,
  makeLinenTwillMaps,
  makeMangoFleshTexture,
  makeMangoSkinTexture,
  makeMoistureDecalTexture,
  makeOnionFleshTexture,
  makeOnionSkinTexture,
  makeOrangeFleshTexture,
  makeOrangeSkinTexture,
  makePotatoFleshTexture,
  makePotatoSkinTexture,
  makeScraperSteelTexture,
  makeSkinBumpTexture,
  makeStonewareGlazeTexture,
  makeTomatoFleshTexture,
  makeTsuchimeBumpTexture,
  makeWhiteOnionFleshTexture,
  makeWhiteOnionSkinTexture,
  makeYellowOnionFleshTexture,
  makeYellowOnionSkinTexture,
  makeZucchiniFleshTexture,
  makeZucchiniSkinTexture,
} from '../src/components/cut3d/textures';
import { arcOverRim, buildWorkstation, placeCenteredOn, restYOn, restYOnQuat, WS } from '../src/components/cut3d/workstation';
import {
  applyStagePose,
  buildKnifeParkQuat,
  CARROT_FLOOR,
  CARROT_SLOPES,
  CARROT_STOPS,
  DAIKON_STOPS,
  TRAY_SLOTS,
  type CutSceneRig,
} from '../src/components/cut3d/choreography';
import { BIAS_SLOPE } from '../src/components/cut3d/choreographyTypes';
import { defaultCutModeForKind, PRODUCE_3D_SPECS, TOTAL_STAGES, type Cut3DMode, type Produce3DKind } from '../src/components/cut3d/types';

(globalThis as Record<string, unknown>).document = {
  createElement: () => ({
    width: 512,
    height: 512,
    getContext: () =>
      new Proxy(
        {},
        {
          get: (_target, prop) =>
            prop === 'createLinearGradient' || prop === 'createRadialGradient'
              ? () => ({ addColorStop: () => {} })
              : () => {},
        },
      ),
  }),
};

function boxOf(obj: THREE.Object3D): THREE.Box3 {
  obj.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(obj);
}

function overlapVol(a: THREE.Box3, b: THREE.Box3, eps = 0.015): number {
  const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x) - eps;
  const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y) - eps;
  const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z) - eps;
  return ox > 0 && oy > 0 && oz > 0 ? ox * oy * oz : 0;
}

function boxGap(a: THREE.Box3, b: THREE.Box3): number {
  const gx = Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x);
  const gy = Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y);
  const gz = Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z);
  return Math.hypot(gx, gy, gz);
}

function groupSignedVolume(group: THREE.Object3D): number {
  let total = 0;
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) total += computeSignedVolume((obj as THREE.Mesh).geometry);
  });
  return total;
}

let failures = 0;
function check(ok: boolean, msg: string) {
  if (!ok) {
    failures++;
    console.error(`  [FAIL] ${msg}`);
  }
}

// GATE 1: Signed-volume & PBR ColorSpace Proof across ALL 12 Produce Models (72 solids)
console.log('=== GATE 1: GEOMETRY (72 SOLIDS) & PBR COLORSPACE PROOF ===');
const mat = new THREE.MeshStandardMaterial();
let solidCount = 0;
for (let i = 0; i < 6; i++) {
  const th0 = (i * Math.PI) / 3;
  const th1 = ((i + 1) * Math.PI) / 3;
  const pairs: Array<[string, THREE.Object3D]> = [
    [`tomato[${i}]`, buildTomatoWedge(th0, th1, mat, mat)],
    [`onion[${i}]`, buildOnionWedge(th0, th1, mat, mat)],
    [`potato[${i}]`, buildPotatoWedge(th0, th1, mat, mat)],
    [`mango[${i}]`, buildMangoWedge(th0, th1, mat, mat)],
    [`bell-pepper[${i}]`, buildBellPepperWedge(th0, th1, mat, mat)],
    [`orange[${i}]`, buildOrangeWedge(th0, th1, mat, mat)],
    [`lemon[${i}]`, buildLemonWedge(th0, th1, mat, mat)],
    [`carrot[${i}]`, buildCarrotChunk(CARROT_STOPS[i], CARROT_SLOPES[i], CARROT_STOPS[i + 1], CARROT_SLOPES[i + 1], CARROT_FLOOR, mat, mat)],
    [`daikon[${i}]`, buildDaikonSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 0.36, 1, mat, mat)],
    [`cucumber[${i}]`, buildCucumberSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 0.33, 1, mat, mat)],
    [`zucchini[${i}]`, buildZucchiniSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 0.34, 1, mat, mat)],
    [`eggplant[${i}]`, buildEggplantSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 0.35, 1, mat, mat)],
  ];
  for (const [label, g] of pairs) {
    const v = groupSignedVolume(g);
    const b = boxOf(g);
    const finite = Number.isFinite(b.min.x) && Number.isFinite(b.max.y) && Number.isFinite(b.max.z);
    check(v > 0 && finite, `${label}: signedVol=${v.toFixed(4)} finite=${finite}`);
    solidCount++;
  }
}

const mapleM = makeEndGrainMapleMaps();
const linenM = makeLinenTwillMaps();
const steelM = makeBrushedSteelMaps();
const albedoList = [
  ['maple.map', mapleM.map], ['linen.map', linenM.map], ['steel.map', steelM.map],
  ['stoneware', makeStonewareGlazeTexture()], ['scraper', makeScraperSteelTexture()],
  ['tomatoFlesh', makeTomatoFleshTexture()], ['onionSkin', makeOnionSkinTexture()], ['onionFlesh', makeOnionFleshTexture()],
  ['carrotSkin', makeCarrotSkinTexture()], ['carrotFlesh', makeCarrotFleshTexture()],
  ['daikonSkin', makeDaikonSkinTexture()], ['daikonFlesh', makeDaikonFleshTexture()],
  ['potatoSkin', makePotatoSkinTexture()], ['potatoFlesh', makePotatoFleshTexture()],
  ['cucumberSkin', makeCucumberSkinTexture()], ['cucumberFlesh', makeCucumberFleshTexture()],
  ['mangoSkin', makeMangoSkinTexture()], ['mangoFlesh', makeMangoFleshTexture()],
  ['bellPepperSkin', makeBellPepperSkinTexture()], ['bellPepperFlesh', makeBellPepperFleshTexture()],
  ['orangeSkin', makeOrangeSkinTexture()], ['orangeFlesh', makeOrangeFleshTexture()],
  ['lemonSkin', makeLemonSkinTexture()], ['lemonFlesh', makeLemonFleshTexture()],
  ['zucchiniSkin', makeZucchiniSkinTexture()], ['zucchiniFlesh', makeZucchiniFleshTexture()],
  ['eggplantSkin', makeEggplantSkinTexture()], ['eggplantFlesh', makeEggplantFleshTexture()],
  ['yellowOnionSkin', makeYellowOnionSkinTexture()], ['yellowOnionFlesh', makeYellowOnionFleshTexture()],
  ['whiteOnionSkin', makeWhiteOnionSkinTexture()], ['whiteOnionFlesh', makeWhiteOnionFleshTexture()],
] as const;
for (const [nm, t] of albedoList) {
  check(t.colorSpace === THREE.SRGBColorSpace, `Albedo ${nm} must be SRGBColorSpace`);
}
const linearList = [
  ['maple.bump', mapleM.bumpMap], ['maple.rough', mapleM.roughnessMap],
  ['linen.bump', linenM.bumpMap], ['steel.rough', steelM.roughnessMap],
  ['skinBump', makeSkinBumpTexture()], ['tsuchimeBump', makeTsuchimeBumpTexture()],
  ['damascusRough', makeDamascusRoughnessTexture()], ['moistureAlpha', makeMoistureDecalTexture()],
] as const;
for (const [nm, t] of linearList) {
  check(t.colorSpace === THREE.NoColorSpace, `Linear data map ${nm} must be NoColorSpace`);
}
console.log(`  Checked ${solidCount} solids + ${albedoList.length + linearList.length} PBR texture color spaces (failures=${failures})`);

// GATE 2: Headless Box3 + Stage Continuity + Zero Floating Attachments + Mirror Symmetry across ALL 12 produce + all recipe cut modes
console.log('=== GATE 2: HEADLESS BOX3, GAP & CONTINUITY AUDIT (21 MODEL×MODE PAIRS x 8 STAGES x MIRROR ±1) ===');
const ALL_KINDS: Produce3DKind[] = [
  'tomato', 'onion', 'carrot', 'daikon', 'potato', 'cucumber',
  'mango', 'bell-pepper', 'orange', 'lemon', 'zucchini', 'eggplant',
];
const AUDIT_CASES: Array<{ kind: Produce3DKind; cutMode: Cut3DMode }> = [
  ...ALL_KINDS.map((kind) => ({ kind, cutMode: defaultCutModeForKind(kind) })),
  { kind: 'onion', cutMode: 'pole-to-pole' },
  { kind: 'daikon', cutMode: 'bias-halfmoon' },
  { kind: 'zucchini', cutMode: 'rounds' },
  { kind: 'tomato', cutMode: 'rounds' },
  { kind: 'carrot', cutMode: 'plank-stick' },
  { kind: 'carrot', cutMode: 'dice-grid' },
  { kind: 'mango', cutMode: 'cheek-cube' },
  { kind: 'potato', cutMode: 'hasselback' },
  { kind: 'cucumber', cutMode: 'pai-smash' },
];

for (const { kind, cutMode } of AUDIT_CASES) {
  const tag = `${kind}:${cutMode}`;
  for (const mirror of [1, -1]) {
    const spec = PRODUCE_3D_SPECS[kind];
    const scene = new THREE.Scene();
    const station = buildWorkstation(mirror < 0, spec.juiceHex);
    scene.add(station.group);
    const knife = buildKnife3D(cutMode === 'pai-smash' ? 'cleaver' : spec.knifeStyle);
    const bladeMinOffset = -boxOf(knife).min.y;
    const knifeParkQuat = buildKnifeParkQuat(mirror);
    const knifeParkY = restYOnQuat(knife, WS.restTopY, knifeParkQuat);
    scene.add(knife);
    const safety = buildSafetyReticle(); scene.add(safety.group);
    const guideLine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 2.3), new THREE.MeshBasicMaterial()); scene.add(guideLine);

    const rig: CutSceneRig = {
      kind, cutMode, knife, bladeMinOffset, knifeParkQuat, knifeParkY, scraper: station.scraper, moistureMat: station.moistureMat, guideLine,
      safetyGroup: safety.group, safetyRingMat: safety.ringMat, safetyArchMat: safety.archMat,
      halfRightGrp: null, halfLeftGrp: null,
      halfRightFlatOff: { ox: 0, oy: 0, oz: 0 }, halfLeftFlatOff: { ox: 0, oy: 0, oz: 0 },
      wedges: [], restQuats: [], wedgeBoardOff: [], wedgeTrayOff: [],
      calyxOrTip: null, calyxBowlOff: { ox: 0, oy: WS.bowlFloorY, oz: 0 },
      onionPeel: null, onionPeelBowlOff: { ox: 0, oy: WS.bowlFloorY, oz: 0 },
      carrotRootGrp: null, carrotChunks: [], carrotBoardOff: [], carrotTrayOff: [],
      carrotCrown: null, carrotCrownBowlY: WS.bowlFloorY, carrotTip: null, carrotTipBowlY: WS.bowlFloorY,
      carrotShave: null, carrotShaveBowlY: WS.bowlFloorY,
      daikonFront: [], daikonFrontBoardY: [], daikonTrayMoonOff: [],
      daikonBackL: null, daikonBackR: null, daikonReserveY: 0,
      daikonCrown: null, daikonCrownBowlY: WS.bowlFloorY, daikonTail: null, daikonTailBowlY: WS.bowlFloorY,
      blockPieces: [], blockBoardOff: [], blockTrayOff: [],
      blockScrapA: null, blockScrapABowlY: WS.bowlFloorY, blockScrapB: null, blockScrapBBowlY: WS.bowlFloorY,
      hasselBase: null, hasselChopF: null, hasselChopB: null,
    };

    const isBlockMode =
      cutMode === 'plank-stick' || cutMode === 'dice-grid' || cutMode === 'cheek-cube' || cutMode === 'hasselback';

    const isRadial =
      !isBlockMode &&
      cutMode !== 'rounds' &&
      (kind === 'tomato' || kind === 'onion' || kind === 'potato' ||
        kind === 'mango' || kind === 'bell-pepper' || kind === 'orange' || kind === 'lemon');

    if (isBlockMode) {
      if (cutMode === 'hasselback') {
        rig.hasselBase = new THREE.Group();
        const baseMesh = buildProduceBlockPiece(1.8, 0.18, 0.92, mat, mat, { px: true, nx: true, ny: true, pz: true, nz: true });
        baseMesh.position.y = 0.09;
        rig.hasselBase.add(baseMesh);
        for (let i = 0; i < 6; i++) {
          const fin = buildHasselbackFin(0.292, 0.54, 0.92, mat, mat, i === 0, i === 5);
          rig.hasselBase.add(fin); rig.blockPieces.push(fin);
        }
        rig.hasselChopF = buildChopstickGuard(); rig.hasselChopB = buildChopstickGuard();
        scene.add(rig.hasselBase, rig.hasselChopF, rig.hasselChopB);
      } else if (cutMode === 'plank-stick') {
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 6; i++) {
          const p = buildProduceBlockPiece(1.32, 0.22, 0.22, mat, mat);
          scene.add(p); rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildProduceBlockPiece(0.18, 0.44, 0.66, mat, mat);
        rig.blockScrapB = buildProduceBlockPiece(0.18, 0.44, 0.66, mat, mat);
        rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      } else if (cutMode === 'cheek-cube') {
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 8; i++) {
          const p = buildProduceBlockPiece(0.34, 0.34, 0.34, mat, mat);
          scene.add(p); rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildMangoPit(); rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapB = buildStemButton('#5c4528', false); rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      } else {
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 8; i++) {
          const p = buildProduceBlockPiece(0.36, 0.36, 0.36, mat, mat);
          scene.add(p); rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildProduceBlockPiece(0.16, 0.36, 0.72, mat, mat);
        rig.blockScrapB = buildProduceBlockPiece(0.16, 0.36, 0.72, mat, mat);
        rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      }
    } else if (isRadial) {
      rig.halfRightGrp = new THREE.Group(); rig.halfLeftGrp = new THREE.Group(); scene.add(rig.halfRightGrp, rig.halfLeftGrp);
      const perHalf = cutMode === 'pole-to-pole' ? 4 : 3;
      const totalSlices = perHalf * 2;
      const sliceStep = (Math.PI * 2) / totalSlices;
      for (let i = 0; i < totalSlices; i++) {
        const th0 = i * sliceStep; const th1 = (i + 1) * sliceStep;
        const w =
          kind === 'tomato' ? buildTomatoWedge(th0, th1, mat, mat)
          : kind === 'onion' ? buildOnionWedge(th0, th1, mat, mat)
          : kind === 'potato' ? buildPotatoWedge(th0, th1, mat, mat)
          : kind === 'mango' ? buildMangoWedge(th0, th1, mat, mat)
          : kind === 'bell-pepper' ? buildBellPepperWedge(th0, th1, mat, mat)
          : kind === 'orange' ? buildOrangeWedge(th0, th1, mat, mat)
          : buildLemonWedge(th0, th1, mat, mat);
        (i < perHalf ? rig.halfRightGrp : rig.halfLeftGrp).add(w); rig.wedges.push(w);
        const yaw = cutMode === 'pole-to-pole' ? 0 : TRAY_SLOTS[i].yaw;
        const q = buildWedgeFlatQuat(th0, yaw); rig.restQuats.push(q);
        rig.wedgeBoardOff.push(placeCenteredOn(w, q, WS.boardTopY));
        rig.wedgeTrayOff.push(placeCenteredOn(w, q, WS.trayFloorY));
      }
      rig.halfRightFlatOff = placeCenteredOn(rig.halfRightGrp, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.boardTopY);
      rig.halfLeftFlatOff = placeCenteredOn(rig.halfLeftGrp, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), WS.boardTopY);
      if (kind === 'tomato') {
        rig.calyxOrTip = buildCalyxStem(); rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirror, 0)), WS.bowlFloorY); scene.add(rig.calyxOrTip);
      } else if (kind === 'onion') {
        const { tip, peel } = buildOnionTipAndPeel();
        rig.calyxOrTip = tip; rig.calyxBowlOff = placeCenteredOn(tip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirror, 0)), WS.bowlFloorY);
        rig.onionPeel = peel; rig.onionPeelBowlOff = placeCenteredOn(peel, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, 0.5, 0.25)), WS.bowlFloorY + 0.02); scene.add(tip, peel);
      } else if (kind === 'potato') {
        rig.calyxOrTip = buildPotatoEyeScrap(); rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirror, 0)), WS.bowlFloorY); scene.add(rig.calyxOrTip);
      } else if (kind === 'bell-pepper') {
        rig.calyxOrTip = buildStemButton('#35682a', true); rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirror, 0)), WS.bowlFloorY); scene.add(rig.calyxOrTip);
      } else {
        rig.calyxOrTip = buildStemButton('#4c7c32', false); rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirror, 0)), WS.bowlFloorY); scene.add(rig.calyxOrTip);
      }
    } else if (kind === 'carrot') {
      rig.carrotRootGrp = new THREE.Group(); scene.add(rig.carrotRootGrp);
      for (let i = 0; i < 6; i++) {
        const ch = buildCarrotChunk(CARROT_STOPS[i], CARROT_SLOPES[i], CARROT_STOPS[i + 1], CARROT_SLOPES[i + 1], CARROT_FLOOR, mat, mat);
        rig.carrotRootGrp.add(ch); rig.carrotChunks.push(ch);
        const q0 = new THREE.Quaternion(); rig.carrotBoardOff.push(placeCenteredOn(ch, q0, WS.boardTopY)); rig.carrotTrayOff.push(placeCenteredOn(ch, q0, WS.trayFloorY));
      }
      rig.carrotCrown = buildCarrotCrownWithStem(mat); rig.carrotCrownBowlY = restYOn(rig.carrotCrown, WS.bowlFloorY, 0, 0, 0);
      rig.carrotTip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.26, 20), mat); rig.carrotTip.rotation.z = -Math.PI / 2; rig.carrotTipBowlY = restYOn(rig.carrotTip, WS.bowlFloorY, 0, 0, -Math.PI / 2);
      rig.carrotShave = buildCarrotShavePlank(mat, mat); rig.carrotShaveBowlY = restYOn(rig.carrotShave, WS.bowlFloorY + 0.01, 0.06, 0.35, 0.02);
      scene.add(rig.carrotCrown, rig.carrotTip, rig.carrotShave);
    } else {
      const isTomatoRounds = kind === 'tomato' && cutMode === 'rounds';
      const rad = isTomatoRounds ? 0.52 : kind === 'cucumber' ? 0.33 : kind === 'zucchini' ? 0.34 : kind === 'eggplant' ? 0.35 : 0.36;
      const flute = kind === 'cucumber' ? 0.045 : kind === 'zucchini' ? 0.025 : 0;
      if (cutMode === 'rounds') {
        const stops = isTomatoRounds ? [-0.96, -0.64, -0.32, 0.0, 0.32, 0.64, 0.96] : DAIKON_STOPS;
        const radFn = isTomatoRounds
          ? (x: number) => 0.52 * Math.sqrt(Math.max(0.24, 1 - Math.pow(x / 1.08, 2) * 0.78))
          : () => rad;
        for (let i = 0; i < 6; i++) {
          const coin = buildCylinderRound(stops[i], stops[i + 1], radFn, mat, mat, flute);
          scene.add(coin); rig.daikonFront.push(coin); rig.daikonFrontBoardY.push(restYOn(coin, WS.boardTopY, 0, 0, 0));
          rig.daikonTrayMoonOff.push(placeCenteredOn(coin, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.trayFloorY));
        }
        const capRad = isTomatoRounds ? radFn(-0.96) : rad;
        rig.daikonCrown = buildCylinderEndCap(capRad, mat, '#486e2d', kind === 'eggplant' || isTomatoRounds); rig.daikonCrownBowlY = restYOn(rig.daikonCrown, WS.bowlFloorY, 0, 0, 0);
        rig.daikonTail = buildCylinderEndCap(capRad * 0.98, mat); rig.daikonTail.rotation.y = Math.PI; rig.daikonTailBowlY = restYOn(rig.daikonTail, WS.bowlFloorY, 0, Math.PI, 0);
        scene.add(rig.daikonCrown, rig.daikonTail);
      } else {
        const isBias = cutMode === 'bias-halfmoon' || cutMode === 'pai-smash';
        const biasSlopes = [0, BIAS_SLOPE, BIAS_SLOPE, 0, BIAS_SLOPE, BIAS_SLOPE, 0];
        const makeSlab = (x0: number, x1: number, sz: 1 | -1, idx?: number) => {
          if (isBias && idx !== undefined) {
            return buildObliqueHalfMoonSlab(x0, x1, biasSlopes[idx], biasSlopes[idx + 1], rad, sz, mat, mat, flute);
          }
          return kind === 'cucumber' ? buildCucumberSlab(x0, x1, rad, sz, mat, mat)
            : kind === 'zucchini' ? buildZucchiniSlab(x0, x1, rad, sz, mat, mat)
            : kind === 'eggplant' ? buildEggplantSlab(x0, x1, rad, sz, mat, mat)
            : buildDaikonSlab(x0, x1, rad, sz, mat, mat);
        };
        for (let i = 0; i < 6; i++) {
          const sl = makeSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 1, i);
          scene.add(sl); rig.daikonFront.push(sl); rig.daikonFrontBoardY.push(restYOn(sl, WS.boardTopY, -Math.PI / 2, 0, 0));
          rig.daikonTrayMoonOff.push(placeCenteredOn(sl, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.trayFloorY));
        }
        rig.daikonBackL = makeSlab(-1.08, 0, -1);
        rig.daikonBackR = makeSlab(0, 1.08, -1);
        rig.daikonReserveY = restYOn(rig.daikonBackL, WS.boardTopY, Math.PI / 2, 0, 0);
        rig.daikonCrown = buildCylinderEndCap(rad, mat, '#486e2d', kind === 'eggplant'); rig.daikonCrownBowlY = restYOn(rig.daikonCrown, WS.bowlFloorY, 0, 0, 0);
        rig.daikonTail = buildCylinderEndCap(rad * 0.98, mat); rig.daikonTail.rotation.y = Math.PI; rig.daikonTailBowlY = restYOn(rig.daikonTail, WS.bowlFloorY, 0, Math.PI, 0);
        scene.add(rig.daikonBackL, rig.daikonBackR, rig.daikonCrown, rig.daikonTail);
      }
    }

    const list =
      rig.hasselBase ? [rig.hasselBase]
      : rig.blockPieces.length ? rig.blockPieces
      : rig.wedges.length ? rig.wedges
      : rig.carrotChunks.length ? rig.carrotChunks
      : rig.daikonFront;
    const trayX = WS.trayX * mirror;
    const bowlX = WS.bowlX * mirror;

    // Stage 0 zero-floating-attachment check (crown/stem/tip/end-trims/pit must physically touch body!)
    applyStagePose(rig, 0, 0, 1, mirror);
    scene.updateMatrixWorld(true);
    const bodyBox = new THREE.Box3();
    for (const p of list) bodyBox.union(boxOf(p));
    for (const att of [rig.calyxOrTip, rig.carrotCrown, rig.carrotTip, rig.daikonCrown, rig.daikonTail, rig.blockScrapA, rig.blockScrapB]) {
      if (!att) continue;
      const gap = boxGap(bodyBox, boxOf(att));
      check(gap < 0.025, `${tag}(m=${mirror}) S0 attachment floating gap=${gap.toFixed(4)}`);
    }

    for (let st = 0; st < TOTAL_STAGES; st++) {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        applyStagePose(rig, st, t, 1, mirror);
        scene.updateMatrixWorld(true);
        const kb = boxOf(knife);
        const overBoard = kb.max.x > -WS.boardW / 2 && kb.min.x < WS.boardW / 2 && kb.max.z > WS.boardZ - WS.boardD / 2 && kb.min.z < WS.boardZ + WS.boardD / 2;
        check(!(overBoard && kb.min.y < -0.025), `${tag}(m=${mirror}) S${st} t=${t} knife sunk ${kb.min.y.toFixed(3)}`);
      }
      if (st === 5 || st === 7) {
        const boxes = list.map((o) => boxOf(o));
        for (let i = 0; i < boxes.length; i++) {
          const b = boxes[i];
          const expY = st === 5 ? WS.boardTopY : WS.trayFloorY;
          check(Math.abs(b.min.y - expY) < 0.02, `${tag}(m=${mirror}) S${st} piece[${i}] minY=${b.min.y.toFixed(3)} != ${expY}`);
          if (st === 7) {
            check(b.min.x >= trayX - WS.trayW / 2 + WS.trayWall && b.max.x <= trayX + WS.trayW / 2 - WS.trayWall, `${kind}(m=${mirror}) S7 piece[${i}] outside tray X`);
          }
          for (let j = i + 1; j < boxes.length; j++) check(overlapVol(b, boxes[j]) <= 0.002, `${kind}(m=${mirror}) S${st} overlap ${i}<->${j}`);
        }
      }
      if (st === 7) {
        const kb = boxOf(knife);
        check(Math.abs(kb.min.y - WS.restTopY) < 0.015, `${kind}(m=${mirror}) S7 knife restY=${kb.min.y.toFixed(3)}`);
        check(station.moistureMat.opacity === 0, `${kind}(m=${mirror}) S7 moisture decal not wiped clean`);
        for (const scrap of [rig.calyxOrTip, rig.onionPeel, rig.carrotCrown, rig.carrotTip, rig.carrotShave, rig.daikonCrown, rig.daikonTail]) {
          if (!scrap) continue;
          const b = boxOf(scrap);
          const mr = Math.max(
            Math.hypot(b.min.x - bowlX, b.min.z - WS.bowlZ), Math.hypot(b.max.x - bowlX, b.min.z - WS.bowlZ),
            Math.hypot(b.min.x - bowlX, b.max.z - WS.bowlZ), Math.hypot(b.max.x - bowlX, b.max.z - WS.bowlZ),
          );
          check(mr <= WS.bowlOuterR - 0.01 && b.min.y >= WS.bowlFloorY - 0.02, `${kind}(m=${mirror}) S7 scrap out of bowl r=${mr.toFixed(2)} minY=${b.min.y.toFixed(3)}`);
        }
      }
    }
    for (const [a, b] of [[4, 5], [5, 6], [6, 7]] as const) {
      applyStagePose(rig, a, 1, 1, mirror); scene.updateMatrixWorld(true);
      const pA = list.map((o) => boxOf(o).getCenter(new THREE.Vector3()));
      applyStagePose(rig, b, 0, 1, mirror); scene.updateMatrixWorld(true);
      const pB = list.map((o) => boxOf(o).getCenter(new THREE.Vector3()));
      const jump = Math.max(...pA.map((v, i) => v.distanceTo(pB[i])));
      check(jump < 0.005, `${kind}(m=${mirror}) jump S${a}->S${b}=${jump.toFixed(4)}`);
    }
  }
}
console.log(`  Completed ${ALL_KINDS.length} produce x 8 stages x 2 handedness (failures=${failures})`);

// GATE 3: Rim-clearance assertions
console.log('=== GATE 3: PARABOLIC RIM-CLEARANCE ASSERTIONS ===');
const bowlRimX = WS.bowlX + WS.bowlOuterR;
const trayRimX = WS.trayX - WS.trayW / 2;
const transfers: Array<[string, { x: number; y: number; z: number }, { x: number; y: number; z: number }, number, number, number]> = [
  ['calyx/eye->bowl', { x: 0, y: 0.94, z: 0 }, { x: WS.bowlX, y: WS.bowlFloorY, z: WS.bowlZ }, WS.bowlRimY + 0.68, bowlRimX, WS.bowlRimY],
  ['peel->bowl', { x: 0, y: 0.46, z: 0 }, { x: WS.bowlX + 0.16, y: WS.bowlFloorY + 0.02, z: WS.bowlZ + 0.12 }, WS.bowlRimY + 0.93, bowlRimX, WS.bowlRimY],
  ['shave->bowl', { x: 0, y: 0.025, z: 0 }, { x: WS.bowlX, y: WS.bowlFloorY + 0.01, z: WS.bowlZ - 0.14 }, WS.bowlRimY + 0.68, bowlRimX, WS.bowlRimY],
  ['piece->tray', { x: 1.88, y: 0, z: 0 }, { x: WS.trayX - 0.78, y: WS.trayFloorY, z: WS.trayZ }, WS.trayRimY + 0.64, trayRimX, WS.trayRimY],
];
for (const [name, p0, p1, clrY, rimX, rimY] of transfers) {
  let minClr = Infinity;
  for (let s = 1; s < 200; s++) {
    const pt = arcOverRim(p0, p1, clrY, s / 200);
    if (Math.abs(pt.x - rimX) < 0.22) minClr = Math.min(minClr, pt.y - rimY);
  }
  check(minClr >= 0.08, `${name} rim clearance=${minClr.toFixed(3)} < 0.08`);
}
console.log(`  Checked ${transfers.length} rim crossings (failures=${failures})`);

if (failures > 0) {
  console.error(`\nKODOKU_REDO_3D_AUDIT_FAILED (${failures} issues)`);
  process.exit(1);
}
console.log(`\nKODOKU_REDO_3D_AUDIT_PASSED (0 failures across ${solidCount} solids, ${albedoList.length + linearList.length} PBR maps, ${ALL_KINDS.length} produce x 8 stages x mirror ±1 + zero floating attachments)`);
