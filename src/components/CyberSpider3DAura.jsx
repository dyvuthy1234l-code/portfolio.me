import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Procedural 1024x1024 PBR Texture Pack for the 3D Electronic Iron-Spider Mask:
 * - colorMap: Deep metallic crimson + matte obsidian carbon hex panels + crisp dark grooves
 * - emissiveMap: Glowing electric-cyan & ruby-crimson microchip PCB spider-webbing
 * - bumpMap: Raised metallic web ribs + micro-hex armor texture
 */
function createSpiderMaskTextures() {
  const size = 1024;
  const colCanvas = document.createElement('canvas');
  const emiCanvas = document.createElement('canvas');
  const bmpCanvas = document.createElement('canvas');
  colCanvas.width = emiCanvas.width = bmpCanvas.width = size;
  colCanvas.height = emiCanvas.height = bmpCanvas.height = size;

  const cCtx = colCanvas.getContext('2d');
  const eCtx = emiCanvas.getContext('2d');
  const bCtx = bmpCanvas.getContext('2d');

  // 1. Base Metallic Crimson-Left / Carbon-Titanium-Right Armor Fill
  const baseGrad = cCtx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0, '#0f172a');
  baseGrad.addColorStop(0.24, '#7f1030');
  baseGrad.addColorStop(0.5, '#b91c3c');
  baseGrad.addColorStop(0.76, '#132a4c');
  baseGrad.addColorStop(1, '#0f172a');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Subtle Carbon-Hex Micro-Armor Texture across mask
  cCtx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  cCtx.lineWidth = 1.2;
  bCtx.strokeStyle = '#555555';
  bCtx.lineWidth = 1.2;
  for (let y = 0; y < size; y += 22) {
    for (let x = 0; x < size; x += 26) {
      const ox = (Math.floor(y / 22) % 2) * 13;
      cCtx.strokeRect(x + ox, y, 16, 14);
      bCtx.strokeRect(x + ox, y, 16, 14);
    }
  }

  // 2. Iconic Electronic Spider-Man Webbing Centered on Front Face UV (u = 0.5, v = 0.48)
  const cx = size * 0.5;
  const cy = size * 0.48;
  const spokeCount = 16;

  // Radial Web Spokes
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const x2 = cx + Math.cos(ang) * size * 0.56;
    const y2 = cy + Math.sin(ang) * size * 0.56;

    // Dark recessed armor groove on albedo
    cCtx.beginPath();
    cCtx.moveTo(cx, cy);
    cCtx.lineTo(x2, y2);
    cCtx.strokeStyle = '#090d16';
    cCtx.lineWidth = 5;
    cCtx.stroke();

    // Raised web rib on bump map
    bCtx.beginPath();
    bCtx.moveTo(cx, cy);
    bCtx.lineTo(x2, y2);
    bCtx.strokeStyle = '#e8e8e8';
    bCtx.lineWidth = 4;
    bCtx.stroke();

    // Glowing Electronic PCB Circuit Trace on Emissive Map (Crimson Left / Cyan Right!)
    const isRight = Math.cos(ang) >= 0;
    eCtx.beginPath();
    eCtx.moveTo(cx, cy);
    eCtx.lineTo(x2, y2);
    eCtx.strokeStyle = isRight ? '#38bdf8' : '#fb7185';
    eCtx.lineWidth = 2.4;
    eCtx.stroke();
  }

  // Concentric Scalloped Spider-Web Rings + Glowing Micro-Vias
  const radii = [68, 132, 204, 286, 376, 470];
  radii.forEach((r, rIdx) => {
    for (let i = 0; i < spokeCount; i += 1) {
      const a1 = (i / spokeCount) * Math.PI * 2;
      const a2 = ((i + 1) / spokeCount) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * r;
      const y1 = cy + Math.sin(a1) * r;
      const x2 = cx + Math.cos(a2) * r;
      const y2 = cy + Math.sin(a2) * r;
      const mx = cx + Math.cos((a1 + a2) * 0.5) * r * 0.88;
      const my = cy + Math.sin((a1 + a2) * 0.5) * r * 0.88;

      cCtx.beginPath();
      cCtx.moveTo(x1, y1);
      cCtx.quadraticCurveTo(mx, my, x2, y2);
      cCtx.strokeStyle = '#090d16';
      cCtx.lineWidth = 4.2;
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x1, y1);
      bCtx.quadraticCurveTo(mx, my, x2, y2);
      bCtx.strokeStyle = '#dcdcdc';
      bCtx.lineWidth = 3.2;
      bCtx.stroke();

      const isRight = Math.cos((a1 + a2) * 0.5) >= 0;
      eCtx.beginPath();
      eCtx.moveTo(x1, y1);
      eCtx.quadraticCurveTo(mx, my, x2, y2);
      eCtx.strokeStyle = isRight ? 'rgba(56, 189, 248, 0.72)' : 'rgba(244, 63, 94, 0.72)';
      eCtx.lineWidth = rIdx < 3 ? 2.2 : 1.5;
      eCtx.stroke();

      // Solder micro-via dot at intersections
      if (rIdx < 4) {
        eCtx.beginPath();
        eCtx.arc(x1, y1, 3.6, 0, Math.PI * 2);
        eCtx.fillStyle = Math.cos(a1) >= 0 ? '#e0f2fe' : '#fecdd3';
        eCtx.fill();
      }
    }
  });

  const colorMap = new THREE.CanvasTexture(colCanvas);
  const emissiveMap = new THREE.CanvasTexture(emiCanvas);
  const bumpMap = new THREE.CanvasTexture(bmpCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { colorMap, emissiveMap, bumpMap };
}

/**
 * Build a sculpted anatomical 3D Iron-Spider Head Geometry (cranium, brow ridge, cheek taper, chin)
 * with front-projected UVs so the procedural PCB spider-webbing radiates cleanly from the nose bridge!
 */
function buildSculptedSpiderHead() {
  const geo = new THREE.SphereGeometry(0.54, 48, 40);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.54;
    const ny = v.y / 0.54;
    const nz = v.z / 0.54;

    // Anatomical heroic head proportions: taller cranium, sleek tapered jaw & chin
    let x = v.x * 0.9;
    let y = v.y * 1.18;
    let z = v.z * 1.04;

    // Taper lower jaw & chin cleanly
    if (ny < 0) {
      const jawFactor = 1.0 - Math.pow(Math.abs(ny), 1.35) * 0.32;
      x *= jawFactor;
      if (nz > 0) {
        z *= 1.0 - Math.abs(ny) * 0.14;
      }
    }
    // Slight heroic brow ridge & temple sculpt
    if (nz > 0.25 && ny > 0.08 && ny < 0.45) {
      z += 0.032 * Math.exp(-Math.pow((ny - 0.24) / 0.14, 2));
    }
    // Cheekbone angular facet
    if (nz > 0.1 && ny < 0.05 && ny > -0.42) {
      x += Math.sign(nx) * 0.024 * Math.exp(-Math.pow((ny + 0.14) / 0.18, 2));
    }

    pos.setXYZ(i, x, y, z);

    // Front planar-spherical UV projection centered on face (+Z) so web spokes center on nose bridge!
    const uVal = 0.5 + (x / 1.05);
    const vVal = 0.5 + (y / 1.28);
    uv.setXY(i, Math.min(1, Math.max(0, uVal)), Math.min(1, Math.max(0, vVal)));
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Build a REAL 3D Sculpted Curved Iron-Spider Eye Assembly (beveled obsidian frame + blazing cyan lens)
 * mirrored cleanly for left (`side = -1`) and right (`side = 1`).
 */
function buildSpiderEye3D(side, frameMat, lensMat) {
  const group = new THREE.Group();

  // Aggressive heroic angular Spider-Man eye shape
  const outerShape = new THREE.Shape();
  outerShape.moveTo(0.0, -0.02);
  outerShape.quadraticCurveTo(0.11 * side, 0.11, 0.23 * side, 0.15);
  outerShape.quadraticCurveTo(0.25 * side, 0.03, 0.18 * side, -0.05);
  outerShape.quadraticCurveTo(0.08 * side, -0.10, 0.0, -0.02);

  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 18,
  });

  // Bend the extruded eye along the curved face cylinder so it wraps seamlessly onto the 3D mask!
  const bendOnHead = (geometry, zPush = 0) => {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i += 1) {
      const px = p.getX(i);
      const py = p.getY(i);
      const pz = p.getZ(i);
      const curveBack = -0.34 * px * px - 0.14 * py * py;
      p.setXYZ(i, px, py, pz + curveBack + zPush);
    }
    geometry.computeVertexNormals();
  };
  bendOnHead(frameGeo, 0);

  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  group.add(frameMesh);

  // Inner Glowing Holographic Lens (slightly recessed inside beveled armor rim)
  const innerShape = new THREE.Shape();
  innerShape.moveTo(0.028 * side, -0.014);
  innerShape.quadraticCurveTo(0.11 * side, 0.082, 0.205 * side, 0.114);
  innerShape.quadraticCurveTo(0.215 * side, 0.025, 0.162 * side, -0.034);
  innerShape.quadraticCurveTo(0.082 * side, -0.072, 0.028 * side, -0.014);

  const lensGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 18,
  });
  bendOnHead(lensGeo, 0.024);

  const lensMesh = new THREE.Mesh(lensGeo, lensMat);
  group.add(lensMesh);

  group.position.set(0.042 * side, 0.065, 0.49);
  group.rotation.y = 0.22 * side;
  return group;
}

/**
 * Build an Articulated 3D Mechanical Titanium Iron-Spider Arm with multi-segment armor plates,
 * glowing circuit ribs, dual-ring rotary servo joints, and a tapered metallic pincer blade.
 */
function buildIronSpiderArm3D(side, isUpper, mats) {
  const root = new THREE.Group();
  const accentMat = side < 0 ? mats.emissiveCrimson : mats.emissiveCyan;
  const armorMat = side < 0 ? mats.crimsonArmor : mats.titaniumArmor;

  // Shoulder Socket Hub
  const shoulderHub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), mats.darkMetal);
  root.add(shoulderHub);

  // Upper Arm Pivot (articulates dynamically in animation loop!)
  const upperPivot = new THREE.Group();
  root.add(upperPivot);

  const upperLen = isUpper ? 1.52 : 1.16;
  // Tapered Upper Titanium Segment
  const upperTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.095, upperLen, 10),
    armorMat
  );
  upperTube.position.y = upperLen * 0.5;
  upperPivot.add(upperTube);

  // Glowing Electronic Conduit Stripe Running Along Upper Armor
  const upperGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, upperLen * 0.84, 0.145),
    accentMat
  );
  upperGlow.position.y = upperLen * 0.5;
  upperPivot.add(upperGlow);

  // Armored Collar Ring Mid-Segment
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.018, 10, 20), mats.chromeTrim);
  midRing.rotation.x = Math.PI * 0.5;
  midRing.position.y = upperLen * 0.52;
  upperPivot.add(midRing);

  // Elbow Rotary Servo Joint Assembly
  const elbowPivot = new THREE.Group();
  elbowPivot.position.y = upperLen;
  upperPivot.add(elbowPivot);

  const servoCore = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.13, 18), mats.darkMetal);
  servoCore.rotation.x = Math.PI * 0.5;
  elbowPivot.add(servoCore);

  const servoGlowRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 10, 24), accentMat);
  servoGlowRing.position.z = 0.055;
  elbowPivot.add(servoGlowRing);

  // Forearm Razor-Tapered Iron-Spider Pincer Blade
  const foreLen = isUpper ? 1.62 : 1.32;
  const foreBlade = new THREE.Mesh(
    new THREE.ConeGeometry(0.088, foreLen, 8),
    armorMat
  );
  foreBlade.position.y = foreLen * 0.5;
  elbowPivot.add(foreBlade);

  const foreEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, foreLen * 0.72, 0.125),
    accentMat
  );
  foreEdge.position.y = foreLen * 0.36;
  elbowPivot.add(foreEdge);

  const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), accentMat);
  tipGlow.position.y = foreLen * 0.96;
  elbowPivot.add(tipGlow);

  // Pose the 3D Arm Dramatically Framing Vuthy's Exact Portrait Silhouette with Clean Side Margin!
  if (isUpper) {
    root.position.set(side * 0.46, -0.14, -0.78);
    upperPivot.rotation.z = -side * 0.42;
    upperPivot.rotation.x = 0.12;
    elbowPivot.rotation.z = -side * 2.12;
    elbowPivot.rotation.x = 0.24;
  } else {
    root.position.set(side * 0.62, -0.82, -0.68);
    upperPivot.rotation.z = -side * 0.98;
    upperPivot.rotation.x = 0.08;
    elbowPivot.rotation.z = -side * 1.65;
    elbowPivot.rotation.x = 0.22;
  }

  return {
    root,
    upperPivot,
    elbowPivot,
    baseUpperZ: upperPivot.rotation.z,
    baseElbowZ: elbowPivot.rotation.z,
    side,
    isUpper,
  };
}

/**
 * Build a REAL 3D Sculpted Electronic Cyber-Spider Emblem Drone (8 articulated 3D legs + glowing reactor core)
 * hovering symmetrically in the upper-left aura space!
 */
function buildCyberSpiderDrone3D(mats) {
  const drone = new THREE.Group();

  // Sculpted Armored Cephalothorax + Abdomen
  const thorax = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), mats.crimsonArmor);
  thorax.scale.set(1.0, 1.15, 0.85);
  thorax.position.y = 0.11;
  drone.add(thorax);

  const abdomen = new THREE.Mesh(new THREE.OctahedronGeometry(0.21, 1), mats.titaniumArmor);
  abdomen.scale.set(0.92, 1.38, 0.78);
  abdomen.position.y = -0.15;
  drone.add(abdomen);

  // Glowing Electronic Core Reactor on Spider Back
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mats.emissiveCyan);
  core.position.set(0, -0.1, 0.14);
  drone.add(core);

  // 8 Sculpted 3D Metallic Electronic Spider Legs
  const legPairs = [
    { y: 0.15, spreadZ: 0.58, bend: 1.1, len1: 0.28, len2: 0.34, crimson: true },
    { y: 0.07, spreadZ: 0.98, bend: 1.25, len1: 0.32, len2: 0.38, crimson: true },
    { y: -0.02, spreadZ: 1.45, bend: 1.25, len1: 0.32, len2: 0.42, crimson: false },
    { y: -0.10, spreadZ: 1.92, bend: 1.18, len1: 0.30, len2: 0.44, crimson: false },
  ];

  const legPivots = [];
  legPairs.forEach((cfg, idx) => {
    [-1, 1].forEach((side) => {
      const legRoot = new THREE.Group();
      legRoot.position.set(side * 0.11, cfg.y, 0);
      legRoot.rotation.z = -side * cfg.spreadZ;

      const mat = cfg.crimson ? mats.crimsonArmor : mats.titaniumArmor;
      const glow = cfg.crimson ? mats.emissiveCrimson : mats.emissiveCyan;

      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, cfg.len1, 6), mat);
      s1.position.y = cfg.len1 * 0.5;
      legRoot.add(s1);

      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), glow);
      joint.position.y = cfg.len1;
      legRoot.add(joint);

      const s2Group = new THREE.Group();
      s2Group.position.y = cfg.len1;
      s2Group.rotation.z = -side * cfg.bend;
      const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.02, cfg.len2, 6), mat);
      s2.position.y = cfg.len2 * 0.5;
      s2Group.add(s2);
      legRoot.add(s2Group);

      drone.add(legRoot);
      legPivots.push({ legRoot, baseZ: legRoot.rotation.z, side, phase: idx * 0.9 });
    });
  });

  return { drone, legPivots };
}

/**
 * REAL THREE.JS 3D PBR ELECTRONIC SPIDER-MAN & IRON-SPIDER AURA SCENE
 * Sits directly BEHIND DY VUTHY's exact untouched full-size cutout (`/images/vuthy-cutout.png`):
 * - 4 Articulated 3D Titanium Iron-Spider Arms framing both shoulders with live kinematics
 * - Sculpted 3D Metallic Electronic Spider-Man Head (upper-right aura) tracking your mouse in 3D!
 * - Sculpted 3D 8-Legged Electronic Cyber-Spider Drone (upper-left aura) hovering symmetrically!
 * - 3D Rotating Holographic Spider-Web Halo + Rising Nanotech Aura Particles + Dynamic PBR Lights
 * - Auto-pauses when off-screen (`IntersectionObserver`), DPR=1, 30fps cap = ZERO laptop freeze!
 */
export default function CyberSpider3DAura() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof window === 'undefined') return undefined;

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(1); // Strict DPR = 1 for guaranteed zero-freeze speed
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Real Studio HDR Reflections (same realism secret as the 3D Bio-Steel Heart!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.9;

    const camera = new THREE.PerspectiveCamera(38, 3 / 4, 0.1, 40);
    camera.position.set(0, 0.15, 6.95);

    // 3-Point Bio-Steel Cinematic Studio Lighting
    const ambient = new THREE.AmbientLight('#172554', 0.9);
    scene.add(ambient);

    const crimsonKey = new THREE.PointLight('#ff2e55', 7.5, 14, 1.5);
    crimsonKey.position.set(-3.2, 2.0, 2.8);
    scene.add(crimsonKey);

    const cyanKey = new THREE.PointLight('#38bdf8', 7.5, 14, 1.5);
    cyanKey.position.set(3.2, 2.0, 2.8);
    scene.add(cyanKey);

    const crownRim = new THREE.PointLight('#bae6fd', 4.8, 12, 1.6);
    crownRim.position.set(0, 3.1, -1.2);
    scene.add(crownRim);

    // Shared PBR Materials (Clearcoat Crimson Armor, Brushed Titanium, Glowing Lenses & Conduits)
    const mats = {
      crimsonArmor: new THREE.MeshPhysicalMaterial({
        color: '#9f1239',
        metalness: 0.86,
        roughness: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.14,
      }),
      titaniumArmor: new THREE.MeshPhysicalMaterial({
        color: '#0f2744',
        metalness: 0.92,
        roughness: 0.22,
        clearcoat: 0.9,
        clearcoatRoughness: 0.18,
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: '#090e1c',
        metalness: 0.9,
        roughness: 0.3,
      }),
      chromeTrim: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.96,
        roughness: 0.15,
      }),
      emissiveCrimson: new THREE.MeshStandardMaterial({
        color: '#fda4af',
        emissive: '#ff2e55',
        emissiveIntensity: 2.3,
        roughness: 0.15,
      }),
      emissiveCyan: new THREE.MeshStandardMaterial({
        color: '#e0f2fe',
        emissive: '#38bdf8',
        emissiveIntensity: 2.3,
        roughness: 0.15,
      }),
      eyeLens: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#7dd3fc',
        emissiveIntensity: 2.8,
        roughness: 0.08,
        metalness: 0.1,
      }),
    };

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // =========================================================================
    // 1. FOUR MASSIVE ARTICULATED 3D TITANIUM IRON-SPIDER ARMS (AURA FRAMING!)
    // =========================================================================
    const arms = [
      buildIronSpiderArm3D(-1, true, mats),
      buildIronSpiderArm3D(1, true, mats),
      buildIronSpiderArm3D(-1, false, mats),
      buildIronSpiderArm3D(1, false, mats),
    ];
    arms.forEach((a) => masterGroup.add(a.root));

    // =========================================================================
    // 2. REAL 3D SCULPTED ELECTRONIC SPIDER-MAN MASKED HEAD (Upper-Right Aura!)
    // =========================================================================
    const maskTextures = createSpiderMaskTextures();
    const maskMat = new THREE.MeshPhysicalMaterial({
      map: maskTextures.colorMap,
      bumpMap: maskTextures.bumpMap,
      bumpScale: 0.025,
      emissive: '#ffffff',
      emissiveMap: maskTextures.emissiveMap,
      emissiveIntensity: 1.45,
      metalness: 0.82,
      roughness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.16,
    });

    const headGroup = new THREE.Group();
    const headMesh = new THREE.Mesh(buildSculptedSpiderHead(), maskMat);
    headGroup.add(headMesh);
    headGroup.add(buildSpiderEye3D(-1, mats.darkMetal, mats.eyeLens));
    headGroup.add(buildSpiderEye3D(1, mats.darkMetal, mats.eyeLens));

    // Sculpted Cyber-Titanium Armored Neck Base under the 3D Iron-Spider Head
    const cyberNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 0.34, 16),
      mats.titaniumArmor
    );
    cyberNeck.position.set(0, -0.66, -0.06);
    headGroup.add(cyberNeck);

    const neckGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.014, 8, 28),
      mats.emissiveCyan
    );
    neckGlowRing.rotation.x = Math.PI * 0.5;
    neckGlowRing.position.set(0, -0.58, -0.04);
    headGroup.add(neckGlowRing);

    // Refined Translucent Holographic Ring Encircling the 3D Spider-Man Head
    const headRingMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.42,
    });
    const headRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.008, 8, 48),
      headRingMat
    );
    headRing.rotation.x = Math.PI * 0.36;
    headGroup.add(headRing);

    // Cleanly framed inside upper-right gallery with generous margin from card border
    headGroup.position.set(1.02, 1.56, -0.35);
    headGroup.scale.setScalar(0.72);
    masterGroup.add(headGroup);

    // =========================================================================
    // 3. REAL 3D ARTICULATED 8-LEGGED ELECTRONIC SPIDER DRONE (Upper-Left Aura!)
    // =========================================================================
    const { drone, legPivots } = buildCyberSpiderDrone3D(mats);
    drone.position.set(-1.02, 1.56, -0.3);
    drone.scale.setScalar(0.86);
    masterGroup.add(drone);

    // =========================================================================
    // 4. 3D ROTATING HOLOGRAPHIC ELECTRONIC SPIDER-WEB HALO BEHIND VUTHY'S CROWN
    // =========================================================================
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 0.92, -1.75);

    const outerHaloMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.38,
    });
    const innerHaloMat = new THREE.MeshBasicMaterial({
      color: '#fb7185',
      transparent: true,
      opacity: 0.36,
    });
    const outerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.009, 8, 64),
      outerHaloMat
    );
    const innerHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.008, 8, 64),
      innerHaloMat
    );
    haloGroup.add(outerHalo, innerHalo);

    // Radial 3D Holographic Web Spokes behind Vuthy
    const spokePositions = [];
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      spokePositions.push(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0);
      spokePositions.push(Math.cos(a) * 1.92, Math.sin(a) * 1.92, 0);
    }
    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokePositions, 3));
    const spokeLines = new THREE.LineSegments(
      spokeGeo,
      new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.22 })
    );
    haloGroup.add(spokeLines);
    masterGroup.add(haloGroup);

    // =========================================================================
    // 5. RISING 3D NANOTECH AURA PARTICLES (Crimson & Sapphire Glow Motes)
    // =========================================================================
    const pCount = 84;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pVel = new Float32Array(pCount);
    const cRed = new THREE.Color('#ff2e55');
    const cCyan = new THREE.Color('#38bdf8');
    for (let i = 0; i < pCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      pPos[i * 3] = side * (0.45 + Math.random() * 1.9);
      pPos[i * 3 + 1] = -2.2 + Math.random() * 4.6;
      pPos[i * 3 + 2] = -1.6 + Math.random() * 2.2;
      pVel[i] = 0.008 + Math.random() * 0.014;
      const col = side < 0 ? cRed : cCyan;
      pCol[i * 3] = col.r;
      pCol[i * 3 + 1] = col.g;
      pCol[i * 3 + 2] = col.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const auraPoints = new THREE.Points(pGeo, pMat);
    masterGroup.add(auraPoints);

    // Resize sync
    const syncSize = () => {
      const w = Math.max(120, host.clientWidth);
      const h = Math.max(160, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    // Interactive Pointer Tracking & Hover Overdrive
    const pointer = { tx: 0, ty: 0, x: 0, y: 0, hovered: false };
    const cardEl = host.closest('.about-portrait-frame') || host;
    const aboutEl = host.closest('#about');

    const onMove = (e) => {
      const r = cardEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.hovered = true;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      pointer.hovered = false;
    };
    cardEl.addEventListener('pointermove', onMove, { passive: true });
    cardEl.addEventListener('pointerleave', onLeave, { passive: true });

    // Strict Visibility Pause (`IntersectionObserver`) so off-screen GPU usage is 0%!
    let isVisible = false;
    let rafId = 0;
    let lastFrameAt = 0;
    let elapsed = 0;

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) syncSize();
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );
    io.observe(host);

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;
      if (now - lastFrameAt < 33) return; // Strict 30fps laptop-safe cap
      const dt = Math.min(0.06, lastFrameAt ? (now - lastFrameAt) / 1000 : 0.033);
      lastFrameAt = now;

      const heartOverdrive = Boolean(aboutEl?.classList.contains('is-heart-overdrive'));
      const boost = pointer.hovered || heartOverdrive ? 1.75 : 1.0;
      elapsed += dt * (prefersReduced ? 0.15 : boost);

      // Smooth damped pointer interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.1;
      pointer.y += (pointer.ty - pointer.y) * 0.1;

      // Sync luminous intensity with `#about`'s 72/96 BPM cardiac pulse
      const beatPulse = Math.pow(Math.max(0, Math.sin(elapsed * 3.8)), 4);
      mats.emissiveCrimson.emissiveIntensity = 1.9 + beatPulse * 1.3 + (boost > 1 ? 0.6 : 0);
      mats.emissiveCyan.emissiveIntensity = 1.9 + beatPulse * 1.3 + (boost > 1 ? 0.6 : 0);
      mats.eyeLens.emissiveIntensity = 2.4 + beatPulse * 1.1 + (pointer.hovered ? 0.9 : 0);

      // 1) 3D Electronic Spider-Man Head tracks cursor smoothly in 3D space!
      headGroup.position.y = 1.56 + Math.sin(elapsed * 1.7) * 0.055;
      headGroup.rotation.y = -0.32 + pointer.x * 0.42 + Math.sin(elapsed * 0.9) * 0.12;
      headGroup.rotation.x = 0.06 - pointer.y * 0.24 + Math.cos(elapsed * 1.1) * 0.06;
      headRing.rotation.z = elapsed * 0.85;

      // 2) 3D Electronic Cyber-Spider Drone hovers & gently articulates its 8 metallic legs!
      drone.position.y = 1.56 + Math.cos(elapsed * 1.9) * 0.06;
      drone.rotation.y = 0.36 + pointer.x * 0.35 + Math.sin(elapsed * 1.1) * 0.18;
      drone.rotation.x = 0.18 - pointer.y * 0.18;
      legPivots.forEach((lp) => {
        lp.legRoot.rotation.z = lp.baseZ + Math.sin(elapsed * 3.4 + lp.phase) * 0.09 * lp.side;
      });

      // 3) 4 Massive 3D Iron-Spider Arms smoothly flex & breathe in real 3D kinematics!
      arms.forEach((a, idx) => {
        const wave = Math.sin(elapsed * (a.isUpper ? 1.55 : 1.3) + idx * 1.2);
        const flare = pointer.hovered ? 0.11 : 0;
        a.upperPivot.rotation.z = a.baseUpperZ - a.side * (wave * 0.07 + flare);
        a.elbowPivot.rotation.z = a.baseElbowZ + a.side * (wave * 0.11 + flare * 0.8);
        a.root.rotation.y = pointer.x * 0.14;
      });

      // 4) Holographic Spider-Web Halo gentle counter-rotation
      outerHalo.rotation.z = elapsed * 0.35;
      innerHalo.rotation.z = -elapsed * 0.48;
      haloGroup.rotation.y = pointer.x * 0.18;
      haloGroup.rotation.x = -pointer.y * 0.12;

      // 5) Rising Nanotech Aura Motes
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i += 1) {
        let py = posAttr.getY(i) + pVel[i] * boost;
        if (py > 2.6) py = -2.2;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      // Subtle moving PBR rim lights
      crimsonKey.intensity = 6.8 + beatPulse * 3.2;
      cyanKey.intensity = 6.8 + beatPulse * 3.2;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      cardEl.removeEventListener('pointermove', onMove);
      cardEl.removeEventListener('pointerleave', onLeave);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      maskTextures.colorMap.dispose();
      maskTextures.emissiveMap.dispose();
      maskTextures.bumpMap.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="cyber-spider-3d-stage" aria-hidden="true" />;
}
