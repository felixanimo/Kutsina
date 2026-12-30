import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GRIP_META, PRODUCE_3D_SPECS, TOTAL_STAGES, type CameraPreset, type ProduceCut3DProps } from './types';
import {
  makeCarrotFleshTexture,
  makeCarrotSkinTexture,
  makeCucumberFleshTexture,
  makeCucumberSkinTexture,
  makeDaikonFleshTexture,
  makeDaikonSkinTexture,
  makeOnionFleshTexture,
  makeOnionSkinTexture,
  makePotatoFleshTexture,
  makePotatoSkinTexture,
  makeSkinBumpTexture,
  makeTomatoFleshTexture,
} from './textures';
import {
  buildCalyxStem,
  buildCarrotChunk,
  buildCarrotCrownWithStem,
  buildCarrotShavePlank,
  buildCucumberSlab,
  buildDaikonSlab,
  buildKnife3D,
  buildOnionTipAndPeel,
  buildOnionWedge,
  buildPotatoEyeScrap,
  buildPotatoWedge,
  buildSafetyReticle,
  buildTomatoWedge,
  buildWedgeFlatQuat,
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
  // @es:upd:kodoku-redo-3d studio IBL RoomEnvironment, sculpted workstation, forged knives, 6 produce, Auto-Cam t=261231-0112Z s=003
  const spec = PRODUCE_3D_SPECS[kind];
  const stage = useMemo(() => spec.mapGuideStep(step, totalSteps), [spec, step, totalSteps]);
  const stageSpec = spec.stages[stage];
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
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4ede2');

    // Studio IBL via RoomEnvironment + PMREMGenerator (gives stainless steel, brass & stoneware true speculars)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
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

    // Bright studio daylight lighting + shadow normalBias (eliminates surface shadow acne)
    scene.add(new THREE.HemisphereLight('#fffaf0', '#b89f82', 0.88));
    const keyLight = new THREE.DirectionalLight('#fff6e5', 1.82);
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

    const rimLight = new THREE.DirectionalLight('#dce8f6', 0.54);
    rimLight.position.set(-6.0, 5.2, -5.5);
    scene.add(rimLight);

    const station = buildWorkstation(leftHanded, spec.juiceHex);
    scene.add(station.group);

    const disposableTex: THREE.Texture[] = [...station.textures];
    const disposableMat: THREE.Material[] = [...station.materials];

    const knife = buildKnife3D(spec.knifeStyle);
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
    };

    const mirrorSign = leftHanded ? -1 : 1;

    if (kind === 'tomato' || kind === 'onion' || kind === 'potato') {
      const bumpTex = makeSkinBumpTexture();
      const skinTex = kind === 'onion' ? makeOnionSkinTexture() : kind === 'potato' ? makePotatoSkinTexture() : null;
      const fleshTex =
        kind === 'onion' ? makeOnionFleshTexture()
        : kind === 'potato' ? makePotatoFleshTexture()
        : makeTomatoFleshTexture();
      disposableTex.push(bumpTex, fleshTex);
      if (skinTex) disposableTex.push(skinTex);
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: kind === 'tomato' ? '#cf2f1f' : '#ffffff',
        ...(skinTex ? { map: skinTex } : {}),
        roughness: kind === 'tomato' ? 0.18 : kind === 'potato' ? 0.72 : 0.38,
        bumpMap: bumpTex,
        bumpScale: kind === 'tomato' ? 0.007 : 0.014,
        clearcoat: kind === 'tomato' ? 0.82 : kind === 'onion' ? 0.18 : 0.04,
        clearcoatRoughness: 0.14,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: kind === 'tomato' ? 0.2 : kind === 'potato' ? 0.56 : 0.32,
        clearcoat: kind === 'tomato' ? 0.55 : kind === 'onion' ? 0.2 : 0.08,
        clearcoatRoughness: 0.18,
      });
      disposableMat.push(skinMat, fleshMat);
      rig.halfRightGrp = new THREE.Group();
      rig.halfLeftGrp = new THREE.Group();
      scene.add(rig.halfRightGrp, rig.halfLeftGrp);
      for (let i = 0; i < 6; i++) {
        const th0 = (i * Math.PI) / 3;
        const th1 = ((i + 1) * Math.PI) / 3;
        const w =
          kind === 'tomato' ? buildTomatoWedge(th0, th1, skinMat, fleshMat)
          : kind === 'onion' ? buildOnionWedge(th0, th1, skinMat, fleshMat)
          : buildPotatoWedge(th0, th1, skinMat, fleshMat);
        (i < 3 ? rig.halfRightGrp : rig.halfLeftGrp).add(w);
        rig.wedges.push(w);
        const q = buildWedgeFlatQuat(th0, TRAY_SLOTS[i].yaw);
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
        const { tip, peel } = buildOnionTipAndPeel();
        rig.calyxOrTip = tip;
        rig.calyxBowlOff = placeCenteredOn(tip, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.12, 0.65 * mirrorSign, 0)), WS.bowlFloorY);
        rig.onionPeel = peel;
        rig.onionPeelBowlOff = placeCenteredOn(peel, new THREE.Quaternion().setFromEuler(new THREE.Euler(1.1, 0.5, 0.25)), WS.bowlFloorY + 0.02);
        scene.add(tip, peel);
      } else {
        rig.calyxOrTip = buildPotatoEyeScrap();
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
      rig.carrotTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 18), skinMat);
      rig.carrotTip.rotation.z = -Math.PI / 2;
      rig.carrotTip.castShadow = true;
      rig.carrotTipBowlY = restYOn(rig.carrotTip, WS.bowlFloorY, 0, 0, -Math.PI / 2);
      rig.carrotShave = buildCarrotShavePlank(skinMat, fleshMat);
      rig.carrotShaveBowlY = restYOn(rig.carrotShave, WS.bowlFloorY + 0.01, 0.06, 0.35, 0.02);
      scene.add(rig.carrotCrown, rig.carrotTip, rig.carrotShave);
    } else {
      const isCuke = kind === 'cucumber';
      const skinTex = isCuke ? makeCucumberSkinTexture() : makeDaikonSkinTexture();
      const fleshTex = isCuke ? makeCucumberFleshTexture() : makeDaikonFleshTexture();
      const bumpTex = makeSkinBumpTexture();
      disposableTex.push(skinTex, fleshTex, bumpTex);
      const skinMat = new THREE.MeshPhysicalMaterial({
        map: skinTex,
        bumpMap: bumpTex,
        bumpScale: isCuke ? 0.014 : 0.008,
        roughness: isCuke ? 0.26 : 0.36,
        clearcoat: isCuke ? 0.42 : 0.14,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: isCuke ? 0.18 : 0.22,
        clearcoat: isCuke ? 0.48 : 0.28,
      });
      disposableMat.push(skinMat, fleshMat);
      const rad = isCuke ? 0.33 : 0.36;
      for (let i = 0; i < 6; i++) {
        const sl = isCuke
          ? buildCucumberSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], rad, 1, skinMat, fleshMat)
          : buildDaikonSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], rad, 1, skinMat, fleshMat);
        scene.add(sl);
        rig.daikonFront.push(sl);
        rig.daikonFrontBoardY.push(restYOn(sl, WS.boardTopY, -Math.PI / 2, 0, 0));
        rig.daikonTrayMoonOff.push(placeCenteredOn(sl, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), WS.trayFloorY));
      }
      rig.daikonBackL = isCuke ? buildCucumberSlab(-1.08, 0, rad, -1, skinMat, fleshMat) : buildDaikonSlab(-1.08, 0, rad, -1, skinMat, fleshMat);
      rig.daikonBackR = isCuke ? buildCucumberSlab(0, 1.08, rad, -1, skinMat, fleshMat) : buildDaikonSlab(0, 1.08, rad, -1, skinMat, fleshMat);
      rig.daikonReserveY = restYOn(rig.daikonBackL, WS.boardTopY, Math.PI / 2, 0, 0);
      rig.daikonCrown = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.94, 0.14, 24), skinMat);
      rig.daikonCrown.rotation.z = Math.PI / 2;
      rig.daikonCrown.castShadow = true;
      rig.daikonCrownBowlY = restYOn(rig.daikonCrown, WS.bowlFloorY, 0, 0, Math.PI / 2);
      rig.daikonTail = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.96, rad * 0.88, 0.14, 24), skinMat);
      rig.daikonTail.rotation.z = Math.PI / 2;
      rig.daikonTail.castShadow = true;
      rig.daikonTailBowlY = restYOn(rig.daikonTail, WS.bowlFloorY, 0, 0, Math.PI / 2);
      scene.add(rig.daikonBackL, rig.daikonBackR, rig.daikonCrown, rig.daikonTail);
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
  }, [leftHanded, kind, spec.knifeStyle, spec.juiceHex, retryNonce]);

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
    <div className="produce-3d-shell is-light">
      <div className="produce-3d-topbar">
        <span className="tomato-3d-pill mono">
          <span className="tomato-3d-dot" style={{ background: spec.accentHex }} aria-hidden="true" />
          3D · {spec.badge} · {stage + 1}/{TOTAL_STAGES}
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
            aria-label={`Interactive 3D ${spec.title} workstation, stage ${stage + 1} of ${TOTAL_STAGES}: ${stageSpec.label}. Drag to orbit, or use Left/Right arrows and keys 1-3 for camera angles.`}
          />
        )}
      </div>

      {showStageBar && (
        <div className="produce-3d-stages" role="tablist" aria-label={`${spec.title} start-to-finish stages`}>
          {spec.stages.map((st) => (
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
