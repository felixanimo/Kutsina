import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  defaultCutModeForKind,
  getStageSpecsForMode,
  GRIP_META,
  PRODUCE_3D_SPECS,
  TOTAL_STAGES,
  type CameraPreset,
  type ProduceCut3DProps,
} from './types';
import {
  makeBellPepperFleshTexture,
  makeBellPepperSkinTexture,
  makeCarrotFleshTexture,
  makeCarrotSkinTexture,
  makeCucumberFleshTexture,
  makeCucumberSkinTexture,
  makeDaikonFleshTexture,
  makeDaikonSkinTexture,
  makeEggplantFleshTexture,
  makeEggplantSkinTexture,
  makeLemonFleshTexture,
  makeLemonSkinTexture,
  makeMangoFleshTexture,
  makeMangoSkinTexture,
  makeOnionFleshTexture,
  makeOnionSkinTexture,
  makeOrangeFleshTexture,
  makeOrangeSkinTexture,
  makePotatoFleshTexture,
  makePotatoSkinTexture,
  makeSkinBumpTexture,
  makeTomatoFleshTexture,
  makeWhiteOnionFleshTexture,
  makeWhiteOnionSkinTexture,
  makeYellowOnionFleshTexture,
  makeYellowOnionSkinTexture,
  makeZucchiniFleshTexture,
  makeZucchiniSkinTexture,
} from './textures';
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
  clamp01,
  type Vec3,
} from './builders';
import { buildWorkstation, placeCenteredOn, restYOn, restYOnQuat, WS } from './workstation';
import {
  applyStagePose,
  buildKnifeParkQuat,
  CARROT_FLOOR,
  CARROT_SLOPES,
  CARROT_STOPS,
  DAIKON_STOPS,
  TRAY_SLOTS,
  type CutSceneRig,
} from './choreography';
import { BIAS_SLOPE } from './choreographyTypes';

const CAMERA_PRESETS: Record<CameraPreset, { pos: Vec3; target: Vec3 }> = {
  hero: { pos: { x: 0.25, y: 8.0, z: 10.45 }, target: { x: 0.25, y: -0.05, z: -0.08 } },
  top: { pos: { x: 0.25, y: 13.6, z: 0.55 }, target: { x: 0.25, y: -0.06, z: -0.08 } },
  side: { pos: { x: 0.25, y: 2.5, z: 11.2 }, target: { x: 0.25, y: 0.25, z: -0.08 } },
};

/** Gentle stage-aware framing accents when Auto-Cam is enabled (yields immediately on drag). */
function getAutoCamPose(stage: number, mirror: number): { pos: Vec3; target: Vec3 } {
  if (stage === 0 || stage === 7) return CAMERA_PRESETS.hero;
  if (stage === 1) {
    return {
      pos: { x: -0.85 * mirror, y: 7.45, z: 9.75 },
      target: { x: -0.95 * mirror, y: 0.0, z: -0.18 },
    };
  }
  if (stage >= 2 && stage <= 4) {
    return {
      pos: { x: 0.0, y: 6.45, z: 8.35 },
      target: { x: 0.0, y: 0.14, z: -0.02 },
    };
  }
  // Stage 5 & 6: frame Board -> Prep Tray transfer cleanly
  return {
    pos: { x: 1.45 * mirror, y: 7.55, z: 9.85 },
    target: { x: 1.55 * mirror, y: -0.04, z: -0.08 },
  };
}

export function ProduceCut3D({
  kind,
  cutMode,
  variety = 'default',
  knifeStyleOverride,
  badgeOverride,
  step,
  totalSteps = TOTAL_STAGES,
  spread = 1,
  speed = 'normal',
  leftHanded = false,
  animNonce = 0,
  showStageBar = false,
  onStageChange,
  onCanvasClick,
}: ProduceCut3DProps) {
  // @es:upd:kodoku-redo-3d studio IBL RoomEnvironment, sculpted workstation, forged knives, 12 produce, recipe-matched modes
  const spec = PRODUCE_3D_SPECS[kind];
  const activeCutMode = cutMode ?? defaultCutModeForKind(kind);
  const activeKnifeStyle = knifeStyleOverride ?? spec.knifeStyle;
  const stages = useMemo(() => getStageSpecsForMode(kind, activeCutMode), [kind, activeCutMode]);
  const badgeText = badgeOverride ?? spec.badge;
  const stage = useMemo(() => spec.mapGuideStep(step, totalSteps), [spec, step, totalSteps]);
  const stageSpec = stages[stage];
  const gripMeta = GRIP_META[stageSpec.grip];

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [autoCam, setAutoCam] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const stateRef = useRef({ stage, spread, speed, leftHanded, preset, autoCam, animNonce, kind });
  const animRef = useRef({ startMs: 0, t: 0, lastStage: stage, lastNonce: animNonce, lastKind: kind });

  useEffect(() => {
    stateRef.current = { stage, spread, speed, leftHanded, preset, autoCam, animNonce, kind };
    if (
      animRef.current.lastStage !== stage ||
      animRef.current.lastNonce !== animNonce ||
      animRef.current.lastKind !== kind
    ) {
      animRef.current = { startMs: performance.now(), t: 0, lastStage: stage, lastNonce: animNonce, lastKind: kind };
    }
  }, [stage, spread, speed, leftHanded, preset, autoCam, animNonce, kind]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError('3D workstation unavailable on this device (WebGL could not initialize).');
      return;
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D WebGL context was lost. Click Reload 3D view to restore.');
    };
    const onRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored, false);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#16120f');
    scene.fog = new THREE.Fog('#16120f', 16.5, 30);

    // Studio IBL via RoomEnvironment + PMREMGenerator (gives stainless steel, brass & stoneware true speculars)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.82;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(35, 16 / 9.2, 0.1, 50);
    camera.position.set(CAMERA_PRESETS.hero.pos.x, CAMERA_PRESETS.hero.pos.y, CAMERA_PRESETS.hero.pos.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(CAMERA_PRESETS.hero.target.x, CAMERA_PRESETS.hero.target.y, CAMERA_PRESETS.hero.target.z);
    controls.minDistance = 4.0;
    controls.maxDistance = 18.5;
    controls.maxPolarAngle = Math.PI * 0.47;

    // Dark-accent studio 3-point culinary lighting + shadow normalBias (eliminates surface shadow acne)
    scene.add(new THREE.HemisphereLight('#fff5e6', '#2a2119', 0.64));
    const keyLight = new THREE.DirectionalLight('#fff4e2', 2.22);
    keyLight.position.set(5.4, 10.6, 6.4);
    keyLight.castShadow = true;
    const shadowSize = dpr > 1.5 || window.innerWidth >= 900 ? 2048 : 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.left = -7.8;
    keyLight.shadow.camera.right = 7.8;
    keyLight.shadow.camera.top = 5.0;
    keyLight.shadow.camera.bottom = -5.0;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.035;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#cfe0f5', 0.84);
    rimLight.position.set(-6.2, 5.4, -5.8);
    scene.add(rimLight);

    const warmFill = new THREE.DirectionalLight('#f5c98a', 0.42);
    warmFill.position.set(-4.8, 3.8, 5.6);
    scene.add(warmFill);

    const station = buildWorkstation(leftHanded, spec.juiceHex);
    scene.add(station.group);

    const disposableTex: THREE.Texture[] = [...station.textures];
    const disposableMat: THREE.Material[] = [...station.materials];

    const knife = buildKnife3D(activeKnifeStyle);
    knife.updateMatrixWorld(true);
    const bladeMinOffset = -new THREE.Box3().setFromObject(knife).min.y;
    const knifeParkQuat = buildKnifeParkQuat(leftHanded ? -1 : 1);
    const knifeParkY = restYOnQuat(knife, WS.restTopY, knifeParkQuat);
    scene.add(knife);

    const safety = buildSafetyReticle();
    scene.add(safety.group);
    disposableMat.push(safety.ringMat, safety.archMat);

    const guideMat = new THREE.MeshBasicMaterial({ color: '#c84b31', transparent: true, opacity: 0.56 });
    const guideLine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 2.3), guideMat);
    guideLine.position.y = 0.008;
    scene.add(guideLine);
    disposableMat.push(guideMat);

    const rig: CutSceneRig = {
      kind,
      cutMode: activeCutMode,
      knife,
      bladeMinOffset,
      knifeParkQuat,
      knifeParkY,
      scraper: station.scraper,
      moistureMat: station.moistureMat,
      guideLine,
      safetyGroup: safety.group,
      safetyRingMat: safety.ringMat,
      safetyArchMat: safety.archMat,
      halfRightGrp: null,
      halfLeftGrp: null,
      halfRightFlatOff: { ox: 0, oy: 0, oz: 0 },
      halfLeftFlatOff: { ox: 0, oy: 0, oz: 0 },
      wedges: [],
      restQuats: [],
      wedgeBoardOff: [],
      wedgeTrayOff: [],
      calyxOrTip: null,
      calyxBowlOff: { ox: 0, oy: WS.bowlFloorY, oz: 0 },
      onionPeel: null,
      onionPeelBowlOff: { ox: 0, oy: WS.bowlFloorY, oz: 0 },
      carrotRootGrp: null,
      carrotChunks: [],
      carrotBoardOff: [],
      carrotTrayOff: [],
      carrotCrown: null,
      carrotCrownBowlY: WS.bowlFloorY,
      carrotTip: null,
      carrotTipBowlY: WS.bowlFloorY,
      carrotShave: null,
      carrotShaveBowlY: WS.bowlFloorY,
      daikonFront: [],
      daikonFrontBoardY: [],
      daikonTrayMoonOff: [],
      daikonBackL: null,
      daikonBackR: null,
      daikonReserveY: 0,
      daikonCrown: null,
      daikonCrownBowlY: WS.bowlFloorY,
      daikonTail: null,
      daikonTailBowlY: WS.bowlFloorY,
      blockPieces: [],
      blockBoardOff: [],
      blockTrayOff: [],
      blockScrapA: null,
      blockScrapABowlY: WS.bowlFloorY,
      blockScrapB: null,
      blockScrapBBowlY: WS.bowlFloorY,
      hasselBase: null,
      hasselChopF: null,
      hasselChopB: null,
    };

    const mirrorSign = leftHanded ? -1 : 1;

    const isBlockMode =
      activeCutMode === 'plank-stick' ||
      activeCutMode === 'dice-grid' ||
      activeCutMode === 'cheek-cube' ||
      activeCutMode === 'hasselback';

    const isRadial =
      !isBlockMode &&
      activeCutMode !== 'rounds' &&
      (kind === 'tomato' ||
        kind === 'onion' ||
        kind === 'potato' ||
        kind === 'mango' ||
        kind === 'bell-pepper' ||
        kind === 'orange' ||
        kind === 'lemon');

    if (isBlockMode) {
      const bumpTex = makeSkinBumpTexture();
      const skinTex =
        kind === 'onion'
          ? variety === 'yellow' ? makeYellowOnionSkinTexture()
            : variety === 'white' ? makeWhiteOnionSkinTexture()
            : makeOnionSkinTexture()
          : kind === 'carrot' ? makeCarrotSkinTexture()
          : kind === 'daikon' ? makeDaikonSkinTexture()
          : kind === 'potato' ? makePotatoSkinTexture()
          : kind === 'mango' ? makeMangoSkinTexture()
          : kind === 'bell-pepper' ? makeBellPepperSkinTexture()
          : null;
      const fleshTex =
        kind === 'onion'
          ? variety === 'yellow' ? makeYellowOnionFleshTexture()
            : variety === 'white' ? makeWhiteOnionFleshTexture()
            : makeOnionFleshTexture()
          : kind === 'carrot' ? makeCarrotFleshTexture()
          : kind === 'daikon' ? makeDaikonFleshTexture()
          : kind === 'potato' ? makePotatoFleshTexture()
          : kind === 'mango' ? makeMangoFleshTexture()
          : kind === 'bell-pepper' ? makeBellPepperFleshTexture()
          : makeTomatoFleshTexture();
      disposableTex.push(bumpTex, fleshTex);
      if (skinTex) disposableTex.push(skinTex);
      const isGlossy = kind === 'tomato' || kind === 'bell-pepper';
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: kind === 'tomato' ? '#cf2f1f' : '#ffffff',
        ...(skinTex ? { map: skinTex } : {}),
        bumpMap: bumpTex,
        bumpScale: isGlossy ? 0.007 : 0.013,
        roughness: isGlossy ? 0.16 : kind === 'potato' ? 0.72 : kind === 'mango' ? 0.3 : 0.4,
        clearcoat: isGlossy ? 0.86 : kind === 'mango' ? 0.42 : 0.12,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: isGlossy ? 0.18 : kind === 'potato' ? 0.56 : 0.28,
        clearcoat: isGlossy ? 0.58 : kind === 'mango' ? 0.44 : 0.16,
      });
      disposableMat.push(skinMat, fleshMat);

      if (activeCutMode === 'hasselback') {
        rig.hasselBase = new THREE.Group();
        const baseMesh = buildProduceBlockPiece(1.8, 0.18, 0.92, skinMat, fleshMat, { px: true, nx: true, ny: true, pz: true, nz: true });
        baseMesh.position.y = 0.09;
        rig.hasselBase.add(baseMesh);
        for (let i = 0; i < 6; i++) {
          const fin = buildHasselbackFin(0.292, 0.54, 0.92, skinMat, fleshMat, i === 0, i === 5);
          rig.hasselBase.add(fin);
          rig.blockPieces.push(fin);
        }
        rig.hasselChopF = buildChopstickGuard();
        rig.hasselChopB = buildChopstickGuard();
        scene.add(rig.hasselBase, rig.hasselChopF, rig.hasselChopB);
      } else if (activeCutMode === 'plank-stick') {
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 6; i++) {
          const p = buildProduceBlockPiece(1.32, 0.22, 0.22, skinMat, fleshMat, {
            py: i >= 3,
            ny: i < 3,
            pz: i % 3 === 2,
            nz: i % 3 === 0,
          });
          scene.add(p);
          rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildProduceBlockPiece(0.18, 0.44, 0.66, skinMat, fleshMat, { nx: true, py: true, ny: true, pz: true, nz: true });
        rig.blockScrapB = buildProduceBlockPiece(0.18, 0.44, 0.66, skinMat, fleshMat, { px: true, py: true, ny: true, pz: true, nz: true });
        rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      } else if (activeCutMode === 'cheek-cube') {
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 8; i++) {
          const isR = i < 4;
          const p = buildProduceBlockPiece(0.34, 0.34, 0.34, skinMat, fleshMat, {
            px: isR,
            nx: !isR,
          });
          scene.add(p);
          rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildMangoPit();
        rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapB = buildStemButton('#5c4528', false);
        rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      } else {
        // dice-grid: 8 uniform 0.36 cubes (2 rows Z x 4 cols X)
        const q0 = new THREE.Quaternion();
        for (let i = 0; i < 8; i++) {
          const p = buildProduceBlockPiece(0.36, 0.36, 0.36, skinMat, fleshMat, {
            py: true,
            pz: i >= 4,
            nz: i < 4,
          });
          scene.add(p);
          rig.blockPieces.push(p);
          rig.blockBoardOff.push(placeCenteredOn(p, q0, WS.boardTopY));
          rig.blockTrayOff.push(placeCenteredOn(p, q0, WS.trayFloorY));
        }
        rig.blockScrapA = buildProduceBlockPiece(0.16, 0.36, 0.72, skinMat, fleshMat, { nx: true, py: true, pz: true, nz: true });
        rig.blockScrapB = buildProduceBlockPiece(0.16, 0.36, 0.72, skinMat, fleshMat, { px: true, py: true, pz: true, nz: true });
        rig.blockScrapABowlY = restYOn(rig.blockScrapA, WS.bowlFloorY, 0, 0, 0);
        rig.blockScrapBBowlY = restYOn(rig.blockScrapB, WS.bowlFloorY, 0, 0, 0);
        scene.add(rig.blockScrapA, rig.blockScrapB);
      }
    } else if (isRadial) {
      const bumpTex = makeSkinBumpTexture();
      const skinTex =
        kind === 'onion'
          ? variety === 'yellow'
            ? makeYellowOnionSkinTexture()
            : variety === 'white'
              ? makeWhiteOnionSkinTexture()
              : makeOnionSkinTexture()
          : kind === 'potato' ? makePotatoSkinTexture()
          : kind === 'mango' ? makeMangoSkinTexture()
          : kind === 'bell-pepper' ? makeBellPepperSkinTexture()
          : kind === 'orange' ? makeOrangeSkinTexture()
          : kind === 'lemon' ? makeLemonSkinTexture()
          : null;
      const fleshTex =
        kind === 'onion'
          ? variety === 'yellow'
            ? makeYellowOnionFleshTexture()
            : variety === 'white'
              ? makeWhiteOnionFleshTexture()
              : makeOnionFleshTexture()
          : kind === 'potato' ? makePotatoFleshTexture()
          : kind === 'mango' ? makeMangoFleshTexture()
          : kind === 'bell-pepper' ? makeBellPepperFleshTexture()
          : kind === 'orange' ? makeOrangeFleshTexture()
          : kind === 'lemon' ? makeLemonFleshTexture()
          : makeTomatoFleshTexture();
      disposableTex.push(bumpTex, fleshTex);
      if (skinTex) disposableTex.push(skinTex);
      const isGlossy = kind === 'tomato' || kind === 'bell-pepper';
      const isCitrus = kind === 'orange' || kind === 'lemon';
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: kind === 'tomato' ? '#cf2f1f' : '#ffffff',
        ...(skinTex ? { map: skinTex } : {}),
        roughness: isGlossy ? 0.16 : isCitrus ? 0.42 : kind === 'potato' ? 0.72 : kind === 'mango' ? 0.3 : 0.38,
        bumpMap: bumpTex,
        bumpScale: isCitrus ? 0.022 : isGlossy ? 0.007 : 0.014,
        clearcoat: isGlossy ? 0.86 : kind === 'mango' ? 0.42 : isCitrus ? 0.34 : kind === 'onion' ? 0.18 : 0.04,
        clearcoatRoughness: isCitrus ? 0.24 : 0.14,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: isGlossy || isCitrus ? 0.18 : kind === 'mango' ? 0.24 : kind === 'potato' ? 0.56 : 0.32,
        clearcoat: isGlossy || isCitrus ? 0.62 : kind === 'mango' ? 0.46 : kind === 'onion' ? 0.2 : 0.08,
        clearcoatRoughness: 0.16,
      });
      disposableMat.push(skinMat, fleshMat);
      rig.halfRightGrp = new THREE.Group();
      rig.halfLeftGrp = new THREE.Group();
      scene.add(rig.halfRightGrp, rig.halfLeftGrp);
      const perHalf = activeCutMode === 'pole-to-pole' ? 4 : 3;
      const totalSlices = perHalf * 2;
      const sliceStep = (Math.PI * 2) / totalSlices;
      for (let i = 0; i < totalSlices; i++) {
        const th0 = i * sliceStep;
        const th1 = (i + 1) * sliceStep;
        const w =
          kind === 'tomato' ? buildTomatoWedge(th0, th1, skinMat, fleshMat)
          : kind === 'onion' ? buildOnionWedge(th0, th1, skinMat, fleshMat)
          : kind === 'potato' ? buildPotatoWedge(th0, th1, skinMat, fleshMat)
          : kind === 'mango' ? buildMangoWedge(th0, th1, skinMat, fleshMat)
          : kind === 'bell-pepper' ? buildBellPepperWedge(th0, th1, skinMat, fleshMat)
          : kind === 'orange' ? buildOrangeWedge(th0, th1, skinMat, fleshMat)
          : buildLemonWedge(th0, th1, skinMat, fleshMat);
        (i < perHalf ? rig.halfRightGrp : rig.halfLeftGrp).add(w);
        rig.wedges.push(w);
        const yaw = activeCutMode === 'pole-to-pole' ? 0 : TRAY_SLOTS[i].yaw;
        const q = buildWedgeFlatQuat(th0, yaw);
        rig.restQuats.push(q);
        rig.wedgeBoardOff.push(placeCenteredOn(w, q, WS.boardTopY));
        rig.wedgeTrayOff.push(placeCenteredOn(w, q, WS.trayFloorY));
      }
      rig.halfRightFlatOff = placeCenteredOn(rig.halfRightGrp, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.boardTopY);
      rig.halfLeftFlatOff = placeCenteredOn(rig.halfLeftGrp, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), WS.boardTopY);
      if (kind === 'tomato') {
        rig.calyxOrTip = buildCalyxStem();
        rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        scene.add(rig.calyxOrTip);
      } else if (kind === 'onion') {
        const { tip, peel } = buildOnionTipAndPeel(variety);
        rig.calyxOrTip = tip;
        rig.calyxBowlOff = placeCenteredOn(tip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        rig.onionPeel = peel;
        rig.onionPeelBowlOff = placeCenteredOn(peel, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, 0.5, 0.25)), WS.bowlFloorY + 0.02);
        scene.add(tip, peel);
      } else if (kind === 'potato') {
        rig.calyxOrTip = buildPotatoEyeScrap();
        rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        scene.add(rig.calyxOrTip);
      } else if (kind === 'bell-pepper') {
        rig.calyxOrTip = buildStemButton('#35682a', true);
        rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        scene.add(rig.calyxOrTip);
      } else if (kind === 'mango') {
        rig.calyxOrTip = buildStemButton('#5c4528', false);
        rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        scene.add(rig.calyxOrTip);
      } else {
        rig.calyxOrTip = buildStemButton('#4c7c32', false);
        rig.calyxBowlOff = placeCenteredOn(rig.calyxOrTip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        scene.add(rig.calyxOrTip);
      }
    } else if (kind === 'carrot') {
      const skinTex = makeCarrotSkinTexture();
      const fleshTex = makeCarrotFleshTexture();
      const bumpTex = makeSkinBumpTexture();
      disposableTex.push(skinTex, fleshTex, bumpTex);
      const skinMat = new THREE.MeshStandardMaterial({ map: skinTex, bumpMap: bumpTex, bumpScale: 0.012, roughness: 0.44 });
      const fleshMat = new THREE.MeshPhysicalMaterial({ map: fleshTex, roughness: 0.3, clearcoat: 0.22 });
      disposableMat.push(skinMat, fleshMat);
      rig.carrotRootGrp = new THREE.Group();
      scene.add(rig.carrotRootGrp);
      for (let i = 0; i < 6; i++) {
        const ch = buildCarrotChunk(CARROT_STOPS[i], CARROT_SLOPES[i], CARROT_STOPS[i + 1], CARROT_SLOPES[i + 1], CARROT_FLOOR, skinMat, fleshMat);
        rig.carrotRootGrp.add(ch);
        rig.carrotChunks.push(ch);
        const q0 = new THREE.Quaternion();
        rig.carrotBoardOff.push(placeCenteredOn(ch, q0, WS.boardTopY));
        rig.carrotTrayOff.push(placeCenteredOn(ch, q0, WS.trayFloorY));
      }
      rig.carrotCrown = buildCarrotCrownWithStem(skinMat);
      rig.carrotCrownBowlY = restYOn(rig.carrotCrown, WS.bowlFloorY, 0, 0, 0);
      rig.carrotTip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.26, 20), skinMat);
      rig.carrotTip.rotation.z = -Math.PI / 2;
      rig.carrotTip.castShadow = true;
      rig.carrotTipBowlY = restYOn(rig.carrotTip, WS.bowlFloorY, 0, 0, -Math.PI / 2);
      rig.carrotShave = buildCarrotShavePlank(skinMat, fleshMat);
      rig.carrotShaveBowlY = restYOn(rig.carrotShave, WS.bowlFloorY + 0.01, 0.06, 0.35, 0.02);
      scene.add(rig.carrotCrown, rig.carrotTip, rig.carrotShave);
    } else {
      const isTomatoRounds = kind === 'tomato' && activeCutMode === 'rounds';
      const isCuke = kind === 'cucumber';
      const isZuke = kind === 'zucchini';
      const isEgg = kind === 'eggplant';
      const skinTex =
        isTomatoRounds ? null
        : isCuke ? makeCucumberSkinTexture()
        : isZuke ? makeZucchiniSkinTexture()
        : isEgg ? makeEggplantSkinTexture()
        : makeDaikonSkinTexture();
      const fleshTex =
        isTomatoRounds ? makeTomatoFleshTexture()
        : isCuke ? makeCucumberFleshTexture()
        : isZuke ? makeZucchiniFleshTexture()
        : isEgg ? makeEggplantFleshTexture()
        : makeDaikonFleshTexture();
      const bumpTex = makeSkinBumpTexture();
      disposableTex.push(fleshTex, bumpTex);
      if (skinTex) disposableTex.push(skinTex);
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: isTomatoRounds ? '#cf2f1f' : '#ffffff',
        ...(skinTex ? { map: skinTex } : {}),
        bumpMap: bumpTex,
        bumpScale: isTomatoRounds ? 0.007 : isCuke ? 0.014 : isZuke ? 0.011 : isEgg ? 0.005 : 0.008,
        roughness: isTomatoRounds ? 0.16 : isEgg ? 0.14 : isCuke ? 0.26 : isZuke ? 0.3 : 0.36,
        clearcoat: isTomatoRounds ? 0.86 : isEgg ? 0.88 : isCuke ? 0.42 : isZuke ? 0.34 : 0.14,
        clearcoatRoughness: isEgg ? 0.1 : 0.2,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: isTomatoRounds ? 0.18 : isEgg ? 0.62 : isCuke ? 0.18 : isZuke ? 0.32 : 0.22,
        clearcoat: isTomatoRounds ? 0.62 : isEgg ? 0.06 : isCuke ? 0.48 : isZuke ? 0.22 : 0.28,
      });
      disposableMat.push(skinMat, fleshMat);
      const rad = isTomatoRounds ? 0.52 : isCuke ? 0.33 : isZuke ? 0.34 : isEgg ? 0.35 : 0.36;
      const flute = isCuke ? 0.045 : isZuke ? 0.025 : 0;

      if (activeCutMode === 'rounds') {
        const stops = isTomatoRounds
          ? [-0.96, -0.64, -0.32, 0.0, 0.32, 0.64, 0.96]
          : DAIKON_STOPS;
        const radFn = isTomatoRounds
          ? (x: number) => 0.52 * Math.sqrt(Math.max(0.24, 1 - Math.pow(x / 1.08, 2) * 0.78))
          : () => rad;
        for (let i = 0; i < 6; i++) {
          const coin = buildCylinderRound(stops[i], stops[i + 1], radFn, skinMat, fleshMat, flute);
          scene.add(coin);
          rig.daikonFront.push(coin);
          rig.daikonFrontBoardY.push(restYOn(coin, WS.boardTopY, 0, 0, 0));
          rig.daikonTrayMoonOff.push(placeCenteredOn(coin, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.trayFloorY));
        }
        const capRad = isTomatoRounds ? radFn(-0.96) : rad;
        const crownStemColor = isTomatoRounds ? '#3c7a2e' : isEgg ? '#3e542a' : isZuke ? '#486e2d' : isCuke ? '#3e6e2e' : '#749c54';
        rig.daikonCrown = buildCylinderEndCap(capRad, skinMat, crownStemColor, isEgg || isTomatoRounds);
        rig.daikonCrownBowlY = restYOn(rig.daikonCrown, WS.bowlFloorY, 0, 0, 0);
        rig.daikonTail = buildCylinderEndCap(capRad * 0.98, skinMat);
        rig.daikonTail.rotation.y = Math.PI;
        rig.daikonTailBowlY = restYOn(rig.daikonTail, WS.bowlFloorY, 0, Math.PI, 0);
        scene.add(rig.daikonCrown, rig.daikonTail);
      } else {
        const isBias = activeCutMode === 'bias-halfmoon' || activeCutMode === 'pai-smash';
        const biasSlopes = [0, BIAS_SLOPE, BIAS_SLOPE, 0, BIAS_SLOPE, BIAS_SLOPE, 0];
        const makeSlab = (x0: number, x1: number, sz: 1 | -1, idx?: number) => {
          if (isBias && idx !== undefined) {
            return buildObliqueHalfMoonSlab(x0, x1, biasSlopes[idx], biasSlopes[idx + 1], rad, sz, skinMat, fleshMat, flute);
          }
          return isCuke ? buildCucumberSlab(x0, x1, rad, sz, skinMat, fleshMat)
            : isZuke ? buildZucchiniSlab(x0, x1, rad, sz, skinMat, fleshMat)
            : isEgg ? buildEggplantSlab(x0, x1, rad, sz, skinMat, fleshMat)
            : buildDaikonSlab(x0, x1, rad, sz, skinMat, fleshMat);
        };
        for (let i = 0; i < 6; i++) {
          const sl = makeSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 1, i);
          scene.add(sl);
          rig.daikonFront.push(sl);
          rig.daikonFrontBoardY.push(restYOn(sl, WS.boardTopY, -Math.PI / 2, 0, 0));
          rig.daikonTrayMoonOff.push(placeCenteredOn(sl, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.trayFloorY));
        }
        rig.daikonBackL = makeSlab(-1.08, 0, -1);
        rig.daikonBackR = makeSlab(0, 1.08, -1);
        rig.daikonReserveY = restYOn(rig.daikonBackL, WS.boardTopY, Math.PI / 2, 0, 0);
        const crownStemColor = isEgg ? '#3e542a' : isZuke ? '#486e2d' : isCuke ? '#3e6e2e' : '#749c54';
        rig.daikonCrown = buildCylinderEndCap(rad, skinMat, crownStemColor, isEgg);
        rig.daikonCrownBowlY = restYOn(rig.daikonCrown, WS.bowlFloorY, 0, 0, 0);
        rig.daikonTail = buildCylinderEndCap(rad * 0.98, skinMat);
        rig.daikonTail.rotation.y = Math.PI;
        rig.daikonTailBowlY = restYOn(rig.daikonTail, WS.bowlFloorY, 0, Math.PI, 0);
        scene.add(rig.daikonBackL, rig.daikonBackR, rig.daikonCrown, rig.daikonTail);
      }
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let targetCam: { pos: Vec3; target: Vec3 } | null = null;
    let lastPreset = stateRef.current.preset;
    let lastAutoStage = stateRef.current.stage;
    let lastAutoFlag = stateRef.current.autoCam;
    let userDragged = false;
    const onUserDrag = () => {
      targetCam = null;
      userDragged = true;
    };
    controls.addEventListener('start', onUserDrag);

    const tmpPosV = new THREE.Vector3();
    const tmpTgtV = new THREE.Vector3();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const s = stateRef.current;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const curSpec = PRODUCE_3D_SPECS[s.kind].stages[s.stage];
      const durMs = s.speed === 'slow' ? curSpec.durationMs * 1.45 : curSpec.durationMs;
      const t = reducedMotion
        ? 1
        : clamp01(animRef.current.t < 1 ? (now - animRef.current.startMs) / durMs : 1);
      animRef.current.t = t;

      if (s.preset !== lastPreset) {
        lastPreset = s.preset;
        userDragged = false;
        targetCam = CAMERA_PRESETS[s.preset];
      } else if (s.autoCam && !userDragged && (s.stage !== lastAutoStage || s.autoCam !== lastAutoFlag)) {
        lastAutoStage = s.stage;
        lastAutoFlag = s.autoCam;
        targetCam = getAutoCamPose(s.stage, s.leftHanded ? -1 : 1);
      } else {
        lastAutoStage = s.stage;
        lastAutoFlag = s.autoCam;
      }

      if (targetCam) {
        if (reducedMotion) {
          camera.position.set(targetCam.pos.x, targetCam.pos.y, targetCam.pos.z);
          controls.target.set(targetCam.target.x, targetCam.target.y, targetCam.target.z);
          targetCam = null;
        } else {
          tmpPosV.set(targetCam.pos.x, targetCam.pos.y, targetCam.pos.z);
          tmpTgtV.set(targetCam.target.x, targetCam.target.y, targetCam.target.z);
          camera.position.lerp(tmpPosV, 0.085);
          controls.target.lerp(tmpTgtV, 0.085);
          if (camera.position.distanceTo(tmpPosV) < 0.035) targetCam = null;
        }
      }

      applyStagePose(rig, s.stage, t, s.spread, s.leftHanded ? -1 : 1);
      controls.update();
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls.removeEventListener('start', onUserDrag);
      controls.dispose();
      envRT.dispose();
      scene.environment = null;
      disposableTex.forEach((tx) => tx.dispose());
      disposableMat.forEach((m) => m.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            const std = mat as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.bumpMap?.dispose();
            std.roughnessMap?.dispose();
            std.alphaMap?.dispose();
            mat.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, [leftHanded, kind, activeCutMode, variety, activeKnifeStyle, spec.juiceHex, retryNonce]);

  const handleCanvasKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      if (onStageChange) onStageChange(stage < TOTAL_STAGES - 1 ? stage + 1 : 0);
      else onCanvasClick?.();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (onStageChange) onStageChange(Math.max(0, stage - 1));
    } else if (e.key === '1') {
      setAutoCam(false);
      setPreset('hero');
    } else if (e.key === '2') {
      setAutoCam(false);
      setPreset('top');
    } else if (e.key === '3') {
      setAutoCam(false);
      setPreset('side');
    }
  };

  return (
    <div className="produce-3d-shell is-dark">
      <div className="produce-3d-topbar">
        <span className="tomato-3d-pill mono">
          <span
            className="tomato-3d-dot"
            style={{
              background:
                kind === 'onion' && variety === 'yellow'
                  ? '#d4953f'
                  : kind === 'onion' && variety === 'white'
                    ? '#e2dcd0'
                    : spec.accentHex,
            }}
            aria-hidden="true"
          />
          3D · {badgeText} · {stage + 1}/{TOTAL_STAGES}
        </span>
        <div className="tomato-3d-cams" role="group" aria-label="Camera angle">
          <button
            type="button"
            className={`tomato-3d-cam${autoCam ? ' is-active' : ''}`}
            aria-pressed={autoCam}
            onClick={() => setAutoCam((v) => !v)}
            title="Automatically frame the active cutting zone on each step"
          >
            Auto
          </button>
          {([['hero', '3/4'], ['top', 'Top'], ['side', 'Side']] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`tomato-3d-cam${!autoCam && preset === id ? ' is-active' : ''}`}
              aria-pressed={!autoCam && preset === id}
              onClick={() => {
                setAutoCam(false);
                setPreset(id);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="produce-3d-canvas-wrap">
        {webglError ? (
          <div className="tomato-3d-loading mono" role="alert" style={{ padding: 20, textAlign: 'center', display: 'grid', gap: 10, placeItems: 'center' }}>
            <span>{webglError}</span>
            <button
              type="button"
              className="toggle-btn"
              onClick={() => {
                setWebglError(null);
                setRetryNonce((n) => n + 1);
              }}
            >
              Reload 3D view
            </button>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="tomato-3d-canvas"
            tabIndex={0}
            onDoubleClick={onCanvasClick}
            onKeyDown={handleCanvasKeyDown}
            role="region"
            aria-label={`Interactive 3D ${badgeText} workstation, stage ${stage + 1} of ${TOTAL_STAGES}: ${stageSpec.label}. Drag to orbit, or use Left/Right arrows and keys 1-3 for camera angles.`}
          />
        )}
      </div>

      {showStageBar && (
        <div className="produce-3d-stages" role="tablist" aria-label={`${badgeText} start-to-finish stages`}>
          {stages.map((st) => (
            <button
              key={st.index}
              type="button"
              role="tab"
              aria-selected={stage === st.index}
              className={`produce-3d-stage-pill mono${stage === st.index ? ' is-active' : ''}${st.index < stage ? ' is-done' : ''}`}
              onClick={() => onStageChange?.(st.index)}
              title={`${st.index + 1}. ${st.label}: ${st.cue}`}
            >
              <span className="stage-num-chip">{st.index + 1}</span>
              <span className="stage-short-lbl">{st.shortLabel}</span>
            </button>
          ))}
        </div>
      )}

      <div className="produce-3d-footer">
        <span className="produce-3d-safety">
          <span className="produce-3d-grip-dot" style={{ background: gripMeta.color }} aria-hidden="true" />
          <strong style={{ color: gripMeta.color }}>{gripMeta.label}</strong>
          <span className="produce-3d-safety-note">· {stageSpec.safetyNote}</span>
        </span>
        <span className="tomato-3d-hint" aria-hidden="true">Drag · Scroll</span>
      </div>
    </div>
  );
}

export default ProduceCut3D;
