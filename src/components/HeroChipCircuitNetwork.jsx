import { useEffect, useRef, useState } from 'react';

/**
 * HERO SILICON MICROCHIP / PCB CIRCUIT MATRIX
 * Dynamically measures resting un-transformed CSS layout coordinates of all Hero components
 * inside `#home > .container` (zero per-frame layout reads, zero canvas, zero GPU blur!)
 * and draws 45-degree chamfered PCB bus traces, miniature IC chip packages, solder vias,
 * and glowing travelling electric light packets connecting:
 *   Portrait CPU Die <-> Availability Pill <-> DY VUTHY Title <-> CTA Buttons <-> Meta Bar <-> Planet Switcher
 * Cleanly routes upper & lower buses AROUND the center 3D Earth without obscuring it.
 */
export default function HeroChipCircuitNetwork({ containerRef }) {
  const [geom, setGeom] = useState(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const root = containerRef?.current;
    if (!root || typeof window === 'undefined') return undefined;

    const measure = () => {
      rafRef.current = 0;
      const rootW = root.offsetWidth;
      const rootH = root.offsetHeight;
      if (window.innerWidth < 992 || rootW < 880 || rootH < 360) {
        setGeom(null);
        return;
      }
      const rootRect = root.getBoundingClientRect();

      // Transform-immune layout coordinates relative to `.hero-chip-container`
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

      const badge = rel(root.querySelector('.hero-status-pill'));
      const title = rel(root.querySelector('.hero-display-name'));
      const role = rel(root.querySelector('.hero-role-line'));
      const ctaRow = rel(root.querySelector('.hero-cta-row'));
      const ctaBtns = Array.from(root.querySelectorAll('.hero-cta-row > *')).map(rel).filter(Boolean);
      const metaStrip = rel(root.querySelector('.hero-meta-strip'));
      const metaItems = Array.from(root.querySelectorAll('.hero-meta-item')).map(rel).filter(Boolean);
      const portrait = rel(root.querySelector('.hero-original-frame'));
      const floatTag = rel(root.querySelector('.hero-figure-float-tag'));
      const planetPill = rel(root.querySelector('.hero-planet-control-strip'));

      if (!badge || !title || !ctaRow || !portrait || !planetPill) return;

      const traces = [];
      const thinTraces = [];
      const vias = [];
      const chips = [];

      const rPort = Math.min(portrait.w, portrait.h) * 0.5;
      const pcx = portrait.cx;
      const pcy = portrait.cy;

      // Helper for 45-degree radial point on Portrait CPU ring
      const ptOnRing = (deg, extra = 0) => {
        const rad = (deg * Math.PI) / 180;
        return {
          x: Math.round(pcx + Math.cos(rad) * (rPort + extra)),
          y: Math.round(pcy + Math.sin(rad) * (rPort + extra)),
        };
      };

      // =========================================================================
      // 1. UPPER QUANTUM CLOCK BUS (Portrait Top-Left -> Clean High-Road above Earth -> Badge & Title)
      // =========================================================================
      const pTopL1 = ptOnRing(-132, 3);
      const pTopL2 = ptOnRing(-120, 3);

      const topRailY1 = Math.max(8, badge.top - 16);
      const topRailY2 = badge.cy;
      const diagDrop1 = Math.max(18, Math.abs(pTopL1.y - topRailY1));

      // Lane A: Primary Cyan High-Road Bus into Badge Right Edge
      const turnX1 = Math.max(badge.right + 48, pTopL1.x - diagDrop1);
      traces.push({
        id: 'upper-bus-main',
        kind: 'cyan',
        speed: 'c-fast',
        d: `M ${pTopL1.x} ${pTopL1.y} L ${turnX1} ${topRailY1} L ${badge.right + 28} ${topRailY1} L ${badge.right + 14} ${topRailY2} L ${badge.right + 2} ${topRailY2}`,
      });
      vias.push({ x: pTopL1.x, y: pTopL1.y, kind: 'cyan', ring: true });
      vias.push({ x: badge.right + 2, y: topRailY2, kind: 'cyan', ring: true });

      // Lane B: Parallel Violet High-Road Spur feeding top edge of Status Badge & micro-IC
      const upperChipX = Math.round((badge.right + pTopL2.x) * 0.52);
      const upperChipY = Math.max(4, topRailY1 - 12);
      traces.push({
        id: 'upper-bus-violet',
        kind: 'violet',
        speed: 'c-mid',
        d: `M ${pTopL2.x} ${pTopL2.y} L ${pTopL2.x - 28} ${upperChipY} L ${upperChipX + 10} ${upperChipY} M ${upperChipX - 10} ${upperChipY} L ${badge.cx + 18} ${upperChipY} L ${badge.cx} ${badge.top - 2}`,
      });
      chips.push({ x: upperChipX, y: upperChipY, kind: 'cyan' });
      vias.push({ x: badge.cx, y: badge.top - 2, kind: 'violet', ring: true });

      // Lane C: Clean upper-left microchip stub above DY VUTHY (no line crossing Earth!)
      const titleTopY = title.top - 8;
      thinTraces.push({
        id: 'upper-tap-title',
        kind: 'cyan',
        d: `M ${badge.left + 32} ${badge.bottom + 2} L ${badge.left + 32} ${titleTopY - 8} L ${badge.left + 44} ${titleTopY} L ${title.left + 140} ${titleTopY}`,
      });
      vias.push({ x: badge.left + 32, y: badge.bottom + 2, kind: 'cyan', ring: false });
      vias.push({ x: title.left + 140, y: titleTopY, kind: 'cyan', ring: false });

      // =========================================================================
      // 2. LEFT SPINE MICROCONTROLLER RAIL (Cleanly outside left text margin!)
      // =========================================================================
      const spineX = Math.round(badge.left - 34);
      const spineX2 = spineX + 9;
      const bottomSpineY = (metaStrip ? metaStrip.cy : ctaRow.bottom + 36);

      // Main Vertical Left Silicon Bus Spine
      traces.push({
        id: 'left-spine-main',
        kind: 'cyan',
        speed: 'c-fast',
        d: `M ${badge.left - 2} ${badge.cy} L ${spineX + 10} ${badge.cy} L ${spineX} ${badge.cy + 10} L ${spineX} ${bottomSpineY - 12} L ${spineX + 12} ${bottomSpineY} L ${badge.left - 2} ${bottomSpineY}`,
      });
      vias.push({ x: badge.left - 2, y: badge.cy, kind: 'cyan', ring: true });
      vias.push({ x: badge.left - 2, y: bottomSpineY, kind: 'cyan', ring: true });

      // Secondary Parallel Violet Spine tapping into DY VUTHY. Title & CTA Row
      traces.push({
        id: 'left-spine-violet',
        kind: 'violet',
        speed: 'c-mid',
        d: `M ${title.left - 6} ${title.cy} L ${spineX2 + 6} ${title.cy} L ${spineX2} ${title.cy + 6} L ${spineX2} ${ctaRow.cy - 6} L ${spineX2 + 6} ${ctaRow.cy} L ${ctaRow.left - 2} ${ctaRow.cy}`,
      });
      vias.push({ x: title.left - 6, y: title.cy, kind: 'violet', ring: true });
      vias.push({ x: ctaRow.left - 2, y: ctaRow.cy, kind: 'cyan', ring: true });

      // Micro-IC node on Left Spine
      const leftChipY = Math.round((title.bottom + ctaRow.top) * 0.5);
      chips.push({ x: spineX, y: leftChipY, kind: 'violet' });

      // Crisp Glowing PCB Underline Rail directly beneath DY VUTHY. (between Title and Role!)
      const underTitleY = role ? Math.round((title.bottom + role.top) * 0.5) - 2 : title.bottom + 6;
      const underEndX = Math.min(title.left + 390, rootW * 0.36);
      traces.push({
        id: 'title-underline-bus',
        kind: 'cyan',
        speed: 'c-fast',
        d: `M ${spineX} ${underTitleY} L ${underEndX - 18} ${underTitleY} L ${underEndX} ${underTitleY - 10} L ${underEndX + 26} ${underTitleY - 10}`,
      });
      thinTraces.push({
        id: 'title-underline-sub',
        kind: 'violet',
        d: `M ${title.left + 12} ${underTitleY + 5} L ${underEndX - 42} ${underTitleY + 5} L ${underEndX - 28} ${underTitleY + 12}`,
      });
      vias.push({ x: underEndX + 26, y: underTitleY - 10, kind: 'cyan', ring: true });

      // =========================================================================
      // 3. CTA BUTTONS -> META CREDENTIALS SILICON INTERCONNECT BUS
      // =========================================================================
      if (metaStrip && ctaBtns.length > 0) {
        const busMidY = Math.round((ctaRow.bottom + metaStrip.top) * 0.5) + 4;
        const firstBtn = ctaBtns[0];
        const lastBtn = ctaBtns[ctaBtns.length - 1];
        const busRightX = Math.round(Math.max(lastBtn.right + 16, metaStrip.right));

        // Horizontal Distribution Rail between CTA Buttons & Credentials (valid X & Y!)
        traces.push({
          id: 'cta-meta-rail',
          kind: 'cyan',
          speed: 'c-mid',
          d: `M ${spineX} ${busMidY} L ${busRightX} ${busMidY}`,
        });

        // Vertical pin taps from CTA Buttons down to Distribution Rail
        ctaBtns.forEach((btn, i) => {
          const bx = Math.round(btn.cx);
          thinTraces.push({
            id: `cta-tap-${i}`,
            kind: i === 0 ? 'cyan' : 'violet',
            d: `M ${bx} ${btn.bottom + 1} L ${bx} ${busMidY}`,
          });
          vias.push({ x: bx, y: btn.bottom + 1, kind: i === 0 ? 'cyan' : 'violet', ring: false });
          vias.push({ x: bx, y: busMidY, kind: 'cyan', ring: false });
        });

        // Vertical pin taps from Distribution Rail down into each Meta Credential item
        metaItems.forEach((item, i) => {
          const mx = Math.round(item.cx);
          const tapX = Math.round(mx - 8);
          thinTraces.push({
            id: `meta-tap-${i}`,
            kind: i % 2 === 0 ? 'cyan' : 'violet',
            d: `M ${tapX} ${busMidY} L ${mx} ${busMidY + 8} L ${mx} ${item.top - 2}`,
          });
          vias.push({ x: mx, y: item.top - 2, kind: i % 2 === 0 ? 'cyan' : 'violet', ring: false });
        });

        // Micro-IC chip sitting cleanly under CTA row
        chips.push({ x: Math.round(firstBtn.right + 8), y: busMidY, kind: 'cyan' });
      }

      // =========================================================================
      // 4. LOWER MOTHERBOARD HIGHWAY (Portrait -> Planet Control Pill <-> Left Meta/CTA Strip)
      // =========================================================================
      // Vertical 3-pin silicon bus linking Portrait Bottom / Name Tag -> Planet Control Pill
      const tagBottomY = floatTag ? floatTag.bottom : portrait.bottom;
      const pPillTop = planetPill.top;
      const pinOffsets = [-34, 0, 34];
      pinOffsets.forEach((dx, idx) => {
        const px = Math.round(pcx + dx);
        traces.push({
          id: `portrait-planet-pin-${idx}`,
          kind: idx === 1 ? 'violet' : 'cyan',
          speed: idx === 1 ? 'c-fast' : 'c-mid',
          d: `M ${px} ${tagBottomY + 1} L ${px} ${pPillTop - 1}`,
        });
        vias.push({ x: px, y: pPillTop - 1, kind: idx === 1 ? 'violet' : 'cyan', ring: true });
      });

      // Twin Parallel Lower Highway connecting Planet Switcher Left Edge -> Clean Corridor Below Earth -> Left Meta Strip
      const lowY1 = Math.round(planetPill.cy - 6);
      const lowY2 = Math.round(planetPill.cy + 7);
      const leftAnchorX = metaStrip ? metaStrip.right + 14 : ctaRow.right + 18;
      const leftAnchorY = metaStrip ? metaStrip.cy : ctaRow.cy;
      const lowMidX = Math.round((leftAnchorX + planetPill.left) * 0.5);

      traces.push({
        id: 'lower-highway-cyan',
        kind: 'cyan',
        speed: 'c-fast',
        d: `M ${planetPill.left - 2} ${lowY1} L ${lowMidX + 24} ${lowY1} L ${lowMidX} ${leftAnchorY} L ${leftAnchorX} ${leftAnchorY}`,
      });
      traces.push({
        id: 'lower-highway-violet',
        kind: 'violet',
        speed: 'c-slow',
        d: `M ${planetPill.left - 2} ${lowY2} L ${lowMidX + 18} ${lowY2} L ${lowMidX - 10} ${leftAnchorY + 14} L ${Math.max(spineX + 40, leftAnchorX - 90)} ${leftAnchorY + 14}`,
      });
      vias.push({ x: planetPill.left - 2, y: lowY1, kind: 'cyan', ring: true });
      vias.push({ x: planetPill.left - 2, y: lowY2, kind: 'violet', ring: true });
      vias.push({ x: leftAnchorX, y: leftAnchorY, kind: 'cyan', ring: true });
      chips.push({ x: Math.round((lowMidX + planetPill.left) * 0.54), y: lowY1, kind: 'cyan' });

      // =========================================================================
      // 5. RIGHT-SIDE CPU DIE PERIPHERAL FAN-OUT (Around Portrait & Planet Pill — Pure Silicon Tech Frame!)
      // =========================================================================
      const rightEdgeX = Math.min(rootW - 6, portrait.right + 54);
      const pTR1 = ptOnRing(-42, 3);
      const pTR2 = ptOnRing(-18, 3);
      const pBR1 = ptOnRing(22, 3);
      const pBR2 = ptOnRing(46, 3);
      const pBL1 = ptOnRing(142, 3);

      // Top-Right CPU Fan-Out
      traces.push({
        id: 'cpu-fan-tr1',
        kind: 'cyan',
        speed: 'c-mid',
        d: `M ${pTR1.x} ${pTR1.y} L ${pTR1.x + 26} ${pTR1.y - 26} L ${rightEdgeX} ${pTR1.y - 26}`,
      });
      thinTraces.push({
        id: 'cpu-fan-tr2',
        kind: 'violet',
        d: `M ${pTR2.x} ${pTR2.y} L ${rightEdgeX - 16} ${pTR2.y} L ${rightEdgeX} ${pTR2.y - 16} L ${rightEdgeX} ${Math.max(12, pTR1.y - 54)}`,
      });
      vias.push({ x: pTR1.x, y: pTR1.y, kind: 'cyan', ring: true });
      vias.push({ x: rightEdgeX, y: pTR1.y - 26, kind: 'cyan', ring: true });
      vias.push({ x: rightEdgeX, y: Math.max(12, pTR1.y - 54), kind: 'violet', ring: false });

      // Bottom-Right CPU Fan-Out wrapping around into Planet Pill Right Edge
      traces.push({
        id: 'cpu-fan-br1',
        kind: 'violet',
        speed: 'c-fast',
        d: `M ${pBR1.x} ${pBR1.y} L ${rightEdgeX - 8} ${pBR1.y} L ${rightEdgeX} ${pBR1.y + 8} L ${rightEdgeX} ${planetPill.cy - 8} L ${rightEdgeX - 8} ${planetPill.cy} L ${planetPill.right + 2} ${planetPill.cy}`,
      });
      thinTraces.push({
        id: 'cpu-fan-br2',
        kind: 'cyan',
        d: `M ${pBR2.x} ${pBR2.y} L ${pBR2.x + 20} ${pBR2.y + 20} L ${rightEdgeX - 14} ${pBR2.y + 20}`,
      });
      vias.push({ x: pBR1.x, y: pBR1.y, kind: 'violet', ring: true });
      vias.push({ x: planetPill.right + 2, y: planetPill.cy, kind: 'violet', ring: true });
      vias.push({ x: rightEdgeX - 14, y: pBR2.y + 20, kind: 'cyan', ring: false });
      chips.push({ x: rightEdgeX, y: Math.round((pBR1.y + planetPill.cy) * 0.5), kind: 'cyan' });

      // Bottom-Left CPU Spur dropping cleanly toward lower highway
      thinTraces.push({
        id: 'cpu-fan-bl1',
        kind: 'cyan',
        d: `M ${pBL1.x} ${pBL1.y} L ${pBL1.x - 24} ${pBL1.y + 24} L ${pBL1.x - 24} ${lowY1}`,
      });
      vias.push({ x: pBL1.x, y: pBL1.y, kind: 'cyan', ring: false });
      vias.push({ x: pBL1.x - 24, y: lowY1, kind: 'cyan', ring: false });

      setGeom({
        w: Math.ceil(rootW),
        h: Math.ceil(rootH),
        traces,
        thinTraces,
        vias,
        chips,
      });
    };

    const schedule = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(measure);
    };

    const initTimer = window.setTimeout(schedule, 220);
    let settleTimer = window.setTimeout(schedule, 1250);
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
      className="hero-chip-circuit-svg"
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      width={geom.w}
      height={geom.h}
      fill="none"
      aria-hidden="true"
    >
      {/* Fine Architectural PCB Sub-Traces */}
      {geom.thinTraces.map((t) => (
        <g key={t.id}>
          <path className={`chip-trace-thin chip-trace-thin-${t.kind}`} d={t.d} />
          <path className={`chip-trace-spark chip-spark-${t.kind} c-slow`} d={t.d} />
        </g>
      ))}

      {/* Primary Glowing 45-Degree Silicon Bus Traces (Dual Counter-Flowing Plasma Streams!) */}
      {geom.traces.map((t) => (
        <g key={t.id}>
          <path className={`chip-trace-aura chip-aura-${t.kind}`} d={t.d} />
          <path className={`chip-trace-sheath chip-sheath-${t.kind}`} d={t.d} />
          <path className={`chip-trace-base chip-base-${t.kind}`} d={t.d} />
          <path className={`chip-trace-pulse chip-pulse-${t.kind} ${t.speed}`} d={t.d} />
          <path className={`chip-trace-counter chip-counter-${t.kind} ${t.speed}`} d={t.d} />
        </g>
      ))}

      {/* Miniature Surface-Mount IC Microchip Packages + Etched Telemetry Tags */}
      {geom.chips.map((c, idx) => {
        const LABELS = ['SYS_CLK', 'CPU_IO', 'BUS_64B', 'PWR_BUS', 'NEURAL'];
        const tag = LABELS[idx % LABELS.length];
        return (
          <g key={idx} className={`chip-ic-pkg chip-ic-${c.kind}`} transform={`translate(${c.x}, ${c.y})`}>
            <line className="chip-ic-leg" x1="-11" y1="-3.5" x2="11" y2="-3.5" />
            <line className="chip-ic-leg" x1="-11" y1="3.5" x2="11" y2="3.5" />
            <line className="chip-ic-leg" x1="-3.5" y1="-11" x2="-3.5" y2="11" />
            <line className="chip-ic-leg" x1="3.5" y1="-11" x2="3.5" y2="11" />
            <rect className="chip-ic-body" x="-7.5" y="-7.5" width="15" height="15" rx="2.2" />
            <rect className="chip-ic-die" x="-3" y="-3" width="6" height="6" rx="1" />
            <text className="chip-ic-label" x="13" y="-8">
              {tag}
            </text>
          </g>
        );
      })}

      {/* Solder Via Pads & Plug-In Contact Nodes */}
      {geom.vias.map((v, idx) => (
        <g key={idx}>
          {v.ring ? <circle className={`chip-via-ring chip-via-ring-${v.kind}`} cx={v.x} cy={v.y} r="5.2" /> : null}
          <circle
            className={`chip-via-dot chip-via-dot-${v.kind}`}
            cx={v.x}
            cy={v.y}
            r={v.ring ? '2.6' : '2.2'}
          />
        </g>
      ))}
    </svg>
  );
}
