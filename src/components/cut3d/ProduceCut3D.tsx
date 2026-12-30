import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GRIP_META, PRODUCE_3D_SPECS, type CameraPreset, type ProduceCut3DProps } from './types';
import {
  BOARD_D,
  BOARD_THICKNESS,
  BOARD_W,
  makeBoardTexture,
  makeCarrotFleshTexture,
  makeCarrotSkinTexture,
  makeDaikonFleshTexture,
  makeDaikonSkinTexture,
  makeOnionFleshTexture,
  makeOnionSkinTexture,
  makeSkinBumpTexture,
  makeTomatoFleshTexture,
} from './textures';
import {
  buildCalyxStem,
  buildCarrotChunk,
  buildCarrotShavePlank,
  buildDaikonSlab,
  buildKnife3D,
  buildOnionTipAndPeel,
  buildOnionWedge,
  buildSafetyReticle,
  buildTomatoWedge,
  buildWedgeFlatQuat,
  clamp01,
  computeFlushY,
  computeFlushYQuat,
  type Vec3,
} from './builders';
import { applyStagePose, CARROT_FLOOR, CARROT_SLOPES, CARROT_STOPS, DAIKON_STOPS, WEDGE_REST_SLOTS, type CutSceneRig } from './choreography';

const CAMERA_PRESETS: Record<CameraPreset, { pos: Vec3; target: Vec3 }> = {
  hero: { pos: { x: 0.0, y: 5.55, z: 6.75 }, target: { x: 0.0, y: 0.24, z: -0.05 } },
  top: { pos: { x: 0.0, y: 8.65, z: 0.42 }, target: { x: 0.0, y: 0.0, z: 0.0 } },
  side: { pos: { x: 0.15, y: 1.95, z: 7.45 }, target: { x: 0.0, y: 0.36, z: 0.0 } },
};

export function ProduceCut3D({
  kind,
  step,
  totalSteps = 6,
  spread = 1,
  speed = 'normal',
  leftHanded = false,
  animNonce = 0,
  showZones = true,
  showStageBar = false,
  onStageChange,
  onCanvasClick,
}: ProduceCut3DProps) {
  // @es:upd:produce-cut-3d shared 6-stage semi-realistic multi-ingredient 3D viewport t=261230-1012Z s=001
  const spec = PRODUCE_3D_SPECS[kind];
  const stage = useMemo(() => spec.mapGuideStep(step, totalSteps), [spec, step, totalSteps]);
  const stageSpec = spec.stages[stage];
  const gripMeta = GRIP_META[stageSpec.grip];

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({ stage, spread, speed, leftHanded, preset, animNonce, kind });
  const animRef = useRef({ startMs: 0, t: 0, lastStage: stage, lastNonce: animNonce, lastKind: kind });

  useEffect(() => {
    stateRef.current = { stage, spread, speed, leftHanded, preset, animNonce, kind };
    if (
      animRef.current.lastStage !== stage ||
      animRef.current.lastNonce !== animNonce ||
      animRef.current.lastKind !== kind
    ) {
      animRef.current = {
        startMs: performance.now(),
        t: 0,
        lastStage: stage,
        lastNonce: animNonce,
        lastKind: kind,
      };
    }
  }, [stage, spread, speed, leftHanded, preset, animNonce, kind]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError('3D preview unavailable on this device (WebGL could not initialize).');
      return;
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D WebGL context was lost. Click Reset or switch tabs to reload.');
    };
    const onRestored = () => setWebglError(null);
    renderer.domElement.addEventListener('webglcontextlost', onLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4ede2');

    const camera = new THREE.PerspectiveCamera(32, 16 / 10, 0.1, 40);
    camera.position.set(CAMERA_PRESETS.hero.pos.x, CAMERA_PRESETS.hero.pos.y, CAMERA_PRESETS.hero.pos.z);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(CAMERA_PRESETS.hero.target.x, CAMERA_PRESETS.hero.target.y, CAMERA_PRESETS.hero.target.z);
    controls.minDistance = 3.2;
    controls.maxDistance = 12.2;
    controls.maxPolarAngle = Math.PI * 0.47;

    scene.add(new THREE.HemisphereLight('#fffaf0', '#b89f82', 1.15));
    const keyLight = new THREE.DirectionalLight('#fff6e5', 1.65);
    keyLight.position.set(4.5, 8.2, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.8;
    keyLight.shadow.camera.right = 4.8;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#d8e6f4', 0.6);
    rimLight.position.set(-5.0, 4.2, -4.5);
    scene.add(rimLight);

    const walnutBase = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_W + 0.36, 0.22, BOARD_D + 0.36),
      new THREE.MeshStandardMaterial({ color: '#2b1f17', roughness: 0.54, metalness: 0.06 }),
    );
    walnutBase.position.y = -0.14 - BOARD_THICKNESS * 0.5;
    walnutBase.receiveShadow = true;
    scene.add(walnutBase);

    const boardTex = makeBoardTexture(showZones, leftHanded);
    const mapleTop = new THREE.Mesh(
      new THREE.BoxGeometry(BOARD_W, BOARD_THICKNESS, BOARD_D),
      new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.66, metalness: 0.01 }),
    );
    mapleTop.position.y = -BOARD_THICKNESS * 0.5;
    mapleTop.receiveShadow = true;
    scene.add(mapleTop);

    const disposableTex: THREE.Texture[] = [boardTex];
    const disposableMat: THREE.Material[] = [];

    const knife = buildKnife3D(spec.knifeStyle);
    const knifeParkY = computeFlushY(knife, 0, 0, (leftHanded ? -1 : 1) * (Math.PI / 2));
    scene.add(knife);

    const safety = buildSafetyReticle();
    scene.add(safety.group);
    disposableMat.push(safety.ringMat, safety.archMat);

    const guideMat = new THREE.MeshBasicMaterial({ color: '#c84b31', transparent: true, opacity: 0.55 });
    const guideLine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.01, 2.3), guideMat);
    guideLine.position.y = 0.008;
    scene.add(guideLine);
    disposableMat.push(guideMat);

    const rig: CutSceneRig = {
      kind,
      knife,
      knifeParkY,
      guideLine,
      safetyGroup: safety.group,
      safetyRingMat: safety.ringMat,
      safetyArchMat: safety.archMat,
      halfRightGrp: null,
      halfLeftGrp: null,
      wedges: [],
      restQuats: [],
      restYs: [],
      calyxOrTip: null,
      calyxRestY: 0,
      onionPeel: null,
      carrotRootGrp: null,
      carrotChunks: [],
      carrotRestY: [],
      carrotCrown: null,
      carrotTip: null,
      carrotShave: null,
      daikonFront: [],
      daikonFrontRestY: [],
      daikonFlatMoonY: [],
      daikonBackL: null,
      daikonBackR: null,
      daikonReserveY: 0,
      daikonCrown: null,
      daikonTail: null,
    };

    if (kind === 'tomato' || kind === 'onion') {
      const bumpTex = makeSkinBumpTexture();
      const skinTex = kind === 'onion' ? makeOnionSkinTexture() : null;
      const fleshTex = kind === 'onion' ? makeOnionFleshTexture() : makeTomatoFleshTexture();
      disposableTex.push(bumpTex, fleshTex);
      if (skinTex) disposableTex.push(skinTex);
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: kind === 'tomato' ? '#cf2f1f' : '#ffffff',
        map: skinTex ?? undefined,
        roughness: kind === 'tomato' ? 0.22 : 0.42,
        bumpMap: bumpTex,
        bumpScale: kind === 'tomato' ? 0.006 : 0.01,
        clearcoat: kind === 'tomato' ? 0.65 : 0.12,
        clearcoatRoughness: 0.16,
      });
      const fleshMat = new THREE.MeshPhysicalMaterial({
        map: fleshTex,
        roughness: kind === 'tomato' ? 0.24 : 0.36,
        clearcoat: kind === 'tomato' ? 0.4 : 0.14,
      });
      disposableMat.push(skinMat, fleshMat);
      rig.halfRightGrp = new THREE.Group();
      rig.halfLeftGrp = new THREE.Group();
      scene.add(rig.halfRightGrp, rig.halfLeftGrp);
      for (let i = 0; i < 6; i++) {
        const th0 = (i * Math.PI) / 3;
        const th1 = ((i + 1) * Math.PI) / 3;
        const w = kind === 'tomato' ? buildTomatoWedge(th0, th1, skinMat, fleshMat) : buildOnionWedge(th0, th1, skinMat, fleshMat);
        (i < 3 ? rig.halfRightGrp : rig.halfLeftGrp).add(w);
        rig.wedges.push(w);
        const slot = WEDGE_REST_SLOTS.find((s) => s.wi === i)!;
        const q = buildWedgeFlatQuat(th0, slot.yaw);
        rig.restQuats.push(q);
        rig.restYs.push(computeFlushYQuat(w, q));
      }
      if (kind === 'tomato') {
        rig.calyxOrTip = buildCalyxStem();
        rig.calyxRestY = computeFlushY(rig.calyxOrTip, 1.12, 0, 0);
        scene.add(rig.calyxOrTip);
      } else {
        const { tip, peel } = buildOnionTipAndPeel();
        rig.calyxOrTip = tip;
        rig.calyxRestY = computeFlushY(tip, 1.35, 0, 0.3);
        rig.onionPeel = peel;
        scene.add(tip, peel);
      }
    } else if (kind === 'carrot') {
      const skinTex = makeCarrotSkinTexture();
      const fleshTex = makeCarrotFleshTexture();
      disposableTex.push(skinTex, fleshTex);
      const skinMat = new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.46 });
      const fleshMat = new THREE.MeshStandardMaterial({ map: fleshTex, roughness: 0.34 });
      disposableMat.push(skinMat, fleshMat);
      rig.carrotRootGrp = new THREE.Group();
      scene.add(rig.carrotRootGrp);
      for (let i = 0; i < 6; i++) {
        const ch = buildCarrotChunk(CARROT_STOPS[i], CARROT_SLOPES[i], CARROT_STOPS[i + 1], CARROT_SLOPES[i + 1], CARROT_FLOOR, skinMat, fleshMat);
        rig.carrotRootGrp.add(ch);
        rig.carrotChunks.push(ch);
        rig.carrotRestY.push(computeFlushY(ch, 0, 0, 0));
      }
      rig.carrotCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.14, 18), skinMat);
      rig.carrotCrown.rotation.z = Math.PI / 2;
      rig.carrotCrown.castShadow = true;
      rig.carrotTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 16), skinMat);
      rig.carrotTip.rotation.z = -Math.PI / 2;
      rig.carrotTip.castShadow = true;
      rig.carrotShave = buildCarrotShavePlank(skinMat, fleshMat);
      scene.add(rig.carrotCrown, rig.carrotTip, rig.carrotShave);
    } else {
      const skinTex = makeDaikonSkinTexture();
      const fleshTex = makeDaikonFleshTexture();
      disposableTex.push(skinTex, fleshTex);
      const skinMat = new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.38 });
      const fleshMat = new THREE.MeshPhysicalMaterial({ map: fleshTex, roughness: 0.24, clearcoat: 0.18 });
      disposableMat.push(skinMat, fleshMat);
      for (let i = 0; i < 6; i++) {
        const sl = buildDaikonSlab(DAIKON_STOPS[i], DAIKON_STOPS[i + 1], 0.36, 1, skinMat, fleshMat);
        scene.add(sl);
        rig.daikonFront.push(sl);
        rig.daikonFrontRestY.push(computeFlushY(sl, -Math.PI / 2, 0, 0));
        rig.daikonFlatMoonY.push(computeFlushY(sl, 0, 0, Math.PI / 2));
      }
      rig.daikonBackL = buildDaikonSlab(-1.08, 0, 0.36, -1, skinMat, fleshMat);
      rig.daikonBackR = buildDaikonSlab(0, 1.08, 0.36, -1, skinMat, fleshMat);
      rig.daikonReserveY = computeFlushY(rig.daikonBackL, Math.PI / 2, 0, 0);
      rig.daikonCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 22), skinMat);
      rig.daikonCrown.rotation.z = Math.PI / 2;
      rig.daikonCrown.castShadow = true;
      rig.daikonTail = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.14, 22), skinMat);
      rig.daikonTail.rotation.z = Math.PI / 2;
      rig.daikonTail.castShadow = true;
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
    const cancelLerp = () => { targetCam = null; };
    controls.addEventListener('start', cancelLerp);

    let rafId = 0;
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const s = stateRef.current;
      const curSpec = PRODUCE_3D_SPECS[s.kind].stages[s.stage];
      const durMs = s.speed === 'slow' ? curSpec.durationMs * 1.45 : curSpec.durationMs;
      const t = clamp01(animRef.current.t < 1 ? (now - animRef.current.startMs) / durMs : 1);
      animRef.current.t = t;
      if (s.preset !== lastPreset) {
        lastPreset = s.preset;
        targetCam = CAMERA_PRESETS[s.preset];
      }
      if (targetCam) {
        camera.position.lerp(new THREE.Vector3(targetCam.pos.x, targetCam.pos.y, targetCam.pos.z), 0.1);
        controls.target.lerp(new THREE.Vector3(targetCam.target.x, targetCam.target.y, targetCam.target.z), 0.1);
        if (camera.position.distanceTo(new THREE.Vector3(targetCam.pos.x, targetCam.pos.y, targetCam.pos.z)) < 0.03) {
          targetCam = null;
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
      controls.removeEventListener('start', cancelLerp);
      controls.dispose();
      disposableTex.forEach((tx) => tx.dispose());
      disposableMat.forEach((m) => m.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => mat.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, [showZones, leftHanded, kind, spec.knifeStyle]);

  return (
    <div className="produce-3d-shell is-light">
      <div className="produce-3d-topbar">
        <span className="tomato-3d-pill mono">
          <span className="tomato-3d-dot" style={{ background: spec.accentHex }} aria-hidden="true" />
          3D · {spec.badge} · {stage + 1}/6
        </span>
        <div className="tomato-3d-cams" role="group" aria-label="Camera angle">
          {([['hero', '3/4'], ['top', 'Top'], ['side', 'Side']] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`tomato-3d-cam${preset === id ? ' is-active' : ''}`}
              aria-pressed={preset === id}
              onClick={() => setPreset(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="produce-3d-canvas-wrap">
        {webglError ? (
          <div className="tomato-3d-loading mono" role="alert" style={{ padding: 20, textAlign: 'center' }}>
            {webglError}
          </div>
        ) : (
          <div
            ref={mountRef}
            className="tomato-3d-canvas"
            onDoubleClick={onCanvasClick}
            role="img"
            aria-label={`Interactive 3D ${spec.title}, stage ${stage + 1} of 6: ${stageSpec.label}. Drag to orbit.`}
          />
        )}
      </div>

      {showStageBar && (
        <div className="produce-3d-stages" role="tablist" aria-label={`${spec.title} cutting stages`}>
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
              {st.index + 1}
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
