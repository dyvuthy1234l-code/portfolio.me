import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const HERO_PLANET_CONFIGS = {
  earth: {
    name: 'Earth',
    texture: '/textures/earth.jpg',
    clouds: '/textures/earth-clouds.jpg',
    radius: 2.08,
    tilt: 0.409, // 23.4 deg
    spinSpeed: 0.08,
    startLon: -1.75, // Orient toward Asia / Cambodia / Indo-Pacific
    atmoColor: 0x38bdf8,
    haloColor: 0x2563eb,
    atmoIntensity: 1.05,
    roughness: 0.62,
    metalness: 0.08,
    hasMoon: true,
    hasRings: false,
  },
  mars: {
    name: 'Mars',
    texture: '/textures/mars.jpg',
    clouds: null,
    radius: 1.92,
    tilt: 0.439, // 25.2 deg
    spinSpeed: 0.09,
    startLon: -0.6,
    atmoColor: 0xf97316,
    haloColor: 0xea580c,
    atmoIntensity: 0.65,
    roughness: 0.88,
    metalness: 0.02,
    hasMoon: false,
    hasRings: false,
  },
  saturn: {
    name: 'Saturn',
    texture: '/textures/saturn.jpg',
    clouds: null,
    radius: 1.65,
    tilt: 0.466, // 26.7 deg
    spinSpeed: 0.11,
    startLon: 0.0,
    atmoColor: 0xfde68a,
    haloColor: 0xd97706,
    atmoIntensity: 0.55,
    roughness: 0.88,
    metalness: 0.01,
    hasMoon: false,
    hasRings: true,
  },
  jupiter: {
    name: 'Jupiter',
    texture: '/textures/jupiter.jpg',
    clouds: null,
    radius: 2.15,
    tilt: 0.055, // 3.1 deg
    spinSpeed: 0.12,
    startLon: -1.1, // Showcase Great Red Spot
    atmoColor: 0xfdba74,
    haloColor: 0xd97706,
    atmoIntensity: 0.42,
    roughness: 0.9,
    metalness: 0.01,
    hasMoon: true,
    hasRings: false,
  },
  neptune: {
    name: 'Neptune',
    texture: '/textures/neptune.jpg',
    clouds: null,
    radius: 1.98,
    tilt: 0.494, // 28.3 deg
    spinSpeed: 0.1,
    startLon: 0.5,
    atmoColor: 0x38bdf8,
    haloColor: 0x2563eb,
    atmoIntensity: 0.85,
    roughness: 0.84,
    metalness: 0.02,
    hasMoon: false,
    hasRings: false,
  },
};

function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(219, 234, 254, 0.92)');
  grad.addColorStop(0.55, 'rgba(96, 165, 250, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNebulaSpriteTexture(innerRgba, midRgba) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralCloudsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 256);

  // Lightweight procedural cloud wisps fallback until earth-clouds.jpg arrives
  for (let i = 0; i < 64; i += 1) {
    const x = (i * 197) % 512;
    const y = 24 + ((i * 89) % 208);
    const rx = 18 + ((i * 37) % 48);
    const ry = 5 + ((i * 19) % 14);
    const alpha = 0.14 + ((i * 13) % 30) / 100;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, rx);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.6, `rgba(235, 244, 255, ${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createSaturnRingsTexture() {
  const width = 1024;
  const height = 32;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(width, height);

  for (let x = 0; x < width; x += 1) {
    const u = x / (width - 1);
    let r = 216;
    let g = 192;
    let b = 152;
    let a = 0;

    // Fine micro-ringlet modulation
    const ripple =
      0.5 +
      0.32 * Math.sin(u * 240.0) +
      0.18 * Math.sin(u * 590.0 + 1.2);

    if (u >= 0.08 && u < 0.25) {
      // C-Ring: translucent smoky inner ring
      const t = (u - 0.08) / 0.17;
      r = 165;
      g = 148;
      b = 128;
      a = Math.sin(t * Math.PI) * 0.34 * (0.75 + 0.25 * ripple);
    } else if (u >= 0.25 && u < 0.58) {
      // B-Ring: bright dense golden-cream main ring
      r = 236 - u * 22;
      g = 214 - u * 26;
      b = 172 - u * 20;
      a = (0.74 + 0.22 * ripple) * (1 - 0.15 * Math.abs(u - 0.42));
    } else if (u >= 0.58 && u < 0.64) {
      // Cassini Division: iconic dark gap
      r = 110;
      g = 100;
      b = 90;
      a = 0.04;
    } else if (u >= 0.64 && u < 0.92) {
      // A-Ring: silky outer pale gold ring with Encke Gap
      const inEncke = u > 0.845 && u < 0.862;
      r = 212;
      g = 194;
      b = 164;
      a = inEncke ? 0.05 : (0.56 + 0.18 * ripple) * (1 - (u - 0.64) * 0.65);
    } else if (u >= 0.945 && u < 0.962) {
      // Narrow F-Ring wisp
      r = 225;
      g = 212;
      b = 190;
      a = 0.26;
    }

    const alphaByte = Math.max(0, Math.min(255, Math.round(a * 255)));
    for (let y = 0; y < height; y += 1) {
      const idx = (y * width + x) * 4;
      imgData.data[idx] = Math.round(r);
      imgData.data[idx + 1] = Math.round(g);
      imgData.data[idx + 2] = Math.round(b);
      imgData.data[idx + 3] = alphaByte;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createRadialRingGeometry(innerRadius, outerRadius, thetaSegments = 128) {
  const geom = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v3.fromBufferAttribute(pos, i);
    const dist = v3.length();
    const u = (dist - innerRadius) / (outerRadius - innerRadius);
    uv.setXY(i, Math.max(0, Math.min(1, u)), 0.5);
  }
  uv.needsUpdate = true;
  return geom;
}

function createAtmosphereMeshes(radius, atmoHex, haloHex, intensity = 0.9) {
  const group = new THREE.Group();

  // Inner Rayleigh limb Fresnel glow (FrontSide)
  const innerGeo = new THREE.SphereGeometry(radius * 1.028, 48, 48);
  const innerMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(atmoHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float ndotv = max(dot(normalize(vNormal), normalize(vViewPos)), 0.0);
        float rim = pow(1.0 - ndotv, 3.3);
        gl_FragColor = vec4(uColor, rim * uIntensity * 0.78);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  // Outer cosmic scattering halo (BackSide — smoothly fades to 0.0 at silhouette)
  const outerGeo = new THREE.SphereGeometry(radius * 1.24, 48, 48);
  const outerMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(haloHex) },
      uIntensity: { value: intensity * 0.72 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float ndotv = dot(normalize(vNormal), normalize(vViewPos));
        float edgeFade = clamp(-ndotv, 0.0, 1.0);
        float halo = pow(edgeFade, 4.4);
        gl_FragColor = vec4(uColor, halo * uIntensity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide,
  });

  group.add(new THREE.Mesh(innerGeo, innerMat));
  group.add(new THREE.Mesh(outerGeo, outerMat));
  return {
    group,
    innerMat,
    outerMat,
    geometries: [innerGeo, outerGeo],
    materials: [innerMat, outerMat],
  };
}

function loadFastPlanetTexture(loader, url, maxAnisotropy, isSrgb = true, onReady) {
  loader.load(
    url,
    (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = maxAnisotropy;
      tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.needsUpdate = true;
      onReady?.(tex);
    },
    undefined,
    () => {}
  );
}

export default function ThreeSceneCanvas({ shapeMode = 'earth', onTelemetry, paused = false }) {
  const canvasRef = useRef(null);
  const planetModeRef = useRef(shapeMode);
  const telemetryCbRef = useRef(onTelemetry);
  const pausedRef = useRef(paused);

  useEffect(() => {
    planetModeRef.current = HERO_PLANET_CONFIGS[shapeMode] ? shapeMode : 'earth';
  }, [shapeMode]);

  useEffect(() => {
    telemetryCbRef.current = onTelemetry;
  }, [onTelemetry]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const disposableGeometries = [];
    const disposableMaterials = [];
    const disposableTextures = [];

    const trackGeo = (g) => {
      disposableGeometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      disposableMaterials.push(m);
      return m;
    };
    const trackTex = (t) => {
      disposableTextures.push(t);
      return t;
    };

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030612, 0.011);

    const camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      260
    );
    camera.position.set(0, 0.35, 8.6);

    // Cinematic Solar System Lighting (strong Sun key light + cool space rim fill)
    const sunLight = new THREE.DirectionalLight(0xfff8ed, 3.15);
    sunLight.position.set(-14, 7.5, 13);
    scene.add(sunLight);

    const spaceRimLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    spaceRimLight.position.set(14, -6, -10);
    scene.add(spaceRimLight);

    const hemiLight = new THREE.HemisphereLight(0xc7dcff, 0x060d1f, 0.36);
    scene.add(hemiLight);

    // Preload all seamless planet textures into a shared cache
    const loadedTextures = {};
    const planetTextureEntries = [
      ['earth', '/textures/earth.jpg', true],
      ['earth-clouds', '/textures/earth-clouds.jpg', false],
      ['moon', '/textures/moon.jpg', true],
      ['mars', '/textures/mars.jpg', true],
      ['saturn', '/textures/saturn.jpg', true],
      ['jupiter', '/textures/jupiter.jpg', true],
      ['neptune', '/textures/neptune.jpg', true],
    ];

    const saturnRingTex = trackTex(createSaturnRingsTexture());
    const fallbackCloudTex = trackTex(createProceduralCloudsTexture());
    const starSpriteTex = trackTex(createStarSpriteTexture());

    // Distant Glowing Sun + Volumetric Lens Corona
    const sunCoreTex = trackTex(
      createNebulaSpriteTexture(
        'rgba(255, 252, 238, 0.95)',
        'rgba(96, 165, 250, 0.24)'
      )
    );
    const sunSpriteMat = trackMat(
      new THREE.SpriteMaterial({
        map: sunCoreTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    const sunSprite = new THREE.Sprite(sunSpriteMat);
    sunSprite.position.set(-22, 11.5, -34);
    sunSprite.scale.set(16, 16, 1);
    scene.add(sunSprite);

    // Subtle Hubble-style Deep-Blue Cosmic Nebula Clouds
    const nebulaConfigs = [
      {
        pos: [12, 6, -24],
        scale: 32,
        inner: 'rgba(37, 99, 235, 0.20)',
        mid: 'rgba(56, 189, 248, 0.08)',
      },
      {
        pos: [-15, -5, -36],
        scale: 38,
        inner: 'rgba(99, 102, 241, 0.16)',
        mid: 'rgba(30, 64, 175, 0.07)',
      },
      {
        pos: [6, -6, -50],
        scale: 44,
        inner: 'rgba(14, 165, 233, 0.18)',
        mid: 'rgba(29, 78, 216, 0.07)',
      },
    ];
    nebulaConfigs.forEach((cfg) => {
      const tex = trackTex(createNebulaSpriteTexture(cfg.inner, cfg.mid));
      const mat = trackMat(
        new THREE.SpriteMaterial({
          map: tex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        })
      );
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...cfg.pos);
      sprite.scale.set(cfg.scale, cfg.scale, 1);
      scene.add(sprite);
    });

    // Multi-Spectral Deep-Space Starfield (laptop-GPU optimized points count)
    const starCount = window.innerWidth < 768 ? 450 : 850;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0x93c5fd),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xe0f2fe),
    ];

    for (let i = 0; i < starCount; i += 1) {
      const spreadX = (Math.random() - 0.5) * 95;
      const spreadY = (Math.random() - 0.5) * 58;
      const spreadZ = 14 - Math.random() * 98;
      starPositions[i * 3] = spreadX;
      starPositions[i * 3 + 1] = spreadY;
      starPositions[i * 3 + 2] = spreadZ;

      const c = starPalette[i % starPalette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.24,
        map: starSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // =========================================================================
    // HERO FOCAL PLANET SYSTEM (Default: Real Photorealistic Earth + Clouds + Moon)
    // =========================================================================
    const heroAnchor = new THREE.Group();
    const isNarrow = window.innerWidth < 992;
    heroAnchor.position.set(isNarrow ? 0.35 : 0.72, isNarrow ? 0.25 : 0.28, 0);
    scene.add(heroAnchor);

    const heroTiltGroup = new THREE.Group();
    heroAnchor.add(heroTiltGroup);

    const heroSphereGeo = trackGeo(new THREE.SphereGeometry(1, 32, 32));
    const heroPlanetMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.62,
        metalness: 0.08,
      })
    );
    const heroPlanetMesh = new THREE.Mesh(heroSphereGeo, heroPlanetMat);
    heroTiltGroup.add(heroPlanetMesh);

    // Independent floating 3D Cloud Layer for Earth
    const heroCloudGeo = trackGeo(new THREE.SphereGeometry(1.018, 40, 40));
    const heroCloudMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        alphaMap: fallbackCloudTex,
        transparent: true,
        opacity: 0.64,
        roughness: 0.92,
        metalness: 0.0,
        depthWrite: false,
      })
    );
    const heroCloudMesh = new THREE.Mesh(heroCloudGeo, heroCloudMat);
    heroTiltGroup.add(heroCloudMesh);

    // Hero Atmospheric Fresnel & Outer Space Halo
    const heroAtmo = createAtmosphereMeshes(1, 0x38bdf8, 0x2563eb, 1.05);
    heroAtmo.geometries.forEach(trackGeo);
    heroAtmo.materials.forEach(trackMat);
    heroTiltGroup.add(heroAtmo.group);

    // Hero Saturn Ring Mesh (shown whenever user switches hero planet to Saturn)
    const heroRingGeo = trackGeo(createRadialRingGeometry(1.36, 2.48, 128));
    const heroRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: saturnRingTex,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.82,
        metalness: 0.02,
        depthWrite: false,
      })
    );
    const heroRingMesh = new THREE.Mesh(heroRingGeo, heroRingMat);
    heroRingMesh.rotation.x = Math.PI / 2;
    heroRingMesh.visible = false;
    heroTiltGroup.add(heroRingMesh);

    // Orbiting Photorealistic Moon around Earth / Jupiter
    const moonOrbitPivot = new THREE.Group();
    moonOrbitPivot.rotation.z = 0.22;
    moonOrbitPivot.rotation.x = 0.12;
    heroAnchor.add(moonOrbitPivot);

    const moonGeo = trackGeo(new THREE.SphereGeometry(0.42, 48, 48));
    const moonMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.94,
        metalness: 0.02,
      })
    );
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.position.set(3.45, 0.25, 0.4);
    moonOrbitPivot.add(moonMesh);

    // =========================================================================
    // DEEP-SPACE SOLAR SYSTEM FLYTHROUGH PLANETS (Visible Along Scroll Journey!)
    // =========================================================================
    const buildSpacePlanet = ({
      key,
      radius,
      pos,
      tilt,
      atmoHex,
      haloHex,
      atmoIntensity,
      spin,
      hasRings = false,
      roughness = 0.78,
    }) => {
      const root = new THREE.Group();
      root.position.set(...pos);
      scene.add(root);

      const tilted = new THREE.Group();
      tilted.rotation.z = tilt;
      root.add(tilted);

      const geo = trackGeo(new THREE.SphereGeometry(radius, 56, 56));
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness,
          metalness: 0.04,
        })
      );
      const mesh = new THREE.Mesh(geo, mat);
      tilted.add(mesh);

      const atmo = createAtmosphereMeshes(radius, atmoHex, haloHex, atmoIntensity);
      atmo.geometries.forEach(trackGeo);
      atmo.materials.forEach(trackMat);
      tilted.add(atmo.group);

      if (hasRings) {
        const rGeo = trackGeo(
          createRadialRingGeometry(radius * 1.35, radius * 2.48, 128)
        );
        const rMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: saturnRingTex,
            transparent: true,
            side: THREE.DoubleSide,
            roughness: 0.82,
            metalness: 0.02,
            depthWrite: false,
          })
        );
        const ringMesh = new THREE.Mesh(rGeo, rMat);
        ringMesh.rotation.x = Math.PI / 2;
        tilted.add(ringMesh);
      }

      return { key, root, mesh, mat, spin };
    };

    const corridorPlanets = [
      buildSpacePlanet({
        key: 'mars',
        radius: 1.55,
        pos: [-5.8, 0.5, -16.5],
        tilt: 0.44,
        atmoHex: 0xf97316,
        haloHex: 0xea580c,
        atmoIntensity: 0.55,
        spin: 0.14,
        roughness: 0.92,
      }),
      buildSpacePlanet({
        key: 'saturn',
        radius: 1.62,
        pos: [4.1, -0.25, -28.0],
        tilt: 0.466,
        atmoHex: 0xfde68a,
        haloHex: 0xf59e0b,
        atmoIntensity: 0.45,
        spin: 0.2,
        hasRings: true,
        roughness: 0.9,
      }),
      buildSpacePlanet({
        key: 'jupiter',
        radius: 2.25,
        pos: [-4.9, 0.3, -40.0],
        tilt: 0.06,
        atmoHex: 0xfdba74,
        haloHex: 0xd97706,
        atmoIntensity: 0.42,
        spin: 0.24,
        roughness: 0.92,
      }),
      buildSpacePlanet({
        key: 'neptune',
        radius: 1.7,
        pos: [3.8, 0.2, -52.0],
        tilt: 0.49,
        atmoHex: 0x38bdf8,
        haloHex: 0x2563eb,
        atmoIntensity: 0.85,
        spin: 0.18,
        roughness: 0.86,
      }),
    ];

    // Staggered GPU-direct loading of pre-baked seamless planet textures (zero CPU freeze on open!)
    let disposed = false;
    const textureLoader = new THREE.TextureLoader();
    const pendingTimers = [];
    const startedLoads = new Set();

    let activeHeroMode = '';
    let warpScale = 1.0;
    let warpVelocity = 0;

    const startTextureLoad = (key) => {
      if (disposed || startedLoads.has(key)) return;
      const entry = planetTextureEntries.find(([k]) => k === key);
      if (!entry) return;
      startedLoads.add(key);
      const [, url, isSrgb] = entry;

      loadFastPlanetTexture(textureLoader, url, maxAnisotropy, isSrgb, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        trackTex(tex);
        loadedTextures[key] = tex;

        if (key === activeHeroMode) {
          heroPlanetMat.map = tex;
          heroPlanetMat.needsUpdate = true;
        }
        if (key === 'earth-clouds') {
          heroCloudMat.alphaMap = tex;
          heroCloudMat.opacity = 0.72;
          heroCloudMat.needsUpdate = true;
        }
        if (key === 'moon') {
          moonMat.map = tex;
          moonMat.needsUpdate = true;
        }
        corridorPlanets.forEach((p) => {
          if (p.key === key) {
            p.mat.map = tex;
            p.mat.needsUpdate = true;
          }
        });
      });
    };

    const applyHeroPlanetConfig = (modeKey, isInitial = false) => {
      const cfg = HERO_PLANET_CONFIGS[modeKey] || HERO_PLANET_CONFIGS.earth;
      activeHeroMode = modeKey;
      // On initial page load, start calm at exact scale (1.0) with zero crazy spin/bounce!
      warpScale = isInitial ? 1.0 : 0.88;
      warpVelocity = isInitial ? 0.0 : 0.35;
      if (!isInitial) {
        starWarpPulse = Math.max(starWarpPulse, 0.85);
      }

      heroTiltGroup.rotation.z = cfg.tilt;
      heroPlanetMesh.rotation.y = cfg.startLon;
      heroPlanetMat.roughness = cfg.roughness;
      heroPlanetMat.metalness = cfg.metalness;
      if (loadedTextures[modeKey]) {
        heroPlanetMat.map = loadedTextures[modeKey];
        heroPlanetMat.needsUpdate = true;
      } else {
        startTextureLoad(modeKey);
      }

      heroCloudMesh.visible = Boolean(cfg.clouds);
      heroRingMesh.visible = cfg.hasRings;
      moonOrbitPivot.visible = cfg.hasMoon;

      heroAtmo.innerMat.uniforms.uColor.value.setHex(cfg.atmoColor);
      heroAtmo.innerMat.uniforms.uIntensity.value = cfg.atmoIntensity;
      heroAtmo.outerMat.uniforms.uColor.value.setHex(cfg.haloColor);
      heroAtmo.outerMat.uniforms.uIntensity.value = cfg.atmoIntensity * 0.72;
    };

    applyHeroPlanetConfig(planetModeRef.current, true);

    // Load Hero planets immediately; stagger deep-space corridor planets to keep initial open instant!
    startTextureLoad('earth');
    startTextureLoad('earth-clouds');
    startTextureLoad('moon');
    ['mars', 'saturn', 'jupiter', 'neptune'].forEach((k, idx) => {
      pendingTimers.push(window.setTimeout(() => startTextureLoad(k), 280 * (idx + 1)));
    });

    // Smooth 3D Interplanetary Flight Path (Clean Hero Earth -> Mars -> Saturn -> Jupiter -> Neptune)
    const camPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.35, 8.6), // Hero: Earth & Moon clearly framed right, clean starfield left
      new THREE.Vector3(-1.4, 0.55, -7.2), // About: approaching Mars
      new THREE.Vector3(0.95, 0.15, -19.2), // Skills: sweeping past Saturn & Rings
      new THREE.Vector3(-1.35, 0.45, -31.0), // Projects: passing massive Jupiter
      new THREE.Vector3(0.85, 0.35, -43.5), // Experience/Education: Neptune
      new THREE.Vector3(0.0, 0.5, -55.0), // Contact: Cosmic Vista
    ]);

    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.95, 0.08, 0.0),
      new THREE.Vector3(-3.8, 0.35, -16.5),
      new THREE.Vector3(2.4, -0.1, -28.0),
      new THREE.Vector3(-3.1, 0.2, -40.0),
      new THREE.Vector3(2.2, 0.15, -52.0),
      new THREE.Vector3(0.0, 0.2, -66.0),
    ]);

    // Interactive Mouse Parallax, Scroll Tracking & Click Spin Impulse
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let clickBoost = 0;
    let introZOffset = prefersReduced ? 0 : 2.6;
    let starWarpPulse = 0;
    let lastAppliedFov = 42;
    let isMobileViewport = window.innerWidth < 992;
    let maxScrollCached = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const updateScrollTarget = () => {
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScrollCached));
    };

    const onPointerMove = (e) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      mouse.ty = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const onPointerDown = () => {
      clickBoost = 0.1;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      isMobileViewport = w < 992;
      maxScrollCached = Math.max(1, document.documentElement.scrollHeight - h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      heroAnchor.position.set(isMobileViewport ? 0.35 : 0.72, isMobileViewport ? 0.25 : 0.28, 0);
      updateScrollTarget();
    };

    const onWarpJump = () => {
      if (!prefersReduced) {
        starWarpPulse = 1.0;
      }
    };

    updateScrollTarget();
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('solar3d:warp', onWarpJump);

    let rafId = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    let lastTelemetryPush = 0;
    let lastSentZ = null;
    let lastSentPct = null;
    let lastSentSector = null;
    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();

    const getNearestSectorPlanet = (p) => {
      if (p < 0.17) return HERO_PLANET_CONFIGS[activeHeroMode]?.name || 'Earth';
      if (p < 0.37) return 'Mars';
      if (p < 0.58) return 'Saturn';
      if (p < 0.78) return 'Jupiter';
      return 'Neptune';
    };

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden || pausedRef.current) {
        lastTime = now;
        return;
      }
      // Laptop-GPU friendly 30fps steady pacing (45fps only during brief Warp Pulse!)
      const frameInterval = starWarpPulse > 0.01 ? 22 : 33;
      if (now - lastRenderTime < frameInterval) return;
      lastRenderTime = now;

      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      if (planetModeRef.current !== activeHeroMode) {
        applyHeroPlanetConfig(planetModeRef.current, false);
      }

      const cfg = HERO_PLANET_CONFIGS[activeHeroMode] || HERO_PLANET_CONFIGS.earth;
      const targetScale = cfg.radius * (isMobileViewport ? 0.8 : 0.9);
      // Smooth critically-damped planet transition (no wild initial bounce or rapid spin)
      warpScale += (1.0 - warpScale) * Math.min(1, dt * 6.5);
      warpVelocity *= Math.pow(0.03, dt);
      const appliedScale = targetScale * Math.max(0.82, Math.min(1.04, warpScale));
      heroTiltGroup.scale.setScalar(appliedScale);

      // Gentle atmospheric glow lift during planet switch
      const flareBoost = Math.min(0.25, Math.abs(warpVelocity) * 0.35);
      heroAtmo.innerMat.uniforms.uIntensity.value = cfg.atmoIntensity + flareBoost;

      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4.5);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4.5);
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * 5.2);
      clickBoost *= Math.pow(0.05, dt);
      introZOffset *= Math.pow(0.07, dt);
      if (introZOffset < 0.004) introZOffset = 0;
      starWarpPulse *= Math.pow(0.035, dt);
      if (starWarpPulse < 0.005) starWarpPulse = 0;

      const motionMul = prefersReduced ? 0.15 : 1.0;

      // Calm cinematic Hero Planet + drifting Clouds + orbiting Moon rotation
      const extraSpin = Math.min(0.28, clickBoost * 0.4 + Math.abs(warpVelocity) * 0.35);
      heroPlanetMesh.rotation.y += (cfg.spinSpeed + extraSpin) * dt * motionMul;
      if (heroCloudMesh.visible) {
        heroCloudMesh.rotation.y += (cfg.spinSpeed * 1.2 + extraSpin * 0.5) * dt * motionMul;
      }
      if (moonOrbitPivot.visible) {
        moonOrbitPivot.rotation.y += 0.22 * dt * motionMul;
        moonMesh.rotation.y += 0.18 * dt * motionMul;
      }

      // Gentle cursor tilt on Hero anchor
      heroAnchor.rotation.y = mouse.x * 0.18;
      heroAnchor.rotation.x = -mouse.y * 0.12;

      // Rotate deep-space corridor planets
      corridorPlanets.forEach((p) => {
        p.mesh.rotation.y += p.spin * dt * motionMul;
      });

      // Subtle starfield drift + Real 3D Hyper-Space Star Streaming during Warp Jump!
      starField.rotation.y += (0.008 + starWarpPulse * 0.08) * dt * motionMul;
      starField.rotation.x = mouse.y * 0.025;
      if (starWarpPulse > 0.005) {
        const posAttr = starGeo.attributes.position;
        const arr = posAttr.array;
        const speedZ = starWarpPulse * 68 * dt;
        for (let i = 0; i < starCount; i += 1) {
          let z = arr[i * 3 + 2] + speedZ;
          if (z > 15) z -= 98;
          arr[i * 3 + 2] = z;
        }
        posAttr.needsUpdate = true;
        starMat.size = 0.24 + starWarpPulse * 0.22;
      } else if (starMat.size !== 0.24) {
        starMat.size = 0.24;
      }

      // Cinematic FOV dolly-zoom during Hyper-Space Warp Jump
      const targetFov = 42 + starWarpPulse * 11;
      if (Math.abs(targetFov - lastAppliedFov) > 0.04) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        lastAppliedFov = targetFov;
      }

      // Smooth Catmull-Rom interplanetary camera flight + opening cinema glide
      camPath.getPointAt(scrollCurrent, tmpPos);
      lookPath.getPointAt(scrollCurrent, tmpLook);

      camera.position.set(
        tmpPos.x + mouse.x * 0.55,
        tmpPos.y + mouse.y * 0.35,
        tmpPos.z + introZOffset - starWarpPulse * 1.1
      );
      camera.lookAt(
        tmpLook.x + mouse.x * 0.22,
        tmpLook.y + mouse.y * 0.18,
        tmpLook.z
      );

      renderer.render(scene, camera);

      if (now - lastTelemetryPush > 220) {
        const nextZ = Number(camera.position.z.toFixed(1));
        const nextPct = Math.round(scrollCurrent * 100);
        const nextSector = getNearestSectorPlanet(scrollCurrent);
        if (nextZ !== lastSentZ || nextPct !== lastSentPct || nextSector !== lastSentSector) {
          lastTelemetryPush = now;
          lastSentZ = nextZ;
          lastSentPct = nextPct;
          lastSentSector = nextSector;
          const payload = {
            z: nextZ,
            progress: nextPct,
            sectorPlanet: nextSector,
          };
          window.dispatchEvent(new CustomEvent('solar3d:telemetry', { detail: payload }));
          if (telemetryCbRef.current) {
            telemetryCbRef.current(payload);
          }
        }
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      pendingTimers.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('solar3d:warp', onWarpJump);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);

      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="three-webgl-bg"
      aria-hidden="true"
    />
  );
}
