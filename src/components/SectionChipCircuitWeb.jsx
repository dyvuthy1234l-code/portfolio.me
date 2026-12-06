import { useEffect, useRef, useState } from 'react';

const p = (x, y) => `${Math.round(x)} ${Math.round(y)}`;

/**
 * UNIVERSAL SECTION SILICON MICROCHIP / PCB CIRCUIT ENGINE
 * Renders zero-blur, transform-immune 45-degree chamfered PCB bus traces, miniature IC chip
 * packages, solder via rings, and travelling electric light packets across every section:
 *   variant = "skills" | "projects" | "experience" | "education" | "contact"
 *
 * Performance Guarantee:
 * - Zero <canvas>, zero filter:blur(), zero per-frame layout reads.
 * - Uses IntersectionObserver (`isActive`) to pause offscreen CSS animations (`is-pcb-active`),
 *   so only 1-2 visible sections animate at any moment!
 */
export default function SectionChipCircuitWeb({
  containerRef,
  variant = 'skills',
  watchKey = '',
}) {
  const [geom, setGeom] = useState(null);
  const [isActive, setIsActive] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined'
  );
  const rafRef = useRef(0);

  useEffect(() => {
    const root = containerRef?.current;
    if (!root || typeof window === 'undefined') return undefined;

    const measure = () => {
      rafRef.current = 0;
      const rootW = root.offsetWidth;
      const rootH = root.offsetHeight;
      if (window.innerWidth < 992 || rootW < 860 || rootH < 200) {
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

      const traces = [];
      const thinTraces = [];
      const vias = [];
      const chips = [];

      const heading = rel(root.querySelector('.section-heading'));
      const filterBar = rel(root.querySelector('.filter-pill-bar'));

      // Shared Helper: Add crisp outer left & right perimeter silicon backbone spines
      const addPerimeterRails = (topY, bottomY, leftAnchorX, rightAnchorX) => {
        const lx = Math.round(leftAnchorX - 24);
        const rx = Math.round(rightAnchorX + 24);
        const midY = Math.round((topY + bottomY) * 0.5);

        traces.push({
          id: `${variant}-rail-left`,
          kind: 'cyan',
          speed: 'c-slow',
          d: `M ${p(leftAnchorX, topY + 24)} L ${p(lx + 10, topY + 24)} L ${p(lx, topY + 34)} L ${p(lx, bottomY - 34)} L ${p(lx + 10, bottomY - 24)} L ${p(leftAnchorX, bottomY - 24)}`,
        });
        traces.push({
          id: `${variant}-rail-right`,
          kind: 'violet',
          speed: 'c-mid',
          d: `M ${p(rightAnchorX, topY + 32)} L ${p(rx - 10, topY + 32)} L ${p(rx, topY + 42)} L ${p(rx, bottomY - 42)} L ${p(rx - 10, bottomY - 32)} L ${p(rightAnchorX, bottomY - 32)}`,
        });
        vias.push({ x: leftAnchorX, y: topY + 24, kind: 'cyan', ring: true });
        vias.push({ x: leftAnchorX, y: bottomY - 24, kind: 'cyan', ring: true });
        vias.push({ x: rightAnchorX, y: topY + 32, kind: 'violet', ring: true });
        vias.push({ x: rightAnchorX, y: bottomY - 32, kind: 'violet', ring: true });
        chips.push({ x: lx, y: midY, kind: 'cyan' });
        chips.push({ x: rx, y: midY, kind: 'violet' });
      };

      // Shared Helper: Bridge Header -> Right Action/Filter Pill along top ceiling (clean 45-deg elbow)
      if (heading && filterBar && filterBar.left > heading.left + 490) {
        const startX = Math.min(heading.right - 6, heading.left + 472);
        const topY = Math.round(heading.cy);
        const railY = Math.round(filterBar.cy);
        const dy = Math.max(12, Math.abs(railY - topY));
        const elbowX = Math.max(startX + 24, filterBar.left - 18 - dy);
        const icX = Math.round((startX + elbowX) * 0.5);
        traces.push({
          id: `${variant}-hdr-filter-main`,
          kind: 'cyan',
          speed: 'c-fast',
          d: `M ${p(startX, topY)} L ${p(elbowX, topY)} L ${p(filterBar.left - 18, railY)} L ${p(filterBar.left - 2, railY)}`,
        });
        thinTraces.push({
          id: `${variant}-hdr-filter-sub`,
          kind: 'violet',
          d: `M ${p(startX + 14, topY + 8)} L ${p(elbowX - 8, topY + 8)} L ${p(filterBar.left - 24, railY + 8)} L ${p(filterBar.left - 2, railY + 8)}`,
        });
        vias.push({ x: startX, y: topY, kind: 'cyan', ring: true });
        vias.push({ x: filterBar.left - 2, y: railY, kind: 'cyan', ring: true });
        chips.push({ x: icX, y: topY, kind: 'cyan' });
      }

      // =========================================================================
      // VARIANT 1: #skills — Bento Stack Cards + Categorized Directory Bus Grid
      // =========================================================================
      if (variant === 'skills') {
        const bentos = Array.from(root.querySelectorAll('.skill-bento-card')).map(rel).filter(Boolean);
        const groups = Array.from(root.querySelectorAll('.skill-group-card')).map(rel).filter(Boolean);

        // Group cards into visual rows by approximate top coordinate
        const groupRows = (cards) => {
          const rows = [];
          cards.forEach((c) => {
            const match = rows.find((r) => Math.abs(r[0].top - c.top) < 30);
            if (match) match.push(c);
            else rows.push([c]);
          });
          rows.forEach((r) => r.sort((a, b) => a.left - b.left));
          return rows;
        };

        const bentoRows = groupRows(bentos);
        const groupCardRows = groupRows(groups);

        // Horizontal gutter jumpers between adjacent cards in each bento row
        bentoRows.forEach((row, rIdx) => {
          for (let i = 0; i < row.length - 1; i += 1) {
            const a = row[i];
            const b = row[i + 1];
            const y = Math.round(a.cy + (i % 2 === 0 ? -8 : 8));
            const kind = (rIdx + i) % 2 === 0 ? 'cyan' : 'violet';
            traces.push({
              id: `sk-bento-h-${rIdx}-${i}`,
              kind,
              speed: i % 2 === 0 ? 'c-fast' : 'c-mid',
              d: `M ${p(a.right + 1, y)} L ${p(b.left - 1, y)}`,
            });
            vias.push({ x: a.right + 1, y, kind, ring: false });
            vias.push({ x: b.left - 1, y, kind, ring: false });
          }
          // Vertical jumpers down to next bento row
          if (rIdx < bentoRows.length - 1) {
            const nextRow = bentoRows[rIdx + 1];
            row.forEach((a, cIdx) => {
              const b = nextRow[cIdx];
              if (!b) return;
              const x = Math.round(a.cx);
              const kind = cIdx % 2 === 0 ? 'cyan' : 'violet';
              thinTraces.push({
                id: `sk-bento-v-${rIdx}-${cIdx}`,
                kind,
                d: `M ${p(x, a.bottom + 1)} L ${p(x, b.top - 1)}`,
              });
              vias.push({ x, y: a.bottom + 1, kind, ring: false });
              vias.push({ x, y: b.top - 1, kind, ring: false });
            });
          }
        });

        // Main Horizontal Trunk Bus dividing Bento Stack Grid <-> Categorized Directory Grid!
        if (bentoRows.length > 0 && groupCardRows.length > 0) {
          const lastBentoRow = bentoRows[bentoRows.length - 1];
          const firstGroupRow = groupCardRows[0];
          const topY = Math.max(...lastBentoRow.map((c) => c.bottom));
          const botY = Math.min(...firstGroupRow.map((c) => c.top));
          const busY = Math.round((topY + botY) * 0.5);
          const minX = Math.min(...firstGroupRow.map((c) => c.left));
          const maxX = Math.max(...firstGroupRow.map((c) => c.right));

          traces.push({
            id: 'sk-trunk-bus-main',
            kind: 'cyan',
            speed: 'c-fast',
            d: `M ${p(minX + 18, busY)} L ${p(maxX - 18, busY)}`,
          });
          thinTraces.push({
            id: 'sk-trunk-bus-sub',
            kind: 'violet',
            d: `M ${p(minX + 46, busY + 6)} L ${p(maxX - 46, busY + 6)}`,
          });

          lastBentoRow.forEach((c, idx) => {
            const x = Math.round(c.cx);
            traces.push({
              id: `sk-trunk-in-${idx}`,
              kind: idx % 2 === 0 ? 'cyan' : 'violet',
              speed: 'c-mid',
              d: `M ${p(x, c.bottom + 1)} L ${p(x, busY)}`,
            });
            vias.push({ x, y: c.bottom + 1, kind: idx % 2 === 0 ? 'cyan' : 'violet', ring: true });
          });

          firstGroupRow.forEach((g, idx) => {
            const x = Math.round(g.cx);
            traces.push({
              id: `sk-trunk-out-${idx}`,
              kind: idx === 1 ? 'violet' : 'cyan',
              speed: 'c-fast',
              d: `M ${p(x, busY)} L ${p(x, g.top - 1)}`,
            });
            vias.push({ x, y: g.top - 1, kind: idx === 1 ? 'violet' : 'cyan', ring: true });
            chips.push({ x, y: busY, kind: idx === 1 ? 'violet' : 'cyan' });
          });
        }

        // Horizontal bridges between Categorized Directory cards
        groupCardRows.forEach((row, rIdx) => {
          for (let i = 0; i < row.length - 1; i += 1) {
            const a = row[i];
            const b = row[i + 1];
            const y1 = Math.round(a.top + a.h * 0.35);
            const y2 = Math.round(a.top + a.h * 0.65);
            traces.push({
              id: `sk-grp-h1-${rIdx}-${i}`,
              kind: 'cyan',
              speed: 'c-mid',
              d: `M ${p(a.right + 1, y1)} L ${p(b.left - 1, y1)}`,
            });
            thinTraces.push({
              id: `sk-grp-h2-${rIdx}-${i}`,
              kind: 'violet',
              d: `M ${p(a.right + 1, y2)} L ${p(b.left - 1, y2)}`,
            });
            vias.push({ x: a.right + 1, y: y1, kind: 'cyan', ring: true });
            vias.push({ x: b.left - 1, y: y1, kind: 'cyan', ring: true });
          }
        });

        const allCards = [...bentos, ...groups];
        if (allCards.length > 0) {
          const minX = Math.min(...allCards.map((c) => c.left));
          const maxX = Math.max(...allCards.map((c) => c.right));
          const minY = Math.min(...allCards.map((c) => c.top));
          const maxY = Math.max(...allCards.map((c) => c.bottom));
          addPerimeterRails(minY, maxY, minX, maxX);
        }
      }

      // =========================================================================
      // VARIANT 2: #projects — Holographic Monitor <-> Intel Panel -> Mission Dock
      // =========================================================================
      if (variant === 'projects') {
        const monitor = rel(root.querySelector('.holo-monitor-frame'));
        const intel = rel(root.querySelector('.holo-intel-panel'));
        const missions = Array.from(root.querySelectorAll('.holo-mission-card')).map(rel).filter(Boolean);

        if (monitor && intel) {
          // 3 High-Bandwidth Silicon Bridges linking Monitor Right Edge -> Intel Left Edge
          const ys = [
            Math.round(intel.top + intel.h * 0.25),
            Math.round(intel.top + intel.h * 0.5),
            Math.round(intel.top + intel.h * 0.75),
          ];
          const midX = Math.round((monitor.right + intel.left) * 0.5);
          ys.forEach((y, idx) => {
            const kind = idx === 1 ? 'violet' : 'cyan';
            traces.push({
              id: `proj-stage-bridge-${idx}`,
              kind,
              speed: idx === 1 ? 'c-fast' : 'c-mid',
              d: `M ${p(monitor.right + 1, y)} L ${p(intel.left - 1, y)}`,
            });
            vias.push({ x: monitor.right + 1, y, kind, ring: true });
            vias.push({ x: intel.left - 1, y, kind, ring: true });
          });
          chips.push({ x: midX, y: ys[1], kind: 'violet' });

          // Connect Command Stage down into Mission Selector Dock
          if (missions.length > 0) {
            const stageBottom = Math.max(monitor.bottom, intel.bottom);
            const dockTop = Math.min(...missions.map((m) => m.top));
            const busY = Math.round((stageBottom + dockTop) * 0.5);
            const firstM = missions[0];
            const lastM = missions[missions.length - 1];

            traces.push({
              id: 'proj-mission-rail',
              kind: 'cyan',
              speed: 'c-fast',
              d: `M ${p(firstM.cx, busY)} L ${p(lastM.cx, busY)}`,
            });
            // Feed rail from both Monitor and Intel Panel
            const feedL = Math.round(monitor.cx);
            const feedR = Math.round(intel.cx);
            traces.push({
              id: 'proj-feed-mon',
              kind: 'cyan',
              speed: 'c-fast',
              d: `M ${p(feedL, monitor.bottom + 2)} L ${p(feedL, busY)}`,
            });
            traces.push({
              id: 'proj-feed-intel',
              kind: 'violet',
              speed: 'c-mid',
              d: `M ${p(feedR, intel.bottom + 2)} L ${p(feedR, busY)}`,
            });
            chips.push({ x: feedL, y: busY, kind: 'cyan' });
            chips.push({ x: feedR, y: busY, kind: 'violet' });

            missions.forEach((m, idx) => {
              const mx = Math.round(m.cx);
              const kind = idx % 2 === 0 ? 'cyan' : 'violet';
              thinTraces.push({
                id: `proj-mission-pin-${idx}`,
                kind,
                d: `M ${p(mx, busY)} L ${p(mx, m.top - 1)}`,
              });
              vias.push({ x: mx, y: m.top - 1, kind, ring: false });
            });

            addPerimeterRails(
              Math.min(monitor.top, intel.top),
              Math.max(...missions.map((m) => m.bottom)),
              Math.min(monitor.left, firstM.left),
              Math.max(intel.right, lastM.right)
            );
          } else {
            addPerimeterRails(
              Math.min(monitor.top, intel.top),
              Math.max(monitor.bottom, intel.bottom),
              monitor.left,
              intel.right
            );
          }
        }
      }

      // =========================================================================
      // VARIANT 3: #experience — Internship Card <-> Executive Workspace Bridge
      // =========================================================================
      if (variant === 'experience') {
        const expCard = rel(root.querySelector('.timeline-node .glass-panel'));
        const workCard = rel(root.querySelector('.blue-beam-frame'));
        const cvBtn = rel(root.querySelector('.btn-outline-subtle'));

        if (heading && cvBtn && cvBtn.left > heading.right + 28) {
          const midX = Math.round((heading.right + cvBtn.left) * 0.5);
          traces.push({
            id: 'exp-hdr-cv',
            kind: 'cyan',
            speed: 'c-fast',
            d: `M ${p(heading.right + 14, heading.cy)} L ${p(midX - 14, heading.cy)} L ${p(midX, cvBtn.cy)} L ${p(cvBtn.left - 2, cvBtn.cy)}`,
          });
          vias.push({ x: heading.right + 14, y: heading.cy, kind: 'cyan', ring: true });
          vias.push({ x: cvBtn.left - 2, y: cvBtn.cy, kind: 'cyan', ring: true });
          chips.push({ x: midX, y: cvBtn.cy, kind: 'cyan' });
        }

        if (expCard && workCard) {
          const topY = Math.min(expCard.top, workCard.top);
          const botY = Math.max(expCard.bottom, workCard.bottom);
          const midX = Math.round((expCard.right + workCard.left) * 0.5);

          // 3 Parallel Interconnect Bridges across center gutter
          [0.24, 0.5, 0.76].forEach((ratio, idx) => {
            const y = Math.round(topY + (botY - topY) * ratio);
            const kind = idx === 1 ? 'violet' : 'cyan';
            traces.push({
              id: `exp-bridge-${idx}`,
              kind,
              speed: idx === 1 ? 'c-fast' : 'c-mid',
              d: `M ${p(expCard.right + 1, y)} L ${p(workCard.left - 1, y)}`,
            });
            vias.push({ x: expCard.right + 1, y, kind, ring: true });
            vias.push({ x: workCard.left - 1, y, kind, ring: true });
          });
          chips.push({ x: midX, y: Math.round((topY + botY) * 0.5), kind: 'violet' });

          // Bottom collector bus under both cards
          const collectY = Math.round(botY + 18);
          traces.push({
            id: 'exp-bottom-bus',
            kind: 'cyan',
            speed: 'c-slow',
            d: `M ${p(expCard.cx, expCard.bottom + 1)} L ${p(expCard.cx, collectY)} L ${p(workCard.cx, collectY)} L ${p(workCard.cx, workCard.bottom + 1)}`,
          });
          vias.push({ x: expCard.cx, y: expCard.bottom + 1, kind: 'cyan', ring: true });
          vias.push({ x: workCard.cx, y: workCard.bottom + 1, kind: 'cyan', ring: true });
          chips.push({ x: midX, y: collectY, kind: 'cyan' });

          addPerimeterRails(topY, botY, expCard.left, workCard.right);
        }
      }

      // =========================================================================
      // VARIANT 4: #education — RUPP Academic Crest Card Silicon Wing Frame
      // =========================================================================
      if (variant === 'education') {
        const eduCard = rel(root.querySelector('.blue-beam-frame'));
        if (eduCard) {
          if (heading) {
            const dropX1 = Math.round(eduCard.left + eduCard.w * 0.24);
            const dropX2 = Math.round(eduCard.left + eduCard.w * 0.74);
            const midY = Math.round((heading.bottom + eduCard.top) * 0.5);
            traces.push({
              id: 'edu-top-feed-1',
              kind: 'cyan',
              speed: 'c-fast',
              d: `M ${p(heading.right + 16, heading.cy)} L ${p(dropX2 - 18, heading.cy)} L ${p(dropX2, heading.cy + 18)} L ${p(dropX2, eduCard.top - 1)}`,
            });
            thinTraces.push({
              id: 'edu-top-feed-2',
              kind: 'violet',
              d: `M ${p(dropX1, midY)} L ${p(dropX1, eduCard.top - 1)}`,
            });
            vias.push({ x: heading.right + 16, y: heading.cy, kind: 'cyan', ring: true });
            vias.push({ x: dropX2, y: eduCard.top - 1, kind: 'cyan', ring: true });
            vias.push({ x: dropX1, y: eduCard.top - 1, kind: 'violet', ring: true });
            chips.push({ x: dropX2, y: midY, kind: 'violet' });
          }

          // Bottom dual telemetry tail under Education Card
          const botY = Math.round(eduCard.bottom + 18);
          const xL = Math.round(eduCard.left + eduCard.w * 0.22);
          const xR = Math.round(eduCard.left + eduCard.w * 0.78);
          traces.push({
            id: 'edu-bottom-rail',
            kind: 'violet',
            speed: 'c-mid',
            d: `M ${p(xL, eduCard.bottom + 1)} L ${p(xL, botY)} L ${p(xR, botY)} L ${p(xR, eduCard.bottom + 1)}`,
          });
          vias.push({ x: xL, y: eduCard.bottom + 1, kind: 'violet', ring: true });
          vias.push({ x: xR, y: eduCard.bottom + 1, kind: 'violet', ring: true });
          chips.push({ x: Math.round(eduCard.cx), y: botY, kind: 'cyan' });

          addPerimeterRails(eduCard.top, eduCard.bottom, eduCard.left, eduCard.right);
        }
      }

      // =========================================================================
      // VARIANT 5: #contact — Contact Transceiver Console Silicon Frame & Feeds
      // =========================================================================
      if (variant === 'contact') {
        const consoleFrame = rel(root.querySelector('.blue-beam-frame'));
        if (consoleFrame) {
          if (heading) {
            const x1 = Math.round(consoleFrame.left + consoleFrame.w * 0.52);
            const x2 = Math.round(consoleFrame.left + consoleFrame.w * 0.78);
            const railY = Math.round(heading.cy);
            traces.push({
              id: 'cnt-hdr-bus-1',
              kind: 'cyan',
              speed: 'c-fast',
              d: `M ${p(heading.right + 14, railY)} L ${p(x2 - 18, railY)} L ${p(x2, railY + 18)} L ${p(x2, consoleFrame.top - 1)}`,
            });
            traces.push({
              id: 'cnt-hdr-bus-2',
              kind: 'violet',
              speed: 'c-mid',
              d: `M ${p(x1, railY + 12)} L ${p(x1, consoleFrame.top - 1)}`,
            });
            vias.push({ x: heading.right + 14, y: railY, kind: 'cyan', ring: true });
            vias.push({ x: x2, y: consoleFrame.top - 1, kind: 'cyan', ring: true });
            vias.push({ x: x1, y: consoleFrame.top - 1, kind: 'violet', ring: true });
            chips.push({ x: Math.round((x1 + x2) * 0.5), y: railY, kind: 'cyan' });
          }

          // Bottom uplink rail under Contact Console
          const botY = Math.round(consoleFrame.bottom + 18);
          const xL = Math.round(consoleFrame.left + consoleFrame.w * 0.25);
          const xR = Math.round(consoleFrame.left + consoleFrame.w * 0.75);
          traces.push({
            id: 'cnt-bottom-uplink',
            kind: 'cyan',
            speed: 'c-fast',
            d: `M ${p(xL, consoleFrame.bottom + 1)} L ${p(xL, botY)} L ${p(xR, botY)} L ${p(xR, consoleFrame.bottom + 1)}`,
          });
          vias.push({ x: xL, y: consoleFrame.bottom + 1, kind: 'cyan', ring: true });
          vias.push({ x: xR, y: consoleFrame.bottom + 1, kind: 'cyan', ring: true });
          chips.push({ x: Math.round(consoleFrame.cx), y: botY, kind: 'violet' });

          addPerimeterRails(
            consoleFrame.top,
            consoleFrame.bottom,
            consoleFrame.left,
            consoleFrame.right
          );
        }
      }

      if (traces.length === 0 && thinTraces.length === 0) {
        setGeom(null);
        return;
      }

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

    const initTimer = window.setTimeout(schedule, 260);
    let settleTimer = window.setTimeout(schedule, 1200);
    const ro = new ResizeObserver(schedule);
    ro.observe(root);

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visible = Boolean(entries[0]?.isIntersecting);
          setIsActive(visible);
          if (visible) {
            schedule();
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(schedule, 1050);
          }
        },
        { rootMargin: '220px 0px', threshold: 0.01 }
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
  }, [containerRef, variant, watchKey]);

  if (!geom) return null;

  return (
    <svg
      className={`section-chip-circuit-svg ${isActive ? 'is-pcb-active' : 'is-pcb-paused'}`}
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      width={geom.w}
      height={geom.h}
      fill="none"
      aria-hidden="true"
    >
      {geom.thinTraces.map((t) => (
        <g key={t.id}>
          <path className={`chip-trace-thin chip-trace-thin-${t.kind}`} d={t.d} />
          <path className={`chip-trace-spark chip-spark-${t.kind} c-slow`} d={t.d} />
        </g>
      ))}

      {geom.traces.map((t) => (
        <g key={t.id}>
          <path className={`chip-trace-aura chip-aura-${t.kind}`} d={t.d} />
          <path className={`chip-trace-sheath chip-sheath-${t.kind}`} d={t.d} />
          <path className={`chip-trace-base chip-base-${t.kind}`} d={t.d} />
          <path className={`chip-trace-pulse chip-pulse-${t.kind} ${t.speed}`} d={t.d} />
          <path className={`chip-trace-counter chip-counter-${t.kind} ${t.speed}`} d={t.d} />
        </g>
      ))}

      {geom.chips.map((c, idx) => {
        const PREFIX =
          variant === 'skills'
            ? 'STK'
            : variant === 'projects'
              ? 'HLO'
              : variant === 'experience'
                ? 'EXP'
                : variant === 'education'
                  ? 'EDU'
                  : 'TX';
        return (
          <g key={idx} className={`chip-ic-pkg chip-ic-${c.kind}`} transform={`translate(${c.x}, ${c.y})`}>
            <line className="chip-ic-leg" x1="-10.5" y1="-3.2" x2="10.5" y2="-3.2" />
            <line className="chip-ic-leg" x1="-10.5" y1="3.2" x2="10.5" y2="3.2" />
            <line className="chip-ic-leg" x1="-3.2" y1="-10.5" x2="-3.2" y2="10.5" />
            <line className="chip-ic-leg" x1="3.2" y1="-10.5" x2="3.2" y2="10.5" />
            <rect className="chip-ic-body" x="-7" y="-7" width="14" height="14" rx="2" />
            <rect className="chip-ic-die" x="-2.8" y="-2.8" width="5.6" height="5.6" rx="0.9" />
            {idx < 3 ? (
              <text className="chip-ic-label" x="12" y="-7">
                {`${PREFIX}_0${idx + 1}`}
              </text>
            ) : null}
          </g>
        );
      })}

      {geom.vias.map((v, idx) => (
        <g key={idx}>
          {v.ring ? <circle className={`chip-via-ring chip-via-ring-${v.kind}`} cx={v.x} cy={v.y} r="5.0" /> : null}
          <circle
            className={`chip-via-dot chip-via-dot-${v.kind}`}
            cx={v.x}
            cy={v.y}
            r={v.ring ? '2.5' : '2.1'}
          />
        </g>
      ))}
    </svg>
  );
}
