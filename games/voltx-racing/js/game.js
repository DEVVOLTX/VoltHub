import * as THREE from "three";

// VOLTX Racing — Three.js r160 arcade driving simulator.
// Controls: WASD/arrows drive, Space handbrake, C camera, P/Escape pause,
// R reset, X ABS and T traction control.
//
// Patched version:
//  - steering direction fixed (D/Right now turns the car to the right)
//  - barrier material no longer renders black
//  - manual reset keeps lap time + progress (no fake best laps)
//  - minimum plausible lap time guard
//  - pause/resume restores the countdown phase correctly
//  - P/Escape no longer resumes the race while Settings is open
//  - finish line cannot be crossed in reverse
//  - scenery uses a seeded RNG (same trees/rocks on every load)

const $ = (id) => document.getElementById(id);
const ui = {
  viewport: $("viewport"),
  loading: $("loadingScreen"),
  loadingText: $("loadingText"),
  status: $("statusText"),
  speed: $("speedValue"),
  speedBar: $("speedBar"),
  gear: $("gearValue"),
  rpm: $("rpmValue"),
  rpmBar: $("rpmBar"),
  timer: $("timer"),
  lap: $("lapValue"),
  best: $("bestLapValue"),
  menuBest: $("menuBestLap"),
  resultBest: $("resultBestLap"),
  position: $("positionValue"),
  progress: $("progressBar"),
  surfaceText: $("surfaceText"),
  fps: $("fpsValue"),
  abs: $("absState"),
  tc: $("tcState"),
  traction: $("tractionState"),
  handbrake: $("handbrakeState"),
  steerWheel: $("steerWheel"),
  camera: $("cameraBtn"),
  pause: $("pauseBtn"),
  reset: $("resetBtn"),
  quality: $("qualityBtn"),
  qualityLabel: $("qualityLabel"),
  audio: $("audioBtn"),
  audioState: $("audioState"),
  absToggle: $("absToggle"),
  tcToggle: $("tcToggle"),
  settingsQuality: $("settingsQualityBtn"),
  settingsAbs: $("settingsAbsBtn"),
  settingsTc: $("settingsTcBtn"),
  settingsAudio: $("settingsAudioBtn"),
  language: $("languageBtn"),
  toast: $("toast"),
  countdown: $("countdown"),
  mainMenu: $("mainMenu"),
  pauseMenu: $("pauseMenu"),
  settingsPanel: $("settingsPanel"),
  resultsPanel: $("resultsPanel"),
  trackMapPath: $("trackMapPath"),
  mapCar: $("mapCar"),
};

// Seeded RNG so the scenery is identical on every load.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20250);

// A lap faster than this is physically impossible on this circuit (~260 m at 62 m/s max).
const MIN_VALID_LAP_TIME = 4;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b8d1);
scene.fog = new THREE.Fog(0x91b8d1, 115, 335);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 700);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
ui.viewport.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc8e8ff, 0x52613c, 1.85));
const sun = new THREE.DirectionalLight(0xfff1d4, 2.65);
sun.position.set(-55, 95, 45);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -95;
sun.shadow.camera.right = 95;
sun.shadow.camera.top = 95;
sun.shadow.camera.bottom = -95;
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.00015;
scene.add(sun);

const material = (color, roughness = 0.8, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = {
  grass: material(0x4b7046),
  road: material(0x30343b, 0.95),
  shoulder: material(0x777e82, 0.88),
  white: material(0xf2f3ef, 0.75),
  yellow: material(0xffc94e, 0.75),
  dark: material(0x10151d, 0.44, 0.2),
  tire: material(0x15181d, 0.96),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x142b3d, roughness: 0.2, metalness: 0.25, transparent: true, opacity: 0.91 }),
  paint: new THREE.MeshStandardMaterial({ color: 0x00aaff, metalness: 0.7, roughness: 0.23 }),
  headlight: new THREE.MeshStandardMaterial({ color: 0xe4fbff, emissive: 0x9fefff, emissiveIntensity: 2.2, roughness: 0.2 }),
  taillight: new THREE.MeshStandardMaterial({ color: 0xff2525, emissive: 0xa30000, emissiveIntensity: 1.5, roughness: 0.3 }),
  bark: material(0x60412b),
  foliage: material(0x397648),
  rock: material(0x737b80, 0.95),
  pole: material(0x59636d, 0.48, 0.55),
  lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9deaff, emissiveIntensity: 1.3 }),
  // White base so per-instance colors (setColorAt) are not tinted. No vertexColors:
  // BoxGeometry has no color attribute, which previously made the barriers render black.
  barrier: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
};

// Cached samples are shared by the road mesh, minimap, collision checks and lap timing.
const trackPoints = [
  [0, 0, 124], [42, 0, 122], [78, 0, 112], [104, 0, 88], [116, 0, 52],
  [112, 0, 18], [92, 0, -6], [62, 0, -16], [46, 0, -38], [58, 0, -64],
  [86, 0, -80], [96, 0, -108], [72, 0, -128], [30, 0, -132], [-14, 0, -128],
  [-52, 0, -112], [-80, 0, -84], [-88, 0, -48], [-74, 0, -18], [-86, 0, 14],
  [-104, 0, 48], [-104, 0, 88], [-76, 0, 118], [-38, 0, 128],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));
const trackCurve = new THREE.CatmullRomCurve3(trackPoints, true, "centripetal");
const TRACK_WIDTH = 13;
const TRACK_HALF = TRACK_WIDTH / 2;
const TRACK_SAMPLES = 420;
const trackSamples = Array.from({ length: TRACK_SAMPLES }, (_, i) => {
  const t = i / TRACK_SAMPLES;
  const point = trackCurve.getPointAt(t);
  const tangent = trackCurve.getTangentAt(t).normalize();
  return { t, point, tangent, side: new THREE.Vector3(tangent.z, 0, -tangent.x).normalize() };
});
const trackLookup = { sample: trackSamples[0], lateral: 0, distanceSq: Infinity, progress: 0 };

const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), mats.grass);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;
ground.receiveShadow = true;
scene.add(ground);

function createTrackRibbon(width, mat, y = 0, lateralOffset = 0) {
  const positions = new Float32Array((TRACK_SAMPLES + 1) * 6);
  const indices = new Uint32Array(TRACK_SAMPLES * 6);
  for (let i = 0; i <= TRACK_SAMPLES; i++) {
    const sample = trackSamples[i % TRACK_SAMPLES];
    const cx = sample.point.x + sample.side.x * lateralOffset;
    const cz = sample.point.z + sample.side.z * lateralOffset;
    const halfWidth = width / 2;
    const p = i * 6;
    positions[p] = cx + sample.side.x * halfWidth;
    positions[p + 1] = y;
    positions[p + 2] = cz + sample.side.z * halfWidth;
    positions[p + 3] = cx - sample.side.x * halfWidth;
    positions[p + 4] = y;
    positions[p + 5] = cz - sample.side.z * halfWidth;
    if (i < TRACK_SAMPLES) {
      const a = i * 2;
      const j = i * 6;
      indices[j] = a;
      indices[j + 1] = a + 1;
      indices[j + 2] = a + 2;
      indices[j + 3] = a + 1;
      indices[j + 4] = a + 3;
      indices[j + 5] = a + 2;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.material.side = THREE.DoubleSide;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

createTrackRibbon(TRACK_WIDTH + 2.3, mats.shoulder, -0.085);
createTrackRibbon(TRACK_WIDTH, mats.road, -0.035);
createTrackRibbon(0.18, mats.white, -0.014, TRACK_HALF - 0.32);
createTrackRibbon(0.18, mats.white, -0.014, -(TRACK_HALF - 0.32));

const tempObject = new THREE.Object3D();
const centerDashCount = 110;
const centerDashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.025, 1.05), mats.yellow, centerDashCount);
centerDashes.receiveShadow = true;
for (let i = 0; i < centerDashCount; i++) {
  const sample = trackSamples[Math.floor((i / centerDashCount) * TRACK_SAMPLES)];
  tempObject.position.set(sample.point.x, 0.003, sample.point.z);
  tempObject.rotation.set(0, Math.atan2(sample.tangent.x, sample.tangent.z), 0);
  tempObject.scale.set(1, 1, 1);
  tempObject.updateMatrix();
  centerDashes.setMatrixAt(i, tempObject.matrix);
}
centerDashes.instanceMatrix.needsUpdate = true;
scene.add(centerDashes);

// Repeated track furniture uses instancing to keep the draw-call count low.
const barrierCount = TRACK_SAMPLES * 2;
const barriers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.78, 0.38), mats.barrier, barrierCount);
barriers.castShadow = true;
barriers.receiveShadow = true;
const barrierColorA = new THREE.Color(0xdbe1e5);
const barrierColorB = new THREE.Color(0xe2a747);
for (let i = 0; i < TRACK_SAMPLES; i++) {
  const sample = trackSamples[i];
  const yaw = Math.atan2(sample.tangent.x, sample.tangent.z);
  for (const sideSign of [-1, 1]) {
    const index = i * 2 + (sideSign > 0 ? 1 : 0);
    tempObject.position.set(
      sample.point.x + sample.side.x * sideSign * (TRACK_HALF + 1.15),
      0.39,
      sample.point.z + sample.side.z * sideSign * (TRACK_HALF + 1.15),
    );
    tempObject.rotation.set(0, yaw, 0);
    tempObject.scale.set(1, 1, 1);
    tempObject.updateMatrix();
    barriers.setMatrixAt(index, tempObject.matrix);
    barriers.setColorAt(index, i % 6 < 3 ? barrierColorA : barrierColorB);
  }
}
barriers.instanceMatrix.needsUpdate = true;
if (barriers.instanceColor) barriers.instanceColor.needsUpdate = true;
scene.add(barriers);

const finishPoint = trackSamples[0].point;
const finishSample = trackSamples[0];
const finishLine = new THREE.Mesh(new THREE.BoxGeometry(TRACK_WIDTH - 0.3, 0.025, 0.8), mats.white);
finishLine.position.set(finishPoint.x, 0.006, finishPoint.z);
finishLine.rotation.y = Math.atan2(finishSample.tangent.x, finishSample.tangent.z);
scene.add(finishLine);
const checkerMaterialA = material(0x111820, 0.85);
for (let x = 0; x < 12; x++) {
  for (let z = 0; z < 2; z++) {
    if ((x + z) % 2 === 0) continue;
    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.018, 0.42), checkerMaterialA);
    const offset = (x - 5.5) * 0.95;
    tile.position.set(
      finishPoint.x + finishSample.side.x * offset,
      0.022,
      finishPoint.z + finishSample.side.z * offset,
    );
    tile.rotation.y = finishLine.rotation.y;
    tile.position.addScaledVector(finishSample.tangent, (z - 0.5) * 0.43);
    scene.add(tile);
  }
}

function addEnvironment() {
  const treeCount = 100;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.27, 1.8, 7), mats.bark, treeCount);
  const crowns = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1.55, 8), mats.foliage, treeCount * 3);
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mats.rock, 35);
  trunks.castShadow = true;
  crowns.castShadow = true;
  rocks.castShadow = true;
  let rockIndex = 0;
  for (let i = 0; i < treeCount + 35; i++) {
    const sample = trackSamples[Math.floor(rand() * TRACK_SAMPLES)];
    const sideSign = rand() > 0.5 ? 1 : -1;
    const distance = TRACK_HALF + 7 + rand() * 25;
    const x = sample.point.x + sample.side.x * sideSign * distance;
    const z = sample.point.z + sample.side.z * sideSign * distance;
    if (i < treeCount) {
      const scale = 0.72 + rand() * 0.68;
      tempObject.position.set(x, 0.9 * scale, z);
      tempObject.rotation.set(0, rand() * Math.PI * 2, 0);
      tempObject.scale.setScalar(scale);
      tempObject.updateMatrix();
      trunks.setMatrixAt(i, tempObject.matrix);
      for (let layer = 0; layer < 3; layer++) {
        tempObject.position.set(x, (1.75 + layer * 0.68) * scale, z);
        tempObject.scale.set((1.08 - layer * 0.16) * scale, scale, (1.08 - layer * 0.16) * scale);
        tempObject.rotation.set(0, rand() * Math.PI * 2, 0);
        tempObject.updateMatrix();
        crowns.setMatrixAt(i * 3 + layer, tempObject.matrix);
      }
    } else if (rockIndex < 35) {
      const scale = 0.45 + rand() * 1.1;
      tempObject.position.set(x, scale * 0.42, z);
      tempObject.rotation.set(rand(), rand(), rand());
      tempObject.scale.setScalar(scale);
      tempObject.updateMatrix();
      rocks.setMatrixAt(rockIndex++, tempObject.matrix);
    }
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  rocks.count = rockIndex;
  rocks.instanceMatrix.needsUpdate = true;
  scene.add(trunks, crowns, rocks);

  const lampCount = 30;
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.09, 4.4, 8), mats.pole, lampCount);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.12, 0.25), mats.lamp, lampCount);
  for (let i = 0; i < lampCount; i++) {
    const sample = trackSamples[Math.floor((i / lampCount) * TRACK_SAMPLES)];
    const sideSign = i % 2 === 0 ? 1 : -1;
    const x = sample.point.x + sample.side.x * sideSign * (TRACK_HALF + 2.8);
    const z = sample.point.z + sample.side.z * sideSign * (TRACK_HALF + 2.8);
    tempObject.position.set(x, 2.2, z);
    tempObject.rotation.set(0, 0, 0);
    tempObject.scale.set(1, 1, 1);
    tempObject.updateMatrix();
    poles.setMatrixAt(i, tempObject.matrix);
    tempObject.position.set(x, 4.4, z);
    tempObject.rotation.set(0, Math.atan2(sample.tangent.x, sample.tangent.z), 0);
    tempObject.updateMatrix();
    heads.setMatrixAt(i, tempObject.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  scene.add(poles, heads);
}
addEnvironment();

// Track map is generated once from the same cached circuit samples.
{
  const xs = trackSamples.map((sample) => sample.point.x);
  const zs = trackSamples.map((sample) => sample.point.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const scale = Math.min(142 / (maxX - minX), 112 / (maxZ - minZ));
  let path = "";
  for (let i = 0; i < TRACK_SAMPLES; i += 2) {
    const point = trackSamples[i].point;
    const x = 80 + (point.x - (minX + maxX) / 2) * scale;
    const y = 65 - (point.z - (minZ + maxZ) / 2) * scale;
    path += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  ui.trackMapPath.setAttribute("d", `${path}Z`);
  ui.mapBounds = { minX, maxX, minZ, maxZ, scale };
}

// ---------- Car model ----------
const car = new THREE.Group();
const body = new THREE.Group();
car.add(body);

function addBox(parent, name, size, position, mat, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

addBox(body, "chassis", [1.86, 0.48, 4.05], [0, 0.73, 0], mats.paint);
addBox(body, "front bumper", [1.94, 0.22, 0.38], [0, 0.51, 1.94], mats.dark);
addBox(body, "rear bumper", [1.94, 0.2, 0.36], [0, 0.52, -1.95], mats.dark);
addBox(body, "hood", [1.68, 0.13, 1.08], [0, 0.99, 1.12], mats.paint);
addBox(body, "rear deck", [1.66, 0.14, 0.66], [0, 0.98, -1.26], mats.paint);
addBox(body, "cabin", [1.34, 0.55, 1.58], [0, 1.13, -0.12], mats.glass);
addBox(body, "roof", [1.2, 0.13, 0.98], [0, 1.48, -0.13], mats.dark);
addBox(body, "wing left support", [0.09, 0.28, 0.1], [-0.56, 1.13, -1.71], mats.dark);
addBox(body, "wing right support", [0.09, 0.28, 0.1], [0.56, 1.13, -1.71], mats.dark);
addBox(body, "rear wing", [1.82, 0.09, 0.34], [0, 1.31, -1.77], mats.dark);
addBox(body, "left headlight", [0.43, 0.12, 0.1], [-0.59, 0.79, 2.04], mats.headlight);
addBox(body, "right headlight", [0.43, 0.12, 0.1], [0.59, 0.79, 2.04], mats.headlight);
addBox(body, "left taillight", [0.5, 0.11, 0.08], [-0.56, 0.8, -2.02], mats.taillight);
addBox(body, "right taillight", [0.5, 0.11, 0.08], [0.56, 0.8, -2.02], mats.taillight);
addBox(body, "left side skirt", [0.12, 0.16, 2.5], [-0.92, 0.5, 0], mats.dark);
addBox(body, "right side skirt", [0.12, 0.16, 2.5], [0.92, 0.5, 0], mats.dark);
addBox(body, "hood vent left", [0.12, 0.035, 0.42], [-0.33, 1.067, 1.15], mats.dark);
addBox(body, "hood vent right", [0.12, 0.035, 0.42], [0.33, 1.067, 1.15], mats.dark);

const wheels = [];
const frontWheels = [];
const rimMaterial = material(0x9baab8, 0.28, 0.8);
const hubMaterial = material(0x202b36, 0.3, 0.8);
const spokeMaterial = material(0xd6e2ec, 0.25, 0.8);
function createWheel(x, z, isFront) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.43, z);
  car.add(pivot);
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.25, 24), mats.tire);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  pivot.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.265, 16), rimMaterial);
  rim.rotation.z = Math.PI / 2;
  pivot.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12), hubMaterial);
  hub.rotation.z = Math.PI / 2;
  pivot.add(hub);
  const spokes = [];
  for (let side of [-1, 1]) {
    for (let spokeIndex = 0; spokeIndex < 5; spokeIndex++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.3, 0.045), spokeMaterial);
      spoke.position.x = side * 0.14;
      spoke.rotation.x = (spokeIndex * Math.PI * 2) / 5;
      pivot.add(spoke);
      spokes.push(spoke);
    }
  }
  wheels.push({ tire, rim, hub, spokes });
  if (isFront) frontWheels.push(pivot);
}
createWheel(-0.96, 1.28, true);
createWheel(0.96, 1.28, true);
createWheel(-0.96, -1.3, false);
createWheel(0.96, -1.3, false);
scene.add(car);

const state = {
  phase: "loading",
  pausedFrom: null,
  speed: 0,
  yaw: 0,
  steer: 0,
  lateralVelocity: 0,
  rpm: 850,
  gear: 1,
  handbrake: false,
  offTrack: false,
  progress: 0,
  previousProgress: 0,
  lap: 0,
  lapTime: 0,
  bestLap: Infinity,
  countdown: 0,
  cameraMode: 0,
  qualityHigh: true,
  absEnabled: true,
  tcEnabled: true,
  soundEnabled: true,
  language: "en",
  collisionCooldown: 0,
  hitSurface: "ASPHALT · DRY",
};
const physics = {
  maxSpeed: 62,
  acceleration: 13,
  brakeForce: 27,
  absBrakeForce: 20,
  reverseSpeed: 9,
  rollingResistance: 0.82,
  airResistance: 0.004,
  steeringRate: 1.72,
  lateralGrip: 7.8,
  offRoadGrip: 2.5,
  handbrakeGrip: 1.15,
};
const controls = { gas: false, brake: false, left: false, right: false, handbrake: false };
const carForward = new THREE.Vector3();
const carRight = new THREE.Vector3();
const cameraTarget = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();
const smoothedLookAt = new THREE.Vector3();
const offsetVector = new THREE.Vector3();

function findTrackInfo(position) {
  let bestDistanceSq = Infinity;
  let nearest = trackSamples[0];
  for (let i = 0; i < TRACK_SAMPLES; i++) {
    const sample = trackSamples[i];
    const dx = position.x - sample.point.x;
    const dz = position.z - sample.point.z;
    const distanceSq = dx * dx + dz * dz;
    if (distanceSq < bestDistanceSq) {
      bestDistanceSq = distanceSq;
      nearest = sample;
    }
  }
  offsetVector.set(position.x - nearest.point.x, 0, position.z - nearest.point.z);
  trackLookup.sample = nearest;
  trackLookup.lateral = offsetVector.dot(nearest.side);
  trackLookup.distanceSq = bestDistanceSq;
  trackLookup.progress = nearest.t;
  return trackLookup;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "--:--.-";
  const minutes = Math.floor(seconds / 60);
  const remainder = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${String(minutes).padStart(2, "0")}:${remainder}`;
}

let toastTimeout;
function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ui.toast.classList.remove("show"), 1900);
}

const BEST_LAP_KEY = "voltx-racing-best-lap-v1";
try {
  const storedBest = Number(window.localStorage.getItem(BEST_LAP_KEY));
  if (Number.isFinite(storedBest) && storedBest > MIN_VALID_LAP_TIME) state.bestLap = storedBest;
} catch (error) {
  console.warn("VOLTX Racing could not read the saved best lap:", error);
  showToast("BEST LAP STORAGE UNAVAILABLE");
}
ui.menuBest.textContent = formatTime(state.bestLap);
ui.best.textContent = formatTime(state.bestLap);

// ---------- Procedural Web Audio ----------
let audioContext;
let masterGain;
let engineOscillator;
let engineHarmonic;
let engineGain;
let skidNoiseGain;
let brakeNoiseGain;
function initializeAudio() {
  if (audioContext) {
    if (audioContext.state === "suspended") void audioContext.resume();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    state.soundEnabled = false;
    updateAudioButtons();
    showToast("WEB AUDIO IS NOT SUPPORTED");
    return;
  }
  audioContext = new AudioContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = state.soundEnabled ? 0.34 : 0;
  masterGain.connect(audioContext.destination);

  engineOscillator = audioContext.createOscillator();
  engineHarmonic = audioContext.createOscillator();
  const engineFilter = audioContext.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.value = 950;
  engineGain = audioContext.createGain();
  engineGain.gain.value = 0.0001;
  engineOscillator.type = "sawtooth";
  engineHarmonic.type = "triangle";
  engineOscillator.frequency.value = 58;
  engineHarmonic.frequency.value = 116;
  engineHarmonic.connect(engineFilter);
  engineOscillator.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(masterGain);
  engineOscillator.start();
  engineHarmonic.start();

  const buffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * 0.4;
  const noise = audioContext.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const noiseFilter = audioContext.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.value = 1100;
  noiseFilter.Q.value = 0.65;
  skidNoiseGain = audioContext.createGain();
  brakeNoiseGain = audioContext.createGain();
  skidNoiseGain.gain.value = 0;
  brakeNoiseGain.gain.value = 0;
  noise.connect(noiseFilter);
  noiseFilter.connect(skidNoiseGain);
  noiseFilter.connect(brakeNoiseGain);
  skidNoiseGain.connect(masterGain);
  brakeNoiseGain.connect(masterGain);
  noise.start();
  void audioContext.resume();
}
function updateAudio() {
  if (!audioContext || !engineOscillator) return;
  const now = audioContext.currentTime;
  const rpmRatio = THREE.MathUtils.clamp((state.rpm - 700) / 6500, 0, 1);
  engineOscillator.frequency.setTargetAtTime(42 + rpmRatio * 178, now, 0.07);
  engineHarmonic.frequency.setTargetAtTime(84 + rpmRatio * 356, now, 0.07);
  engineGain.gain.setTargetAtTime(state.phase === "racing" ? 0.045 + rpmRatio * 0.11 : 0.012, now, 0.09);
  const slip = Math.abs(state.lateralVelocity) / Math.max(5, Math.abs(state.speed));
  skidNoiseGain.gain.setTargetAtTime(state.phase === "racing" && slip > 0.17 ? Math.min(0.16, (slip - 0.12) * 0.32) : 0, now, 0.06);
  brakeNoiseGain.gain.setTargetAtTime(state.phase === "racing" && controls.brake && Math.abs(state.speed) > 4 ? 0.045 : 0, now, 0.05);
}
function playCollisionSound() {
  if (!audioContext || !state.soundEnabled) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sawtooth";
  oscillator.frequency.setValueAtTime(145, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(48, audioContext.currentTime + 0.12);
  gain.gain.setValueAtTime(0.15, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.14);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.15);
}
function updateAudioButtons() {
  const label = state.soundEnabled ? "ON" : "OFF";
  ui.audioState.textContent = label;
  ui.settingsAudio.textContent = label;
  ui.audio.setAttribute("aria-pressed", String(state.soundEnabled));
}

// ---------- Vehicle state / race flow ----------
// keepProgress = true: manual reset. The car is put back on the track at its nearest
// point, facing the racing direction, and the lap timer / progress are left alone so
// a reset can never create a fake lap.
function resetCar(quiet = false, keepProgress = false) {
  const sample = keepProgress
    ? findTrackInfo(car.position).sample
    : trackSamples[Math.floor(TRACK_SAMPLES * 0.985)];
  car.position.set(sample.point.x, 0, sample.point.z);
  state.yaw = Math.atan2(sample.tangent.x, sample.tangent.z);
  state.speed = 0;
  state.steer = 0;
  state.lateralVelocity = 0;
  state.handbrake = false;
  state.offTrack = false;
  state.rpm = 850;
  state.gear = 1;
  if (!keepProgress) state.lapTime = 0;
  state.progress = sample.t;
  state.previousProgress = sample.t;
  state.collisionCooldown = 0;
  car.rotation.set(0, state.yaw, 0);
  body.rotation.set(0, 0, 0);
  clearControls();
  if (!quiet) showToast(state.language === "ar" ? "تمت إعادة ضبط السيارة" : "VEHICLE RESET");
}
function clearControls() {
  for (const control of Object.keys(controls)) controls[control] = false;
  document.querySelectorAll(".touch-btn.active").forEach((button) => button.classList.remove("active"));
}
function beginCountdown() {
  initializeAudio();
  resetCar(true);
  state.lap = 0;
  state.countdown = 3.6;
  state.phase = "countdown";
  state.pausedFrom = null;
  ui.mainMenu.hidden = true;
  ui.pauseMenu.hidden = true;
  ui.resultsPanel.hidden = true;
  ui.countdown.classList.remove("go");
  ui.countdown.textContent = "3";
  showToast(state.language === "ar" ? "استعد للانطلاق" : "GET READY");
}
function finishRace() {
  state.phase = "finished";
  clearControls();
  ui.countdown.textContent = "";
  ui.resultBest.textContent = formatTime(state.bestLap);
  ui.resultsPanel.hidden = false;
  showToast(state.language === "ar" ? "نهاية السباق!" : "CHECKERED FLAG");
}
function completeLap() {
  if (state.lap === 0) {
    state.lap = 1;
    state.lapTime = 0;
    showToast(state.language === "ar" ? "بدأت اللفة الأولى" : "LAP 1 — GO!");
    return;
  }
  const completedTime = state.lapTime;
  if (completedTime > MIN_VALID_LAP_TIME && completedTime < state.bestLap) {
    state.bestLap = completedTime;
    ui.best.textContent = formatTime(completedTime);
    ui.menuBest.textContent = formatTime(completedTime);
    try {
      window.localStorage.setItem(BEST_LAP_KEY, String(completedTime));
    } catch (error) {
      console.error("VOLTX Racing could not save the best lap:", error);
      showToast("BEST LAP COULD NOT BE SAVED");
    }
  }
  state.lap += 1;
  if (state.lap > 3) {
    finishRace();
  } else {
    state.lapTime = 0;
    showToast(`${state.language === "ar" ? "لفة" : "LAP"} ${state.lap - 1}  ·  ${formatTime(completedTime)}`);
  }
}

const translations = {
  speedLabel: ["VEHICLE SPEED", "سرعة المركبة"],
  gearLabel: ["GEAR", "الترس"],
  rpmLabel: ["ENGINE RPM", "دورات المحرك"],
  sessionLabel: ["RACE SESSION", "جلسة السباق"],
  lapTimeLabel: ["LAP TIME", "زمن اللفة"],
  lapLabel: ["LAP", "اللفة"],
  bestLabel: ["BEST", "الأفضل"],
  positionLabel: ["POSITION", "المركز"],
  assistLabel: ["DRIVING ASSIST", "مساعدات القيادة"],
  tractionLabel: ["TRACTION", "مانع الانزلاق"],
  handbrakeLabel: ["HANDBRAKE", "فرامل اليد"],
  keyboardHint: ["WASD / ARROWS  ·  SPACE HANDBRAKE  ·  C CAMERA  ·  P PAUSE", "WASD / الأسهم  ·  مسافة فرامل اليد  ·  C الكاميرا  ·  P إيقاف"],
  resetButton: ["RESET CAR", "إعادة السيارة"],
  brakeButton: ["BRAKE", "فرامل"],
  gasButton: ["GAS", "تسارع"],
  menuDescription: ["Take on the circuit. Find your line. Set the record.", "انطلق على الحلبة، اختر مسارك، وسجّل رقماً قياسياً."],
  personalBest: ["PERSONAL BEST", "أفضل زمن"],
  startButton: ["START RACE", "ابدأ السباق"],
  settingsButton: ["SETTINGS", "الإعدادات"],
  pausedTitle: ["RACE PAUSED", "السباق متوقف"],
  resumeButton: ["RESUME", "استئناف"],
  restartButton: ["RESTART RACE", "إعادة السباق"],
  mainMenuButton: ["MAIN MENU", "القائمة الرئيسية"],
  settingsTitle: ["SETTINGS", "الإعدادات"],
  qualitySetting: ["RENDER QUALITY", "جودة العرض"],
  absSetting: ["ANTI-LOCK BRAKES", "مانع انغلاق المكابح"],
  tcSetting: ["TRACTION CONTROL", "مانع الانزلاق"],
  soundSetting: ["SOUND", "الصوت"],
  doneButton: ["DONE", "تم"],
  finishedTitle: ["RACE COMPLETE", "اكتمل السباق"],
  bestLapLabel: ["BEST LAP", "أفضل لفة"],
  raceAgainButton: ["RACE AGAIN", "السباق مجدداً"],
};
function setTextWithArrow(element, value) {
  if (["startButton", "resumeButton", "raceAgainButton"].includes(element.dataset.i18n)) {
    const firstSpan = element.querySelector(":scope > span");
    const textNode = Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
    if (firstSpan) {
      if (textNode) textNode.textContent = `${value} `;
      else element.insertBefore(document.createTextNode(`${value} `), firstSpan);
      return;
    }
    element.textContent = value;
  } else {
    element.textContent = value;
  }
}
function setLanguage(language) {
  state.language = language;
  document.documentElement.lang = language === "ar" ? "ar" : "en";
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const translation = translations[element.dataset.i18n];
    if (translation) setTextWithArrow(element, translation[language === "ar" ? 1 : 0]);
  });
  $("menuTitle").innerHTML = language === "ar" ? "امتلك <em>القمة.</em>" : "OWN THE <em>APEX.</em>";
  ui.language.textContent = language === "ar" ? "ENGLISH" : "عربي";
}

function setQuality(high) {
  state.qualityHigh = high;
  renderer.shadowMap.enabled = high;
  sun.castShadow = high;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.65 : 1.1));
  ui.qualityLabel.textContent = high ? "QUALITY: HIGH" : "QUALITY: PERFORMANCE";
  ui.settingsQuality.textContent = high ? "HIGH" : "PERFORMANCE";
}
function setAssist(kind, enabled) {
  if (kind === "abs") {
    state.absEnabled = enabled;
    ui.absToggle.setAttribute("aria-pressed", String(enabled));
    ui.settingsAbs.textContent = enabled ? "ON" : "OFF";
  } else {
    state.tcEnabled = enabled;
    ui.tcToggle.setAttribute("aria-pressed", String(enabled));
    ui.settingsTc.textContent = enabled ? "ON" : "OFF";
  }
}
function toggleAudio() {
  state.soundEnabled = !state.soundEnabled;
  if (state.soundEnabled) initializeAudio();
  if (masterGain && audioContext) masterGain.gain.setTargetAtTime(state.soundEnabled ? 0.34 : 0, audioContext.currentTime, 0.04);
  updateAudioButtons();
}
function openSettings() {
  ui.mainMenu.hidden = true;
  ui.pauseMenu.hidden = true;
  ui.settingsPanel.hidden = false;
}
function closeSettings() {
  ui.settingsPanel.hidden = true;
  if (state.phase === "menu") ui.mainMenu.hidden = false;
  if (state.phase === "paused") ui.pauseMenu.hidden = false;
}
function pauseRace() {
  if (state.phase === "racing" || state.phase === "countdown") {
    state.pausedFrom = state.phase;
    state.phase = "paused";
    clearControls();
    ui.countdown.textContent = "";
    ui.pauseMenu.hidden = false;
  }
}
function resumeRace() {
  if (state.phase !== "paused") return;
  state.phase = state.pausedFrom || "racing";
  state.pausedFrom = null;
  ui.pauseMenu.hidden = true;
}
function restartRace() {
  beginCountdown();
}
function returnToMenu() {
  state.phase = "menu";
  state.pausedFrom = null;
  clearControls();
  state.speed = 0;
  state.lateralVelocity = 0;
  ui.pauseMenu.hidden = true;
  ui.settingsPanel.hidden = true;
  ui.resultsPanel.hidden = true;
  ui.mainMenu.hidden = false;
  ui.countdown.textContent = "";
}

function cycleCamera() {
  state.cameraMode = (state.cameraMode + 1) % 3;
  const names = state.language === "ar"
    ? ["كاميرا المطاردة", "كاميرا قريبة", "كاميرا المقدمة"]
    : ["CHASE CAMERA", "CLOSE CAMERA", "HOOD CAMERA"];
  showToast(names[state.cameraMode]);
}
function updateCamera(dt) {
  carForward.set(Math.sin(state.yaw), 0, Math.cos(state.yaw));
  if (state.cameraMode === 0) {
    desiredCameraPosition.copy(car.position).addScaledVector(carForward, -9.5);
    desiredCameraPosition.y += 4.2;
    cameraTarget.copy(car.position).addScaledVector(carForward, 4.5);
    cameraTarget.y += 1.1;
  } else if (state.cameraMode === 1) {
    desiredCameraPosition.copy(car.position).addScaledVector(carForward, -5.3);
    desiredCameraPosition.y += 2.4;
    cameraTarget.copy(car.position).addScaledVector(carForward, 6);
    cameraTarget.y += 1;
  } else {
    desiredCameraPosition.copy(car.position).addScaledVector(carForward, 0.8);
    desiredCameraPosition.y += 1.7;
    cameraTarget.copy(car.position).addScaledVector(carForward, 13);
    cameraTarget.y += 1;
  }
  const smoothing = 1 - Math.exp(-5.3 * dt);
  camera.position.lerp(desiredCameraPosition, smoothing);
  smoothedLookAt.lerp(cameraTarget, smoothing);
  camera.lookAt(smoothedLookAt);
}

function updatePhysics(dt) {
  // Seen from the chase camera, +yaw turns the car to screen-left, so "right" must give negative steer.
  const steerInput = Number(controls.left) - Number(controls.right);
  state.steer += (steerInput - state.steer) * Math.min(1, dt * 5.5);
  const track = findTrackInfo(car.position);
  const previousOffTrack = state.offTrack;
  state.offTrack = Math.abs(track.lateral) > TRACK_HALF - 0.42;
  if (state.offTrack && !previousOffTrack) showToast(state.language === "ar" ? "خارج الحلبة — خفف السرعة" : "OFF TRACK — SLOW DOWN");

  const absSpeed = Math.abs(state.speed);
  const speedRatio = THREE.MathUtils.clamp(absSpeed / physics.maxSpeed, 0, 1);
  state.handbrake = controls.handbrake;
  const grip = state.offTrack ? physics.offRoadGrip : state.handbrake ? physics.handbrakeGrip : physics.lateralGrip;
  let brakeForce = physics.brakeForce;

  if (controls.gas) {
    if (state.speed < -0.5) {
      state.speed += physics.brakeForce * dt;
    } else {
      let traction = 1;
      if (state.tcEnabled && absSpeed > 4 && Math.abs(state.lateralVelocity) > 2.2 && !state.handbrake) {
        traction = THREE.MathUtils.clamp(1 - (Math.abs(state.lateralVelocity) - 2.2) * 0.095, 0.48, 1);
      }
      if (state.offTrack) traction *= 0.55;
      state.speed += physics.acceleration * (1 - speedRatio * 0.45) * traction * dt;
    }
  }
  if (controls.brake) {
    if (state.speed > 0.5) {
      const lateralSlip = Math.abs(state.lateralVelocity) / Math.max(absSpeed, 1);
      if (state.absEnabled && lateralSlip > 0.18) brakeForce = physics.absBrakeForce * THREE.MathUtils.clamp(1 - lateralSlip * 0.5, 0.68, 1);
      state.speed = Math.max(0, state.speed - brakeForce * dt);
    } else {
      state.speed = Math.max(-physics.reverseSpeed, state.speed - physics.acceleration * 0.55 * dt);
    }
  } else if (!controls.gas) {
    const drag = physics.rollingResistance * Math.sign(state.speed) + physics.airResistance * state.speed * Math.abs(state.speed);
    state.speed -= drag * dt;
  }
  state.speed = THREE.MathUtils.clamp(state.speed, -physics.reverseSpeed, physics.maxSpeed);
  if (Math.abs(state.speed) < 0.06 && !controls.gas && !controls.brake) state.speed = 0;

  const reverseDirection = state.speed < -0.1 ? -1 : 1;
  const steeringEffect = 0.12 + speedRatio * 0.88;
  state.yaw += state.steer * physics.steeringRate * steeringEffect * reverseDirection * (state.handbrake ? 1.18 : 1) * dt;

  const lateralTarget = -state.steer * state.speed * speedRatio * (state.handbrake ? 0.8 : 0.16);
  state.lateralVelocity += (lateralTarget - state.lateralVelocity) * Math.min(1, grip * dt);
  if (state.offTrack) state.lateralVelocity *= Math.max(0, 1 - dt * 1.2);
  if (state.tcEnabled && controls.gas && !state.handbrake && Math.abs(state.lateralVelocity) > 6) {
    state.speed *= Math.max(0, 1 - dt * 0.55);
  }

  carForward.set(Math.sin(state.yaw), 0, Math.cos(state.yaw));
  carRight.set(carForward.z, 0, -carForward.x);
  car.position.addScaledVector(carForward, state.speed * dt);
  car.position.addScaledVector(carRight, state.lateralVelocity * dt);

  const updatedTrack = findTrackInfo(car.position);
  const collisionBoundary = TRACK_HALF + 0.55;
  state.collisionCooldown = Math.max(0, state.collisionCooldown - dt);
  if (Math.abs(updatedTrack.lateral) > collisionBoundary && Math.abs(updatedTrack.lateral) < TRACK_HALF + 6) {
    const sign = Math.sign(updatedTrack.lateral);
    const impact = Math.abs(updatedTrack.lateral) - collisionBoundary;
    car.position.addScaledVector(updatedTrack.sample.side, -sign * Math.min(impact + 0.06, 0.35));
    state.speed *= -0.22;
    state.lateralVelocity *= -0.42;
    if (state.collisionCooldown <= 0 && absSpeed > 4) {
      playCollisionSound();
      showToast(state.language === "ar" ? "اصطدام بالحاجز" : "BARRIER IMPACT");
      state.collisionCooldown = 0.65;
    }
  } else if (Math.abs(updatedTrack.lateral) >= TRACK_HALF + 6) {
    const sign = Math.sign(updatedTrack.lateral);
    car.position.copy(updatedTrack.sample.point).addScaledVector(updatedTrack.sample.side, sign * (TRACK_HALF + 2));
    state.speed *= 0.42;
    state.lateralVelocity = 0;
    showToast(state.language === "ar" ? "تمت إعادة السيارة إلى الحلبة" : "RETURNED TO CIRCUIT");
  }

  car.rotation.y = state.yaw;
  // Outward body roll (steer sign flipped together with the steering fix).
  body.rotation.z = THREE.MathUtils.clamp(state.steer * speedRatio * 0.09 - state.lateralVelocity * 0.008, -0.14, 0.14);
  body.rotation.x = THREE.MathUtils.clamp(-state.speed * 0.0015, -0.07, 0.07);
  for (const wheel of frontWheels) wheel.rotation.y = state.steer * 0.42;
  const wheelRotation = (state.speed * dt) / 0.39;
  for (const wheel of wheels) {
    wheel.tire.rotation.x -= wheelRotation;
    wheel.rim.rotation.x -= wheelRotation;
    wheel.hub.rotation.x -= wheelRotation;
    for (const spoke of wheel.spokes) spoke.rotation.x -= wheelRotation;
  }

  const speedKmh = Math.abs(state.speed) * 3.6;
  state.gear = state.speed < -0.5 ? -1 : speedKmh < 3 ? 1 : Math.min(6, Math.max(1, Math.floor(speedKmh / 34) + 1));
  const gearRpm = state.gear === -1 ? 1250 : 900 + ((speedKmh % 34) / 34) * 5200;
  state.rpm = controls.gas ? THREE.MathUtils.clamp(gearRpm + 300, 900, 7200) : THREE.MathUtils.clamp(gearRpm * 0.88, 850, 6800);

  if (state.phase === "racing") {
    const progress = findTrackInfo(car.position).progress;
    // Forward crossings only (speed > 5, not Math.abs) so reversing over the line doesn't count.
    if (state.previousProgress > 0.82 && progress < 0.18 && state.speed > 5) completeLap();
    state.previousProgress = progress;
    state.progress = progress;
    if (state.lap > 0 && state.lap <= 3) state.lapTime += dt;
  }
}

function updateHUD(dt, fps) {
  const speedKmh = Math.round(Math.abs(state.speed) * 3.6);
  ui.speed.textContent = String(speedKmh).padStart(3, "0");
  ui.speedBar.style.width = `${Math.min(100, (speedKmh / 230) * 100)}%`;
  ui.rpm.textContent = String(Math.round(state.rpm));
  ui.rpmBar.style.width = `${(state.rpm / 7200) * 100}%`;
  ui.gear.textContent = state.gear === -1 ? "R" : String(state.gear);
  ui.abs.textContent = state.absEnabled ? "ON" : "OFF";
  ui.tc.textContent = state.tcEnabled ? "ON" : "OFF";
  ui.traction.textContent = state.offTrack ? (state.language === "ar" ? "خارج الحلبة" : "OFF ROAD") : state.tcEnabled ? (state.language === "ar" ? "نشط" : "ACTIVE") : (state.language === "ar" ? "متوقف" : "OFF");
  ui.handbrake.textContent = state.handbrake ? "ON" : "OFF";
  ui.handbrake.classList.toggle("warning", state.handbrake);
  ui.traction.classList.toggle("warning", state.offTrack || !state.tcEnabled);
  ui.absToggle.setAttribute("aria-pressed", String(state.absEnabled));
  ui.tcToggle.setAttribute("aria-pressed", String(state.tcEnabled));
  ui.absToggle.querySelector("b").textContent = state.absEnabled ? "ON" : "OFF";
  ui.tcToggle.querySelector("b").textContent = state.tcEnabled ? "ON" : "OFF";
  // Negative steer = right turn = clockwise rotation on screen.
  ui.steerWheel.style.transform = `rotate(${-state.steer * 130}deg)`;
  ui.fps.textContent = String(Math.round(fps));
  ui.timer.textContent = formatTime(state.lapTime);
  ui.lap.textContent = state.lap ? `${String(Math.min(state.lap, 3)).padStart(2, "0")} / 03` : "-- / 03";
  ui.position.textContent = "01 / 01";
  ui.progress.style.width = `${state.progress * 100}%`;
  ui.surfaceText.textContent = state.offTrack ? (state.language === "ar" ? "عشب · انزلاق" : "GRASS · LOW GRIP") : (state.language === "ar" ? "أسفلت · جاف" : "ASPHALT · DRY");
  ui.status.textContent = state.phase === "paused" ? (state.language === "ar" ? "متوقف مؤقتاً" : "PAUSED") : state.offTrack ? (state.language === "ar" ? "خارج الحلبة" : "OFF TRACK") : state.phase === "racing" ? (state.language === "ar" ? "السباق جارٍ" : "RACE IN PROGRESS") : (state.language === "ar" ? "النظام جاهز" : "SYSTEM READY");
  ui.qualityLabel.textContent = state.qualityHigh ? "QUALITY: HIGH" : "QUALITY: PERFORMANCE";

  if (ui.mapBounds) {
    const { minX, maxX, minZ, maxZ, scale } = ui.mapBounds;
    const x = 80 + (car.position.x - (minX + maxX) / 2) * scale;
    const y = 65 - (car.position.z - (minZ + maxZ) / 2) * scale;
    ui.mapCar.setAttribute("cx", x.toFixed(1));
    ui.mapCar.setAttribute("cy", y.toFixed(1));
  }
}

// ---------- Input and UI bindings ----------
const keyMap = {
  KeyW: "gas", ArrowUp: "gas", KeyS: "brake", ArrowDown: "brake",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", Space: "handbrake",
};
window.addEventListener("keydown", (event) => {
  if (keyMap[event.code] && (state.phase === "racing" || state.phase === "countdown")) {
    controls[keyMap[event.code]] = true;
    event.preventDefault();
  }
  if (event.repeat) return;
  if (event.code === "KeyC") cycleCamera();
  if (event.code === "KeyR" && state.phase === "racing") resetCar(false, true);
  if (event.code === "KeyP" || event.code === "Escape") {
    if (!ui.settingsPanel.hidden) {
      // Settings is open: Escape closes it, P is ignored. Never resume behind the panel.
      if (event.code === "Escape") closeSettings();
    } else if (state.phase === "paused") resumeRace();
    else pauseRace();
  }
  if (event.code === "KeyX") setAssist("abs", !state.absEnabled);
  if (event.code === "KeyT") setAssist("tc", !state.tcEnabled);
});
window.addEventListener("keyup", (event) => {
  if (keyMap[event.code]) {
    controls[keyMap[event.code]] = false;
    event.preventDefault();
  }
});
window.addEventListener("blur", clearControls);
document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  const release = () => {
    controls[control] = false;
    button.classList.remove("active");
  };
  button.addEventListener("pointerdown", (event) => {
    if (state.phase !== "racing" && state.phase !== "countdown") return;
    event.preventDefault();
    controls[control] = true;
    button.classList.add("active");
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

ui.camera.addEventListener("click", cycleCamera);
ui.pause.addEventListener("click", pauseRace);
ui.reset.addEventListener("click", () => {
  if (state.phase === "racing") resetCar(false, true);
  else showToast(state.language === "ar" ? "ابدأ السباق لإعادة السيارة" : "START A RACE TO RESET");
});
ui.quality.addEventListener("click", () => setQuality(!state.qualityHigh));
ui.settingsQuality.addEventListener("click", () => setQuality(!state.qualityHigh));
ui.absToggle.addEventListener("click", () => setAssist("abs", !state.absEnabled));
ui.tcToggle.addEventListener("click", () => setAssist("tc", !state.tcEnabled));
ui.settingsAbs.addEventListener("click", () => setAssist("abs", !state.absEnabled));
ui.settingsTc.addEventListener("click", () => setAssist("tc", !state.tcEnabled));
ui.audio.addEventListener("click", toggleAudio);
ui.settingsAudio.addEventListener("click", toggleAudio);
ui.language.addEventListener("click", () => setLanguage(state.language === "en" ? "ar" : "en"));
$("startBtn").addEventListener("click", beginCountdown);
$("settingsBtn").addEventListener("click", openSettings);
$("pauseSettingsBtn").addEventListener("click", openSettings);
$("closeSettingsBtn").addEventListener("click", closeSettings);
$("resumeBtn").addEventListener("click", resumeRace);
$("restartBtn").addEventListener("click", restartRace);
$("raceAgainBtn").addEventListener("click", beginCountdown);
$("mainMenuBtn").addEventListener("click", returnToMenu);
$("resultsMenuBtn").addEventListener("click", returnToMenu);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, state.qualityHigh ? 1.65 : 1.1));
});

const clock = new THREE.Clock();
let frameCount = 0;
let fpsElapsed = 0;
let currentFPS = 60;
let hudElapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  if (state.phase === "countdown") {
    state.countdown -= dt;
    if (state.countdown > 0.6) ui.countdown.textContent = String(Math.ceil(state.countdown - 0.6));
    else if (state.countdown > 0) {
      ui.countdown.textContent = state.language === "ar" ? "انطلق!" : "GO!";
      ui.countdown.classList.add("go");
    } else {
      ui.countdown.textContent = "";
      ui.countdown.classList.remove("go");
      state.phase = "racing";
      showToast(state.language === "ar" ? "انطلق!" : "GREEN LIGHT");
    }
  }
  if (state.phase === "racing") updatePhysics(dt);
  updateCamera(dt);
  hudElapsed += dt;
  if (hudElapsed >= 0.08) {
    updateHUD(dt, currentFPS);
    hudElapsed = 0;
  }
  updateAudio();
  frameCount++;
  fpsElapsed += dt;
  if (fpsElapsed >= 0.5) {
    currentFPS = frameCount / fpsElapsed;
    frameCount = 0;
    fpsElapsed = 0;
  }
  renderer.render(scene, camera);
}

// ============================================================
// RACE PACK — opponents, real laps, standings, minimap markers
// Added on top of the original game (no rewrite of existing logic).
// ============================================================
const RACE_PACK = (() => {
  const LAPS = 3;
  const TRACK_LENGTH = Math.max(1, trackCurve.getLength());
  const packMats = {
    sand: material(0xd9c48f, 0.96),
    kerbRed: material(0xd6342c, 0.72),
    kerbWhite: material(0xf2f3ef, 0.72),
    stand: material(0x39445a, 0.82),
    standSeat: material(0x1d2637, 0.9),
    pillar: material(0x9aa7b4, 0.45, 0.45),
    trim: new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00a7c4, emissiveIntensity: 0.9, roughness: 0.4 }),
  };

  // ---- how sharp each part of the lap is (0.42 = tight bend, 1 = straight) ----
  for (let i = 0; i < TRACK_SAMPLES; i++) {
    const a = trackSamples[i].tangent;
    const b = trackSamples[(i + 16) % TRACK_SAMPLES].tangent;
    const dot = Math.min(1, Math.max(-1, a.x * b.x + a.z * b.z));
    trackSamples[i].corner = THREE.MathUtils.clamp(1 - Math.acos(dot) * 1.5, 0.4, 1);
  }
  const sampleAt = (t) => {
    const wrapped = ((t % 1) + 1) % 1;
    return trackSamples[Math.min(TRACK_SAMPLES - 1, Math.floor(wrapped * TRACK_SAMPLES))];
  };

  // ---------- kerbs, sand traps, start gate, grandstands ----------
  const kerbGeometry = new THREE.BoxGeometry(1.7, 0.1, 0.62);
  const kerbPositions = [];
  for (let i = 0; i < TRACK_SAMPLES; i += 2) {
    if (trackSamples[i].corner < 0.88) kerbPositions.push(i);
  }
  const kerbs = new THREE.InstancedMesh(kerbGeometry, packMats.kerbWhite, kerbPositions.length * 2);
  const kerbRed = new THREE.Color(0xd6342c);
  const kerbWhiteC = new THREE.Color(0xf2f3ef);
  kerbPositions.forEach((sampleIndex, k) => {
    const sample = trackSamples[sampleIndex];
    const yaw = Math.atan2(sample.tangent.x, sample.tangent.z);
    for (const sideSign of [-1, 1]) {
      const slot = k * 2 + (sideSign > 0 ? 1 : 0);
      tempObject.position.set(
        sample.point.x + sample.side.x * sideSign * (TRACK_HALF + 0.62),
        0.03,
        sample.point.z + sample.side.z * sideSign * (TRACK_HALF + 0.62),
      );
      tempObject.rotation.set(0, yaw, 0);
      tempObject.scale.set(1, 1, 1);
      tempObject.updateMatrix();
      kerbs.setMatrixAt(slot, tempObject.matrix);
      kerbs.setColorAt(slot, (k + (sideSign > 0 ? 1 : 0)) % 2 === 0 ? kerbRed : kerbWhiteC);
    }
  });
  kerbs.instanceMatrix.needsUpdate = true;
  if (kerbs.instanceColor) kerbs.instanceColor.needsUpdate = true;
  kerbs.receiveShadow = true;
  scene.add(kerbs);

  // sand traps on the outside of the sharpest corners
  let sandPlaced = 0;
  for (let i = 6; i < TRACK_SAMPLES && sandPlaced < 6; i += 26) {
    const sample = trackSamples[i];
    if (sample.corner > 0.8) continue;
    const sideSign = i % 2 === 0 ? 1 : -1;
    const trap = new THREE.Mesh(new THREE.BoxGeometry(15, 0.07, 11), packMats.sand);
    trap.position.set(
      sample.point.x + sample.side.x * sideSign * (TRACK_HALF + 8.6),
      0.01,
      sample.point.z + sample.side.z * sideSign * (TRACK_HALF + 8.6),
    );
    trap.rotation.y = Math.atan2(sample.tangent.x, sample.tangent.z);
    trap.receiveShadow = true;
    scene.add(trap);
    sandPlaced++;
  }

  // start / finish gate
  const gateSample = trackSamples[0];
  const gateYaw = Math.atan2(gateSample.tangent.x, gateSample.tangent.z);
  const gate = new THREE.Group();
  gate.position.set(gateSample.point.x, 0, gateSample.point.z);
  gate.rotation.y = gateYaw;
  for (const sideSign of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 7.6, 0.65), packMats.pillar);
    pillar.position.set(sideSign * (TRACK_HALF + 1.5), 3.8, 0);
    pillar.castShadow = true;
    gate.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.35, 1.05), packMats.trim);
    cap.position.set(sideSign * (TRACK_HALF + 1.5), 7.55, 0);
    gate.add(cap);
  }
  const bannerCanvas = document.createElement("canvas");
  bannerCanvas.width = 1024;
  bannerCanvas.height = 128;
  const bannerCtx = bannerCanvas.getContext("2d");
  bannerCtx.fillStyle = "#06121d";
  bannerCtx.fillRect(0, 0, 1024, 128);
  bannerCtx.strokeStyle = "#00e5ff";
  bannerCtx.lineWidth = 8;
  bannerCtx.strokeRect(8, 8, 1008, 112);
  bannerCtx.fillStyle = "#00e5ff";
  bannerCtx.font = "bold 66px Orbitron, Cairo, sans-serif";
  bannerCtx.textAlign = "center";
  bannerCtx.textBaseline = "middle";
  bannerCtx.fillText("VOLTX RACING", 512, 70);
  const bannerTexture = new THREE.CanvasTexture(bannerCanvas);
  bannerTexture.colorSpace = THREE.SRGBColorSpace;
  const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTexture, transparent: false });
  const banner = new THREE.Mesh(new THREE.BoxGeometry((TRACK_HALF + 1.5) * 2, 1.25, 0.2), bannerMat);
  banner.position.set(0, 6.75, 0);
  gate.add(banner);
  scene.add(gate);

  // grandstands along the start straight
  for (let i = 0; i < 3; i++) {
    const sample = trackSamples[(TRACK_SAMPLES - 26 - i * 22 + TRACK_SAMPLES) % TRACK_SAMPLES];
    const sideSign = -1;
    const stand = new THREE.Group();
    stand.position.set(
      sample.point.x + sample.side.x * sideSign * (TRACK_HALF + 12),
      0,
      sample.point.z + sample.side.z * sideSign * (TRACK_HALF + 12),
    );
    stand.rotation.y = Math.atan2(sample.tangent.x, sample.tangent.z);
    for (let tier = 0; tier < 4; tier++) {
      const row = new THREE.Mesh(new THREE.BoxGeometry(22, 1.1, 1.9), packMats.stand);
      row.position.set(0, 0.55 + tier * 1.05, tier * 1.85);
      row.castShadow = true;
      row.receiveShadow = true;
      stand.add(row);
      const seats = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.16, 1.4), packMats.standSeat);
      seats.position.set(0, 1.15 + tier * 1.05, tier * 1.85);
      stand.add(seats);
    }
    scene.add(stand);
  }

  // ---------- opponents ----------
  const aiSpecs = [
    { name: "VEX-01", color: 0xe23b3b, top: 61, accel: 15.5, lane: -3.2, skill: 0.99 },
    { name: "NOVA-07", color: 0x8b5cff, top: 62.5, accel: 14.2, lane: 3.0, skill: 0.96 },
    { name: "KITE-22", color: 0xffb020, top: 59, accel: 13.4, lane: 0.2, skill: 0.92 },
  ];
  const gridSlots = [0.962, 0.945, 0.928];
  const ais = aiSpecs.map((spec, index) => {
    const clone = car.clone(true);
    const paint = new THREE.MeshStandardMaterial({ color: spec.color, metalness: 0.7, roughness: 0.23 });
    clone.traverse((node) => {
      if (node.isMesh && node.material === mats.paint) node.material = paint;
    });
    scene.add(clone);
    return {
      spec,
      group: clone,
      t: gridSlots[index],
      lane: spec.lane,
      speed: 0,
      lap: 0,
      done: false,
      finishTime: Infinity,
      lastLapAt: 0,
      name: spec.name,
      color: spec.color,
      isPlayer: false,
    };
  });

  // minimap markers for the opponents
  const mapDots = ais.map((ai) => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("r", "3.4");
    dot.setAttribute("fill", `#${ai.color.toString(16).padStart(6, "0")}`);
    dot.setAttribute("stroke", "rgba(4,12,20,.75)");
    dot.setAttribute("stroke-width", "1.1");
    ui.trackMapPath.parentNode.appendChild(dot);
    return dot;
  });

  const playerEntry = { name: "YOU", isPlayer: true, lap: 0, t: 0, best: Infinity, finishTime: Infinity };
  let raceElapsed = 0;
  let raceOn = false;
  let aiActive = true;
  let standingsBox = null;

  const mapXY = (position) => {
    if (!ui.mapBounds) return null;
    const { minX, maxX, minZ, maxZ, scale } = ui.mapBounds;
    return {
      x: 80 + (position.x - (minX + maxX) / 2) * scale,
      y: 65 - (position.z - (minZ + maxZ) / 2) * scale,
    };
  };

  function resetToGrid() {
    raceElapsed = 0;
    raceOn = false;
    playerEntry.lap = 0;
    playerEntry.t = 0;
    playerEntry.finishTime = Infinity;
    ais.forEach((ai, index) => {
      ai.t = gridSlots[index];
      ai.lane = ai.spec.lane;
      ai.speed = 0;
      ai.lap = 0;
      ai.done = false;
      ai.finishTime = Infinity;
      const sample = sampleAt(ai.t);
      ai.group.position.set(
        sample.point.x + sample.side.x * ai.lane,
        0,
        sample.point.z + sample.side.z * ai.lane,
      );
      ai.group.rotation.y = Math.atan2(sample.tangent.x, sample.tangent.z);
      ai.group.visible = aiActive;
      ai.retired = false;
    });
  }

  function lateralOf(position) {
    const info = findTrackInfo(position);
    return { t: info.progress, lateral: info.lateral };
  }

  function updateOpponents(dt) {
    if (!raceOn || !aiActive) return;
    raceElapsed += dt;
    const playerSpot = lateralOf(car.position);
    for (const ai of ais) {
      if (ai.done) continue;
      const lookT = ai.t + 0.004 + (ai.speed * dt) / TRACK_LENGTH * 2.4;
      const aheadSample = sampleAt(lookT);
      let targetSpeed = ai.spec.top * (0.52 + 0.48 * aheadSample.corner) * ai.spec.skill;

      // keep a lane and steer around anyone directly in front
      let desiredLane = ai.spec.lane;
      const others = [
        { lat: playerSpot.lateral, t: playerSpot.t },
        ...ais.filter((other) => other !== ai).map((other) => ({ lat: other.lane, t: other.t })),
      ];
      for (const other of others) {
        let gap = other.t - ai.t;
        if (gap < -0.5) gap += 1;
        if (gap > 0 && gap < 0.022 && Math.abs(other.lat - ai.lane) < 3.4) {
          const push = ai.lane >= other.lat ? 3.9 : -3.9;
          desiredLane = THREE.MathUtils.clamp(other.lat + push, -TRACK_HALF + 2, TRACK_HALF - 2);
          targetSpeed *= 0.9;
        }
      }
      ai.lane += (desiredLane - ai.lane) * Math.min(1, dt * 2.1);

      const diff = targetSpeed - ai.speed;
      ai.speed += THREE.MathUtils.clamp(diff, -26 * dt, ai.spec.accel * dt);
      ai.speed = Math.max(0, ai.speed);

      ai.t += (ai.speed * dt) / TRACK_LENGTH;
      if (ai.t >= 1) {
        ai.t -= 1;
        ai.lap += 1;
        if (ai.lap > LAPS && !ai.done) {
          ai.done = true;
          ai.finishTime = raceElapsed;
        }
      }

      const sample = sampleAt(ai.t);
      ai.group.position.set(
        sample.point.x + sample.side.x * ai.lane,
        0,
        sample.point.z + sample.side.z * ai.lane,
      );
      ai.group.rotation.y = Math.atan2(sample.tangent.x, sample.tangent.z);
    }

    // gentle contact: the player is nudged away instead of being run over
    for (const ai of ais) {
      const dx = car.position.x - ai.group.position.x;
      const dz = car.position.z - ai.group.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 2.9 && distance > 0.001) {
        const push = (2.9 - distance) * 0.5;
        car.position.x += (dx / distance) * push;
        car.position.z += (dz / distance) * push;
        state.speed *= 0.985;
      }
    }
  }

  function playerScore() {
    return state.lap + state.progress;
  }

  function rankAll() {
    const entries = [
      { name: "YOU", isPlayer: true, score: playerScore(), lap: state.lap, best: state.bestLap, finishTime: playerEntry.finishTime },
      ...(aiActive ? ais.filter((ai) => !ai.retired).map((ai) => ({ name: ai.name, isPlayer: false, score: ai.lap + ai.t, lap: ai.lap, best: Infinity, finishTime: ai.finishTime, color: ai.color })) : []),
    ];
    entries.sort((a, b) => {
      const aDone = Number.isFinite(a.finishTime);
      const bDone = Number.isFinite(b.finishTime);
      if (aDone && bDone) return a.finishTime - b.finishTime;
      if (aDone) return -1;
      if (bDone) return 1;
      return b.score - a.score;
    });
    return entries;
  }

  function playerPosition() {
    const entries = rankAll();
    const index = entries.findIndex((entry) => entry.isPlayer);
    return { position: index + 1, total: entries.length, entries };
  }

  function refreshMarkers() {
    ais.forEach((ai, index) => {
      const xy = mapXY(ai.group.position);
      if (!xy) return;
      mapDots[index].setAttribute("cx", xy.x.toFixed(1));
      mapDots[index].setAttribute("cy", xy.y.toFixed(1));
    });
  }

  function renderStandings() {
    if (!standingsBox) {
      standingsBox = document.createElement("div");
      standingsBox.className = "vh-standings";
      standingsBox.id = "vhStandings";
      const anchor = ui.resultsPanel.querySelector(".menu-buttons");
      if (anchor) ui.resultsPanel.querySelector(".menu-card").insertBefore(standingsBox, anchor);
    }
    const entries = rankAll();
    standingsBox.innerHTML = "";
    entries.forEach((entry, index) => {
      const row = document.createElement("div");
      row.className = "vh-row" + (entry.isPlayer ? " me" : "");
      const position = document.createElement("span");
      position.className = "vh-pos";
      position.textContent = String(index + 1).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "vh-name";
      name.textContent = entry.isPlayer ? (state.language === "ar" ? "أنت" : "YOU") : entry.name;
      const time = document.createElement("span");
      time.className = "vh-time";
      if (Number.isFinite(entry.finishTime)) time.textContent = formatTime(entry.finishTime);
      else time.textContent = `${state.language === "ar" ? "لفة" : "LAP"} ${Math.min(entry.lap + 1, LAPS)}/${LAPS}`;
      row.append(position, name, time);
      standingsBox.appendChild(row);
    });
  }

  return {
    ais,
    LAPS,
    resetToGrid,
    updateOpponents,
    playerPosition,
    refreshMarkers,
    renderStandings,
    startRace() { raceOn = true; raceElapsed = 0; },
    setAI(on) { aiActive = on; ais.forEach((ai) => { ai.group.visible = on; }); },
    retire(ai) { ai.retired = true; ai.done = true; ai.group.visible = false; },
    rank() { return rankAll(); },
    stopRace() { raceOn = false; },
    get elapsed() { return raceElapsed; },
    recordPlayerFinish() { playerEntry.finishTime = raceElapsed; },
  };
})();

// ============================================================
// GARAGE — pick a car, paint it, keep the choice (batch 2, part 1)
// ============================================================
const GARAGE = (() => {
  const STORE_KEY = "volthub.voltx.garage.v1";
  const CARS = [
    {
      id: "stock", name: "VOLTX STOCK", tag: "BALANCED",
      color: 0x00aaff, maxSpeed: 62, acceleration: 13, steeringRate: 1.72, lateralGrip: 7.8,
      note: "العربية الأساسية — متوازنة في كل حاجة.",
    },
    {
      id: "spark", name: "VOLTX SPARK", tag: "TOP SPEED",
      color: 0x00e5ff, maxSpeed: 68, acceleration: 11.6, steeringRate: 1.58, lateralGrip: 7.1,
      note: "أعلى سرعة في الخطوط، وبتخسر شوية في المنحنيات.",
    },
    {
      id: "grip", name: "VOLTX GRIP", tag: "CORNERING",
      color: 0x39e08a, maxSpeed: 59, acceleration: 14.2, steeringRate: 1.95, lateralGrip: 9.2,
      note: "أسرع في المنحنيات وأقوى فرملة، بس أقل سرعة قصوى.",
    },
    {
      id: "bolt", name: "VOLTX BOLT", tag: "LAUNCH",
      color: 0xff4d6d, maxSpeed: 63, acceleration: 16.5, steeringRate: 1.66, lateralGrip: 7.4,
      note: "انطلاقة قوية من الثبات، مناسبة للسباقات القصيرة.",
    },
  ];
  const paints = {
    cyan: 0x00aaff, teal: 0x00e5ff, lime: 0x39e08a, red: 0xff4d6d,
    purple: 0x8b5cff, orange: 0xffb020, white: 0xe8eef6, black: 0x1b2330,
  };
  let chosen = CARS[0].id;
  let paintKey = "cyan";
  let panel = null;
  let listEl = null;

  function load() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (CARS.some((entry) => entry.id === saved.car)) chosen = saved.car;
      if (paints[saved.paint] !== undefined) paintKey = saved.paint;
    } catch (error) {
      console.warn("VOLTX Racing garage: could not read saved choice", error);
    }
  }
  function save() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ car: chosen, paint: paintKey }));
    } catch (error) {
      console.warn("VOLTX Racing garage: could not save choice", error);
    }
  }
  const currentCar = () => CARS.find((entry) => entry.id === chosen) || CARS[0];
  const currentPaint = () => paints[paintKey] ?? currentCar().color;

  function apply() {
    const entry = currentCar();
    physics.maxSpeed = entry.maxSpeed;
    physics.acceleration = entry.acceleration;
    physics.steeringRate = entry.steeringRate;
    physics.lateralGrip = entry.lateralGrip;
    mats.paint.color.setHex(currentPaint());
  }

  function buildPanel() {
    panel = document.createElement("section");
    panel.id = "garagePanel";
    panel.className = "overlay";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "garageTitle");
    panel.innerHTML = `
      <div class="menu-card settings-card glass">
        <div class="menu-kicker">VOLTX GARAGE</div>
        <h2 id="garageTitle">GARAGE</h2>
        <div class="vh-garage-list" id="garageList"></div>
        <div class="setting-row"><span>PAINT</span><span class="vh-paints" id="garagePaints"></span></div>
        <button id="garageClose" class="primary-btn settings-close" type="button"><span>DONE</span><span>→</span></button>
      </div>`;
    document.getElementById("game").appendChild(panel);
    listEl = panel.querySelector("#garageList");
    const paintRow = panel.querySelector("#garagePaints");
    Object.keys(paints).forEach((key) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "vh-swatch";
      swatch.dataset.paint = key;
      swatch.style.background = `#${paints[key].toString(16).padStart(6, "0")}`;
      swatch.setAttribute("aria-label", key);
      swatch.addEventListener("click", () => {
        paintKey = key;
        apply();
        save();
        render();
      });
      paintRow.appendChild(swatch);
    });
    panel.querySelector("#garageClose").addEventListener("click", () => { panel.hidden = true; });
    render();
  }

  function render() {
    if (!listEl) return;
    listEl.innerHTML = "";
    CARS.forEach((entry) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "vh-car-card" + (entry.id === chosen ? " me" : "");
      card.innerHTML = `
        <span class="vh-car-dot" style="background:#${entry.color.toString(16).padStart(6, "0")}"></span>
        <span class="vh-car-name">${entry.name}<small>${entry.tag}</small></span>
        <span class="vh-car-stats">TOP ${entry.maxSpeed} · ACC ${entry.acceleration.toFixed(1)} · GRIP ${entry.lateralGrip.toFixed(1)}</span>`;
      card.addEventListener("click", () => {
        chosen = entry.id;
        apply();
        save();
        render();
      });
      listEl.appendChild(card);
    });
    const paintRow = panel.querySelector("#garagePaints");
    if (paintRow) {
      [...paintRow.children].forEach((swatch) => {
        swatch.classList.toggle("me", swatch.dataset.paint === paintKey);
      });
    }
  }

  function open() {
    if (!panel) buildPanel();
    panel.hidden = false;
    render();
  }

  load();
  apply();
  return { open, apply, CARS, get chosen() { return chosen; } };
})();

$("garageBtn").addEventListener("click", () => GARAGE.open());

// ============================================================
// EVENTS — grand prix / time trial / elimination (+ saved bests)
// ============================================================
const EVENTS = (() => {
  const STORE_KEY = "volthub.voltx.events.v1";
  const LIST = [
    { id: "race", name: "GRAND PRIX", note: "٣ لفات ضد ٣ منافسين", ai: true },
    { id: "timetrial", name: "TIME TRIAL", note: "لوحدك على الحلبة — أفضل زمن", ai: false },
    { id: "elimination", name: "ELIMINATION", note: "آخر واحد في كل لفة يخرج", ai: true },
  ];
  let current = "race";
  let bests = {};
  let panel = null;
  let hintEl = null;

  function load() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (LIST.some((entry) => entry.id === saved.current)) current = saved.current;
      if (saved.bests && typeof saved.bests === "object") bests = saved.bests;
    } catch (error) {
      console.warn("VOLTX Racing events: could not read saved event", error);
    }
  }
  function save() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ current, bests }));
    } catch (error) {
      console.warn("VOLTX Racing events: could not save event", error);
    }
  }
  const event = () => LIST.find((entry) => entry.id === current) || LIST[0];

  function recordResult() {
    const bucket = bests[current] || {};
    const lap = state.bestLap;
    const total = RACE_PACK.elapsed;
    if (Number.isFinite(lap) && (!bucket.lap || lap < bucket.lap)) bucket.lap = lap;
    if (Number.isFinite(total) && total > 0 && (!bucket.total || total < bucket.total)) bucket.total = total;
    bests[current] = bucket;
    save();
  }

  function updateHint() {
    if (!hintEl) {
      const card = ui.mainMenu.querySelector(".menu-card");
      const record = card && card.querySelector(".menu-record");
      if (!card || !record) return;
      hintEl = document.createElement("div");
      hintEl.className = "vh-event-hint";
      card.insertBefore(hintEl, record.nextSibling);
    }
    const bucket = bests[current] || {};
    const bestLap = bucket.lap ? formatTime(bucket.lap) : "--:--.-";
    hintEl.textContent = `EVENT · ${event().name}   —   BEST LAP ${bestLap}`;
  }

  function applyEvent() {
    RACE_PACK.setAI(event().ai);
  }

  function render() {
    const listEl = panel.querySelector("#eventsList");
    listEl.innerHTML = "";
    LIST.forEach((entry) => {
      const bucket = bests[entry.id] || {};
      const card = document.createElement("button");
      card.type = "button";
      card.className = "vh-car-card" + (entry.id === current ? " me" : "");
      card.innerHTML = `
        <span class="vh-car-dot" style="background:${entry.id === current ? "#00e5ff" : "#3a4a5e"}"></span>
        <span class="vh-car-name">${entry.name}<small>${entry.note}</small></span>
        <span class="vh-car-stats">BEST LAP ${bucket.lap ? formatTime(bucket.lap) : "--:--.-"}${bucket.total ? ` · BEST TOTAL ${formatTime(bucket.total)}` : ""}</span>`;
      card.addEventListener("click", () => {
        current = entry.id;
        applyEvent();
        save();
        render();
        updateHint();
      });
      listEl.appendChild(card);
    });
  }

  function buildPanel() {
    panel = document.createElement("section");
    panel.id = "eventsPanel";
    panel.className = "overlay";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "eventsTitle");
    panel.innerHTML = `
      <div class="menu-card settings-card glass">
        <div class="menu-kicker">VOLTX EVENTS</div>
        <h2 id="eventsTitle">EVENTS</h2>
        <div class="vh-garage-list" id="eventsList"></div>
        <button id="eventsClose" class="primary-btn settings-close" type="button"><span>DONE</span><span>→</span></button>
      </div>`;
    document.getElementById("game").appendChild(panel);
    panel.querySelector("#eventsClose").addEventListener("click", () => { panel.hidden = true; });
    render();
  }

  function open() {
    if (!panel) buildPanel();
    panel.hidden = false;
    render();
  }

  const originalCompleteLapForEvents = completeLap;
  completeLap = function completeLapWithEvents() {
    const lapBefore = state.lap;
    originalCompleteLapForEvents();
    if (current !== "elimination") return;
    if (state.phase !== "racing") return;
    if (state.lap === lapBefore || state.lap < 2) return;
    const order = RACE_PACK.rank();
    const last = order[order.length - 1];
    if (!last) return;
    if (last.isPlayer) {
      showToast(state.language === "ar" ? "خرجت من السباق" : "ELIMINATED");
      finishRace();
      return;
    }
    const victim = RACE_PACK.ais.find((ai) => ai.name === last.name && !ai.retired);
    if (victim) {
      RACE_PACK.retire(victim);
      showToast(`${state.language === "ar" ? "خرج" : "OUT"} · ${victim.name}`);
    }
  };

  const originalFinishRaceForEvents = finishRace;
  finishRace = function finishRaceWithEvents() {
    originalFinishRaceForEvents();
    recordResult();
    updateHint();
  };

  load();
  applyEvent();
  updateHint();
  return { open, applyEvent, LIST, get current() { return current; } };
})();
$("eventsBtn").addEventListener("click", () => EVENTS.open());

window.__vhRace = RACE_PACK;
window.__vhState = state;
window.__vhLap = () => completeLap();
// the buttons were wired to the original functions before this pack loaded,
// so the grid reset needs its own listeners (they run after the originals).
for (const id of ["startBtn", "raceAgainBtn", "restartBtn"]) {
  $(id).addEventListener("click", () => { RACE_PACK.resetToGrid(); RACE_PACK.startRace(); });
}
for (const id of ["mainMenuBtn", "resultsMenuBtn"]) {
  $(id).addEventListener("click", () => { RACE_PACK.resetToGrid(); RACE_PACK.stopRace(); });
}

// hook into the original race flow without touching it
const originalBeginCountdown = beginCountdown;
beginCountdown = function beginCountdownWithGrid() {
  originalBeginCountdown();
  RACE_PACK.resetToGrid();
  RACE_PACK.startRace();
};
const originalUpdatePhysics = updatePhysics;
updatePhysics = function updatePhysicsWithOpponents(dt) {
  originalUpdatePhysics(dt);
  if (state.phase === "racing") RACE_PACK.updateOpponents(dt);
};
const originalUpdateHUD = updateHUD;
updateHUD = function updateHUDWithStandings(dt, fps) {
  originalUpdateHUD(dt, fps);
  const { position, total } = RACE_PACK.playerPosition();
  ui.position.textContent = `${String(position).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  RACE_PACK.refreshMarkers();
};
const originalFinishRace = finishRace;
finishRace = function finishRaceWithStandings() {
  RACE_PACK.recordPlayerFinish();
  originalFinishRace();
  RACE_PACK.renderStandings();
};
const originalReturnToMenu = returnToMenu;
returnToMenu = function returnToMenuWithGrid() {
  originalReturnToMenu();
  RACE_PACK.resetToGrid();
  RACE_PACK.stopRace();
};

function initialize() {
  resetCar(true);
  updateCamera(1 / 60);
  ui.loadingText.textContent = "READY TO RACE";
  ui.loading.classList.add("hidden");
  state.phase = "menu";
  ui.mainMenu.hidden = false;
  updateAudioButtons();
  setQuality(true);
  setAssist("abs", true);
  setAssist("tc", true);
  animate();
}

try {
  initialize();
} catch (error) {
  console.error("VOLTX Racing initialization failed:", error);
  ui.loading.classList.remove("hidden");
  ui.loadingText.textContent = "FAILED TO START — CHECK CONSOLE AND CONNECTION";
  ui.status.textContent = "ERROR";
}
