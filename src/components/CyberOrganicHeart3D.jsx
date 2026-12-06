import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sciFiSound } from '../utils/sciFiSoundEngine';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Compute physiological double-beat cardiac waveform (Lub-Dub) for phase in [0, 1).
 */
function computeLubDub(phase) {
  const atrial = 0.16 * Math.exp(-Math.pow((phase - 0.04) / 0.032, 2));
  const lub = Math.exp(-Math.pow((phase - 0.12) / 0.045, 2));
  const dub = 0.56 * Math.exp(-Math.pow((phase - 0.29) / 0.048, 2));
  return Math.min(1.08, atrial + lub + dub);
}

/**
 * Evaluate exact 3D point on an anatomically proportional real human heart surface.
 * Taller pear/conical cardiac silhouette (height > width) tapering cleanly down to cardiac apex.
 * theta: [0..2PI] (0 = +X steel right, PI/2 = +Z front, PI = -X organic left, 3PI/2 = -Z back)
 * t:     [0..1]   (0 = upper atrial base, 1 = lower cardiac apex)
 */
function sampleAnatomicalHeart(theta, t, radialOffset = 0, mode = 'base') {
  const clampedT = Math.min(1, Math.max(0, t));
  const sinV = Math.sin(clampedT * Math.PI);
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Authentic human heart vertical taper: broader upper-mid base, tapering smoothly downward to blunt apex
  const upperFullness = Math.pow(Math.max(0, sinV), 0.62);
  const coneTaper = 1.0 - 0.34 * Math.pow(clampedT, 1.35);
  const baseR = upperFullness * coneTaper;

  // Gentle organic asymmetry between right atrium/ventricle (-X) and left ventricle (+X)
  const leftVentWall = 1.0 + 0.06 * Math.max(0, cosT) * Math.sin(clampedT * Math.PI);
  const rightAtriumShoulder = 1.0 + 0.12 * Math.max(0, -cosT) * Math.exp(-Math.pow((clampedT - 0.26) / 0.18, 2));

  // Oblique coronary (atrioventricular) sulcus groove separating atria from ventricles
  const avTarget = 0.25 - 0.04 * cosT;
  const avGroove = -0.042 * Math.exp(-Math.pow((clampedT - avTarget) / 0.06, 2));

  // Anterior & posterior interventricular sulcus along the center organic-to-steel split
  const frontSeamAngle = Math.PI * 0.5 - 0.06 * (clampedT - 0.45) + 0.025 * Math.sin(clampedT * 8.5);
  const backSeamAngle = Math.PI * 1.5 + 0.05 * (clampedT - 0.45);
  const dFront = Math.atan2(Math.sin(theta - frontSeamAngle), Math.cos(theta - frontSeamAngle));
  const dBack = Math.atan2(Math.sin(theta - backSeamAngle), Math.cos(theta - backSeamAngle));
  const ivSulcus =
    -0.036 * Math.exp(-Math.pow(dFront / 0.2, 2)) * sinV -
    0.028 * Math.exp(-Math.pow(dBack / 0.24, 2)) * sinV;

  // Fine organic musculature vs machined steel armor bevels
  let detail = 0;
  if (mode === 'organic') {
    detail =
      (0.016 * Math.sin(theta * 5.0 + clampedT * 11.0) +
        0.011 * Math.cos(theta * 8.0 - clampedT * 7.5) +
        0.006 * Math.sin(clampedT * 18.0 + theta * 3.0)) *
      sinV;
  } else if (mode === 'steel') {
    const panelLat = Math.exp(-Math.pow(((clampedT * 4.2) % 1) - 0.5, 2) * 95);
    const panelLon = Math.exp(-Math.pow(((theta * 2.0) % 1) - 0.5, 2) * 95);
    detail = -0.013 * Math.max(panelLat, panelLon) * sinV + 0.008 * sinV;
  }

  const r = Math.max(0.001, baseR * leftVentWall * rightAtriumShoulder + avGroove + ivSulcus + detail + radialOffset);

  // Realistic anatomical aspect ratio (slimmer width, taller muscular body)
  const rx = 0.66;
  const rz = 0.58;
  const backFlatten = sinT < 0 ? 0.86 : 1.0;

  let x = r * rx * cosT;
  let z = r * rz * sinT * backFlatten;
  // Vertical span: upper atrial base at +0.66 down to blunt cardiac apex at -1.16
  const y = 0.66 - 1.82 * Math.pow(clampedT, 0.95);

  // Natural anatomical tilt: apex points downward, subtly forward, and gently toward viewer's right (+X)
  const apexSwing = Math.pow(clampedT, 1.55);
  x += 0.17 * apexSwing;
  z += 0.09 * Math.sin(clampedT * Math.PI * 0.82);

  return new THREE.Vector3(x, y, z);
}

/**
 * Compute outward surface normal via finite differences.
 */
function sampleHeartNormal(theta, t, mode = 'base') {
  const eps = 0.012;
  const p0 = sampleAnatomicalHeart(theta, t, 0, mode);
  const pU = sampleAnatomicalHeart(theta + eps, t, 0, mode);
  const pV = sampleAnatomicalHeart(theta, Math.min(0.995, t + eps), 0, mode);
  const dU = pU.sub(p0);
  const dV = pV.sub(p0);
  return new THREE.Vector3().crossVectors(dU, dV).normalize();
}

/**
 * Get the organic/steel front & back split seam angles at latitude t.
 */
function getSeamAngles(t) {
  const front = Math.PI * 0.5 - 0.06 * (t - 0.45) + 0.025 * Math.sin(t * 8.5);
  const back = Math.PI * 1.5 + 0.05 * (t - 0.45);
  return { front, back };
}

/**
 * Check if a (theta, t) cell lies inside the front-facing armored mechanical cutaway window.
 */
const CUTAWAY_CENTER_THETA = 0.92; // Front-right face angled clearly toward camera
const CUTAWAY_CENTER_T = 0.50;
const CUTAWAY_RAD_THETA = 0.34;
const CUTAWAY_RAD_T = 0.145;

function isInsideSteelCutaway(theta, t) {
  const dTheta =
    Math.atan2(Math.sin(theta - CUTAWAY_CENTER_THETA), Math.cos(theta - CUTAWAY_CENTER_THETA)) /
    CUTAWAY_RAD_THETA;
  const dT = (t - CUTAWAY_CENTER_T) / CUTAWAY_RAD_T;
  return dTheta * dTheta + dT * dT < 1.0;
}

/**
 * Build half of the sculpted anatomical heart mesh cleanly bounded by the split seam.
 */
function buildHalfHeartGeometry(side, { segU = 42, segV = 54, scaleOffset = 0, withCutaway = false } = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const mode = side === 'organic' ? 'organic' : 'steel';
  const grid = [];

  for (let iv = 0; iv <= segV; iv++) {
    const t = 0.02 + (iv / segV) * 0.96;
    const { front, back } = getSeamAngles(t);
    const row = [];
    for (let iu = 0; iu <= segU; iu++) {
      const frac = iu / segU;
      const theta =
        side === 'organic'
          ? front + frac * (back - front)
          : back - Math.PI * 2 + frac * (front - (back - Math.PI * 2));

      const pt = sampleAnatomicalHeart(theta, t, scaleOffset, mode);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(frac, t);
      row.push({ idx: positions.length / 3 - 1, theta, t });
    }
    grid.push(row);
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const cellCenterTheta = (grid[iv][iu].theta + grid[iv + 1][iu + 1].theta) * 0.5;
      const cellCenterT = (grid[iv][iu].t + grid[iv + 1][iu + 1].t) * 0.5;
      if (withCutaway && isInsideSteelCutaway(cellCenterTheta, cellCenterT)) {
        continue;
      }
      const a = grid[iv][iu].idx;
      const b = grid[iv][iu + 1].idx;
      const c = grid[iv + 1][iu].idx;
      const d = grid[iv + 1][iu + 1].idx;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build a smoothly tapered 3D anatomical/cybernetic vessel tube with optional dark hollow lumen.
 */
function createTaperedVessel(points, rStart, rEnd, material, lumenMat, track, { tubularSegs = 28, radialSegs = 16, hollowEnd = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const center = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const endFlare = hollowEnd && u > 0.9 ? 1.0 + 0.1 * ((u - 0.9) / 0.1) : 1.0;
    const r = THREE.MathUtils.lerp(rStart, rEnd, u) * endFlare;

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sinV = Math.sin(v);
      const cosV = Math.cos(v);
      positions.push(
        center.x + r * (cosV * N.x + sinV * B.x),
        center.y + r * (cosV * N.y + sinV * B.y),
        center.z + r * (cosV * N.z + sinV * B.z)
      );
      uvs.push(j / radialSegs, u);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, material));

  if (hollowEnd) {
    const tip = curve.getPointAt(1);
    const tangent = curve.getTangentAt(1).normalize();
    const outerLip = new THREE.Mesh(
      track(new THREE.TorusGeometry(rEnd * 0.94, rEnd * 0.16, 10, radialSegs)),
      material
    );
    outerLip.position.copy(tip);
    outerLip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    group.add(outerLip);

    const lumen = new THREE.Mesh(
      track(new THREE.CircleGeometry(rEnd * 0.84, radialSegs)),
      lumenMat
    );
    lumen.position.copy(tip).addScaledVector(tangent, -rEnd * 0.08);
    lumen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    group.add(lumen);
  }

  return group;
}

/**
 * Create a precision 3D machined toothed spur gear geometry with center bore.
 */
function createSpurGearGeometry(teeth, outerR, rootR, holeR, depth) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.76;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

/**
 * Procedural 512x512 Organic Human Heart Myocardium PBR Maps (Deep Anatomical Crimson + Fibers + Capillaries).
 */
function createOrganicMyocardiumTextures(track) {
  const size = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Deep authentic human heart myocardium burgundy-crimson gradient
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#460811');
  baseGrad.addColorStop(0.28, '#75111e');
  baseGrad.addColorStop(0.65, '#600c16');
  baseGrad.addColorStop(1, '#3b060c');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Helical cardiac muscle fibers
  for (let i = 0; i < 720; i++) {
    const x0 = (i * 73) % size;
    const y0 = (i * 131) % size;
    const len = 58 + (i % 86);
    const drift = 22 + (i % 24);
    const bright = i % 3 === 0;

    cCtx.strokeStyle = bright ? 'rgba(164, 34, 46, 0.25)' : 'rgba(32, 3, 8, 0.34)';
    cCtx.lineWidth = 1.2 + (i % 3) * 0.65;
    cCtx.beginPath();
    cCtx.moveTo(x0, y0);
    cCtx.quadraticCurveTo(x0 + drift * 0.5, y0 + len * 0.45, x0 + drift, y0 + len);
    cCtx.stroke();

    bCtx.strokeStyle = bright ? 'rgba(225,225,225,0.24)' : 'rgba(48,48,48,0.26)';
    bCtx.lineWidth = 1.5;
    bCtx.beginPath();
    bCtx.moveTo(x0, y0);
    bCtx.quadraticCurveTo(x0 + drift * 0.5, y0 + len * 0.45, x0 + drift, y0 + len);
    bCtx.stroke();
  }

  // Subtle epicardial golden-beige fat marbling near coronary groove
  for (let i = 0; i < 20; i++) {
    const fx = (i * 67 + 20) % size;
    const fy = 100 + ((i * 41) % 115);
    const rad = 20 + (i % 26);
    const fatGrad = cCtx.createRadialGradient(fx, fy, 2, fx, fy, rad);
    fatGrad.addColorStop(0, 'rgba(222, 168, 108, 0.22)');
    fatGrad.addColorStop(0.55, 'rgba(176, 102, 68, 0.09)');
    fatGrad.addColorStop(1, 'rgba(176, 102, 68, 0)');
    cCtx.fillStyle = fatGrad;
    cCtx.fillRect(fx - rad, fy - rad, rad * 2, rad * 2);
  }

  // Branching surface micro-capillaries & tiny venous networks
  for (let i = 0; i < 48; i++) {
    let cx = (i * 97 + 15) % size;
    let cy = (i * 53 + 20) % size;
    const isVenous = i % 3 === 0;
    cCtx.strokeStyle = isVenous ? 'rgba(34, 48, 104, 0.40)' : 'rgba(130, 10, 22, 0.42)';
    cCtx.lineWidth = isVenous ? 1.5 : 1.1;
    cCtx.beginPath();
    cCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += Math.sin(i + s * 1.4) * 15;
      cy += 18 + (s % 2) * 7;
      cCtx.lineTo(cx, cy);
    }
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(240,240,240,0.22)';
    bCtx.lineWidth = 1.6;
    bCtx.stroke();
  }

  const map = track(new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = track(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Procedural 512x512 Brushed Titanium & Machined Armor Steel PBR Maps.
 */
function createCyberSteelTextures(track) {
  const size = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const grad = cCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#96a5b8');
  grad.addColorStop(0.45, '#728296');
  grad.addColorStop(0.75, '#4e5b6e');
  grad.addColorStop(1, '#8695a8');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#444444';
  rCtx.fillRect(0, 0, size, size);

  // Fine brushed titanium anisotropy lines
  for (let i = 0; i < 900; i++) {
    const y = (i * 59) % size;
    const bright = i % 2 === 0;
    cCtx.strokeStyle = bright ? 'rgba(235, 246, 255, 0.085)' : 'rgba(18, 26, 36, 0.12)';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y + ((i % 5) - 2));
    cCtx.stroke();

    rCtx.strokeStyle = bright ? 'rgba(130,130,130,0.16)' : 'rgba(38,38,38,0.16)';
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y);
    rCtx.stroke();
  }

  // Precision machined armor panel bevel lines
  const drawPanelLine = (x1, y1, x2, y2) => {
    cCtx.strokeStyle = 'rgba(10, 16, 26, 0.88)';
    cCtx.lineWidth = 3.5;
    cCtx.beginPath();
    cCtx.moveTo(x1, y1);
    cCtx.lineTo(x2, y2);
    cCtx.stroke();

    cCtx.strokeStyle = 'rgba(218, 236, 255, 0.45)';
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(x1 + 2, y1 + 2);
    cCtx.lineTo(x2 + 2, y2 + 2);
    cCtx.stroke();

    bCtx.strokeStyle = '#141414';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(x1, y1);
    bCtx.lineTo(x2, y2);
    bCtx.stroke();

    rCtx.strokeStyle = '#d4d4d4';
    rCtx.lineWidth = 4;
    rCtx.beginPath();
    rCtx.moveTo(x1, y1);
    rCtx.lineTo(x2, y2);
    rCtx.stroke();
  };

  drawPanelLine(0, 130, size, 152);
  drawPanelLine(0, 266, size, 246);
  drawPanelLine(0, 392, size, 408);
  drawPanelLine(170, 0, 152, size);
  drawPanelLine(352, 0, 376, size);

  const map = track(new THREE.CanvasTexture(colorCanvas));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = track(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = track(new THREE.CanvasTexture(roughCanvas));
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

export default function CyberOrganicHeart3D({ className = '' }) {
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const ecgPathRef = useRef(null);
  const [bpmDisplay, setBpmDisplay] = useState(72);
  const [isBoosted, setIsBoosted] = useState(false);

  useEffect(() => {
    const stageEl = stageRef.current;
    const hostEl = canvasHostRef.current;
    if (!stageEl || !hostEl) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const initW = Math.max(hostEl.clientWidth || 222, 150);
    const initH = Math.max(hostEl.clientHeight || 256, 150);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(initW, initH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'heart3d-webgl-canvas';
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 40);
    // Framed cleanly so 100% of aortic branches at top AND cardiac apex at bottom fit comfortably
    camera.position.set(0.02, 0.10, 4.95);
    camera.lookAt(0.02, 0.08, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const pmremRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = pmremRT.texture;
    roomEnv.dispose();

    const disposables = [];
    const track = (item) => {
      if (item) disposables.push(item);
      return item;
    };

    // --- MATERIALS ---
    const organicTex = createOrganicMyocardiumTextures(track);
    const steelTex = createCyberSteelTextures(track);

    const organicMuscleMat = track(
      new THREE.MeshPhysicalMaterial({
        map: organicTex.map,
        bumpMap: organicTex.bumpMap,
        bumpScale: 0.048,
        color: 0xb82432,
        roughness: 0.34,
        metalness: 0.03,
        clearcoat: 0.92,
        clearcoatRoughness: 0.13,
        sheen: 0.65,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(0xff5268),
        emissive: new THREE.Color(0x320409),
        emissiveIntensity: 0.24,
        side: THREE.DoubleSide,
      })
    );

    const venousOrganicMat = track(
      new THREE.MeshPhysicalMaterial({
        map: organicTex.map,
        bumpMap: organicTex.bumpMap,
        bumpScale: 0.03,
        color: 0x5c2348,
        roughness: 0.32,
        metalness: 0.05,
        clearcoat: 0.86,
        clearcoatRoughness: 0.16,
        emissive: new THREE.Color(0x1a0412),
        emissiveIntensity: 0.22,
      })
    );

    const arterialRedMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9192b,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.95,
        clearcoatRoughness: 0.1,
        emissive: new THREE.Color(0x5e0510),
        emissiveIntensity: 0.34,
      })
    );

    const cardiacVeinBlueMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x263f82,
        roughness: 0.26,
        metalness: 0.08,
        clearcoat: 0.88,
        clearcoatRoughness: 0.14,
        emissive: new THREE.Color(0x0a1432),
        emissiveIntensity: 0.3,
      })
    );

    const steelArmorMat = track(
      new THREE.MeshPhysicalMaterial({
        map: steelTex.map,
        bumpMap: steelTex.bumpMap,
        bumpScale: 0.036,
        roughnessMap: steelTex.roughnessMap,
        color: 0xb2c2d6,
        metalness: 0.95,
        roughness: 0.23,
        clearcoat: 0.4,
        clearcoatRoughness: 0.18,
        envMapIntensity: 1.85,
        side: THREE.DoubleSide,
      })
    );

    const darkChassisMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.88,
        roughness: 0.42,
        envMapIntensity: 1.0,
      })
    );

    const chromeMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xeaf2fc,
        metalness: 0.98,
        roughness: 0.08,
        clearcoat: 0.5,
        envMapIntensity: 2.0,
      })
    );

    const titaniumGoldGearMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd6b16e,
        metalness: 0.94,
        roughness: 0.2,
        envMapIntensity: 1.75,
      })
    );

    const cyanEnergyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x7df9ff,
        emissive: new THREE.Color(0x00e5ff),
        emissiveIntensity: 2.5,
        roughness: 0.15,
        metalness: 0.2,
      })
    );

    const bioWeldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xff526e,
        emissive: new THREE.Color(0xff244d),
        emissiveIntensity: 1.7,
        roughness: 0.2,
      })
    );

    const lumenDarkMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x080306,
        side: THREE.DoubleSide,
      })
    );

    // --- ROOT GROUP ---
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0.0, -0.06, 0);
    scene.add(heartGroup);

    // 1. LEFT HALF — REAL ORGANIC HUMAN HEART MYOCARDIUM
    const organicHalfGeo = track(buildHalfHeartGeometry('organic', { segU: 40, segV: 52 }));
    heartGroup.add(new THREE.Mesh(organicHalfGeo, organicMuscleMat));

    // 2. RIGHT HALF — CYBERNETIC MECHANICAL STEEL HEART (Inner Dark Core + Outer Cutaway Titanium Shell)
    const innerChassisGeo = track(
      buildHalfHeartGeometry('steel', { segU: 30, segV: 38, scaleOffset: -0.12, withCutaway: false })
    );
    heartGroup.add(new THREE.Mesh(innerChassisGeo, darkChassisMat));

    const steelArmorGeo = track(
      buildHalfHeartGeometry('steel', { segU: 44, segV: 54, scaleOffset: 0.014, withCutaway: true })
    );
    heartGroup.add(new THREE.Mesh(steelArmorGeo, steelArmorMat));

    // 3. ARMORED CUTAWAY BEZEL RING (Flush on front-right ventricle)
    const bezelPts = [];
    const bezelSteps = 32;
    for (let i = 0; i < bezelSteps; i++) {
      const ang = (i / bezelSteps) * Math.PI * 2;
      const bTheta = CUTAWAY_CENTER_THETA + Math.cos(ang) * (CUTAWAY_RAD_THETA + 0.008);
      const bT = CUTAWAY_CENTER_T + Math.sin(ang) * (CUTAWAY_RAD_T + 0.004);
      bezelPts.push(sampleAnatomicalHeart(bTheta, bT, 0.028, 'steel'));
    }
    const bezelCurve = new THREE.CatmullRomCurve3(bezelPts, true);
    heartGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(bezelCurve, 44, 0.02, 10, true)), chromeMat)
    );

    // 4. INNER CYBERNETIC ARC-CORE + INTERLOCKING 3D TOOTHED GEARS (Facing cleanly out front-right!)
    const windowCenter = sampleAnatomicalHeart(CUTAWAY_CENTER_THETA, CUTAWAY_CENTER_T, -0.055, 'base');
    const windowNormal = sampleHeartNormal(CUTAWAY_CENTER_THETA, CUTAWAY_CENTER_T, 'base');
    const chamberGroup = new THREE.Group();
    chamberGroup.position.copy(windowCenter);
    chamberGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), windowNormal);
    heartGroup.add(chamberGroup);

    const coreOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 18, 18)), cyanEnergyMat);
    coreOrb.position.set(-0.045, -0.02, 0.005);
    chamberGroup.add(coreOrb);

    const coreHalo = new THREE.Mesh(track(new THREE.TorusGeometry(0.115, 0.013, 10, 26)), bioWeldMat);
    coreHalo.position.set(-0.045, -0.02, 0.022);
    chamberGroup.add(coreHalo);

    const corePointLight = new THREE.PointLight(0x00e5ff, 2.5, 2.4);
    corePointLight.position.set(0, 0, 0.24);
    chamberGroup.add(corePointLight);

    // Interlocking 3D Toothed Spur Gears clearly visible inside the front cutaway
    const gearMain = new THREE.Mesh(
      track(createSpurGearGeometry(14, 0.125, 0.098, 0.036, 0.038)),
      chromeMat
    );
    gearMain.position.set(0.078, 0.068, 0.018);
    chamberGroup.add(gearMain);

    const gearAxle1 = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.026, 0.026, 0.062, 10)),
      steelArmorMat
    );
    gearAxle1.rotation.x = Math.PI * 0.5;
    gearMain.add(gearAxle1);

    const gearSecondary = new THREE.Mesh(
      track(createSpurGearGeometry(10, 0.092, 0.072, 0.026, 0.036)),
      titaniumGoldGearMat
    );
    gearSecondary.position.set(-0.088, 0.12, 0.022);
    gearSecondary.rotation.z = 0.28;
    chamberGroup.add(gearSecondary);

    const gearThird = new THREE.Mesh(
      track(createSpurGearGeometry(9, 0.082, 0.064, 0.022, 0.034)),
      chromeMat
    );
    gearThird.position.set(0.105, -0.105, 0.02);
    gearThird.rotation.z = 0.16;
    chamberGroup.add(gearThird);

    // 5. THREE ARTICULATED CHROME HYDRAULIC PISTONS (Compact, tightly hugging steel silhouette)
    const pistons = [];
    const addHydraulicPiston = (parent, pos, rotEuler, scale = 1, stroke = 0.065, phaseShift = 0) => {
      const pGroup = new THREE.Group();
      pGroup.position.copy(pos);
      pGroup.rotation.set(rotEuler.x, rotEuler.y, rotEuler.z);
      pGroup.scale.setScalar(scale);

      const sleeve = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.032, 0.036, 0.19, 12)),
        steelArmorMat
      );
      sleeve.position.y = -0.055;

      const glowCollar = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.035, 0.007, 8, 16)),
        cyanEnergyMat
      );
      glowCollar.rotation.x = Math.PI * 0.5;
      glowCollar.position.y = 0.04;

      const rod = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.015, 0.015, 0.21, 12)),
        chromeMat
      );
      rod.position.y = 0.08;

      const capJoint = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.024, 10, 10)),
        chromeMat
      );
      capJoint.position.y = 0.17;
      rod.add(capJoint);

      pGroup.add(sleeve, glowCollar, rod);
      parent.add(pGroup);
      pistons.push({ rod, baseY: 0.08, stroke, phaseShift });
    };

    // Diagonal actuator across lower cutaway
    addHydraulicPiston(
      chamberGroup,
      new THREE.Vector3(-0.02, -0.115, 0.048),
      new THREE.Euler(0, 0, -0.98),
      0.78,
      0.068,
      0
    );
    // Two flank hydraulic actuators hugging the steel right curvature cleanly
    const flankP1 = sampleAnatomicalHeart(0.18, 0.38, 0.052, 'steel');
    addHydraulicPiston(heartGroup, flankP1, new THREE.Euler(0.12, 0.22, -0.24), 0.85, 0.075, 0.03);
    const flankP2 = sampleAnatomicalHeart(0.24, 0.72, 0.05, 'steel');
    addHydraulicPiston(heartGroup, flankP2, new THREE.Euler(-0.14, 0.18, 0.24), 0.78, 0.068, 0.06);

    // 6. SURGICAL TITANIUM FUSION SEAM + HEX BOLTS (Clean center flesh-to-steel divider)
    const buildSeamSpine = (isFront) => {
      const seamPts = [];
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const t = 0.06 + (i / steps) * 0.89;
        const { front, back } = getSeamAngles(t);
        const theta = isFront ? front : back;
        seamPts.push(sampleAnatomicalHeart(theta, t, 0.02, 'base'));
      }
      const curve = new THREE.CatmullRomCurve3(seamPts);
      heartGroup.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, 0.022, 8, false)), steelArmorMat)
      );

      // Thin bio-suture glowing interface line along the organic side of the titanium seam
      const weldPts = seamPts.map((pt) =>
        pt.clone().add(new THREE.Vector3(-0.014, 0, isFront ? 0.01 : -0.01))
      );
      heartGroup.add(
        new THREE.Mesh(
          track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(weldPts), 32, 0.007, 6, false)),
          bioWeldMat
        )
      );

      const rivetCount = isFront ? 11 : 7;
      const rivetGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 0.024, 6));
      for (let i = 0; i < rivetCount; i++) {
        const t = 0.11 + (i / (rivetCount - 1)) * 0.80;
        const { front, back } = getSeamAngles(t);
        const theta = isFront ? front : back;
        const pos = sampleAnatomicalHeart(theta, t, 0.028, 'base');
        const norm = sampleHeartNormal(theta, t, 'base');

        const bolt = new THREE.Mesh(rivetGeo, chromeMat);
        bolt.position.copy(pos);
        bolt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm);
        heartGroup.add(bolt);
      }
    };
    buildSeamSpine(true);
    buildSeamSpine(false);

    // 7. ANATOMICALLY REALISTIC GREAT VESSELS (Fully in-frame crown of the human heart)
    // 7A. Ascending Organic Aorta -> Titanium Collar -> Steel Aortic Arch & Descending Aorta
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(-0.04, 0.40, 0.06),
          new THREE.Vector3(-0.06, 0.72, 0.05),
          new THREE.Vector3(0.01, 0.96, 0.01),
        ],
        0.15,
        0.135,
        arterialRedMat,
        lumenDarkMat,
        track,
        { hollowEnd: false }
      )
    );

    const aortaCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.142, 0.026, 12, 24)),
      chromeMat
    );
    aortaCollar.position.set(0.01, 0.96, 0.01);
    aortaCollar.rotation.set(1.22, -0.45, 0);
    heartGroup.add(aortaCollar);

    const aortaCollarGlow = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.148, 0.008, 8, 24)),
      cyanEnergyMat
    );
    aortaCollarGlow.position.copy(aortaCollar.position);
    aortaCollarGlow.rotation.copy(aortaCollar.rotation);
    heartGroup.add(aortaCollarGlow);

    const steelArchPts = [
      new THREE.Vector3(0.01, 0.96, 0.01),
      new THREE.Vector3(0.20, 1.09, -0.05),
      new THREE.Vector3(0.39, 0.96, -0.18),
      new THREE.Vector3(0.40, 0.50, -0.34),
      new THREE.Vector3(0.26, -0.34, -0.40),
    ];
    heartGroup.add(
      createTaperedVessel(steelArchPts, 0.135, 0.115, steelArmorMat, lumenDarkMat, track, {
        tubularSegs: 34,
        radialSegs: 18,
        hollowEnd: true,
      })
    );

    const archCurve = new THREE.CatmullRomCurve3(steelArchPts);
    [0.2, 0.42, 0.64, 0.82].forEach((uPos) => {
      const pt = archCurve.getPointAt(uPos);
      const tan = archCurve.getTangentAt(uPos).normalize();
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.132, 0.014, 8, 20)),
        chromeMat
      );
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      heartGroup.add(ring);
    });

    // 3 Superior Aortic Arch Branches (Cleanly framed inside top margin)
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(0.02, 0.99, -0.01),
          new THREE.Vector3(-0.02, 1.18, -0.02),
          new THREE.Vector3(-0.04, 1.31, -0.02),
        ],
        0.06,
        0.048,
        arterialRedMat,
        lumenDarkMat,
        track
      )
    );
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(0.16, 1.08, -0.05),
          new THREE.Vector3(0.16, 1.24, -0.06),
          new THREE.Vector3(0.15, 1.35, -0.07),
        ],
        0.052,
        0.043,
        steelArmorMat,
        lumenDarkMat,
        track
      )
    );
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(0.30, 1.03, -0.12),
          new THREE.Vector3(0.33, 1.18, -0.14),
          new THREE.Vector3(0.35, 1.29, -0.15),
        ],
        0.05,
        0.041,
        chromeMat,
        lumenDarkMat,
        track
      )
    );

    // 7B. Anterior Pulmonary Trunk & Bifurcation
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(-0.14, 0.28, 0.34),
          new THREE.Vector3(-0.04, 0.58, 0.28),
          new THREE.Vector3(0.12, 0.74, 0.14),
          new THREE.Vector3(0.42, 0.75, 0.05),
        ],
        0.12,
        0.095,
        venousOrganicMat,
        lumenDarkMat,
        track
      )
    );
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(0.14, 0.74, 0.14),
          new THREE.Vector3(0.40, 0.72, 0.06),
          new THREE.Vector3(0.64, 0.68, -0.02),
        ],
        0.092,
        0.08,
        steelArmorMat,
        lumenDarkMat,
        track
      )
    );

    // 7C. Superior Vena Cava (SVC) & Inferior Vena Cava (IVC) on Organic Left (-X)
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(-0.38, 0.32, -0.06),
          new THREE.Vector3(-0.44, 0.76, -0.08),
          new THREE.Vector3(-0.46, 1.14, -0.07),
        ],
        0.128,
        0.11,
        venousOrganicMat,
        lumenDarkMat,
        track
      )
    );
    heartGroup.add(
      createTaperedVessel(
        [
          new THREE.Vector3(-0.32, -0.36, -0.28),
          new THREE.Vector3(-0.37, -0.78, -0.35),
        ],
        0.11,
        0.096,
        venousOrganicMat,
        lumenDarkMat,
        track
      )
    );

    // 7D. Right Organic Auricle Flap (Upper-Left Atrium) + Steel Pulmonary Intake Ports
    const rightAuricle = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.19, 18, 16)),
      organicMuscleMat
    );
    rightAuricle.scale.set(0.95, 0.72, 0.62);
    rightAuricle.position.set(-0.40, 0.36, 0.22);
    rightAuricle.rotation.set(0.2, 0.35, -0.38);
    heartGroup.add(rightAuricle);

    [0.20, 0.35].forEach((yOff, idx) => {
      heartGroup.add(
        createTaperedVessel(
          [
            new THREE.Vector3(0.44, yOff, -0.15 + idx * 0.12),
            new THREE.Vector3(0.68, yOff + 0.04, -0.20 + idx * 0.14),
          ],
          0.058,
          0.048,
          chromeMat,
          lumenDarkMat,
          track
        )
      );
    });

    // 8. SURFACE-PROJECTED 3D CORONARY ARTERIES & VEINS (Organic Left) + CYBER ENERGY VEINS (Steel Right)
    const addSurfaceVessel = (coordPairs, rStart, rEnd, mat, surfaceOffset = 0.018, mode = 'organic') => {
      const pts = coordPairs.map(([th, tt]) => sampleAnatomicalHeart(th, tt, surfaceOffset, mode));
      heartGroup.add(
        createTaperedVessel(pts, rStart, rEnd, mat, lumenDarkMat, track, {
          tubularSegs: 26,
          radialSegs: 8,
          hollowEnd: false,
        })
      );
    };

    // Organic Coronary Arteries
    addSurfaceVessel(
      [
        [1.68, 0.22],
        [1.72, 0.42],
        [1.70, 0.62],
        [1.64, 0.80],
        [1.56, 0.92],
      ],
      0.028,
      0.009,
      arterialRedMat
    );
    addSurfaceVessel(
      [
        [1.72, 0.36],
        [2.02, 0.50],
        [2.28, 0.66],
        [2.44, 0.82],
      ],
      0.021,
      0.007,
      arterialRedMat
    );
    addSurfaceVessel(
      [
        [1.70, 0.56],
        [1.98, 0.70],
        [2.16, 0.84],
      ],
      0.018,
      0.006,
      arterialRedMat
    );
    addSurfaceVessel(
      [
        [2.12, 0.26],
        [2.48, 0.36],
        [2.78, 0.52],
        [2.94, 0.72],
      ],
      0.022,
      0.008,
      arterialRedMat
    );

    // Organic Blue-Violet Cardiac Veins
    addSurfaceVessel(
      [
        [1.78, 0.24],
        [1.82, 0.45],
        [1.81, 0.64],
        [1.74, 0.84],
      ],
      0.022,
      0.008,
      cardiacVeinBlueMat,
      0.017
    );
    addSurfaceVessel(
      [
        [1.82, 0.44],
        [2.16, 0.58],
        [2.42, 0.74],
      ],
      0.018,
      0.007,
      cardiacVeinBlueMat,
      0.017
    );
    addSurfaceVessel(
      [
        [2.28, 0.28],
        [2.64, 0.44],
        [2.88, 0.64],
      ],
      0.019,
      0.007,
      cardiacVeinBlueMat,
      0.017
    );

    // Cybernetic Chrome Conduits & Glowing Cyan Energy Veins
    addSurfaceVessel(
      [
        [1.40, 0.22],
        [1.34, 0.42],
        [1.30, 0.64],
        [1.18, 0.82],
        [0.98, 0.92],
      ],
      0.015,
      0.008,
      chromeMat,
      0.023,
      'steel'
    );
    addSurfaceVessel(
      [
        [1.35, 0.24],
        [1.29, 0.44],
        [1.24, 0.66],
        [1.12, 0.84],
      ],
      0.01,
      0.005,
      cyanEnergyMat,
      0.025,
      'steel'
    );
    addSurfaceVessel(
      [
        [1.12, 0.24],
        [0.76, 0.28],
        [0.36, 0.34],
        [0.05, 0.50],
      ],
      0.011,
      0.006,
      cyanEnergyMat,
      0.025,
      'steel'
    );
    addSurfaceVessel(
      [
        [0.52, 0.68],
        [0.64, 0.80],
        [0.82, 0.90],
      ],
      0.011,
      0.005,
      cyanEnergyMat,
      0.025,
      'steel'
    );

    // 9. AMBIENT DUAL BIO-CYBER MICRO PARTICLES
    const particleCount = 34;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const isLeft = i % 2 === 0;
      pPositions[i * 3] = (isLeft ? -1 : 1) * (0.34 + Math.random() * 0.82);
      pPositions[i * 3 + 1] = -1.25 + Math.random() * 2.55;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.95;
      pSpeeds[i] = 0.14 + Math.random() * 0.22;

      pColors[i * 3] = isLeft ? 0.96 : 0.18;
      pColors[i * 3 + 1] = isLeft ? 0.20 : 0.88;
      pColors[i * 3 + 2] = isLeft ? 0.30 : 1.0;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.032,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(new THREE.Points(particleGeo, particleMat));

    // --- 3-POINT CINEMATIC BIO-MECH LIGHTING ---
    const keyLight = new THREE.DirectionalLight(0xfff5f2, 2.2);
    keyLight.position.set(1.0, 3.6, 4.4);
    scene.add(keyLight);

    const organicRim = new THREE.PointLight(0xff2c45, 4.4, 7.5);
    organicRim.position.set(-2.3, 0.3, 1.9);
    scene.add(organicRim);

    const steelRim = new THREE.PointLight(0x38bdf8, 5.4, 7.5);
    steelRim.position.set(2.4, 0.6, 1.9);
    scene.add(steelRim);

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x260610, 0.72));

    // --- ANIMATION & INTERACTION STATE ---
    const anim = {
      bpm: 72,
      targetBpm: 72,
      phase: 0,
      autoTime: 0,
      isVisible: false,
      isDragging: false,
      isHovered: false,
      prevX: 0,
      prevY: 0,
      userRotY: 0,
      userRotX: 0,
      targetRotY: 0,
      targetRotX: 0,
      lastDragEndTime: 0,
      surgeBoost: 0,
      lastTime: performance.now(),
      lastRenderedBpm: 72,
      rafId: 0,
    };

    const updateEcgTrace = (phase) => {
      const pathEl = ecgPathRef.current;
      if (!pathEl) return;
      pathEl.style.strokeDashoffset = `${((1 - phase) * 120).toFixed(1)}`;
    };

    const tick = (now) => {
      if (!anim.isVisible) {
        anim.rafId = 0;
        return;
      }
      anim.rafId = requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0.001, (now - anim.lastTime) / 1000));
      anim.lastTime = now;

      anim.surgeBoost = Math.max(0, anim.surgeBoost - dt * 0.85);
      anim.targetBpm = (anim.isHovered || anim.isDragging ? 96 : 72) + anim.surgeBoost * 24;
      anim.bpm = THREE.MathUtils.lerp(anim.bpm, anim.targetBpm, Math.min(1, dt * 4.5));

      const roundedBpm = Math.round(anim.bpm);
      if (roundedBpm !== anim.lastRenderedBpm) {
        anim.lastRenderedBpm = roundedBpm;
        setBpmDisplay(roundedBpm);
      }

      if (!prefersReduced) {
        const prevPhase = anim.phase;
        anim.phase = (anim.phase + (anim.bpm / 60) * dt) % 1;
        anim.autoTime += dt;
        // Fire synchronized Cyber LUB-DUB heartbeat audio once per cardiac cycle while #about is on screen
        if (anim.phase < prevPhase && !document.hidden) {
          sciFiSound.playCyberHeartbeat(anim.isHovered || anim.isDragging || anim.surgeBoost > 0.15);
        }
      }

      const beat = prefersReduced ? 0.15 : computeLubDub(anim.phase);

      // Drive #about Bio-Steel Vascular Network live pulse intensity via CSS custom property (0 React re-renders!)
      const aboutSec = stageEl.closest('#about');
      if (aboutSec) {
        aboutSec.style.setProperty('--heart-beat', beat.toFixed(3));
        aboutSec.classList.toggle(
          'is-heart-overdrive',
          Boolean(anim.isHovered || anim.isDragging || anim.surgeBoost > 0.15)
        );
      }

      // Cohesive physiological cardiac squeeze + apical twist
      const pulseXZ = 1.0 + beat * 0.068;
      const pulseY = 1.0 + beat * 0.044 - beat * beat * 0.012;
      heartGroup.scale.set(pulseXZ, pulseY, pulseXZ);
      heartGroup.rotation.z = -0.04 + beat * 0.03;

      organicMuscleMat.emissiveIntensity = 0.22 + beat * 0.42;
      arterialRedMat.emissiveIntensity = 0.30 + beat * 0.54;
      cyanEnergyMat.emissiveIntensity = 1.9 + beat * 4.6;
      bioWeldMat.emissiveIntensity = 1.3 + beat * 2.8;
      coreOrb.scale.setScalar(0.95 + beat * 0.24);
      coreHalo.rotation.z += dt * (1.2 + beat * 3.4);
      corePointLight.intensity = 2.0 + beat * 6.2;

      // Interlocking 3D gears
      const gearVel = (anim.bpm / 60) * 1.15 + beat * 2.6;
      gearMain.rotation.z -= gearVel * dt;
      gearSecondary.rotation.z += gearVel * (14 / 10) * dt;
      gearThird.rotation.z += gearVel * (14 / 9) * dt;

      // Telescoping chrome hydraulic pistons
      for (let i = 0; i < pistons.length; i++) {
        const p = pistons[i];
        const localBeat = prefersReduced ? 0.15 : computeLubDub((anim.phase + p.phaseShift) % 1);
        p.rod.position.y = p.baseY + localBeat * p.stroke;
      }

      // Gentle front-centered showcase oscillation + 360° pointer drag
      if (!anim.isDragging) {
        const elapsedSinceDrag = (now - anim.lastDragEndTime) / 1000;
        if (elapsedSinceDrag > 2.2) {
          anim.targetRotY = THREE.MathUtils.lerp(anim.targetRotY, 0, Math.min(1, dt * 1.8));
          anim.targetRotX = THREE.MathUtils.lerp(anim.targetRotX, 0, Math.min(1, dt * 2.2));
        }
      }
      anim.userRotY = THREE.MathUtils.lerp(anim.userRotY, anim.targetRotY, Math.min(1, dt * 8));
      anim.userRotX = THREE.MathUtils.lerp(anim.userRotX, anim.targetRotX, Math.min(1, dt * 8));

      const showcaseSway = prefersReduced ? 0 : Math.sin(anim.autoTime * 0.65) * 0.32;
      heartGroup.rotation.y = showcaseSway + anim.userRotY;
      heartGroup.rotation.x = 0.05 + Math.sin(anim.autoTime * 0.45) * 0.045 + anim.userRotX;

      if (!prefersReduced) {
        const arr = particleGeo.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          arr[i * 3 + 1] += pSpeeds[i] * dt * (1 + beat * 0.65);
          if (arr[i * 3 + 1] > 1.35) arr[i * 3 + 1] = -1.25;
        }
        particleGeo.attributes.position.needsUpdate = true;
      }

      updateEcgTrace(anim.phase);
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!anim.rafId && anim.isVisible) {
        anim.lastTime = performance.now();
        anim.rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerEnter = () => {
      anim.isHovered = true;
      setIsBoosted(true);
    };
    const onPointerLeave = () => {
      anim.isHovered = false;
      if (!anim.isDragging) setIsBoosted(false);
    };
    const onPointerDown = (e) => {
      anim.isDragging = true;
      anim.prevX = e.clientX;
      anim.prevY = e.clientY;
      anim.surgeBoost = 1.0;
      setIsBoosted(true);
      try {
        stageEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events
      }
    };
    const onPointerMove = (e) => {
      if (!anim.isDragging) return;
      const dx = e.clientX - anim.prevX;
      const dy = e.clientY - anim.prevY;
      anim.targetRotY += dx * 0.013;
      anim.targetRotX = THREE.MathUtils.clamp(anim.targetRotX + dy * 0.008, -0.55, 0.55);
      anim.prevX = e.clientX;
      anim.prevY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (!anim.isDragging) return;
      anim.isDragging = false;
      anim.lastDragEndTime = performance.now();
      if (!anim.isHovered) setIsBoosted(false);
      try {
        stageEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    stageEl.addEventListener('pointerenter', onPointerEnter);
    stageEl.addEventListener('pointerleave', onPointerLeave);
    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', onPointerUp);
    stageEl.addEventListener('pointercancel', onPointerUp);

    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 120);
        const h = Math.max(Math.floor(entry.contentRect.height), 120);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      }
    });
    resizeObs.observe(hostEl);

    const intersectObs = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        anim.isVisible = visible;
        if (visible) {
          startLoop();
        } else if (anim.rafId) {
          cancelAnimationFrame(anim.rafId);
          anim.rafId = 0;
        }
      },
      { threshold: 0.04 }
    );
    intersectObs.observe(stageEl);

    renderer.render(scene, camera);

    return () => {
      if (anim.rafId) cancelAnimationFrame(anim.rafId);
      resizeObs.disconnect();
      intersectObs.disconnect();
      stageEl.removeEventListener('pointerenter', onPointerEnter);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('pointerdown', onPointerDown);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerup', onPointerUp);
      stageEl.removeEventListener('pointercancel', onPointerUp);

      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      pmremRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (hostEl.contains(renderer.domElement)) {
        hostEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={`ide-heart-stage ${isBoosted ? 'is-boosted' : ''} ${className}`}
      role="img"
      aria-label="Interactive 3D Beating Half-Organic Half-Steel Human Heart — drag to rotate"
    >
      <div className="ide-heart-aura" aria-hidden="true" />
      <div ref={canvasHostRef} className="ide-heart-canvas-host" />

      <div className="ide-heart-hud" aria-hidden="true">
        <span className="ide-heart-bpm">
          <span className="ide-heart-pulse-dot" />
          <span>{bpmDisplay} BPM</span>
        </span>
        <svg className="ide-heart-ecg" viewBox="0 0 110 24" preserveAspectRatio="none">
          <path
            className="ide-heart-ecg-bg"
            d="M0 13 L24 13 L30 13 L35 7 L40 18 L46 2 L52 22 L57 13 L68 13 L74 9 L80 13 L110 13"
          />
          <path
            ref={ecgPathRef}
            className="ide-heart-ecg-live"
            d="M0 13 L24 13 L30 13 L35 7 L40 18 L46 2 L52 22 L57 13 L68 13 L74 9 L80 13 L110 13"
          />
        </svg>
        <span className="ide-heart-split-label">
          <span className="split-bio">BIO</span>
          <span className="split-sep">/</span>
          <span className="split-steel">STEEL</span>
        </span>
      </div>
    </div>
  );
}
