import { useEffect, useRef } from 'react';
import { sciFiSound } from '../utils/sciFiSoundEngine';

const CELL = 52;

/**
 * PRECISION ETCHED SILICON WAFER BACKDROP (`z-index: 1`, strictly BEHIND cards & text!)
 * Inspired by Apple M-Series / NVIDIA silicon die photography:
 * - Zero chaotic spaghetti lightning over text, zero garbled text scrambling, zero shadowBlur!
 * - Quietly etched micro-circuit pattern reveals ONLY inside a silky 230px radial spotlight
 *   around the user's cursor, illuminating crisp 45-degree wafer bus segments and micro-via pads.
 * - Ambient sparse micro-pulses glide softly along outer viewport silicon rails.
 * - Click emits one refined concentric silicon ping ring (behind cards) + crisp soft UI click.
 * - Strict DPR=1 & 30fps cap for guaranteed zero-freeze laptop performance.
 */
export default function QuantumChipOverdriveCanvas({ paused = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastFrameAt = 0;

    // Smoothly damped cursor spotlight coordinates
    const pointer = {
      tx: -999,
      ty: -999,
      x: -999,
      y: -999,
      alpha: 0,
      active: false,
    };

    const pings = [];
    const gliders = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    // Deterministic hash for clean etched PCB segment orientation per grid cell
    const cellHash = (gx, gy) => {
      let h = (gx * 374761393 + gy * 668265263) ^ 0x5bf03635;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return (h ^ (h >>> 16)) >>> 0;
    };

    // Spawn calm edge-corridor silicon micro-gliders (never crossing center readability!)
    const spawnGlider = () => {
      const leftSide = Math.random() < 0.5;
      const col = leftSide
        ? 1 + Math.floor(Math.random() * 2)
        : Math.max(2, Math.floor(width / CELL) - 1 - Math.floor(Math.random() * 2));
      const goingDown = Math.random() < 0.5;
      gliders.push({
        x: col * CELL,
        y: goingDown ? -40 : height + 40,
        vy: goingDown ? 5.2 + Math.random() * 2.4 : -(5.2 + Math.random() * 2.4),
        len: 46 + Math.random() * 34,
        alpha: 0.42 + Math.random() * 0.24,
        warm: Math.random() < 0.18, // occasional refined gold silicon contact
      });
    };

    for (let i = 0; i < 4; i += 1) {
      spawnGlider();
      gliders[i].y = Math.random() * height;
    }

    const onPointerMove = (e) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e) => {
      if (paused) return;
      pings.push({
        x: e.clientX,
        y: e.clientY,
        r: 8,
        maxR: 135,
        life: 1,
      });
      sciFiSound.playUiClick(true);
    };

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (paused || document.hidden) return;
      if (now - lastFrameAt < 33) return;
      lastFrameAt = now;

      ctx.clearRect(0, 0, width, height);

      // Smooth cursor spotlight follow & fade
      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.24;
        pointer.y += (pointer.ty - pointer.y) * 0.24;
        pointer.alpha = Math.min(1, pointer.alpha + 0.12);
      } else {
        pointer.alpha = Math.max(0, pointer.alpha - 0.08);
      }

      // 1) CURSOR-SPOTLIGHT ETCHED SILICON WAFER REVEAL (Precision, Clean, Luxury!)
      if (pointer.alpha > 0.02) {
        const radius = 235;
        const minCol = Math.max(0, Math.floor((pointer.x - radius) / CELL));
        const maxCol = Math.min(Math.ceil(width / CELL), Math.ceil((pointer.x + radius) / CELL));
        const minRow = Math.max(0, Math.floor((pointer.y - radius) / CELL));
        const maxRow = Math.min(Math.ceil(height / CELL), Math.ceil((pointer.y + radius) / CELL));

        ctx.lineCap = 'round';
        ctx.lineWidth = 1.1;

        for (let gy = minRow; gy <= maxRow; gy += 1) {
          for (let gx = minCol; gx <= maxCol; gx += 1) {
            const x = gx * CELL;
            const y = gy * CELL;
            const dist = Math.hypot(x - pointer.x, y - pointer.y);
            if (dist > radius) continue;

            const falloff = (1 - dist / radius) * (1 - dist / radius) * pointer.alpha;
            if (falloff < 0.02) continue;

            const h = cellHash(gx, gy);
            const mode = h % 6;

            // Etched precision wafer trace inside this cell
            ctx.beginPath();
            if (mode === 0) {
              // Horizontal + 45-deg chamfer
              ctx.moveTo(x, y);
              ctx.lineTo(x + CELL * 0.55, y);
              ctx.lineTo(x + CELL, y + CELL * 0.45);
            } else if (mode === 1) {
              // Vertical + 45-deg branch
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + CELL * 0.55);
              ctx.lineTo(x + CELL * 0.45, y + CELL);
            } else if (mode === 2) {
              // Straight precision horizontal rail
              ctx.moveTo(x, y);
              ctx.lineTo(x + CELL, y);
            } else if (mode === 3) {
              // Straight precision vertical rail
              ctx.moveTo(x, y);
              ctx.lineTo(x, y + CELL);
            } else if (mode === 4) {
              // L-corner trace
              ctx.moveTo(x, y);
              ctx.lineTo(x + CELL * 0.65, y);
              ctx.lineTo(x + CELL * 0.65, y + CELL * 0.65);
            } else {
              // Subtle 45-deg diagonal jumper
              ctx.moveTo(x + CELL * 0.25, y);
              ctx.lineTo(x + CELL, y + CELL * 0.75);
            }
            ctx.strokeStyle = `rgba(56, 189, 248, ${(falloff * 0.34).toFixed(3)})`;
            ctx.stroke();

            // Subtle precision micro-via ring or silicon contact pad
            if ((h & 3) === 0) {
              const isGold = (h & 15) === 0;
              ctx.beginPath();
              ctx.arc(x, y, 2.2, 0, Math.PI * 2);
              ctx.fillStyle = isGold
                ? `rgba(251, 191, 36, ${(falloff * 0.68).toFixed(3)})`
                : `rgba(186, 230, 253, ${(falloff * 0.62).toFixed(3)})`;
              ctx.fill();
            }
          }
        }
      }

      // 2) Subtle Edge-Corridor Silicon Micro-Gliders (Quiet, Hypnotic, Never Blocks Text)
      if (gliders.length < 5 && Math.random() < 0.045) {
        spawnGlider();
      }
      for (let i = gliders.length - 1; i >= 0; i -= 1) {
        const g = gliders[i];
        g.y += g.vy;
        if ((g.vy > 0 && g.y - g.len > height + 40) || (g.vy < 0 && g.y + g.len < -40)) {
          gliders.splice(i, 1);
          continue;
        }
        const tailY = g.vy > 0 ? g.y - g.len : g.y + g.len;
        const grad = ctx.createLinearGradient(g.x, tailY, g.x, g.y);
        if (g.warm) {
          grad.addColorStop(0, 'rgba(251, 191, 36, 0)');
          grad.addColorStop(1, `rgba(253, 224, 71, ${(g.alpha * 0.75).toFixed(3)})`);
        } else {
          grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          grad.addColorStop(1, `rgba(186, 230, 253, ${g.alpha.toFixed(3)})`);
        }
        ctx.beginPath();
        ctx.moveTo(g.x, tailY);
        ctx.lineTo(g.x, g.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = g.warm
          ? `rgba(254, 240, 138, ${g.alpha.toFixed(3)})`
          : `rgba(224, 242, 254, ${g.alpha.toFixed(3)})`;
        ctx.fillRect(g.x - 1.5, g.y - 1.5, 3, 3);
      }

      // 3) Refined Single Concentric Silicon Click Ping (Clean, Subtle, Behind Cards)
      for (let i = pings.length - 1; i >= 0; i -= 1) {
        const pg = pings[i];
        pg.r += (pg.maxR - pg.r) * 0.2 + 2.5;
        pg.life -= 0.065;
        if (pg.life <= 0.02) {
          pings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(pg.x, pg.y, pg.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(pg.life * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      className="quantum-chip-overdrive-canvas"
      aria-hidden="true"
    />
  );
}
