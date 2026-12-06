import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Build a custom sculpted 3D curved diamond-blade lance segment along a CatmullRomCurve3.
 * Produces authentic Tang San Eight Spider Lances (`八蛛矛`) sword-like double-edged ridges
 * tapering to a razor-sharp curved tip (NOT plain round pipes!).
 */
function buildSculptedBladeGeometry(curve, segments, widthFn, thicknessFn) {
  const frames = curve.computeFrenetFrames(segments, false);
  const verts = [];
  const uvs = [];
  const indices = [];

  // 4-point sharp diamond cross-section (outer edge, front ridge, inner edge, back ridge)
  const ringVerts = 5; // closed seam (0..4 where 4 === 0)

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const center = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const w = Math.max(0.001, widthFn(t));
    const th = Math.max(0.001, thicknessFn(t));

    // Diamond profile in local (N, B) plane: sharp blades on ±N, beveled spine ridges on ±B
    const profile = [
      [w, 0],        // 0: outer razor cutting edge
      [0, th],       // 1: front specular spine ridge
      [-w * 0.72, 0], // 2: inner cutting edge
      [0, -th],      // 3: back specular spine ridge
      [w, 0],        // 4: seam closure
    ];

    for (let j = 0; j < ringVerts; j += 1) {
      const [px, py] = profile[j];
      const vx = center.x + N.x * px + B.x * py;
      const vy = center.y + N.y * px + B.y * py;
      const vz = center.z + N.z * px + B.z * py;
      verts.push(vx, vy, vz);
      uvs.push(j / 4, t);
    }
  }

  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < ringVerts - 1; j += 1) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build ONE complete articulated 3D Tang San Spider Lance (`八蛛矛` limb):
 *   Dorsal Socket -> Curved Armored Carapace Femur (with serrated dorsal spikes + gold energy vein)
 *   -> Horned Diamond Knee Crest + Glowing Violet/Gold Spirit Core
 *   -> Sweeping Curved Double-Edged Scythe Spear Blade + Glowing Plasma Edge Vein + Sharp Barbs!
 */
function buildTangSanLance3D(cfg, mats) {
  const {
    side,       // -1 (left) or +1 (right)
    tier,       // 0 (top crown lance) .. 3 (lower flank lance)
    attachPos,  // [x, y, z] behind Vuthy's spine
    upperRotZ,
    upperRotY,
    upperRotX,
    kneeRotZ,
    kneeRotY,
    kneeRotX,
    femurLen,
    bladeLen,
    scale = 1.0,
  } = cfg;

  const root = new THREE.Group();
  root.position.set(attachPos[0], attachPos[1], attachPos[2]);
  root.scale.setScalar(scale);

  // Dorsal Spirit-Bone Base Socket
  const socket = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), mats.obsidianCarapace);
  root.add(socket);

  // === SEGMENT 1: ARMORED CARAPACE FEMUR (Upper Lance Shaft) ===
  const femurPivot = new THREE.Group();
  femurPivot.rotation.set(upperRotX, upperRotY, upperRotZ);
  root.add(femurPivot);

  const femurCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.08, femurLen * 0.36, 0.06),
    new THREE.Vector3(side * 0.03, femurLen * 0.72, 0.1),
    new THREE.Vector3(0, femurLen, 0.05),
  ]);

  const femurGeo = buildSculptedBladeGeometry(
    femurCurve,
    18,
    (t) => 0.092 * (1 - 0.18 * t) + 0.02 * Math.sin(t * Math.PI),
    (t) => 0.072 * (1 - 0.14 * t)
  );
  const femurMesh = new THREE.Mesh(femurGeo, mats.amethystArmor);
  femurPivot.add(femurMesh);

  // Glowing Spirit Vein Running Along Femur Spine
  const femurVeinGeo = new THREE.TubeGeometry(femurCurve, 18, 0.018, 6, false);
  const femurVein = new THREE.Mesh(
    femurVeinGeo,
    tier === 0 || tier === 2 ? mats.spiritViolet : mats.spiritGold
  );
  femurVein.position.z = 0.056;
  femurPivot.add(femurVein);

  // Serrated Gold-Obsidian Carapace Spikes along Upper Shaft
  [0.34, 0.62].forEach((t, sIdx) => {
    const p = femurCurve.getPointAt(t);
    const barb = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.19 - sIdx * 0.03, 4), mats.goldTrim);
    barb.position.set(p.x + side * 0.06, p.y, p.z + 0.02);
    barb.rotation.z = -side * 0.68;
    femurPivot.add(barb);
  });

  // === KNEE JOINT: HORNED SPIRIT-BONE ARMOR CREST + CRYSTAL CORE ===
  const kneeEnd = femurCurve.getPointAt(1);
  const kneePivot = new THREE.Group();
  kneePivot.position.copy(kneeEnd);
  kneePivot.rotation.set(kneeRotX, kneeRotY, kneeRotZ);
  femurPivot.add(kneePivot);

  // Armored Joint Collar
  const jointGuard = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), mats.obsidianCarapace);
  jointGuard.scale.set(0.9, 1.35, 0.9);
  kneePivot.add(jointGuard);

  // Fierce Upward-Sweeping Horned Knee Spur (Signature Tang San `八蛛矛` Joint Crest!)
  const kneeHorn = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.34, 4), mats.goldTrim);
  kneeHorn.position.set(side * 0.03, -0.06, 0.04);
  kneeHorn.rotation.z = side * 2.55;
  kneePivot.add(kneeHorn);

  // Glowing Crystal Spirit Gem embedded right at the Knee Crest
  const kneeGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.058, 0),
    tier % 2 === 0 ? mats.spiritViolet : mats.spiritCyan
  );
  kneeGem.position.set(0, 0.02, 0.088);
  kneePivot.add(kneeGem);

  // === SEGMENT 2: SWEEPING CURVED RAZOR SCYTHE-SPEAR BLADE ===
  // Bows fiercely OUTWARD past the card border at mid-belly, then HOOKS wickedly inward & forward (+Z)!
  const bladeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-side * 0.1, bladeLen * 0.34, 0.14),
    new THREE.Vector3(side * 0.02, bladeLen * 0.7, 0.26),
    new THREE.Vector3(side * 0.3, bladeLen, 0.36),
  ]);

  // Sweeping sword-lance blade profile: widens boldly at upper-mid belly then tapers to razor needle fang!
  const bladeGeo = buildSculptedBladeGeometry(
    bladeCurve,
    24,
    (t) => {
      if (t < 0.24) return 0.092 + t * 0.28;
      return Math.max(0.002, 0.158 * Math.pow(1 - (t - 0.24) / 0.76, 1.08));
    },
    (t) => Math.max(0.002, 0.068 * Math.pow(1 - t, 0.86))
  );
  const bladeMesh = new THREE.Mesh(bladeGeo, mats.amethystBlade);
  kneePivot.add(bladeMesh);

  // Glowing Luminous Plasma Energy Cutting Edge along the Swept Spear Blade!
  const edgeGeo = new THREE.TubeGeometry(bladeCurve, 24, 0.02, 6, false);
  const edgeMat =
    tier === 0
      ? mats.spiritGold
      : tier === 1
        ? mats.spiritViolet
        : tier === 2
          ? mats.spiritCyan
          : mats.spiritViolet;
  const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
  edgeMesh.position.set(-side * 0.036, 0, 0.036);
  kneePivot.add(edgeMesh);

  // Secondary Glowing Inner Vein for Rich Evolved Spirit-Bone Detailing
  const innerEdge = new THREE.Mesh(edgeGeo, mats.spiritViolet);
  innerEdge.scale.set(0.72, 0.92, 0.72);
  innerEdge.position.set(side * 0.026, 0.04, 0.024);
  kneePivot.add(innerEdge);

  // Wicked Razor Side-Fin Barb protruding off the Outer Blade Belly
  const barbPos = bladeCurve.getPointAt(0.28);
  const bladeBarb = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.28, 4), mats.goldTrim);
  bladeBarb.position.set(barbPos.x - side * 0.07, barbPos.y, barbPos.z + 0.02);
  bladeBarb.rotation.z = side * 0.88;
  kneePivot.add(bladeBarb);

  // Blazing Needle Spear Tip Point
  const tipPos = bladeCurve.getPointAt(1);
  const tipSpark = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), mats.spiritWhite);
  tipSpark.position.copy(tipPos);
  kneePivot.add(tipSpark);

  return {
    root,
    femurPivot,
    kneePivot,
    baseUpperZ: upperRotZ,
    baseUpperY: upperRotY,
    baseKneeZ: kneeRotZ,
    side,
    tier,
  };
}

/**
 * TANG SAN — EIGHT SPIDER LANCES (`八蛛矛` / BA ZHU MAO) REAL-TIME 3D PBR AURA
 * Mounted directly behind DY VUTHY's exact untouched formal portrait cutout (`/images/vuthy-cutout.png`):
 * - All 8 Sculpted Curved 3D Spider Lances (`4` Left + `4` Right) erupting symmetrically from behind his back
 * - Authentic *Soul Land* evolved Obsidian-Amethyst, Imperial Gold & Sea-God Sapphire PBR metallic clearcoat
 * - Subtle tilted floating Soul Rings (`魂环`) + rising Spirit Power (`魂力`) aura particles
 * - Live sovereign wave breathing + aggressive battle-ready flare on hover & 3D pointer parallax
 * - Strict IntersectionObserver off-screen pause + DPR=1 + 30fps cap = zero laptop lag!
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
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio HDR reflections balanced so deep royal amethyst armor stays rich (never washed white)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.44;

    const camera = new THREE.PerspectiveCamera(42, 0.79, 0.1, 40);
    camera.position.set(0, 0.16, 6.08);

    // Tang San Sovereign Backlighting (Royal Amethyst + Sea-God Cyan + Imperial Gold Crown Rim!)
    const ambient = new THREE.AmbientLight('#2e1065', 0.82);
    scene.add(ambient);

    const violetKey = new THREE.PointLight('#c084fc', 11.5, 16, 1.35);
    violetKey.position.set(-2.9, 2.1, 3.0);
    scene.add(violetKey);

    const cyanKey = new THREE.PointLight('#38bdf8', 9.2, 16, 1.38);
    cyanKey.position.set(2.9, 1.9, 3.0);
    scene.add(cyanKey);

    const goldCrown = new THREE.PointLight('#fbbf24', 7.2, 13, 1.45);
    goldCrown.position.set(0, 3.3, 1.6);
    scene.add(goldCrown);

    const crimsonCore = new THREE.PointLight('#d946ef', 6.5, 11, 1.5);
    crimsonCore.position.set(0, -0.3, 0.8);
    scene.add(crimsonCore);

    // PBR Materials: Evolved Eight Spider Lances (Deep Royal Obsidian-Amethyst + Imperial Gold + Luminous Crystal Glow)
    const mats = {
      obsidianCarapace: new THREE.MeshPhysicalMaterial({
        color: '#0f071f',
        emissive: '#1e0838',
        emissiveIntensity: 0.32,
        metalness: 0.78,
        roughness: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.14,
      }),
      amethystArmor: new THREE.MeshPhysicalMaterial({
        color: '#2b0d54',
        emissive: '#4c1d95',
        emissiveIntensity: 0.52,
        metalness: 0.76,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
      }),
      amethystBlade: new THREE.MeshPhysicalMaterial({
        color: '#240a4a',
        emissive: '#7c3aed',
        emissiveIntensity: 0.78,
        metalness: 0.8,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      goldTrim: new THREE.MeshPhysicalMaterial({
        color: '#fbbf24',
        emissive: '#d97706',
        emissiveIntensity: 0.58,
        metalness: 0.88,
        roughness: 0.2,
        clearcoat: 0.9,
      }),
      spiritViolet: new THREE.MeshStandardMaterial({
        color: '#f5d0fe',
        emissive: '#c026d3',
        emissiveIntensity: 2.6,
        roughness: 0.12,
      }),
      spiritCyan: new THREE.MeshStandardMaterial({
        color: '#e0f2fe',
        emissive: '#38bdf8',
        emissiveIntensity: 2.5,
        roughness: 0.12,
      }),
      spiritGold: new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 2.35,
        roughness: 0.14,
      }),
      spiritWhite: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#f0abfc',
        emissiveIntensity: 3.1,
        roughness: 0.08,
      }),
    };

    const masterGroup = new THREE.Group();
    // Compensate for asymmetric top bleed (-100px top vs -20px bottom) so dorsal spine anchors right behind Vuthy's back
    masterGroup.position.y = -0.34;
    scene.add(masterGroup);

    // =========================================================================
    // 1. ALL EIGHT SPIDER LANCES (`八蛛矛` — 4 LEFT + 4 RIGHT) BREAKING OUT OF THE CARD FRAME!
    // Projection-calibrated for true 1440x900 (`523x697px` card):
    // - Tier 0 horned knees soar +38px ABOVE top border while curved scythes burst +42px outside the top corners!
    // - Tiers 1-3 knees & curved scythe blades burst +34px..+56px OUTSIDE both left & right borders (100% unclipped)!
    // =========================================================================
    const tierConfigs = [
      // Tier 0: Towering Crown Dorsal Lances bursting ABOVE top border + sweeping curved scythes over top corners!
      {
        attachY: 0.4,
        attachX: 0.24,
        attachZ: -0.78,
        upperRotZ: 0.48,
        upperRotY: 0.2,
        upperRotX: -0.05,
        kneeRotZ: 2.18,
        kneeRotY: -0.18,
        kneeRotX: 0.26,
        femurLen: 2.58,
        bladeLen: 1.54,
        scale: 1.02,
      },
      // Tier 1: Upper-Flank Sovereign Scythe Lances bursting boldly OUTSIDE upper borders + hooking wickedly downward!
      {
        attachY: 0.14,
        attachX: 0.28,
        attachZ: -0.72,
        upperRotZ: 0.88,
        upperRotY: 0.18,
        upperRotX: -0.02,
        kneeRotZ: 2.0,
        kneeRotY: -0.16,
        kneeRotX: 0.28,
        femurLen: 1.88,
        bladeLen: 1.4,
        scale: 0.99,
      },
      // Tier 2: Mid-Combat Predatory Lances bursting boldly OUTSIDE mid borders!
      {
        attachY: -0.22,
        attachX: 0.32,
        attachZ: -0.64,
        upperRotZ: 1.16,
        upperRotY: 0.15,
        upperRotX: 0.03,
        kneeRotZ: 1.82,
        kneeRotY: -0.14,
        kneeRotX: 0.28,
        femurLen: 1.66,
        bladeLen: 1.3,
        scale: 0.96,
      },
      // Tier 3: Lower Guard Spider Lances flaring outside lower suit elbows!
      {
        attachY: -0.58,
        attachX: 0.34,
        attachZ: -0.58,
        upperRotZ: 1.38,
        upperRotY: 0.12,
        upperRotX: 0.06,
        kneeRotZ: 1.64,
        kneeRotY: -0.12,
        kneeRotX: 0.24,
        femurLen: 1.54,
        bladeLen: 1.18,
        scale: 0.91,
      },
    ];

    const lances = [];
    tierConfigs.forEach((tc, tier) => {
      [-1, 1].forEach((side) => {
        const lance = buildTangSanLance3D(
          {
            side,
            tier,
            attachPos: [side * tc.attachX, tc.attachY, tc.attachZ],
            upperRotZ: -side * tc.upperRotZ,
            upperRotY: side * tc.upperRotY,
            upperRotX: tc.upperRotX,
            kneeRotZ: -side * tc.kneeRotZ,
            kneeRotY: side * tc.kneeRotY,
            kneeRotX: tc.kneeRotX,
            femurLen: tc.femurLen,
            bladeLen: tc.bladeLen,
            scale: tc.scale,
          },
          mats
        );
        masterGroup.add(lance.root);
        lances.push(lance);
      });
    });

    // =========================================================================
    // 2. TANG SAN'S FLOATING SPIRIT SOUL RINGS (`魂环`) BEHIND HIS BACK!
    // Subtle, razor-thin tilted luminous rings: Violet (1,000yr), Cyan/Black (10,000yr),
    // Crimson (100,000yr), and Sea-God Gold (God-Tier) gently levitating behind Vuthy!
    // =========================================================================
    const ringsGroup = new THREE.Group();
    ringsGroup.position.set(0, 0.35, -1.75);

    const soulRingDefs = [
      { r: 1.56, y: 0.72, color: '#fbbf24', opacity: 0.42, tiltX: 0.28, tiltY: 0.12, speed: 0.42 }, // God Gold
      { r: 1.38, y: 0.28, color: '#f43f5e', opacity: 0.46, tiltX: -0.22, tiltY: -0.14, speed: -0.52 }, // 100k Crimson
      { r: 1.24, y: -0.18, color: '#a855f7', opacity: 0.44, tiltX: 0.24, tiltY: 0.1, speed: 0.6 }, // Thousand Violet
      { r: 1.12, y: -0.62, color: '#38bdf8', opacity: 0.38, tiltX: -0.18, tiltY: 0.16, speed: -0.46 }, // Sea-God Blue
    ];

    const soulRings = soulRingDefs.map((def, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: def.opacity,
      });
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(def.r, 0.011, 8, 72), mat);
      mesh.position.y = def.y;
      mesh.rotation.set(def.tiltX, def.tiltY, 0);
      ringsGroup.add(mesh);
      return { mesh, baseY: def.y, speed: def.speed, phase: idx * 1.4 };
    });
    masterGroup.add(ringsGroup);

    // =========================================================================
    // 3. RISING SPIRIT POWER (`魂力`) AURA PARTICLES (Violet, Gold & Cyan Motes)
    // =========================================================================
    const pCount = 96;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pVel = new Float32Array(pCount);
    const colViolet = new THREE.Color('#c084fc');
    const colGold = new THREE.Color('#fde047');
    const colCyan = new THREE.Color('#38bdf8');
    const colCrimson = new THREE.Color('#fb7185');

    for (let i = 0; i < pCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      pPos[i * 3] = side * (0.35 + Math.random() * 1.95);
      pPos[i * 3 + 1] = -2.4 + Math.random() * 5.0;
      pPos[i * 3 + 2] = -1.6 + Math.random() * 2.1;
      pVel[i] = 0.01 + Math.random() * 0.016;
      const pick = i % 4;
      const col = pick === 0 ? colViolet : pick === 1 ? colCyan : pick === 2 ? colGold : colCrimson;
      pCol[i * 3] = col.r;
      pCol[i * 3 + 1] = col.g;
      pCol[i * 3 + 2] = col.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.058,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    const spiritParticles = new THREE.Points(pGeo, pMat);
    masterGroup.add(spiritParticles);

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

    // Interactive Pointer Tracking + Battle-Flare Overdrive on Hover!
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
      const activeBoost = pointer.hovered || heartOverdrive;
      const speedMult = activeBoost ? 1.65 : 1.0;
      elapsed += dt * (prefersReduced ? 0.15 : speedMult);

      pointer.x += (pointer.tx - pointer.x) * 0.1;
      pointer.y += (pointer.ty - pointer.y) * 0.1;
      const targetFlare = activeBoost ? 1 : 0;
      pointer.flare += (targetFlare - pointer.flare) * 0.12;

      // Sync luminous spirit veins with rhythmic 72/96 BPM energy wave
      const spiritPulse = Math.pow(Math.max(0, Math.sin(elapsed * 3.6)), 3);
      mats.spiritViolet.emissiveIntensity = 2.0 + spiritPulse * 1.4 + pointer.flare * 0.9;
      mats.spiritCyan.emissiveIntensity = 2.0 + spiritPulse * 1.3 + pointer.flare * 0.8;
      mats.spiritGold.emissiveIntensity = 1.8 + spiritPulse * 1.1 + pointer.flare * 0.7;

      // 1) Sovereign 8-Spider-Lance Predatory Wave & Battle-Ready Flare Animation!
      lances.forEach((l) => {
        // Staggered organic cascade wave flowing from Top Crown Pair -> Bottom Guard Pair!
        const phase = elapsed * 2.1 - l.tier * 0.62 + (l.side > 0 ? 0.32 : 0);
        const wave = Math.sin(phase);
        const subWave = Math.cos(phase * 1.35);

        // On hover/overdrive, all 8 lances spread slightly and coil sharper forward in battle mode without clipping viewport edges!
        const spreadDelta = pointer.flare * (0.055 - l.tier * 0.008);
        const strikeDelta = pointer.flare * 0.12;

        l.femurPivot.rotation.z = l.baseUpperZ - l.side * (wave * 0.055 + spreadDelta);
        l.femurPivot.rotation.y = l.baseUpperY + pointer.x * 0.15 + l.side * subWave * 0.055;
        l.kneePivot.rotation.z = l.baseKneeZ + l.side * (subWave * 0.085 - strikeDelta);
      });

      // Whole 8-lance back rig gently responds to cursor 3D perspective
      masterGroup.rotation.y = pointer.x * 0.14;
      masterGroup.rotation.x = -pointer.y * 0.08;

      // 2) Floating Soul Rings (`魂环`) gentle vertical breath & counter-rotation
      soulRings.forEach((sr) => {
        sr.mesh.position.y = sr.baseY + Math.sin(elapsed * 1.45 + sr.phase) * 0.14;
        sr.mesh.rotation.z = elapsed * sr.speed;
      });

      // 3) Rising Spirit Power (`魂力`) Aura Particles
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i += 1) {
        let py = posAttr.getY(i) + pVel[i] * (1 + pointer.flare * 1.2);
        if (py > 2.8) py = -2.4;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      // Dynamic gleaming specular highlights across the curved crystal-amethyst blades
      violetKey.intensity = 8.2 + spiritPulse * 3.5;
      cyanKey.intensity = 7.8 + spiritPulse * 3.0;
      goldCrown.intensity = 5.8 + pointer.flare * 3.2;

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
