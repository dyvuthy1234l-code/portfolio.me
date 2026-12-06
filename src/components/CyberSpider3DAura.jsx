import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Generates a high-precision anatomical 3D Depth + Precomputed Normal DataTexture
 * directly from `/images/vuthy-cutout.png`:
 *   R = smooth sculpted 3D relief height [0..1] (convex head dome, nose bridge, recessed neck, broad suit bust + smooth alpha edge beveling)
 *   G = smooth Sobel normal X [0..1]
 *   B = smooth Sobel normal Y [0..1]
 *   A = 255
 */
function buildPortraitDepthAndNormalTexture(image) {
  const W = 192;
  const H = 240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(image, 0, 0, W, H);

  const imgData = ctx.getImageData(0, 0, W, H).data;
  const N = W * H;

  const mask = new Float32Array(N);
  const luma = new Float32Array(N);
  for (let i = 0; i < N; i += 1) {
    const r = imgData[i * 4] / 255;
    const g = imgData[i * 4 + 1] / 255;
    const b = imgData[i * 4 + 2] / 255;
    const a = imgData[i * 4 + 3] / 255;
    mask[i] = a > 0.14 ? 1 : 0;
    luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Fast 2-pass Chamfer Euclidean Distance Transform from transparent silhouette edge
  // so edges curve smoothly BACK into 3D space (true rounded bust volume, never cardboard!)
  const dist = new Float32Array(N);
  const INF = 1e5;
  for (let i = 0; i < N; i += 1) dist[i] = mask[i] > 0.5 ? INF : 0;

  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const idx = y * W + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[idx - 1] + 1.0);
      if (y > 0) d = Math.min(d, dist[idx - W] + 1.0);
      if (x > 0 && y > 0) d = Math.min(d, dist[idx - W - 1] + 1.414);
      if (x < W - 1 && y > 0) d = Math.min(d, dist[idx - W + 1] + 1.414);
      dist[idx] = d;
    }
  }
  for (let y = H - 1; y >= 0; y -= 1) {
    for (let x = W - 1; x >= 0; x -= 1) {
      const idx = y * W + x;
      let d = dist[idx];
      if (d === 0) continue;
      if (x < W - 1) d = Math.min(d, dist[idx + 1] + 1.0);
      if (y < H - 1) d = Math.min(d, dist[idx + W] + 1.0);
      if (x < W - 1 && y < H - 1) d = Math.min(d, dist[idx + W + 1] + 1.414);
      if (x > 0 && y < H - 1) d = Math.min(d, dist[idx + W - 1] + 1.414);
      dist[idx] = d;
    }
  }

  // Combine smooth silhouette edge curvature + anatomical portrait bust depth + subtle cloth/facial micro-relief
  const rawHeight = new Float32Array(N);
  const gauss = (dx, dy, rx, ry) => Math.exp(-((dx * dx) / (2 * rx * rx) + (dy * dy) / (2 * ry * ry)));

  for (let y = 0; y < H; y += 1) {
    const ny = y / (H - 1); // 0 = top of portrait, 1 = bottom
    for (let x = 0; x < W; x += 1) {
      const nx = x / (W - 1);
      const idx = y * W + x;
      if (mask[idx] < 0.5) {
        rawHeight[idx] = 0;
        continue;
      }

      // Smooth rounded 3D silhouette edge falloff (reaches full interior depth ~24px inside cutout edge)
      const edgeBevel = Math.pow(Math.min(1, dist[idx] / 24), 0.56);

      // 1) 3D Head Ellipsoid Dome (centered on Vuthy's real head in 740x920 cutout)
      const headDome = 0.62 * gauss(nx - 0.5, ny - 0.305, 0.175, 0.175);
      // 2) Subtle central Face / Nose / Forehead prominence (gives crisp 3D turn without distortion)
      const noseBridge = 0.16 * gauss(nx - 0.5, ny - 0.325, 0.055, 0.075);
      // 3) Slightly recessed Neck Cylinder (creates true chin-over-neck 3D depth separation!)
      const neckCyl = 0.28 * gauss(nx - 0.5, ny - 0.495, 0.095, 0.075);
      // 4) Broad Convex Executive Suit Chest, Collar & Silk Tie Volume
      const chestBust = 0.56 * gauss(nx - 0.5, ny - 0.8, 0.36, 0.29);
      const tieRidge = 0.12 * gauss(nx - 0.5, ny - 0.72, 0.07, 0.22);

      const anatomical = Math.min(1.0, Math.max(headDome + noseBridge, neckCyl, chestBust + tieRidge));
      const hVal = edgeBevel * (0.26 + 0.66 * anatomical + 0.08 * luma[idx]);
      rawHeight[idx] = Math.min(1, Math.max(0, hVal));
    }
  }

  // 2-Pass Separable Smooth Box Blur (radius = 3) for glass-smooth 3D geometry & normals
  const tmp = new Float32Array(N);
  const smooth = new Float32Array(N);
  const blurPass = (src, dst) => {
    const r = 3;
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        let acc = 0;
        let cnt = 0;
        for (let k = -r; k <= r; k += 1) {
          const sx = Math.min(W - 1, Math.max(0, x + k));
          acc += src[y * W + sx];
          cnt += 1;
        }
        tmp[y * W + x] = acc / cnt;
      }
    }
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        let acc = 0;
        let cnt = 0;
        for (let k = -r; k <= r; k += 1) {
          const sy = Math.min(H - 1, Math.max(0, y + k));
          acc += tmp[sy * W + x];
          cnt += 1;
        }
        dst[y * W + x] = acc / cnt;
      }
    }
  };
  blurPass(rawHeight, smooth);
  blurPass(smooth, rawHeight);
  // Keep final smoothed height in `rawHeight`

  // Pack RGBA DataTexture (WebGL flipY = true matches standard image UV orientation)
  const packed = new Uint8Array(N * 4);
  const normalStrength = 4.6;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(W - 1, x + 1);
      const ym = Math.max(0, y - 1);
      const yp = Math.min(H - 1, y + 1);
      const idx = y * W + x;

      const h = rawHeight[idx];
      // Sobel height gradient -> surface normal (note Y flips between canvas top-down and WebGL bottom-up)
      const dhdx = (rawHeight[y * W + xp] - rawHeight[y * W + xm]) * normalStrength;
      const dhdy = (rawHeight[yp * W + x] - rawHeight[ym * W + x]) * normalStrength;
      let nx = -dhdx;
      let ny = dhdy;
      const nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;

      packed[idx * 4] = Math.round(h * 255);
      packed[idx * 4 + 1] = Math.round((nx * 0.5 + 0.5) * 255);
      packed[idx * 4 + 2] = Math.round((ny * 0.5 + 0.5) * 255);
      packed[idx * 4 + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(packed, W, H, THREE.RGBAFormat);
  tex.flipY = true;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom GLSL Volumetric 3D Relief Portrait ShaderMaterial:
 *   - Displaces a dense 96x128 3D mesh along +Z via anatomical depth map + subtle 3D breathing
 *   - Renders crisp photorealistic `/images/vuthy-cutout.png` with TRUE 3D Fresnel Rim Lighting
 *     (Venom-Amethyst Violet on left + Blue-Silver Emperor Cyan on right + dynamic cursor specular sheen!)
 *   - Cleanly masks bottom card rounded corners & applies smooth studio bottom vignette for caption legibility
 */
function createPortrait3DMaterial(colorTex, depthTex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    depthTest: true,
    side: THREE.FrontSide,
    uniforms: {
      uColorMap: { value: colorTex },
      uDepthMap: { value: depthTex },
      uUvScale: { value: new THREE.Vector2(1, 1) },
      uUvOffset: { value: new THREE.Vector2(0, 0) },
      uReliefDepth: { value: 0.52 },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uFlare: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uCardAspect: { value: 0.75 },
    },
    vertexShader: /* glsl */ `
      uniform sampler2D uDepthMap;
      uniform vec2 uUvScale;
      uniform vec2 uUvOffset;
      uniform float uReliefDepth;
      uniform float uTime;
      uniform float uFlare;

      varying vec2 vCardUv;
      varying vec2 vImgUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewPos;
      varying float vHeight;

      void main() {
        vCardUv = uv;
        vImgUv = uv * uUvScale + uUvOffset;

        vec4 depthSample = texture2D(uDepthMap, clamp(vImgUv, 0.002, 0.998));
        float h = depthSample.r;
        vHeight = h;

        // Subtle living 3D chest breath synchronized with heart pulse
        float torsoMask = smoothstep(0.62, 0.12, uv.y);
        float breath = sin(uTime * 1.85) * 0.022 * torsoMask * (1.0 + uFlare * 0.45);

        vec3 displaced = position;
        displaced.z += h * uReliefDepth + breath * h;

        // Construct tilted 3D vertex normal from baked smooth Sobel gradient
        vec2 nXY = depthSample.gb * 2.0 - 1.0;
        float nZ = sqrt(max(0.08, 1.0 - dot(nXY, nXY)));
        vec3 localN = normalize(vec3(nXY * 0.95, nZ));
        vWorldNormal = normalize(normalMatrix * localN);

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uColorMap;
      uniform sampler2D uDepthMap;
      uniform float uPulse;
      uniform float uFlare;
      uniform vec2 uPointer;
      uniform float uCardAspect;

      varying vec2 vCardUv;
      varying vec2 vImgUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewPos;
      varying float vHeight;

      // Signed distance to rounded card bottom/side bounds so bottom suit edge stays cleanly inside rounded card
      float roundedCardMask(vec2 uv, float aspect) {
        vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
        vec2 halfBox = vec2(aspect * 0.5, 0.5);
        float r = 0.048;
        vec2 q = abs(p) - (halfBox - r);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        // Soft clip strictly on left/right/bottom card bounds; allow top head space free
        return 1.0 - smoothstep(-0.004, 0.003, d);
      }

      void main() {
        if (vImgUv.x < 0.001 || vImgUv.x > 0.999 || vImgUv.y < 0.001 || vImgUv.y > 0.999) discard;

        vec4 tex = texture2D(uColorMap, vImgUv);
        float cardClip = roundedCardMask(vCardUv, uCardAspect);
        // Clean razor alpha threshold eliminates any faint grey cutout fringe around hair & shoulders
        float cleanAlpha = smoothstep(0.18, 0.72, tex.a) * cardClip;
        if (cleanAlpha < 0.02) discard;

        // Decode sRGB texture -> exact Linear Light space with subtle studio micro-contrast for rich jet-black hair & navy suit
        vec3 baseLinear = pow(max(tex.rgb, vec3(0.0)), vec3(2.32));

        // Sample per-pixel smooth 3D normal for crisp volumetric 3D form lighting
        vec4 dSamp = texture2D(uDepthMap, clamp(vImgUv, 0.002, 0.998));
        vec2 pixNxy = dSamp.gb * 2.0 - 1.0;
        float pixNz = sqrt(max(0.08, 1.0 - dot(pixNxy, pixNxy)));
        vec3 N = normalize(mix(vWorldNormal, normalize(vec3(pixNxy, pixNz)), 0.58));
        vec3 V = normalize(vViewPos);

        // True 3D directional studio key-light modeling across cheekbones, nose bridge, tie & dark suit!
        vec3 keyDir = normalize(vec3(uPointer.x * 0.78 + 0.14, uPointer.y * 0.45 + 0.34, 1.0));
        float ndotl = max(dot(N, keyDir), 0.0);
        float formShade = 0.8 + 0.28 * ndotl;

        // Crisp 3D specular sheen strictly on dark executive suit lapels & silk tie (keeps jet-black hair deep & crisp!)
        vec3 H = normalize(keyDir + V);
        float spec = pow(max(dot(N, H), 0.0), 46.0);
        float luma = dot(baseLinear, vec3(0.2126, 0.7152, 0.0722));
        float suitArea = smoothstep(0.62, 0.36, vCardUv.y);
        float suitGlossMask = smoothstep(0.32, 0.03, luma) * suitArea;
        vec3 specGlow = vec3(0.55, 0.58, 1.0) * spec * (0.02 + 0.14 * suitGlossMask) * (0.85 + uFlare * 0.55);

        // Razor-tight TRUE 3D FRESNEL RIM LIGHTING strictly along outer 3D contours (never washes out hair crown!)
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
        float leftWeight = smoothstep(0.14, -0.52, N.x) * smoothstep(0.56, 0.2, vCardUv.x);
        float rightWeight = smoothstep(-0.14, 0.52, N.x) * smoothstep(0.44, 0.8, vCardUv.x);
        float crownRim = pow(1.0 - max(dot(N, V), 0.0), 4.8) * smoothstep(0.66, 0.92, vCardUv.y) * smoothstep(0.2, 0.68, N.y);

        float auraPower = 0.62 + uPulse * 0.42 + uFlare * 0.55;
        vec3 violetRim = vec3(0.62, 0.16, 1.0) * (fresnel * leftWeight * 1.1 + crownRim * 0.48) * auraPower;
        vec3 cyanRim = vec3(0.08, 0.62, 1.0) * (fresnel * rightWeight * 1.05 + crownRim * 0.36) * auraPower;

        // Subtle 3D volumetric depth AO around curved perimeter
        float edgeAO = 0.86 + 0.14 * smoothstep(0.0, 0.3, vHeight);

        vec3 litLinear = baseLinear * formShade * edgeAO + specGlow + violetRim + cyanRim;

        // Smooth studio dark bottom fade so the DY VUTHY executive badge sits seamlessly over the lower suit
        float bottomFade = smoothstep(0.04, 0.28, vCardUv.y);
        litLinear = mix(vec3(0.001, 0.003, 0.012), litLinear, 0.1 + 0.9 * bottomFade);

        // Encode back from Linear -> crisp sRGB output!
        vec3 srgbOut = pow(max(litLinear, vec3(0.0)), vec3(1.0 / 2.2));
        gl_FragColor = vec4(srgbOut, cleanAlpha);
      }
    `,
  });
}

/**
 * Builds an organic, continuous 8-sided demon-spider chitin leg segment (`buildOrganicChitinGeo`)
 * with subtle anatomical exoskeleton ribbing, sharp dorsal keel, and baked obsidian-to-violet
 * vertex shading so it reads like sculpted Soul Land 3D CG chitin.
 */
function buildOrganicChitinGeo(curve, tubularSegments, widthFn, depthFn) {
  const ringCount = 8;
  const profile = [
    [0, 1.24],
    [0.58, 0.78],
    [1.0, 0.08],
    [0.64, -0.58],
    [0, -0.82],
    [-0.64, -0.58],
    [-1.0, 0.08],
    [-0.58, 0.78],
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
 * Ultra-sleek, needle-sharp, double-edged diamond-keel crystal spear with baked vertex gradient.
 */
function buildTangSanSpearGeo(curve, segments, widthFn, thicknessFn, isAuraShell = false) {
  const ringCount = 6;
  const profile = [
    [1.18, 0.0],
    [0.2, 0.92],
    [-0.16, 1.0],
    [-0.92, 0.0],
    [-0.16, -1.0],
    [0.2, -0.92],
  ];

  const cObsidian = new THREE.Color('#07030f');
  const cMidAmethyst = new THREE.Color('#2a0a56');
  const cVenomCrystal = new THREE.Color('#9333ea');
  const cNeedleTip = new THREE.Color('#f0abfc');
  const cCuttingEdge = new THREE.Color('#c026d3');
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

      if (t < 0.36) {
        tmpColor.lerpColors(cObsidian, cMidAmethyst, t / 0.36);
      } else if (t < 0.78) {
        tmpColor.lerpColors(cMidAmethyst, cVenomCrystal, (t - 0.36) / 0.42);
      } else {
        tmpColor.lerpColors(cVenomCrystal, cNeedleTip, (t - 0.78) / 0.22);
      }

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
 * Builds ONE authentic Soul Land Tang San Eight Spider Lance (`八蛛矛`).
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

  const femurPivot = new THREE.Group();
  femurPivot.quaternion.copy(femurQuat);
  root.add(femurPivot);

  const femurCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.045, femurLen * 0.34, 0.04),
    new THREE.Vector3(side * 0.025, femurLen * 0.72, 0.06),
    new THREE.Vector3(0, femurLen, 0),
  ]);

  const femurGeo = buildOrganicChitinGeo(
    femurCurve,
    24,
    (t) => (0.056 + 0.02 * Math.sin(t * Math.PI * 0.85) + 0.018 * Math.pow(t, 3)) * thickness,
    (t) => (0.05 + 0.014 * Math.sin(t * Math.PI * 0.85) + 0.014 * Math.pow(t, 3)) * thickness
  );
  const femurMesh = new THREE.Mesh(femurGeo, mats.obsidianChitin);
  femurPivot.add(femurMesh);

  const veinGeo = new THREE.TubeGeometry(femurCurve, 20, 0.0068 * thickness, 5, false);
  const veinMesh = new THREE.Mesh(veinGeo, tier % 2 === 0 ? mats.venomVein : mats.silverBlueVein);
  veinMesh.position.z = 0.046 * thickness;
  femurPivot.add(veinMesh);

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

  const kneeLocalQuat = femurQuat.clone().invert().multiply(bladeQuat);
  const kneePivot = new THREE.Group();
  kneePivot.position.set(0, femurLen, 0);
  kneePivot.quaternion.copy(kneeLocalQuat);
  femurPivot.add(kneePivot);

  const kneeCowl = new THREE.Mesh(new THREE.OctahedronGeometry(0.092 * thickness, 0), mats.obsidianArmor);
  kneeCowl.scale.set(0.76, 1.52, 0.72);
  kneePivot.add(kneeCowl);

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

  const kneeCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.032 * thickness, 0),
    tier === 0 ? mats.venomHotCore : mats.venomVein
  );
  kneeCore.position.set(0, 0.02 * thickness, 0.062 * thickness);
  kneeCore.scale.set(0.68, 1.45, 0.68);
  kneePivot.add(kneeCore);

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

  const auraGeo = buildTangSanSpearGeo(bladeCurve, 22, bladeWidthFn, bladeThickFn, true);
  const auraMesh = new THREE.Mesh(
    auraGeo,
    tier === 1 || tier === 2 ? mats.bladeAuraViolet : mats.bladeAuraSilverViolet
  );
  kneePivot.add(auraMesh);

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
 * CyberSpider3DAura — Unified 3D WebGL Scene combining:
 *   1. DY VUTHY's Real 3D Volumetric Sculpted Portrait (`/images/vuthy-cutout.png` displaced
 *      on a dense 96x128 3D relief mesh with anatomical depth map, smooth Sobel normals,
 *      live violet/cyan Fresnel rim lighting, 3D breathing & true 3D perspective rotation!)
 *   2. Authentic Soul Land 3D PBR Tang San Eight Spider Lances (`八蛛矛`) mounted behind his
 *      back and bursting dramatically OUTSIDE the top, left & right edges of the portrait card!
 */
export default function CyberSpider3DAura({ portraitSrc = '/images/vuthy-cutout.png', onPortraitReady }) {
  const hostRef = useRef(null);
  const onReadyRef = useRef(onPortraitReady);

  useEffect(() => {
    onReadyRef.current = onPortraitReady;
  }, [onPortraitReady]);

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

    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.36;

    const camera = new THREE.PerspectiveCamera(42, 0.92, 0.1, 40);
    camera.position.set(0, 0.14, 6.2);

    // High-Contrast Soul Land Rim Lighting for the 8 Spider Lances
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

    // Unified 3D Rig: Both DY VUTHY's 3D Volumetric Portrait AND the 8 Tang San Spider Lances
    // rotate in true unified 3D perspective with dramatic Z-depth separation!
    const masterGroup = new THREE.Group();
    masterGroup.position.y = -0.32;
    scene.add(masterGroup);

    // =========================================================================
    // 1. ALL EIGHT AUTHENTIC TANG SAN SPIDER LANCES (`八蛛矛` — Anchored tightly behind Vuthy's spine!)
    // =========================================================================
    const lanceDefs = [
      {
        baseVec: [0.08, 0.02, -0.42],
        kneeVec: [1.08, 2.3, -0.26],
        tipVec: [1.66, 1.38, 0.22],
        thickness: 1.04,
      },
      {
        baseVec: [0.1, -0.14, -0.4],
        kneeVec: [1.28, 1.44, -0.22],
        tipVec: [1.68, 0.42, 0.24],
        thickness: 1.0,
      },
      {
        baseVec: [0.12, -0.34, -0.38],
        kneeVec: [1.3, 0.48, -0.2],
        tipVec: [1.67, -0.58, 0.25],
        thickness: 0.96,
      },
      {
        baseVec: [0.14, -0.56, -0.36],
        kneeVec: [1.24, -0.46, -0.18],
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
    // 2. DY VUTHY'S TRUE 3D VOLUMETRIC SCULPTED PORTRAIT MESH (In Front of Spider Spine!)
    // =========================================================================
    const PORTRAIT_Z = 0.14; // Clean +0.54 world units forward of dorsal spine: rich 3D parallax without detached sockets!
    const portraitGeo = new THREE.PlaneGeometry(1, 1, 96, 128);
    let portraitMat = null;
    let portraitMesh = null;
    let portraitColorTex = null;
    let portraitDepthTex = null;
    let imgAspect = 740 / 920;
    let isDisposed = false;

    const cardEl = host.closest('.about-portrait-frame') || host;
    const aboutEl = host.closest('#about');

    const updatePortraitTransform = () => {
      if (!portraitMesh || !portraitMat) return;
      const stageW = Math.max(120, host.clientWidth);
      const stageH = Math.max(160, host.clientHeight);
      const cardW = Math.max(100, cardEl.clientWidth || stageW);
      const cardH = Math.max(120, cardEl.clientHeight || stageH);

      const hostRect = host.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const offsetTop = cardRect.top - hostRect.top;
      const offsetLeft = cardRect.left - hostRect.left;

      // Exact perspective projection of the Portrait Card at Z = PORTRAIT_Z
      const dz = camera.position.z - PORTRAIT_Z;
      const stageWorldH = 2 * dz * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const stageWorldW = stageWorldH * (stageW / stageH);

      const cardWorldW = stageWorldW * (cardW / stageW);
      const cardWorldH = stageWorldH * (cardH / stageH);

      const cardCenterXNorm = (offsetLeft + cardW * 0.5) / stageW - 0.5;
      const cardCenterYNorm = 0.5 - (offsetTop + cardH * 0.5) / stageH;

      // Ground lower suit slightly deeper into the card bottom so 3D tilt never reveals a gap above the badge
      portraitMesh.scale.set(cardWorldW * 1.02, cardWorldH * 1.05, 1);
      portraitMesh.position.set(
        cardCenterXNorm * stageWorldW,
        camera.position.y + cardCenterYNorm * stageWorldH - masterGroup.position.y - cardWorldH * 0.02,
        PORTRAIT_Z
      );

      // Replicate CSS `object-fit: cover; object-position: center 15%` identically in UV space!
      const cardAspect = cardW / cardH;
      if (imgAspect > cardAspect) {
        const scaleU = cardAspect / imgAspect;
        portraitMat.uniforms.uUvScale.value.set(scaleU, 1);
        portraitMat.uniforms.uUvOffset.value.set((1 - scaleU) * 0.5, 0);
      } else {
        const scaleV = imgAspect / cardAspect;
        portraitMat.uniforms.uUvScale.value.set(1, scaleV);
        portraitMat.uniforms.uUvOffset.value.set(0, (1 - scaleV) * 0.85);
      }
      portraitMat.uniforms.uCardAspect.value = cardAspect;
    };

    // Load `/images/vuthy-cutout.png`, generate anatomical 3D depth + normal map, and mount 3D bust!
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (isDisposed) return;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        imgAspect = img.naturalWidth / img.naturalHeight;
      }

      portraitColorTex = new THREE.Texture(img);
      // Keep raw sRGB in texture so our custom GLSL fragment shader performs exact single-pass sRGB <-> Linear math!
      portraitColorTex.colorSpace = THREE.NoColorSpace;
      portraitColorTex.minFilter = THREE.LinearMipmapLinearFilter;
      portraitColorTex.magFilter = THREE.LinearFilter;
      portraitColorTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      portraitColorTex.needsUpdate = true;

      portraitDepthTex = buildPortraitDepthAndNormalTexture(img);
      portraitMat = createPortrait3DMaterial(portraitColorTex, portraitDepthTex);
      portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
      portraitMesh.renderOrder = 2;
      masterGroup.add(portraitMesh);

      updatePortraitTransform();
      onReadyRef.current?.(true);
    };
    img.src = portraitSrc;

    // =========================================================================
    // 3. SUBTLE DARK-CINEMATIC SPIRIT PRESSURE HALO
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
    // 4. FINE ASCENDING VENOM-VIOLET & BLUE-SILVER SPIRIT EMBERS (`魂力`)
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
      updatePortraitTransform();
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const pointer = { tx: 0, ty: 0, x: 0, y: 0, hovered: false, flare: 0 };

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
      if (now - lastFrameAt < 33) return; // Strict 30fps cap for cool laptop temps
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
          l.side * (wave * 0.045) + pointer.x * 0.09,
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

      // 2) Unified True 3D Cinematic Orbit + Interactive Look-At Rotation!
      // Smooth autonomous micro-sway makes the 3D relief & parallax separation immediately visible!
      const idleScale = prefersReduced ? 0 : 1 - pointer.flare * 0.65;
      const idleYaw = Math.sin(elapsed * 0.85) * 0.088 * idleScale;
      const idlePitch = Math.cos(elapsed * 0.62) * 0.038 * idleScale;

      masterGroup.rotation.y = idleYaw + pointer.x * 0.21;
      masterGroup.rotation.x = idlePitch - pointer.y * 0.11;

      // Sync 3D Volumetric Portrait Shader uniforms (breathing, dynamic Fresnel rim aura, cursor specular!)
      if (portraitMat) {
        portraitMat.uniforms.uTime.value = elapsed;
        portraitMat.uniforms.uPulse.value = spiritPulse;
        portraitMat.uniforms.uFlare.value = pointer.flare;
        portraitMat.uniforms.uPointer.value.set(
          pointer.x + Math.sin(elapsed * 0.85) * 0.28 * idleScale,
          pointer.y + Math.cos(elapsed * 0.62) * 0.16 * idleScale
        );
      }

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
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      cardEl.removeEventListener('pointermove', onMove);
      cardEl.removeEventListener('pointerleave', onLeave);

      portraitGeo.dispose();
      portraitColorTex?.dispose();
      portraitDepthTex?.dispose();
      portraitMat?.dispose();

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
  }, [portraitSrc]);

  return <div ref={hostRef} className="cyber-spider-3d-stage" aria-hidden="true" />;
}
