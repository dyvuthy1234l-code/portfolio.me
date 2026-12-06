import { useEffect, useMemo, useRef, useState } from 'react';

const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Generates mathematically clean orb-weaver spider-web geometry centered on the 3D Bio-Steel Heart
 * inside the IDE split container (`760 x 320`, heart core at `626, 148`).
 * - Left hemisphere = Crimson Bio-Silk (`bio`)
 * - Right & lower-right hemisphere = Sapphire Steel-Silk (`steel`)
 * Zero canvas, zero blur filter — razor-fine vector silk!
 */
function buildIdeSpiderWeb() {
  const cx = 626;
  const cy = 148;

  // 16 balanced radial spoke angles (degrees) radiating outward from the 3D Heart core
  const spokeAngles = [
    -98, -72, -44, -18, 6, 30, 56, 82, // right / top-right / bottom-right (steel + upper transition)
    106, 130, 152, 170, 188, 206, 224, 244, // left bio hemisphere sweeping behind profile.js
  ];

  // Ray-box intersection with `0..760` x `0..320` so every spoke anchors crisply to the IDE edge
  const rayToBounds = (deg) => {
    const rad = (deg * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    let tMin = Infinity;

    if (dx > 0.0001) tMin = Math.min(tMin, (760 - cx) / dx);
    else if (dx < -0.0001) tMin = Math.min(tMin, (0 - cx) / dx);

    if (dy > 0.0001) tMin = Math.min(tMin, (320 - cy) / dy);
    else if (dy < -0.0001) tMin = Math.min(tMin, (0 - cy) / dy);

    return {
      x: cx + dx * tMin,
      y: cy + dy * tMin,
      dist: tMin,
      dx,
      dy,
      deg,
    };
  };

  const spokes = spokeAngles.map((deg, idx) => {
    const end = rayToBounds(deg);
    const rad = (deg * Math.PI) / 180;
    // Left half of heart (`cos < -0.08`) is organic crimson bio-web; right half is sapphire steel-web
    const kind = Math.cos(rad) < -0.08 ? 'bio' : 'steel';
    // Start subtly inside the heart silhouette (`r = 26`) so spokes visually erupt out of the heart
    const sx = cx + end.dx * 26;
    const sy = cy + end.dy * 26;
    // Slight organic curve only on long left bio spokes; taut precision on steel spokes
    const midR = end.dist * 0.52;
    const bend = kind === 'bio' ? (idx % 2 === 0 ? -7 : 7) : 0;
    const mx = cx + end.dx * midR - end.dy * bend;
    const my = cy + end.dy * midR + end.dx * bend;

    const isPrimary =
      deg === 152 ||
      deg === 170 ||
      deg === 188 ||
      deg === 206 ||
      deg === 106 ||
      deg === 82 ||
      deg === -18 ||
      deg === 30;

    return {
      id: `spoke-${idx}`,
      deg,
      rad,
      dx: end.dx,
      dy: end.dy,
      dist: end.dist,
      kind,
      isPrimary,
      speed: idx % 3 === 0 ? 'p-fast' : idx % 3 === 1 ? 'p-mid' : 'p-slow',
      d: `M ${pt(sx, sy)} Q ${pt(mx, my)}, ${pt(end.x, end.y)}`,
    };
  });

  // 7 Concentric Scalloped Catenary Spider-Silk Rings around the 3D Heart!
  const ringRadii = [56, 92, 134, 184, 242, 312, 396];
  const silkArcs = [];
  const dewdrops = [];

  ringRadii.forEach((r, rIdx) => {
    for (let i = 0; i < spokes.length; i += 1) {
      const a = spokes[i];
      const b = spokes[(i + 1) % spokes.length];

      // Skip arcs that fall completely outside the IDE viewport
      if (r > Math.max(a.dist, b.dist) + 18) continue;

      const rA = Math.min(r, a.dist);
      const rB = Math.min(r, b.dist);
      if (rA < 42 || rB < 42) continue;

      const x1 = cx + a.dx * rA;
      const y1 = cy + a.dy * rA;
      const x2 = cx + b.dx * rB;
      const y2 = cy + b.dy * rB;

      // Skip degenerate tiny corner clips
      if (Math.hypot(x2 - x1, y2 - y1) < 12) continue;

      // Concave spider-web catenary pull (13% inward toward the 3D Heart core!)
      const midX = (x1 + x2) * 0.5;
      const midY = (y1 + y2) * 0.5;
      const pull = 0.87;
      const ctrlX = cx + (midX - cx) * pull;
      const ctrlY = cy + (midY - cy) * pull;

      const kind = a.kind === 'bio' && b.kind === 'bio' ? 'bio' : a.kind === 'steel' && b.kind === 'steel' ? 'steel' : 'hybrid';

      silkArcs.push({
        id: `silk-${rIdx}-${i}`,
        kind,
        ringIdx: rIdx,
        d: `M ${pt(x1, y1)} Q ${pt(ctrlX, ctrlY)}, ${pt(x2, y2)}`,
      });

      // Tiny jewel-like dewdrop micro-nodes at key inner/mid radial intersections
      if ((rIdx === 1 || rIdx === 2 || rIdx === 3) && i % 2 === 0 && r <= a.dist - 6) {
        dewdrops.push({
          id: `dew-${rIdx}-${i}`,
          x: x1,
          y: y1,
          kind: a.kind,
          r: rIdx === 1 ? 2.1 : 1.55,
        });
      }
    }
  });

  return { spokes, silkArcs, dewdrops };
}

/**
 * 1) IDE-INTERNAL BIO-STEEL SPIDER-WEB BACKDROP
 * Radiates a clean, gossamer crimson+sapphire spider-web directly from the 3D Heart.
 */
export function IdeVascularBackdrop() {
  const web = useMemo(() => buildIdeSpiderWeb(), []);

  return (
    <svg
      className="ide-vascular-svg"
      viewBox="0 0 760 320"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Studio-backlit horizontal fade: vivid around the 3D Heart & left border,
            gossamer-soft behind `profile.js` code lines so text stays 100% razor-sharp! */}
        <linearGradient id="ideWebBioSpoke" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.72" />
          <stop offset="14%" stopColor="#f43f5e" stopOpacity="0.30" />
          <stop offset="56%" stopColor="#e11d48" stopOpacity="0.24" />
          <stop offset="76%" stopColor="#f43f5e" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#ff4d6d" stopOpacity="0.88" />
        </linearGradient>

        <linearGradient id="ideWebBioSilk" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.44" />
          <stop offset="16%" stopColor="#e11d48" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#e11d48" stopOpacity="0.16" />
          <stop offset="78%" stopColor="#fb7185" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0.58" />
        </linearGradient>

        <linearGradient id="ideWebBioPulse" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fda4af" stopOpacity="0.88" />
          <stop offset="16%" stopColor="#fb7185" stopOpacity="0.42" />
          <stop offset="58%" stopColor="#fb7185" stopOpacity="0.38" />
          <stop offset="78%" stopColor="#fda4af" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#fff1f2" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="ideWebHybrid" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.52" />
        </linearGradient>
      </defs>

      {/* Concentric Scalloped Spider-Silk Rings */}
      {web.silkArcs.map((arc) => (
        <path
          key={arc.id}
          className={`vasc-silk vasc-silk-${arc.kind}`}
          d={arc.d}
        />
      ))}

      {/* 16 Radial Heart Spokes + Smooth Cardiac Liquid Pulses on Primary Spokes */}
      {web.spokes.map((s) => (
        <g key={s.id}>
          <path
            className={`vasc-spoke ${s.kind === 'bio' ? 'vasc-ide-bio-spoke' : 'vasc-steel-spoke'} ${s.isPrimary ? 'is-primary' : ''}`}
            d={s.d}
          />
          {s.isPrimary ? (
            <path
              className={`vasc-pulse ${s.kind === 'bio' ? 'vasc-ide-bio-pulse' : 'vasc-steel-pulse'} ${s.speed}`}
              d={s.d}
            />
          ) : null}
        </g>
      ))}

      {/* Subtle Heart Core Silk Halo */}
      <circle className="vasc-heart-ring vasc-heart-ring-bio" cx="626" cy="148" r="56" />
      <circle className="vasc-heart-ring vasc-heart-ring-steel" cx="626" cy="148" r="72" strokeDasharray="6 8" />

      {/* Jewel-Like Dewdrop Intersections */}
      {web.dewdrops.map((d) => (
        <circle
          key={d.id}
          className={`vasc-dew vasc-dew-${d.kind}`}
          cx={d.x}
          cy={d.y}
          r={d.r}
        />
      ))}
    </svg>
  );
}

/**
 * 2) FULL `#about` SECTION CLEAN INTERCONNECTED SPIDER-WEB LATTICE
 * Weaves delicate cross-linked catenary spider-silk bridges across every card gutter:
 *   3D Heart / IDE <-> Portrait <-> Bio Narrative -> 4 Quick Facts -> 3 Core Engineering Pillars!
 */
export function AboutSectionVascularWeb({ containerRef }) {
  const [geom, setGeom] = useState(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const root = containerRef?.current;
    if (!root || typeof window === 'undefined') return undefined;

    const measure = () => {
      rafRef.current = 0;
      const rootW = root.offsetWidth;
      const rootH = root.offsetHeight;
      if (window.innerWidth < 992 || rootW < 880 || rootH < 200) {
        setGeom(null);
        return;
      }
      const rootRect = root.getBoundingClientRect();

      const rel = (el) => {
        if (!el) return null;
        let x = 0;
        let y = 0;
        let cur = el;
        while (cur && cur !== root) {
          x += cur.offsetLeft || 0;
          y += cur.offsetTop || 0;
          cur = cur.offsetParent;
        }
        if (cur === root && el.offsetWidth > 0 && el.offsetHeight > 0) {
          const w = el.offsetWidth;
          const h = el.offsetHeight;
          return {
            left: x,
            right: x + w,
            top: y,
            bottom: y + h,
            cx: x + w * 0.5,
            cy: y + h * 0.5,
            w,
            h,
          };
        }
        const r = el.getBoundingClientRect();
        return {
          left: r.left - rootRect.left,
          right: r.right - rootRect.left,
          top: r.top - rootRect.top,
          bottom: r.bottom - rootRect.top,
          cx: r.left - rootRect.left + r.width * 0.5,
          cy: r.top - rootRect.top + r.height * 0.5,
          w: r.width,
          h: r.height,
        };
      };

      const portrait = rel(root.querySelector('.about-portrait-card-wrap'));
      const ide = rel(root.querySelector('.about-ide-card-wrap'));
      const ideBody = rel(root.querySelector('.ide-body-split'));
      const bio = rel(root.querySelector('.about-bio-card-wrap'));
      const facts = Array.from(root.querySelectorAll('.about-fact-card')).map(rel).filter(Boolean);
      const pillars = Array.from(root.querySelectorAll('.about-pillar-card')).map(rel).filter(Boolean);

      if (!portrait || !ide || !bio) return;

      const spokes = [];
      const silks = [];
      const dewdrops = [];

      const bodyBox = ideBody || ide;
      const midX = (portrait.right + ide.left) * 0.5;
      const gapW = Math.max(16, ide.left - portrait.right);

      // Helper to add a taut catenary spider-silk bridge + optional pulse
      const addSpoke = (id, x1, y1, x2, y2, kind, speed = 'p-mid', sagX = 0, sagY = 0, pulse = true) => {
        const mx = (x1 + x2) * 0.5 + sagX;
        const my = (y1 + y2) * 0.5 + sagY;
        spokes.push({
          id,
          kind,
          speed,
          pulse,
          d: `M ${pt(x1, y1)} Q ${pt(mx, my)}, ${pt(x2, y2)}`,
        });
      };

      const addSilk = (id, x1, y1, x2, y2, kind, sagX = 0, sagY = 0) => {
        const mx = (x1 + x2) * 0.5 + sagX;
        const my = (y1 + y2) * 0.5 + sagY;
        silks.push({
          id,
          kind,
          d: `M ${pt(x1, y1)} Q ${pt(mx, my)}, ${pt(x2, y2)}`,
        });
      };

      // =========================================================================
      // 1. CENTER VERTICAL GUTTER SPIDER-WEB LATTICE (IDE & Bio <-> Portrait)
      // =========================================================================
      const gutterAnchors = [
        { yL: bodyBox.top + bodyBox.h * 0.14, yR: bodyBox.top + bodyBox.h * 0.18, kind: 'bio', pulse: true, speed: 'p-fast' },
        { yL: bodyBox.top + bodyBox.h * 0.38, yR: bodyBox.top + bodyBox.h * 0.42, kind: 'bio', pulse: false, speed: 'p-mid' },
        { yL: bodyBox.top + bodyBox.h * 0.58, yR: bodyBox.top + bodyBox.h * 0.54, kind: 'bio', pulse: true, speed: 'p-mid' },
        { yL: bodyBox.top + bodyBox.h * 0.84, yR: bodyBox.top + bodyBox.h * 0.80, kind: 'bio', pulse: true, speed: 'p-slow' },
        { yL: bio.top + bio.h * 0.16, yR: bio.top + bio.h * 0.20, kind: 'bio', pulse: false, speed: 'p-mid' },
        { yL: bio.top + bio.h * 0.48, yR: bio.top + bio.h * 0.44, kind: 'bio', pulse: true, speed: 'p-mid' },
        { yL: bio.top + bio.h * 0.78, yR: bio.top + bio.h * 0.76, kind: 'steel', pulse: true, speed: 'p-slow' },
      ];

      gutterAnchors.forEach((a, i) => {
        addSpoke(
          `gutter-spoke-${i}`,
          ide.left + 1,
          a.yR,
          portrait.right - 1,
          a.yL,
          a.kind,
          a.speed,
          0,
          i % 2 === 0 ? -4 : 4,
          a.pulse
        );
        dewdrops.push({ x: portrait.right, y: a.yL, kind: a.kind, r: 2.0 });
        dewdrops.push({ x: ide.left, y: a.yR, kind: a.kind, r: 2.0 });
      });

      // Vertical Scalloped Spider-Silk Threads weaving ALL horizontal gutter spokes together!
      const tierXs = [
        portrait.right + gapW * 0.32,
        portrait.right + gapW * 0.68,
      ];
      tierXs.forEach((tx, tIdx) => {
        for (let i = 0; i < gutterAnchors.length - 1; i += 1) {
          const a = gutterAnchors[i];
          const b = gutterAnchors[i + 1];
          const frac = (tx - portrait.right) / gapW;
          const y1 = a.yL + (a.yR - a.yL) * frac;
          const y2 = b.yL + (b.yR - b.yL) * frac;
          // Concave spider-web scallop curve between consecutive horizontal strands!
          addSilk(
            `gutter-silk-${tIdx}-${i}`,
            tx,
            y1,
            tx,
            y2,
            b.kind,
            tIdx === 0 ? 4.5 : -4.5,
            0
          );
          if (i % 2 === 0) {
            dewdrops.push({ x: tx, y: y1, kind: a.kind, r: 1.4 });
          }
        }
      });

      // Diagonal spider-web cross-braces in the IDE/Bio junction pocket
      addSilk(
        'gutter-diag-1',
        ide.left + 1,
        ide.bottom - 10,
        portrait.right - 1,
        bio.top + 18,
        'bio',
        -3,
        -6
      );
      addSilk(
        'gutter-diag-2',
        ide.left + 1,
        bio.top + 12,
        portrait.right - 1,
        ide.bottom - 14,
        'steel',
        3,
        6
      );

      // =========================================================================
      // 2. IDE -> BIO HORIZONTAL GUTTER: FANNING HEART-ROOT SPIDER-WEB CANOPY
      // =========================================================================
      const heartCenterX = bodyBox.left + bodyBox.w * (626 / 760);
      const fanStrands = [
        { xTop: heartCenterX - 160, xBot: heartCenterX - 210, kind: 'bio', pulse: false },
        { xTop: heartCenterX - 72, xBot: heartCenterX - 96, kind: 'bio', pulse: true },
        { xTop: heartCenterX - 18, xBot: heartCenterX - 24, kind: 'bio', pulse: true },
        { xTop: heartCenterX + 26, xBot: heartCenterX + 34, kind: 'steel', pulse: true },
        { xTop: heartCenterX + 76, xBot: heartCenterX + 102, kind: 'steel', pulse: false },
      ].filter((s) => s.xTop > ide.left + 16 && s.xTop < ide.right - 12 && s.xBot > bio.left + 16 && s.xBot < bio.right - 12);

      fanStrands.forEach((s, i) => {
        addSpoke(
          `ide-bio-fan-${i}`,
          s.xTop,
          ide.bottom - 1,
          s.xBot,
          bio.top + 1,
          s.kind,
          i % 2 === 0 ? 'p-fast' : 'p-mid',
          0,
          0,
          s.pulse
        );
        dewdrops.push({ x: s.xTop, y: ide.bottom, kind: s.kind, r: 1.9 });
        dewdrops.push({ x: s.xBot, y: bio.top, kind: s.kind, r: 1.9 });
      });

      // 2 Concave Spider-Silk Cross-Threads weaving across the IDE -> Bio heart-root fan!
      [0.36, 0.68].forEach((ratio, rIdx) => {
        const y = ide.bottom + (bio.top - ide.bottom) * ratio;
        for (let i = 0; i < fanStrands.length - 1; i += 1) {
          const a = fanStrands[i];
          const b = fanStrands[i + 1];
          const x1 = a.xTop + (a.xBot - a.xTop) * ratio;
          const x2 = b.xTop + (b.xBot - b.xTop) * ratio;
          addSilk(
            `ide-bio-silk-${rIdx}-${i}`,
            x1,
            y,
            x2,
            y,
            b.kind,
            0,
            -4.5
          );
          if (rIdx === 0) {
            dewdrops.push({ x: x1, y, kind: a.kind, r: 1.3 });
          }
        }
      });

      // =========================================================================
      // 3. LOWER WEB CANOPY: Portrait & Bio -> 4 Quick Fact Cards (with Silk Cross-Web!)
      // =========================================================================
      const factSpokes = [];
      facts.forEach((f, idx) => {
        const isBioSide = idx < 2;
        const kind = isBioSide ? 'bio' : 'steel';
        const srcX = isBioSide
          ? portrait.left + portrait.w * (idx === 0 ? 0.30 : 0.78)
          : bio.left + bio.w * (idx === 2 ? 0.32 : 0.78);
        const srcY = isBioSide ? portrait.bottom - 1 : bio.bottom - 1;
        addSpoke(
          `fact-spoke-${idx}`,
          srcX,
          srcY,
          f.cx,
          f.top + 1,
          kind,
          idx % 2 === 0 ? 'p-mid' : 'p-fast',
          0,
          0,
          true
        );
        // Secondary fine spider-web lateral guy-wire anchoring each fact card corner
        const auxX = srcX + (idx % 2 === 0 ? 38 : -38);
        addSilk(`fact-guy-${idx}`, auxX, srcY, f.cx + (idx % 2 === 0 ? 28 : -28), f.top + 1, kind, 0, -4);
        dewdrops.push({ x: srcX, y: srcY, kind, r: 1.9 });
        dewdrops.push({ x: f.cx, y: f.top, kind, r: 2.0 });
        factSpokes.push({ srcX, srcY, dstX: f.cx, dstY: f.top, kind });
      });

      // Scalloped horizontal spider-silk thread uniting all 4 Quick Fact spokes!
      if (factSpokes.length >= 2) {
        const ratio = 0.52;
        for (let i = 0; i < factSpokes.length - 1; i += 1) {
          const a = factSpokes[i];
          const b = factSpokes[i + 1];
          const x1 = a.srcX + (a.dstX - a.srcX) * ratio;
          const y1 = a.srcY + (a.dstY - a.srcY) * ratio;
          const x2 = b.srcX + (b.dstX - b.srcX) * ratio;
          const y2 = b.srcY + (b.dstY - b.srcY) * ratio;
          addSilk(`fact-cross-${i}`, x1, y1, x2, y2, i === 0 ? 'bio' : 'steel', 0, -5.5);
          dewdrops.push({ x: x1, y: y1, kind: a.kind, r: 1.4 });
        }
      }

      // =========================================================================
      // 4. FOUNDATION SILK WEB: 4 Quick Facts -> 3 Core Engineering Pillars
      // =========================================================================
      if (facts.length >= 4 && pillars.length >= 3) {
        const pairs = [
          { f: facts[0], p: pillars[0], kind: 'bio', pulse: true },
          { f: facts[1], p: pillars[0], kind: 'bio', pulse: false },
          { f: facts[1], p: pillars[1], kind: 'bio', pulse: true },
          { f: facts[2], p: pillars[1], kind: 'steel', pulse: false },
          { f: facts[2], p: pillars[2], kind: 'steel', pulse: true },
          { f: facts[3], p: pillars[2], kind: 'steel', pulse: true },
        ];
        pairs.forEach((pair, idx) => {
          if (pair.pulse) {
            addSpoke(
              `pillar-spoke-${idx}`,
              pair.f.cx,
              pair.f.bottom - 1,
              pair.p.cx,
              pair.p.top + 1,
              pair.kind,
              idx % 2 === 0 ? 'p-mid' : 'p-slow',
              0,
              0,
              true
            );
          } else {
            addSilk(
              `pillar-cross-${idx}`,
              pair.f.cx,
              pair.f.bottom - 1,
              pair.p.cx,
              pair.p.top + 1,
              pair.kind,
              0,
              -4
            );
          }
          dewdrops.push({ x: pair.f.cx, y: pair.f.bottom, kind: pair.kind, r: 1.7 });
          dewdrops.push({ x: pair.p.cx, y: pair.p.top, kind: pair.kind, r: 2.0 });
        });
      }

      // =========================================================================
      // 5. SUBTLE OUTER CORNER ANCHOR WEBS (Portrait Top-Left & IDE Top-Right)
      // =========================================================================
      const pTLx = portrait.left - 24;
      const pTLy = portrait.top + 22;
      addSilk('corner-tl-1', portrait.left + 1, portrait.top + 48, pTLx, pTLy + 56, 'bio', 6, -4);
      addSilk('corner-tl-2', portrait.left + 1, portrait.top + 96, pTLx, pTLy + 56, 'bio', 5, 4);
      addSilk('corner-tl-3', portrait.left + 1, portrait.top + 148, pTLx + 6, pTLy + 116, 'bio', 5, 0);
      addSilk('corner-tl-arc', pTLx, pTLy + 56, pTLx + 6, pTLy + 116, 'bio', 7, 0);
      dewdrops.push({ x: pTLx, y: pTLy + 56, kind: 'bio', r: 1.6 });

      const iTRx = ide.right + 24;
      const iTRy = ide.top + 38;
      addSilk('corner-tr-1', ide.right - 1, ide.top + 56, iTRx, iTRy + 52, 'steel', -6, -4);
      addSilk('corner-tr-2', ide.right - 1, ide.top + 112, iTRx, iTRy + 52, 'steel', -5, 4);
      addSilk('corner-tr-3', ide.right - 1, ide.top + 168, iTRx - 6, iTRy + 118, 'steel', -5, 0);
      addSilk('corner-tr-arc', iTRx, iTRy + 52, iTRx - 6, iTRy + 118, 'steel', -7, 0);
      dewdrops.push({ x: iTRx, y: iTRy + 52, kind: 'steel', r: 1.6 });

      // Subtle center vertical collector line through midX uniting the gutter web cleanly
      addSilk(
        'gutter-spine',
        midX,
        gutterAnchors[0].yL,
        midX,
        gutterAnchors[gutterAnchors.length - 1].yR,
        'bio',
        0,
        0
      );

      setGeom({
        w: Math.ceil(rootW),
        h: Math.ceil(rootH),
        spokes,
        silks,
        dewdrops,
      });
    };

    const schedule = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(measure);
    };

    const initTimer = window.setTimeout(schedule, 260);
    let settleTimer = 0;
    const ro = new ResizeObserver(schedule);
    ro.observe(root);
    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            schedule();
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(schedule, 1100);
          }
        },
        { threshold: 0.05 }
      );
      io.observe(root);
    }
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(settleTimer);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [containerRef]);

  if (!geom) return null;

  return (
    <svg
      className="about-vascular-web-svg"
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      width={geom.w}
      height={geom.h}
      fill="none"
      aria-hidden="true"
    >
      {/* Gossamer Catenary Spider-Silk Cross-Threads */}
      {geom.silks.map((s) => (
        <path key={s.id} className={`vasc-silk vasc-silk-ext-${s.kind}`} d={s.d} />
      ))}

      {/* Primary Taut Vascular Spokes + Smooth Cardiac Liquid Pulses */}
      {geom.spokes.map((sp) => (
        <g key={sp.id}>
          <path className={`vasc-spoke-halo vasc-halo-${sp.kind}`} d={sp.d} />
          <path className={`vasc-spoke vasc-spoke-ext-${sp.kind} is-primary`} d={sp.d} />
          {sp.pulse ? (
            <path className={`vasc-pulse vasc-${sp.kind}-pulse ${sp.speed}`} d={sp.d} />
          ) : null}
        </g>
      ))}

      {/* Jewel-Like Dewdrop Intersections */}
      {geom.dewdrops.map((d, idx) => (
        <circle
          key={idx}
          className={`vasc-dew vasc-dew-${d.kind} vasc-port-node`}
          cx={d.x}
          cy={d.y}
          r={d.r}
        />
      ))}
    </svg>
  );
}
