import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Builds an organic, continuous 8-sided demon-spider chitin leg segment (`buildOrganicChitinGeo`)
 * with subtle anatomical exoskeleton ribbing, sharp dorsal keel, and baked obsidian-to-violet
 * vertex shading so it reads like sculpted Soul Land 3D CG chitin (never cylindrical robot pipes!).
 */
function buildOrganicChitinGeo(curve, tubularSegments, widthFn, depthFn) {
  const ringCount = 8;
  const profile = [
    [0, 1.24], // 0: razor dorsal spine ridge
    [0.58, 0.78], // 1: upper-right armor bevel
    [1.0, 0.08], // 2: lateral chitin edge
    [0.64, -0.58], // 3: lower-right flank
    [0, -0.82], // 4: ventral seam
    [-0.64, -0.58], // 5: lower-left flank
    [-1.0, 0.08], // 6: lateral chitin edge
    [-0.58, 0.78], // 7: upper-left armor bevel
  ];

  const cObsidian = new THREE.Color('#070310');
  const cDeepViolet = new THREE.Color('#1c0838');
  const cRidgeSheen = new THREE.Color('#3b0f75');
  const tmpColor = new THREE.Color();

  const worldZ = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const sideAxis = new THREE.Vector3();
  const depthAxis = new THREE.Vector3();

  const positions = [];
  const colors = [];
  const indices = [];

  for (let i = 0; i <= tubularSegments; i += 1) {
    const t = i / tubularSegments;
    const pt = curve.getPointAt(t);
    curve.getTangentAt(t, tangent).normalize();

    sideAxis.crossVectors(tangent, worldZ);
    if (sideAxis.lengthSq() < 0.001) sideAxis.set(1, 0, 0);
    else sideAxis.normalize();
    depthAxis.crossVectors(sideAxis, tangent).normalize();

    // Subtle organic arachnid exoskeleton ribbing built smoothly into the mesh (no blocky cans!)
    const ribWave = 1.0 + 0.1 * Math.sin(t * Math.PI * 10);
    const w = widthFn(t) * ribWave;
    const d = depthFn(t) * (1.0 + 0.08 * Math.sin(t * Math.PI * 10));

    for (let j = 0; j < ringCount; j += 1) {
      const px = profile[j][0] * w;
      const pz = profile[j][1] * d;
      positions.push(
        pt.x + sideAxis.x * px + depthAxis.x * pz,
        pt.y + sideAxis.y * px + depthAxis.y * pz,
        pt.z + sideAxis.z * px + depthAxis.z * pz
      );

      // Glossy jet-black chitin with subtle royal-amethyst glow along dorsal keel & near knee joint
      tmpColor.lerpColors(cObsidian, cDeepViolet, t * 0.75);
      if (j === 0 || j === 2 || j === 6) {
        tmpColor.lerp(cRidgeSheen, 0.32 + t * 0.28);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let i = 0; i < tubularSegments; i += 1) {
    for (let j = 0; j < ringCount; j += 1) {
      const nextJ = (j + 1) % ringCount;
      const a = i * ringCount + j;
      const b = (i + 1) * ringCount + j;
      const c = (i + 1) * ringCount + nextJ;
      const dIdx = i * ringCount + nextJ;
      indices.push(a, b, dIdx, b, c, dIdx);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an authentic Soul Land Tang San Spider-Lance Spear Blade (`八蛛矛` 矛刃):
 * Ultra-sleek, needle-sharp, double-edged diamond-keel crystal spear with baked vertex gradient:
 * Glossy Jet-Black Obsidian Chitin Base -> Deep Royal Amethyst Spine -> Translucent Venom-Violet Crystal Edge & Tip!
 */
function buildTangSanSpearGeo(curve, segments, widthFn, thicknessFn, isAuraShell = false) {
  const ringCount = 6;
  const profile = [
    [1.18, 0.0], // 0: razor outer crystal cutting edge
    [0.2, 0.92], // 1: front-outer bevel
    [-0.16, 1.0], // 2: front central obsidian spine
    [-0.92, 0.0], // 3: razor inner cutting edge
    [-0.16, -1.0], // 4: back central obsidian spine
    [0.2, -0.92], // 5: back-outer bevel
  ];

  const cObsidian = new THREE.Color('#07030f'); // Jet-black obsidian chitin root
  const cMidAmethyst = new THREE.Color('#2a0a56'); // Deep royal violet armor
  const cVenomCrystal = new THREE.Color('#9333ea'); // Translucent venom-purple crystal
  const cNeedleTip = new THREE.Color('#f0abfc'); // Blazing razor needle tip
  const cCuttingEdge = new THREE.Color('#c026d3'); // Razor venom-magenta edge shimmer
  const tmpColor = new THREE.Color();

  const positions = [];
  const colors = [];
  const indices = [];

  const worldZ = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const sideAxis = new THREE.Vector3();
  const depthAxis = new THREE.Vector3();

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    curve.getTangentAt(t, tangent).normalize();

    sideAxis.crossVectors(tangent, worldZ);
    if (sideAxis.lengthSq() < 0.001) sideAxis.set(1, 0, 0);
    else sideAxis.normalize();
    depthAxis.crossVectors(sideAxis, tangent).normalize();

    const w = widthFn(t) * (isAuraShell ? 1.32 : 1.0);
    const th = thicknessFn(t) * (isAuraShell ? 0.45 : 1.0);

    for (let j = 0; j < ringCount; j += 1) {
      const px = profile[j][0] * w;
      const pz = profile[j][1] * th;
      positions.push(
        pt.x + sideAxis.x * px + depthAxis.x * pz,
        pt.y + sideAxis.y * px + depthAxis.y * pz,
        pt.z + sideAxis.z * px + depthAxis.z * pz
      );

      // Keep the central spine dark obsidian-amethyst longer while cutting edges & tip glow venom crystal!
      if (t < 0.36) {
        tmpColor.lerpColors(cObsidian, cMidAmethyst, t / 0.36);
      } else if (t < 0.78) {
        tmpColor.lerpColors(cMidAmethyst, cVenomCrystal, (t - 0.36) / 0.42);
      } else {
        tmpColor.lerpColors(cVenomCrystal, cNeedleTip, (t - 0.78) / 0.22);
      }

      // Razor cutting edges glow translucent venom-purple; central keel stays glossy jet-black/deep-amethyst!
      if ((j === 0 || j === 3) && t > 0.16) {
        tmpColor.lerp(cCuttingEdge, Math.min(0.75, (t - 0.16) * 0.95));
      } else if ((j === 2 || j === 4) && t < 0.72) {
        tmpColor.lerp(cObsidian, 0.42 * (1 - t / 0.72));
      }

      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < ringCount; j += 1) {
      const nextJ = (j + 1) % ringCount;
      const a = i * ringCount + j;
      const b = (i + 1) * ringCount + j;
      const c = (i + 1) * ringCount + nextJ;
      const dIdx = i * ringCount + nextJ;
      indices.push(a, b, dIdx, b, c, dIdx);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function quatFromYTo(vec) {
  const up = new THREE.Vector3(0, 1, 0);
  const dir = vec.clone().normalize();
  return new THREE.Quaternion().setFromUnitVectors(up, dir);
}

/**
 * Builds ONE authentic Soul Land Tang San Eight Spider Lance (`八蛛矛`):
 *   - Continuous sculpted organic jet-black obsidian chitin femur (with smooth exoskeleton ribbing & swept chitin fins)
 *   - Sharp angular Man-Faced Demon Spider knee hood + towering needle-thin upward crystal knee spur
 *   - Ultra-sleek, razor-sharp double-edged obsidian-to-venom-amethyst spear blade (`矛刃`) + translucent crystal edge glow
 */
function buildAuthenticSpiderLance(cfg, mats) {
  const { side, tier, baseVec, kneeVec, tipVec, thickness = 1.0 } = cfg;

  const basePos = new THREE.Vector3(side * baseVec[0], baseVec[1], baseVec[2]);
  const kneePos = new THREE.Vector3(side * kneeVec[0], kneeVec[1], kneeVec[2]);
  const tipPos = new THREE.Vector3(side * tipVec[0], tipVec[1], tipVec[2]);

  const femurDelta = new THREE.Vector3().subVectors(kneePos, basePos);
  const femurLen = femurDelta.length();
  const femurQuat = quatFromYTo(femurDelta);

  const bladeDelta = new THREE.Vector3().subVectors(tipPos, kneePos);
  const bladeLen = bladeDelta.length();
  const bladeQuat = quatFromYTo(bladeDelta);

  const root = new THREE.Group();
  root.position.copy(basePos);

  const socket = new THREE.Mesh(new THREE.OctahedronGeometry(0.088 * thickness, 1), mats.obsidianChitin);
  root.add(socket);

  // === SEGMENT 1: ORGANIC SCULPTED OBSIDIAN-CHITIN FEMUR (base -> knee) ===
  const femurPivot = new THREE.Group();
  femurPivot.quaternion.copy(femurQuat);
  root.add(femurPivot);

  const femurCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.045, femurLen * 0.34, 0.04),
    new THREE.Vector3(side * 0.025, femurLen * 0.72, 0.06),
    new THREE.Vector3(0, femurLen, 0),
  ]);

  // Organic arachnid leg contour: slender waist near spine, muscular armored arch, sleek tapered flare into knee!
  const femurGeo = buildOrganicChitinGeo(
    femurCurve,
    24,
    (t) => {
      const baseW = 0.056 + 0.02 * Math.sin(t * Math.PI * 0.85) + 0.018 * Math.pow(t, 3);
      return baseW * thickness;
    },
    (t) => {
      const baseD = 0.05 + 0.014 * Math.sin(t * Math.PI * 0.85) + 0.014 * Math.pow(t, 3);
      return baseD * thickness;
    }
  );
  const femurMesh = new THREE.Mesh(femurGeo, mats.obsidianChitin);
  femurPivot.add(femurMesh);

  // Sleek recessed glowing venom-amethyst energy vein running strictly along the inner chitin fissure
  const veinGeo = new THREE.TubeGeometry(femurCurve, 20, 0.0068 * thickness, 5, false);
  const veinMesh = new THREE.Mesh(veinGeo, tier % 2 === 0 ? mats.venomVein : mats.silverBlueVein);
  veinMesh.position.z = 0.046 * thickness;
  femurPivot.add(veinMesh);

  // 2 Sleek Swept Obsidian-Crystal Dorsal Spines integrated organically along the femur arch
  [0.42, 0.72].forEach((t, fIdx) => {
    const fp = femurCurve.getPointAt(t);
    const finLen = (0.16 - fIdx * 0.02) * thickness;
    const finCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(fp.x, fp.y, fp.z),
      new THREE.Vector3(fp.x - side * 0.045 * thickness, fp.y + finLen * 0.55, fp.z + 0.03),
      new THREE.Vector3(fp.x - side * 0.09 * thickness, fp.y + finLen, fp.z + 0.05),
    ]);
    const finGeo = buildTangSanSpearGeo(
      finCurve,
      6,
      (u) => Math.max(0.002, 0.022 * (1 - u)) * thickness,
      (u) => Math.max(0.002, 0.014 * (1 - u)) * thickness
    );
    const finMesh = new THREE.Mesh(finGeo, mats.spearBlade);
    femurPivot.add(finMesh);
  });

  // === KNEE JOINT: RAZOR ARACHNID PATELLA HOOD + NEEDLE-SHARP SWEPT KNEE SPUR ===
  const kneeLocalQuat = femurQuat.clone().invert().multiply(bladeQuat);
  const kneePivot = new THREE.Group();
  kneePivot.position.set(0, femurLen, 0);
  kneePivot.quaternion.copy(kneeLocalQuat);
  femurPivot.add(kneePivot);

  // Sculpted sharp angular obsidian knee armor cowl
  const kneeCowl = new THREE.Mesh(new THREE.OctahedronGeometry(0.092 * thickness, 0), mats.obsidianArmor);
  kneeCowl.scale.set(0.76, 1.52, 0.72);
  kneePivot.add(kneeCowl);

  // Iconic Soul Land Man-Faced Demon Spider Swept Knee Spur (needle-sharp obsidian-amethyst spike!)
  const spurLen = (tier === 0 ? 0.32 : 0.38) * thickness;
  const spurCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0.02),
    new THREE.Vector3(-side * 0.05, -spurLen * 0.45, 0.06),
    new THREE.Vector3(-side * 0.1, -spurLen, 0.1),
  ]);
  const spurGeo = buildTangSanSpearGeo(
    spurCurve,
    12,
    (t) => Math.max(0.0018, 0.044 * Math.pow(1 - t, 1.18)) * thickness,
    (t) => Math.max(0.0018, 0.03 * Math.pow(1 - t, 1.12)) * thickness
  );
  const spurMesh = new THREE.Mesh(spurGeo, mats.spearBlade);
  kneePivot.add(spurMesh);

  // Small intense deep-amethyst crystal core tucked inside the armored knee hinge
  const kneeCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.032 * thickness, 0),
    tier === 0 ? mats.venomHotCore : mats.venomVein
  );
  kneeCore.position.set(0, 0.02 * thickness, 0.062 * thickness);
  kneeCore.scale.set(0.68, 1.45, 0.68);
  kneePivot.add(kneeCore);

  // === SEGMENT 2: ULTRA-SLEEK DOUBLE-EDGED TANG SAN SPEAR-LANCE BLADE (`矛刃`) ===
  // Unified lethal slender spear proportions across ALL 4 PAIRS (zero bulky flat paddles!)
  const bladeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.035, bladeLen * 0.32, 0.05),
    new THREE.Vector3(side * 0.02, bladeLen * 0.7, 0.08),
    new THREE.Vector3(-side * 0.025, bladeLen, 0.1),
  ]);

  const bladeWidthFn = (t) => {
    if (t < 0.16) return (0.056 + t * 0.2) * thickness;
    if (t < 0.3) return (0.088 - (t - 0.16) * 0.06) * thickness;
    return Math.max(0.0016, 0.08 * Math.pow(1 - (t - 0.3) / 0.7, 1.2)) * thickness;
  };
  const bladeThickFn = (t) => Math.max(0.0016, 0.046 * Math.pow(1 - t, 0.94)) * thickness;

  const bladeGeo = buildTangSanSpearGeo(bladeCurve, 28, bladeWidthFn, bladeThickFn, false);
  const bladeMesh = new THREE.Mesh(bladeGeo, mats.spearBlade);
  kneePivot.add(bladeMesh);

  // Delicate translucent venom-violet energy aura fin strictly hugging the razor spear edge!
  const auraGeo = buildTangSanSpearGeo(bladeCurve, 22, bladeWidthFn, bladeThickFn, true);
  const auraMesh = new THREE.Mesh(
    auraGeo,
    tier === 1 || tier === 2 ? mats.bladeAuraViolet : mats.bladeAuraSilverViolet
  );
  kneePivot.add(auraMesh);

  // 2 Razor-Thin Backward-Swept Crystal Serration Barbs along upper inner blade belly
  [0.24, 0.44].forEach((t, bIdx) => {
    const bp = bladeCurve.getPointAt(t);
    const toothLen = (0.145 - bIdx * 0.028) * thickness;
    const toothCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bp.x, bp.y, bp.z),
      new THREE.Vector3(bp.x - side * 0.05 * thickness, bp.y - toothLen * 0.5, bp.z + 0.02),
      new THREE.Vector3(bp.x - side * 0.085 * thickness, bp.y - toothLen, bp.z + 0.03),
    ]);
    const toothGeo = buildTangSanSpearGeo(
      toothCurve,
      6,
      (u) => Math.max(0.0018, 0.02 * (1 - u)) * thickness,
      (u) => Math.max(0.0018, 0.012 * (1 - u)) * thickness
    );
    const toothMesh = new THREE.Mesh(toothGeo, mats.spearBlade);
    kneePivot.add(toothMesh);
  });

  // Blazing razor needle point glint
  const tipLocal = bladeCurve.getPointAt(1);
  const tipGlint = new THREE.Mesh(new THREE.OctahedronGeometry(0.018 * thickness, 0), mats.venomHotCore);
  tipGlint.position.copy(tipLocal);
  tipGlint.scale.set(0.6, 2.0, 0.6);
  kneePivot.add(tipGlint);

  return {
    root,
    femurPivot,
    kneePivot,
    side,
    tier,
    baseFemurQuat: femurQuat.clone(),
    baseKneeQuat: kneeLocalQuat.clone(),
  };
}

/**
 * CyberSpider3DAura — Authentic 3D PBR Tang San Eight Spider Lances (`八蛛矛` / Soul Land)
 * Cascading 4-pair sculpted glossy jet-black iridescent obsidian chitin exoskeleton legs
 * with razor Man-Faced Demon Spider knees and double-edged venom-amethyst crystal spear blades
 * bursting dramatically OUTSIDE the top, left & right edges of DY VUTHY's portrait card!
 */
export default function CyberSpider3DAura() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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

    // Strict DPR = 1 for silky laptop FPS alongside existing 3D solar/heart canvases
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Low-glare dark HDR reflections so jet-black chitin stays deep obsidian with crisp violet/blue rim speculars
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.36;

    const camera = new THREE.PerspectiveCamera(42, 0.92, 0.1, 40);
    camera.position.set(0, 0.14, 6.2);

    // High-Contrast Soul Land Rim Lighting (Deep Venom Violet + Blue Silver Emperor Cyan + Dark Crimson Core!)
    const ambient = new THREE.AmbientLight('#140626', 0.68);
    scene.add(ambient);

    const violetRimLeft = new THREE.PointLight('#c084fc', 14.5, 16, 1.3);
    violetRimLeft.position.set(-3.3, 1.9, 2.9);
    scene.add(violetRimLeft);

    const blueSilverRimRight = new THREE.PointLight('#60a5fa', 12.0, 16, 1.3);
    blueSilverRimRight.position.set(3.3, 1.7, 2.9);
    scene.add(blueSilverRimRight);

    const crownHighlight = new THREE.PointLight('#d946ef', 9.0, 13, 1.45);
    crownHighlight.position.set(0, 3.8, 2.0);
    scene.add(crownHighlight);

    const crimsonUnderRim = new THREE.PointLight('#9f1239', 6.5, 11, 1.5);
    crimsonUnderRim.position.set(0, -1.8, 1.4);
    scene.add(crimsonUnderRim);

    // Authentic Soul Land Materials: Glossy Jet-Black Iridescent Chitin + Translucent Venom-Amethyst Crystal!
    const mats = {
      obsidianChitin: new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        color: '#ffffff',
        emissive: '#180530',
        emissiveIntensity: 0.36,
        metalness: 0.72,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        iridescence: 0.78,
        iridescenceIOR: 1.5,
        iridescenceThicknessRange: [190, 440],
      }),
      obsidianArmor: new THREE.MeshPhysicalMaterial({
        color: '#0e051d',
        emissive: '#220845',
        emissiveIntensity: 0.42,
        metalness: 0.8,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        iridescence: 0.85,
        iridescenceIOR: 1.55,
        iridescenceThicknessRange: [220, 460],
      }),
      spearBlade: new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        color: '#ffffff',
        emissive: '#4c1d95',
        emissiveIntensity: 0.54,
        metalness: 0.76,
        roughness: 0.13,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        iridescence: 0.7,
        iridescenceIOR: 1.5,
      }),
      bladeAuraViolet: new THREE.MeshBasicMaterial({
        color: '#a855f7',
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      bladeAuraSilverViolet: new THREE.MeshBasicMaterial({
        color: '#9333ea',
        transparent: true,
        opacity: 0.23,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      venomVein: new THREE.MeshStandardMaterial({
        color: '#e879f9',
        emissive: '#9333ea',
        emissiveIntensity: 2.2,
        roughness: 0.15,
      }),
      silverBlueVein: new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        emissive: '#38bdf8',
        emissiveIntensity: 2.0,
        roughness: 0.15,
      }),
      venomHotCore: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#d946ef',
        emissiveIntensity: 2.9,
        roughness: 0.08,
      }),
    };

    const masterGroup = new THREE.Group();
    masterGroup.position.y = -0.32;
    scene.add(masterGroup);

    // =========================================================================
    // 1. ALL EIGHT AUTHENTIC TANG SAN SPIDER LANCES (`八蛛矛` — 4 LEFT + 4 RIGHT)
    // Unified, majestic cascading 4-tier Man-Faced Demon Spider silhouette:
    // - Pair 0 rises HIGH ABOVE the top border (+35px) with towering knee spur & sweeping outer crown spear!
    // - Pairs 1, 2, 3 cascade symmetrically down both flanks, every razor spear piercing +48px..+55px OUTSIDE the card!
    // =========================================================================
    const lanceDefs = [
      // Pair 0 (Towering Crown Sovereign Spears): high demon-spider knee ABOVE top border (clear of heading!) -> razor spear slashes OUT & DOWN!
      {
        baseVec: [0.18, 0.42, -0.78],
        kneeVec: [1.08, 2.3, -0.34],
        tipVec: [1.66, 1.38, 0.2],
        thickness: 1.04,
      },
      // Pair 1 (Upper Predatory Spears): sharp arachnid knee beside upper frame -> razor spear slashes OUT & DOWN!
      {
        baseVec: [0.24, 0.16, -0.72],
        kneeVec: [1.28, 1.44, -0.3],
        tipVec: [1.68, 0.42, 0.23],
        thickness: 1.0,
      },
      // Pair 2 (Mid-Strike Combat Spears): sharp shoulder-level knee -> deadly spear thrusts OUT & DOWN!
      {
        baseVec: [0.28, -0.14, -0.66],
        kneeVec: [1.3, 0.48, -0.26],
        tipVec: [1.67, -0.58, 0.24],
        thickness: 0.96,
      },
      // Pair 3 (Lower Guard Spears): lower-back arachnid knee -> razor needle spear drives DOWN & OUTWARD!
      {
        baseVec: [0.3, -0.48, -0.6],
        kneeVec: [1.24, -0.46, -0.24],
        tipVec: [1.62, -1.6, 0.2],
        thickness: 0.91,
      },
    ];

    const lances = [];
    lanceDefs.forEach((def, tier) => {
      [-1, 1].forEach((side) => {
        const lance = buildAuthenticSpiderLance({ side, tier, ...def }, mats);
        masterGroup.add(lance.root);
        lances.push(lance);
      });
    });

    // =========================================================================
    // 2. SUBTLE DARK-CINEMATIC SPIRIT PRESSURE HALO (Clean, Never Cluttered!)
    // =========================================================================
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 0.24, -1.65);

    const haloRings = [
      { r: 1.18, tube: 0.007, color: '#9333ea', opacity: 0.24, tiltX: 0.24, tiltY: 0.14, speed: 0.34 },
      { r: 1.38, tube: 0.005, color: '#e11d48', opacity: 0.18, tiltX: -0.2, tiltY: -0.12, speed: -0.28 },
    ].map((def, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: def.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(def.r, def.tube, 8, 64), mat);
      mesh.rotation.set(def.tiltX, def.tiltY, 0);
      haloGroup.add(mesh);
      return { mesh, speed: def.speed, phase: idx * 2.1 };
    });
    masterGroup.add(haloGroup);

    // =========================================================================
    // 3. FINE ASCENDING VENOM-VIOLET & BLUE-SILVER SPIRIT EMBERS (`魂力`)
    // =========================================================================
    const pCount = 72;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pVel = new Float32Array(pCount);
    const colViolet = new THREE.Color('#c084fc');
    const colMagenta = new THREE.Color('#d946ef');
    const colSilverBlue = new THREE.Color('#38bdf8');

    for (let i = 0; i < pCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      pPos[i * 3] = side * (0.35 + Math.random() * 1.65);
      pPos[i * 3 + 1] = -2.1 + Math.random() * 4.7;
      pPos[i * 3 + 2] = -1.4 + Math.random() * 1.8;
      pVel[i] = 0.008 + Math.random() * 0.013;
      const col = i % 3 === 0 ? colViolet : i % 3 === 1 ? colMagenta : colSilverBlue;
      pCol[i * 3] = col.r;
      pCol[i * 3 + 1] = col.g;
      pCol[i * 3 + 2] = col.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.042,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spiritParticles = new THREE.Points(pGeo, pMat);
    masterGroup.add(spiritParticles);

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

    const pointer = { tx: 0, ty: 0, x: 0, y: 0, hovered: false, flare: 0 };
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

    const deltaQuatFemur = new THREE.Quaternion();
    const deltaQuatKnee = new THREE.Quaternion();
    const deltaEuler = new THREE.Euler();

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;
      if (now - lastFrameAt < 33) return;
      const dt = Math.min(0.06, lastFrameAt ? (now - lastFrameAt) / 1000 : 0.033);
      lastFrameAt = now;

      const heartOverdrive = Boolean(aboutEl?.classList.contains('is-heart-overdrive'));
      const activeBoost = pointer.hovered || heartOverdrive;
      const speedMult = activeBoost ? 1.55 : 1.0;
      elapsed += dt * (prefersReduced ? 0.15 : speedMult);

      pointer.x += (pointer.tx - pointer.x) * 0.1;
      pointer.y += (pointer.ty - pointer.y) * 0.1;
      const targetFlare = activeBoost ? 1 : 0;
      pointer.flare += (targetFlare - pointer.flare) * 0.12;

      const spiritPulse = Math.pow(Math.max(0, Math.sin(elapsed * 3.4)), 3);
      mats.venomVein.emissiveIntensity = 1.9 + spiritPulse * 1.4 + pointer.flare * 0.9;
      mats.silverBlueVein.emissiveIntensity = 1.7 + spiritPulse * 1.1 + pointer.flare * 0.7;
      mats.spearBlade.emissiveIntensity = 0.48 + spiritPulse * 0.25 + pointer.flare * 0.24;
      mats.bladeAuraViolet.opacity = 0.21 + spiritPulse * 0.14 + pointer.flare * 0.12;
      mats.bladeAuraSilverViolet.opacity = 0.19 + spiritPulse * 0.12 + pointer.flare * 0.1;

      // 1) Organic Predatory Arachnid Sway & Combat Thrust Animation around Real 3D Joints!
      lances.forEach((l) => {
        const phase = elapsed * 2.0 - l.tier * 0.65 + (l.side > 0 ? 0.4 : 0);
        const wave = Math.sin(phase);
        const subWave = Math.cos(phase * 1.3);

        deltaEuler.set(
          subWave * 0.028 + pointer.flare * 0.04,
          l.side * (wave * 0.045) + pointer.x * 0.1,
          -l.side * (wave * 0.038 + pointer.flare * 0.03)
        );
        deltaQuatFemur.setFromEuler(deltaEuler);
        l.femurPivot.quaternion.copy(l.baseFemurQuat).multiply(deltaQuatFemur);

        deltaEuler.set(
          subWave * 0.045 + pointer.flare * 0.06,
          0,
          l.side * (subWave * 0.055 - pointer.flare * 0.042)
        );
        deltaQuatKnee.setFromEuler(deltaEuler);
        l.kneePivot.quaternion.copy(l.baseKneeQuat).multiply(deltaQuatKnee);
      });

      masterGroup.rotation.y = pointer.x * 0.12;
      masterGroup.rotation.x = -pointer.y * 0.06;

      haloRings.forEach((hr) => {
        hr.mesh.rotation.z = elapsed * hr.speed;
      });

      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i += 1) {
        let py = posAttr.getY(i) + pVel[i] * (1 + pointer.flare * 1.1);
        if (py > 2.7) py = -2.1;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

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
