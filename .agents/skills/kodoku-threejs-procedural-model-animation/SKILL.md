---
name: kodoku-threejs-procedural-model-animation
description: Apex procedural Three.js 3D model and multi-stage interactive animation creation skill forged via `/browseread-kodoku` from Kutsina_v2's `cut3d` workstation engine, `kodoku-modular-3d-sculpting`, `kodoku-ai-animation`, and a 5/5 BrowseRead swarm. Use when building, rigging, animating, fixing collisions/tilts/winding, or auditing procedural Three.js/WebGL multi-zone workstations, interactive tutorials, cut-and-sort sequences, or articulated assemblies (React + Three.js + headless Node/esbuild `Box3` verification).
---

# `kodoku-threejs-procedural-model-animation`

Forged via the **Kodoku Crucible** (`02 - State/Workbench/kodoku-threejs-procedural-model-animation/`). Combines verified production patterns from Kutsina_v2's `src/components/cut3d/` with modular sculpting rules, 2025–2026 Three.js PBR/WebGL hygiene, and headless physics verification.

- **Auto-discovered by `kodoku_router.py`** (Step 0B of `/browseread`).
- **Companions:** `kodoku-modular-3d-sculpting` (recursive organic sculpting) · `kodoku-ai-animation` (timing & easing craft).
- **Copy-ready math & audit snippets:** [references/verification-snippets.md](references/verification-snippets.md).

---

## 1. Modular 5-File Architecture (Zero Monoliths)

Split every interactive procedural 3D model & animation engine into five focused modules under a dedicated folder (e.g., `src/components/<domain>3d/`):

| File | Responsibility | Rules |
| :--- | :--- | :--- |
| `types.ts` | Props, stage specs (`0..N-1`), durations, safety/grip cues, `mapGuideStep` | Pure TS types & frozen config data; zero Three.js imports |
| `workstation.ts` | Single-source coordinate map (`WS`), support surfaces, containers, `arcOverRim`, `measureAtRot`, `restYOn`, `placeCenteredOn` | **Zero magic numbers outside `WS`** — shared by builders, choreography, and headless audits |
| `textures.ts` | Procedural `CanvasTexture` PBR generators (albedo, bump, roughness, texture-stamped zone labels) | Albedo `THREE.SRGBColorSpace`; bump/roughness `THREE.NoColorSpace`; cap `<= 1024px` (`<= 512px` props) |
| `builders.ts` | Pure `BufferGeometry` / `LatheGeometry` / `ExtrudeGeometry` solid factories (`pushCheckedTri`) | Finite-number guards; outward winding verified per triangle; no scene-graph side effects |
| `choreography.ts` | Deterministic `applyStagePose(rig, stage, t, spread, mirror)` state machine | Explicit `'YXZ'` Euler order or quaternions; zero `t = 1.0` modulo snap-back; `mirror = ±1` safe |
| `<Name>Cut3D.tsx` | Thin React + `OrbitControls` + WebGL lifecycle shell | Lazy-loaded via `React.lazy` + `Suspense`; full disposal & `webglcontextlost` recovery UI |

---

## 2. Hard Invariants (Must Pass Before Shipping)

1. **Single-Source Coordinate Contract (`WS`):** Lock `+Y` up and one consistent world scale. Store every surface plane (`counterY`, `boardTopY`, `bowlFloorY`, `bowlRimY`, `trayFloorY`, `trayRimY`, `restTopY`) and container wall dimension in one exported `WS` object.
2. **Guaranteed Outward-Winding Solids:** For every triangle emitted on custom `BufferGeometry`, check `dot(cross(b - a, c - a), outwardHint) >= 0`; swap `(b, c)` if negative. Assert positive signed volume (`sum(dot(a, cross(b, c)) / 6) > 0`) on every closed solid.
3. **Exact World-Space `Box3` Seating & Centering:** Never hardcode vertical resting offsets (`floorY + 0.18`) or assume a procedural piece's local origin is its geometric center. Measure `new THREE.Box3().setFromObject(obj)` at the target quaternion with `updateMatrixWorld(true)` and apply `{ ox: -center.x, oy: supportY - min.y, oz: -center.z }` so `|worldMinY - supportY| < 0.015`.
4. **Plateaued Rim-Clearance Transfers (`arcOverRim`):** Never linearly lerp pieces across container walls. Use `linearY + Math.pow(Math.sin(t * Math.PI), 0.52) * bump` with `peak = Math.max(p0.y, p1.y, clearanceY)` so mid-flight `minY >= rimY + 0.08`.
5. **Explicit Euler Order & Safe Mirror Orientation:** Set `rotation.order = 'YXZ'` explicitly when tilting tools along cut seams; use `Quaternion.slerpQuaternions` for handoffs/parking. Verify `mirror = ±1` keeps tool spines toward the user and sharp edges away.
6. **Zero-Jump Sequential Stage Machine (`0..N-1`):**
   - Never skip intermediate steps (e.g., `0 → 1 → 3`). Separate setup, trim, stabilize, cut passes, park/gather, transfer/organize, and reset.
   - Guard subdivided stage progress at the endpoint: `const u = t >= 1 ? 1 : (t * nCuts) % 1;`.
   - Start Stage `k+1` from the exact world-space end pose of Stage `k` (`|p(k, 1.0) - p(k+1, 0.0)| === 0.000`).
7. **Non-Occluding HUD & Texture-Stamped Zones:** Place topbars, camera presets (`3/4 | Top | Side`), stage pills, and safety cues **outside** the WebGL canvas container. Stamp spatial zone labels (`1 · SCRAP BOWL`, `2 · WORK SURFACE`, `3 · PREP TRAY`, `4 · TOOL REST`) directly onto the countertop `CanvasTexture`.
8. **Resilient WebGL & Memory Hygiene:** Cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))`, wrap `new THREE.WebGLRenderer()` in `try/catch`, handle `webglcontextlost`/`webglcontextrestored` with an explicit alert UI (never a silent blank screen or silent SVG fallback), cancel `OrbitControls` preset lerp on user drag (`'start'`), and dispose every texture, material, geometry, observer, and `requestAnimationFrame` on unmount.

---

## 3. Common Failure Modes → Root Cause → Verified Fix

| Failure Mode | Root Cause | Verified Fix |
| :--- | :--- | :--- |
| Black / inside-out cut faces | Inverted triangle winding order or missing `computeVertexNormals()` | Route all custom faces through `pushCheckedTri(hint)` + assert `signedVol > 0` |
| Pieces float, sink, or clip tray wall | Local mesh origin ≠ centroid, or hardcoded `y` offset ignores rotation | Use `measureAtRot` + `placeCenteredOn(obj, q, supportY)` for every rest pose |
| Scraps clip bowl rim mid-flight | Linear lerp or narrow `sin(t*PI)` dip crosses rim height | Use plateaued `arcOverRim(..., rimY + 0.42..0.68, easeOut(u))` |
| Knife tilts weirdly or flips wrong | Default `'XYZ'` Euler order mixes yaw/pitch/roll unpredictably | Set `rotation.order = 'YXZ'` for cuts; compose `qSpin.multiply(qFlat)` for parking |
| Final-frame snap before next stage | `(t * n) % 1` wraps back to `0` when `t === 1.0` | Clamp `t >= 1 ? 1 : (t * n) % 1` and hand off exact Stage `k` world end pose |
| Camera cuts off bowl/tray or fights drag | Hardcoded close-up FOV/pos; lerp never yields to pointer | Fit framing to full `WS` bounding span (`fov: 32–35`); clear `targetCam = null` on `'start'` |
| Blank canvas / GPU memory leak | Undisposed resources or uncaught WebGL context loss | Full unmount disposal + `webglcontextlost` listener + visible error banner |

---

## 4. Bright Studio Lighting & 60 FPS Budgets

- **Lighting:** `ACESFilmicToneMapping` (`exposure ~1.05`), warm `HemisphereLight('#fffaf0', '#b89f82', 1.15)`, key `DirectionalLight` (`1024×1024` `PCFSoftShadowMap`, frustum fitted tightly to `WS` bounds, `bias = -0.0005`), cool opposite rim `DirectionalLight` (`0.55–0.6`).
- **Budgets:** DPR cap `<= 2`; `CanvasTexture <= 1024px` (counter/board) and `<= 512px` (produce/cross-sections); `anisotropy <= 4`; single shared `material` per archetype where possible; Three.js isolated in an async lazy chunk (`vendor-three` + lazy feature chunk).

---

## 5. Mandatory Exit Gates (Headless Verification)

Before declaring any procedural 3D model or animation complete, run ALL 4 gates (copy-ready runner in [references/verification-snippets.md](references/verification-snippets.md)):

- [ ] **Geometry proof:** `bad_normals === 0` and `signed_vol > 0` on every custom solid.
- [ ] **Headless Node + `esbuild` `Box3` audit** (all stages `0..N-1`, `t ∈ {0, 0.25, 0.5, 0.75, 1.0}`, `mirror ∈ {+1, -1}`):
  - `minY` within `0.015` of every target support surface (`boardTopY`, `bowlFloorY`, `trayFloorY`, `restTopY`).
  - Zero tool penetration below `boardTopY` (`0.0`).
  - Zero pairwise AABB overlap on separated, gathered, and tray-organized pieces.
  - Zero scraps/pieces protruding past container inner walls or bowl radius.
  - Stage-boundary continuity `|p(k, 1.0) - p(k+1, 0.0)| < 0.005`.
- [ ] **Rim-clearance assertion:** Every boundary-crossing transfer clears `rimY + 0.08` across sampled `u ∈ (0, 1)`.
- [ ] **Static & build gates:** `tsc --noEmit` exit `0`, `vite build` exit `0`, zero circular-import/TDZ warnings, and explicit `webglcontextlost` UI present.
