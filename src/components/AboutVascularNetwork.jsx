import { useEffect, useRef, useState } from 'react';

/**
 * 1) IDE-INTERNAL BIO-STEEL VASCULAR ROOTS
 * Radiates directly behind the 3D Bio-Steel Heart inside the IDE code window:
 * - Left Half: Living Crimson Bio-Arteries weaving organically behind the code lines
 * - Right & Bottom Half: Precision Cyber-Optic Cyan Steel Conduits carrying data-pulses
 * Zero canvas, zero blur filter — 100% crisp hardware-accelerated SVG!
 */
export function IdeVascularBackdrop() {
  return (
    <svg
      className="ide-vascular-svg"
      viewBox="0 0 760 320"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Keeps crimson bio-arteries vivid around the 3D Heart & left port edge,
            while softly attenuating across the middle code text for 100% legibility! */}
        <linearGradient id="ideBioCoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff2e55" stopOpacity="0.92" />
          <stop offset="10%" stopColor="#e11d48" stopOpacity="0.46" />
          <stop offset="56%" stopColor="#be123c" stopOpacity="0.32" />
          <stop offset="76%" stopColor="#ff2e55" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#ff4d6d" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="ideBioWallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9f1239" stopOpacity="0.52" />
          <stop offset="12%" stopColor="#881337" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#881337" stopOpacity="0.14" />
          <stop offset="78%" stopColor="#be123c" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#e11d48" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="ideBioPulseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff758f" stopOpacity="0.95" />
          <stop offset="12%" stopColor="#ff4d6d" stopOpacity="0.52" />
          <stop offset="58%" stopColor="#ff4d6d" stopOpacity="0.44" />
          <stop offset="78%" stopColor="#ff8fa3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff1f2" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="ideSteelCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.96" />
          <stop offset="60%" stopColor="#0ea5e9" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* === LEFT SIDE: ORGANIC CRIMSON BIO-ARTERIES FROM HEART (618, 152) === */}
      {/* Upper Coronary Artery curving gracefully along the TOP margin above code lines */}
      <path
        className="vasc-aura vasc-bio-aura"
        d="M 604 126 C 538 76, 442 26, 314 28 C 204 30, 108 42, 0 58"
      />
      <path
        className="vasc-wall vasc-ide-bio-wall"
        d="M 604 126 C 538 76, 442 26, 314 28 C 204 30, 108 42, 0 58"
      />
      <path
        className="vasc-core vasc-ide-bio-core"
        d="M 604 126 C 538 76, 442 26, 314 28 C 204 30, 108 42, 0 58"
      />
      <path
        className="vasc-pulse vasc-ide-bio-pulse p-fast"
        d="M 604 126 C 538 76, 442 26, 314 28 C 204 30, 108 42, 0 58"
      />

      {/* Mid-Left Primary Bio-Aorta (softened behind code, bright at heart & Portrait bridge) */}
      <path
        className="vasc-wall vasc-ide-bio-wall"
        d="M 594 156 C 510 162, 418 142, 295 154 C 190 164, 95 148, 0 158"
      />
      <path
        className="vasc-core vasc-ide-bio-core"
        d="M 594 156 C 510 162, 418 142, 295 154 C 190 164, 95 148, 0 158"
      />
      <path
        className="vasc-pulse vasc-ide-bio-pulse p-mid"
        d="M 594 156 C 510 162, 418 142, 295 154 C 190 164, 95 148, 0 158"
      />

      {/* Lower Left Branching Bio-Artery sweeping cleanly along the BOTTOM margin below code */}
      <path
        className="vasc-aura vasc-bio-aura"
        d="M 604 184 C 536 246, 448 288, 326 286 C 216 284, 114 268, 0 256"
      />
      <path
        className="vasc-wall vasc-ide-bio-wall"
        d="M 604 184 C 536 246, 448 288, 326 286 C 216 284, 114 268, 0 256"
      />
      <path
        className="vasc-core vasc-ide-bio-core"
        d="M 604 184 C 536 246, 448 288, 326 286 C 216 284, 114 268, 0 256"
      />
      <path
        className="vasc-pulse vasc-ide-bio-pulse p-slow"
        d="M 604 184 C 536 246, 448 288, 326 286 C 216 284, 114 268, 0 256"
      />

      {/* Delicate Organic Dendritic Capillary Forks radiating around the Heart & margins */}
      <path className="vasc-core vasc-bio-thin" d="M 544 92 C 512 46, 474 16, 422 0" />
      <path className="vasc-core vasc-bio-thin" d="M 412 34 C 372 16, 330 6, 268 0" />
      <path className="vasc-core vasc-bio-thin" d="M 538 228 C 504 266, 480 294, 466 320" />
      <path className="vasc-core vasc-bio-thin" d="M 390 284 C 338 296, 286 306, 224 320" />
      <path className="vasc-core vasc-bio-thin" d="M 562 158 C 520 124, 482 104, 434 94" />
      <path className="vasc-core vasc-bio-thin" d="M 564 176 C 524 206, 488 224, 440 232" />

      {/* === RIGHT & DOWNWARD: CYBER-OPTIC STEEL CONDUIT VEINS === */}
      {/* Upper Right Steel Conduit */}
      <path className="vasc-aura vasc-steel-aura" d="M 644 126 L 686 84 L 732 84 L 760 56" />
      <path className="vasc-wall vasc-steel-wall" d="M 644 126 L 686 84 L 732 84 L 760 56" />
      <path className="vasc-core vasc-steel-core" d="M 644 126 L 686 84 L 732 84 L 760 56" />
      <path className="vasc-pulse vasc-steel-pulse p-fast" d="M 644 126 L 686 84 L 732 84 L 760 56" />

      {/* Mid-Right Precision Circuit Vein */}
      <path className="vasc-aura vasc-steel-aura" d="M 652 162 L 704 162 L 728 186 L 760 186" />
      <path className="vasc-wall vasc-steel-wall" d="M 652 162 L 704 162 L 728 186 L 760 186" />
      <path className="vasc-core vasc-steel-core" d="M 652 162 L 704 162 L 728 186 L 760 186" />
      <path className="vasc-pulse vasc-steel-pulse p-mid" d="M 652 162 L 704 162 L 728 186 L 760 186" />

      {/* Secondary Right Steel Spur */}
      <path className="vasc-core vasc-steel-thin" d="M 686 84 L 714 44 L 760 22" />
      <path className="vasc-core vasc-steel-thin" d="M 704 162 L 732 132 L 760 132" />
      <path className="vasc-core vasc-steel-thin" d="M 650 236 L 696 266 L 760 266" />

      {/* Descending Main Steel-Optic Trunk exiting bottom of IDE directly into Bio Card */}
      <path className="vasc-aura vasc-steel-aura" d="M 636 196 C 640 236, 658 264, 658 320" />
      <path className="vasc-wall vasc-steel-wall" d="M 636 196 C 640 236, 658 264, 658 320" />
      <path className="vasc-core vasc-steel-core" d="M 636 196 C 640 236, 658 264, 658 320" />
      <path className="vasc-pulse vasc-steel-pulse p-fast" d="M 636 196 C 640 236, 658 264, 658 320" />

      {/* Descending Left-Bio Aorta Trunk exiting bottom of IDE */}
      <path className="vasc-aura vasc-bio-aura" d="M 608 198 C 594 242, 566 268, 566 320" />
      <path className="vasc-wall vasc-bio-wall" d="M 608 198 C 594 242, 566 268, 566 320" />
      <path className="vasc-core vasc-bio-core" d="M 608 198 C 594 242, 566 268, 566 320" />
      <path className="vasc-pulse vasc-bio-pulse p-mid" d="M 608 198 C 594 242, 566 268, 566 320" />

      {/* Cardiac Core Pulse Rings directly behind 3D Heart (626, 148) */}
      <circle className="vasc-heart-ring vasc-heart-ring-bio" cx="624" cy="148" r="54" />
      <circle className="vasc-heart-ring vasc-heart-ring-steel" cx="630" cy="148" r="68" strokeDasharray="10 8" />

      {/* Glowing Vascular Junction Nodes */}
      <circle className="vasc-node vasc-node-bio" cx="544" cy="92" r="3.2" />
      <circle className="vasc-node vasc-node-bio" cx="412" cy="34" r="2.8" />
      <circle className="vasc-node vasc-node-bio" cx="538" cy="228" r="3.2" />
      <circle className="vasc-node vasc-node-steel" cx="686" cy="84" r="3.2" />
      <circle className="vasc-node vasc-node-steel" cx="704" cy="162" r="3.2" />
      <circle className="vasc-node vasc-node-steel" cx="650" cy="236" r="3.2" />
    </svg>
  );
}

/**
 * 2) FULL `#about` SECTION DYNAMIC BIO-STEEL VASCULAR BRIDGE NETWORK
 * Measures real card positions via ResizeObserver (0 per-frame layout reads!) and draws
 * living braided crimson arteries + cyan cyber conduits linking:
 *   3D Heart -> Formal Portrait Card -> Bio Narrative Card -> 4 Quick Fact Cards -> 3 Pillars!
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

      // Measure un-transformed CSS layout coordinates relative to `.about-vascular-container`
      // so 360-degree chaos assembly & 3D card tilt never skew vascular port alignment!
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

      const paths = [];
      const braids = [];
      const nodes = [];

      // 1. HORIZONTAL CRIMSON BIO-ARTERIAL BRIDGES: Seamless continuation from IdeVascularBackdrop left exits -> Portrait!
      const bodyBox = ideBody || ide;
      const bridgeY1 = bodyBox.top + bodyBox.h * (58 / 320);
      const bridgeY2 = bodyBox.top + bodyBox.h * (158 / 320);
      const bridgeY3 = bodyBox.top + bodyBox.h * (256 / 320);
      const midX = (portrait.right + ide.left) * 0.5;
      paths.push({
        id: 'bridge-bio-top',
        kind: 'bio',
        speed: 'p-fast',
        d: `M ${ide.left + 1} ${bridgeY1} C ${midX + 6} ${bridgeY1 - 11}, ${midX - 6} ${bridgeY1 + 11}, ${portrait.right - 1} ${bridgeY1}`,
      });
      braids.push({
        id: 'braid-bio-top',
        kind: 'bio',
        d: `M ${ide.left + 1} ${bridgeY1 + 5} C ${midX + 5} ${bridgeY1 + 12}, ${midX - 5} ${bridgeY1 - 9}, ${portrait.right - 1} ${bridgeY1 - 4}`,
      });
      paths.push({
        id: 'bridge-bio-mid',
        kind: 'bio',
        speed: 'p-mid',
        d: `M ${ide.left + 1} ${bridgeY2} C ${midX + 7} ${bridgeY2 + 10}, ${midX - 7} ${bridgeY2 - 10}, ${portrait.right - 1} ${bridgeY2}`,
      });
      braids.push({
        id: 'braid-bio-mid',
        kind: 'bio',
        d: `M ${ide.left + 1} ${bridgeY2 - 5} C ${midX + 5} ${bridgeY2 - 12}, ${midX - 5} ${bridgeY2 + 11}, ${portrait.right - 1} ${bridgeY2 + 5}`,
      });
      paths.push({
        id: 'bridge-bio-low',
        kind: 'bio',
        speed: 'p-slow',
        d: `M ${ide.left + 1} ${bridgeY3} C ${midX + 6} ${bridgeY3 - 10}, ${midX - 6} ${bridgeY3 + 10}, ${portrait.right - 1} ${bridgeY3}`,
      });
      nodes.push({ x: portrait.right, y: bridgeY1, kind: 'bio' });
      nodes.push({ x: ide.left, y: bridgeY1, kind: 'bio' });
      nodes.push({ x: portrait.right, y: bridgeY2, kind: 'bio' });
      nodes.push({ x: ide.left, y: bridgeY2, kind: 'bio' });
      nodes.push({ x: portrait.right, y: bridgeY3, kind: 'bio' });
      nodes.push({ x: ide.left, y: bridgeY3, kind: 'bio' });

      // 2. VERTICAL BRAIDED TRUNKS: IDE Bottom (566/760 Crimson + 658/760 Cyan) -> Bio Card Top
      const heartExitBioX = bodyBox.left + bodyBox.w * (566 / 760);
      const heartExitSteelX = bodyBox.left + bodyBox.w * (658 / 760);
      const ideBioGapMidY = (ide.bottom + bio.top) * 0.5;

      paths.push({
        id: 'trunk-bio-ide-bio',
        kind: 'bio',
        speed: 'p-fast',
        d: `M ${heartExitBioX} ${ide.bottom - 1} C ${heartExitBioX - 6} ${ideBioGapMidY}, ${heartExitBioX - 14} ${ideBioGapMidY}, ${heartExitBioX - 18} ${bio.top + 1}`,
      });
      braids.push({
        id: 'braid-trunk-bio',
        kind: 'bio',
        d: `M ${heartExitBioX - 7} ${ide.bottom - 1} C ${heartExitBioX + 4} ${ideBioGapMidY}, ${heartExitBioX - 24} ${ideBioGapMidY}, ${heartExitBioX - 11} ${bio.top + 1}`,
      });
      paths.push({
        id: 'trunk-steel-ide-bio',
        kind: 'steel',
        speed: 'p-fast',
        d: `M ${heartExitSteelX} ${ide.bottom - 1} C ${heartExitSteelX + 4} ${ideBioGapMidY}, ${heartExitSteelX + 10} ${ideBioGapMidY}, ${heartExitSteelX + 12} ${bio.top + 1}`,
      });
      braids.push({
        id: 'braid-trunk-steel',
        kind: 'steel',
        d: `M ${heartExitSteelX + 8} ${ide.bottom - 1} C ${heartExitSteelX - 2} ${ideBioGapMidY}, ${heartExitSteelX + 18} ${ideBioGapMidY}, ${heartExitSteelX + 4} ${bio.top + 1}`,
      });

      // Dual Bio + Steel Crossover Bridges linking Bio Left Edge <-> Portrait Right Lower Edge
      const lowerBridgeY1 = bio.top + bio.h * 0.34;
      const lowerBridgeY2 = bio.top + bio.h * 0.66;
      paths.push({
        id: 'bridge-bio-lower-1',
        kind: 'bio',
        speed: 'p-mid',
        d: `M ${bio.left + 1} ${lowerBridgeY1} C ${midX + 7} ${lowerBridgeY1 - 10}, ${midX - 7} ${lowerBridgeY1 + 10}, ${portrait.right - 1} ${lowerBridgeY1}`,
      });
      paths.push({
        id: 'bridge-steel-lower-2',
        kind: 'steel',
        speed: 'p-slow',
        d: `M ${bio.left + 1} ${lowerBridgeY2} C ${midX + 7} ${lowerBridgeY2 + 10}, ${midX - 7} ${lowerBridgeY2 - 10}, ${portrait.right - 1} ${lowerBridgeY2}`,
      });
      nodes.push({ x: heartExitBioX, y: ide.bottom, kind: 'bio' });
      nodes.push({ x: heartExitSteelX, y: ide.bottom, kind: 'steel' });
      nodes.push({ x: heartExitBioX - 18, y: bio.top, kind: 'bio' });
      nodes.push({ x: heartExitSteelX + 12, y: bio.top, kind: 'steel' });
      nodes.push({ x: portrait.right, y: lowerBridgeY1, kind: 'bio' });
      nodes.push({ x: bio.left, y: lowerBridgeY1, kind: 'bio' });
      nodes.push({ x: portrait.right, y: lowerBridgeY2, kind: 'steel' });
      nodes.push({ x: bio.left, y: lowerBridgeY2, kind: 'steel' });

      // 3. FEEDING CAPILLARIES: Portrait & Bio Bottom -> All 4 Quick Fact Cards!
      facts.forEach((f, idx) => {
        const isBioSide = idx < 2;
        const srcX = isBioSide
          ? portrait.left + portrait.w * (idx === 0 ? 0.32 : 0.78)
          : bio.left + bio.w * (idx === 2 ? 0.34 : 0.78);
        const srcY = isBioSide ? portrait.bottom - 1 : bio.bottom - 1;
        const midY = (srcY + f.top) * 0.5;
        paths.push({
          id: `fact-vein-${idx}`,
          kind: isBioSide ? 'bio' : 'steel',
          speed: idx % 2 === 0 ? 'p-mid' : 'p-fast',
          d: `M ${srcX} ${srcY} C ${srcX} ${midY}, ${f.cx} ${midY}, ${f.cx} ${f.top + 1}`,
        });
        nodes.push({ x: srcX, y: srcY + 1, kind: isBioSide ? 'bio' : 'steel' });
        nodes.push({ x: f.cx, y: f.top, kind: isBioSide ? 'bio' : 'steel' });
      });

      // 4. LOWER ARTERIAL BUS: 4 Quick Fact Cards -> 3 Core Engineering Pillars!
      if (facts.length >= 4 && pillars.length >= 3) {
        const sourceFacts = [facts[0], facts[1], facts[3]];
        pillars.forEach((p, idx) => {
          const sf = sourceFacts[idx] || facts[0];
          const midY = (sf.bottom + p.top) * 0.5;
          const kind = idx === 0 ? 'bio' : idx === 1 ? 'bio' : 'steel';
          paths.push({
            id: `pillar-vein-${idx}`,
            kind,
            speed: idx === 1 ? 'p-fast' : 'p-slow',
            d: `M ${sf.cx} ${sf.bottom - 1} C ${sf.cx} ${midY}, ${p.cx} ${midY}, ${p.cx} ${p.top + 1}`,
          });
          nodes.push({ x: sf.cx, y: sf.bottom, kind });
          nodes.push({ x: p.cx, y: p.top, kind });
        });
      }

      setGeom({
        w: Math.ceil(rootW),
        h: Math.ceil(rootH),
        paths,
        braids,
        nodes,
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
      {geom.paths.map((p) => (
        <g key={p.id}>
          <path className={`vasc-aura vasc-${p.kind}-aura`} d={p.d} />
          <path className={`vasc-wall vasc-${p.kind}-wall`} d={p.d} />
          <path className={`vasc-core vasc-${p.kind}-core`} d={p.d} />
          <path className={`vasc-pulse vasc-${p.kind}-pulse ${p.speed}`} d={p.d} />
        </g>
      ))}
      {(geom.braids || []).map((b) => (
        <path key={b.id} className={`vasc-core vasc-${b.kind}-thin`} d={b.d} />
      ))}
      {geom.nodes.map((n, idx) => (
        <g key={idx}>
          <circle className="vasc-socket-ring" cx={n.x} cy={n.y} r="5.6" />
          <circle
            className={`vasc-node vasc-node-${n.kind} vasc-port-node`}
            cx={n.x}
            cy={n.y}
            r="3.1"
          />
        </g>
      ))}
    </svg>
  );
}
