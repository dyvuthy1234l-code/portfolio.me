import { useEffect, useRef } from 'react';
import { sciFiSound } from '../utils/sciFiSoundEngine';

const GRID = 48;
const DIRS_45 = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

const PALETTE = [
  { glow: 'rgba(0, 245, 255, 0.24)', core: 'rgba(56, 189, 248, 0.95)', head: '#ffffff' },
  { glow: 'rgba(232, 121, 249, 0.22)', core: 'rgba(192, 132, 252, 0.92)', head: '#fdf4ff' },
  { glow: 'rgba(255, 46, 136, 0.20)', core: 'rgba(251, 113, 133, 0.90)', head: '#fff1f2' },
];

const HEX_GLYPHS = '01X#/>_[]$7F9A';

/**
 * QUANTUM SILICON OVERDRIVE ENGINE
 * 1) Ultra-lean DPR=1, 30fps, ZERO-shadowBlur live viewport PCB lightning & data-bolt canvas:
 *    - Autonomous 45-degree silicon bolts zipping across screen corridors with glowing via sparks
 *    - Mouse cursor neural-circuit lock-on tendrils firing live data bolts
 *    - Explosive 8-way 45-degree EMP silicon circuit shockwave on click anywhere
 * 2) Global Cyber-Glitch Hex Decryptor for all `.section-heading` elements on scroll & hover
 *    (strictly ASCII-safe so Khmer Unicode text is never garbled!).
 */
export default function QuantumChipOverdriveCanvas({ paused = false, lang = 'en' }) {
  const canvasRef = useRef(null);

  // 1. Live Interactive 45-Degree Silicon Bolt & Click EMP Shockwave Canvas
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
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    const pointer = { x: -999, y: -999, active: false, lastSpawnAt: 0 };
    const bolts = [];
    const pulses = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Strict DPR = 1 for guaranteed zero-freeze GPU performance on laptops!
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const snap = (v) => Math.round(v / GRID) * GRID;

    const spawnBolt = (originX, originY, forcedDirIdx = null, colorIdx = null, fast = false) => {
      if (bolts.length > 28) bolts.shift();
      const palette = PALETTE[colorIdx !== null ? colorIdx % PALETTE.length : Math.floor(Math.random() * PALETTE.length)];
      let x = originX;
      let y = originY;
      if (x === null || y === null) {
        // Bias autonomous spawns along crisp left/right/top/bottom cyber corridors
        const edge = Math.random();
        if (edge < 0.35) {
          x = snap(Math.random() * Math.min(260, width * 0.22));
          y = snap(Math.random() * height);
        } else if (edge < 0.7) {
          x = snap(width - Math.random() * Math.min(260, width * 0.22));
          y = snap(Math.random() * height);
        } else {
          x = snap(Math.random() * width);
          y = Math.random() < 0.5 ? snap(Math.random() * 140) : snap(height - Math.random() * 140);
        }
      }
      const dirIdx = forcedDirIdx !== null ? ((forcedDirIdx % 8) + 8) % 8 : Math.floor(Math.random() * 8);
      bolts.push({
        pts: [{ x, y }],
        dirIdx,
        stepLen: fast ? 26 : 18 + Math.random() * 12,
        maxPts: fast ? 14 : 11 + Math.floor(Math.random() * 7),
        turnCooldown: 1 + Math.floor(Math.random() * 3),
        life: 1,
        decay: fast ? 0.042 : 0.028 + Math.random() * 0.014,
        palette,
        growing: true,
      });
    };

    // Seed initial bolts so the viewport is immediately alive!
    for (let i = 0; i < 8; i += 1) {
      spawnBolt(null, null, null, i % 2);
    }

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      const now = performance.now();
      if (now - pointer.lastSpawnAt > 125) {
        pointer.lastSpawnAt = now;
        const sx = snap(e.clientX);
        const sy = snap(e.clientY);
        spawnBolt(sx, sy, Math.floor(Math.random() * 8), Math.random() < 0.7 ? 0 : 1, true);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e) => {
      if (paused) return;
      const cx = e.clientX;
      const cy = e.clientY;
      pulses.push({
        x: cx,
        y: cy,
        r: 10,
        maxR: Math.min(260, width * 0.24),
        life: 1,
      });
      // Fire 8-way 45-degree high-voltage PCB circuit shockwave!
      for (let d = 0; d < 8; d += 1) {
        spawnBolt(cx, cy, d, d % 3 === 2 ? 2 : d % 2, true);
      }
      sciFiSound.playChipClickZap();
    };

    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (dy > 14) {
        scrollBoost = Math.min(1, scrollBoost + 0.35);
      }
    };

    const drawOctagon = (cx, cy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4 + Math.PI / 8;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (paused || document.hidden) return;
      // Strict 30fps cap for guaranteed laptop smoothness
      if (now - lastFrameAt < 33) return;
      lastFrameAt = now;

      ctx.clearRect(0, 0, width, height);

      // Autonomous + scroll-boosted bolt spawns
      scrollBoost *= 0.88;
      const spawnChance = 0.26 + scrollBoost * 0.45;
      if (bolts.length < 18 && Math.random() < spawnChance) {
        spawnBolt(null, null, null, Math.random() < 0.65 ? 0 : Math.random() < 0.7 ? 1 : 2);
      }

      // 1) Cursor Neural-Circuit Lock-On (45-deg snap tendrils to nearest quantum nodes!)
      if (pointer.active) {
        const gx = snap(pointer.x);
        const gy = snap(pointer.y);
        const nodes = [
          [gx, gy],
          [gx + GRID, gy],
          [gx - GRID, gy],
          [gx, gy + GRID],
          [gx, gy - GRID],
        ];
        ctx.lineCap = 'square';
        for (let i = 0; i < nodes.length; i += 1) {
          const [nx, ny] = nodes[i];
          const dx = nx - pointer.x;
          const dy = ny - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 105) {
            const alpha = (1 - dist / 105) * 0.55;
            const elbowX = pointer.x + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) * Math.abs(dy) : dx);
            const elbowY = pointer.y + (Math.abs(dy) >= Math.abs(dx) ? Math.sign(dy) * Math.abs(dx) : dy);

            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(elbowX, elbowY);
            ctx.lineTo(nx, ny);
            ctx.strokeStyle = `rgba(0, 245, 255, ${(alpha * 0.45).toFixed(3)})`;
            ctx.lineWidth = 4.5;
            ctx.stroke();

            ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.3;
            ctx.stroke();

            // Glowing micro-via node
            ctx.fillStyle = `rgba(56, 189, 248, ${(alpha * 1.2).toFixed(3)})`;
            ctx.fillRect(nx - 2.5, ny - 2.5, 5, 5);
          }
        }
      }

      // 2) Draw & Advance 45-Degree High-Voltage Silicon Bolts (Zero shadowBlur!)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const b = bolts[i];
        if (b.growing) {
          const head = b.pts[b.pts.length - 1];
          const [dx, dy] = DIRS_45[b.dirIdx];
          const nx = head.x + dx * b.stepLen;
          const ny = head.y + dy * b.stepLen;
          b.pts.push({ x: nx, y: ny });

          b.turnCooldown -= 1;
          if (b.turnCooldown <= 0) {
            // Crisp 45-degree turn left or right (never reversing!)
            b.dirIdx = (b.dirIdx + (Math.random() < 0.5 ? 1 : 7)) % 8;
            b.turnCooldown = 1 + Math.floor(Math.random() * 3);
          }
          if (b.pts.length >= b.maxPts || nx < -40 || nx > width + 40 || ny < -40 || ny > height + 40) {
            b.growing = false;
          }
        } else {
          b.life -= b.decay;
        }

        if (b.life <= 0.02) {
          bolts.splice(i, 1);
          continue;
        }

        if (b.pts.length >= 2) {
          ctx.globalAlpha = b.life;
          ctx.beginPath();
          ctx.moveTo(b.pts[0].x, b.pts[0].y);
          for (let j = 1; j < b.pts.length; j += 1) {
            ctx.lineTo(b.pts[j].x, b.pts[j].y);
          }
          // Outer neon halo pass (ultra fast — zero blur!)
          ctx.strokeStyle = b.palette.glow;
          ctx.lineWidth = 6;
          ctx.stroke();

          // Sharp electric silicon core pass
          ctx.strokeStyle = b.palette.core;
          ctx.lineWidth = 1.65;
          ctx.stroke();

          // Blazing diamond spark head + start solder via
          const tip = b.pts[b.pts.length - 1];
          ctx.fillStyle = b.palette.head;
          ctx.fillRect(tip.x - 2.6, tip.y - 2.6, 5.2, 5.2);

          const start = b.pts[0];
          ctx.strokeStyle = b.palette.core;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(start.x - 3, start.y - 3, 6, 6);
        }
      }
      ctx.globalAlpha = 1;

      // 3) Expanding Click EMP Octagonal Silicon Shockwaves
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.r += (p.maxR - p.r) * 0.22 + 4.5;
        p.life -= 0.055;
        if (p.life <= 0.02) {
          pulses.splice(i, 1);
          continue;
        }
        drawOctagon(p.x, p.y, p.r);
        ctx.strokeStyle = `rgba(0, 245, 255, ${(p.life * 0.26).toFixed(3)})`;
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.strokeStyle = `rgba(224, 242, 254, ${(p.life * 0.9).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Inner magenta echo ring
        if (p.r > 24) {
          drawOctagon(p.x, p.y, p.r * 0.68);
          ctx.strokeStyle = `rgba(232, 121, 249, ${(p.life * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, [paused]);

  // 2. Global Cyberpunk Hex-Decode Engine for ALL `.section-heading` & `.section-eyebrow`!
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const activeTimers = new Map();
    const originals = new WeakMap();

    const triggerDecode = (el, withAudio = false) => {
      if (!el || activeTimers.has(el)) return;

      // Collect leaf text nodes with ASCII letters/digits (preserves Khmer & nested spans!)
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let cur = walker.nextNode();
      while (cur) {
        if (cur.nodeValue && /[A-Za-z0-9]/.test(cur.nodeValue)) {
          if (!originals.has(cur)) originals.set(cur, cur.nodeValue);
          nodes.push({ node: cur, text: originals.get(cur) });
        }
        cur = walker.nextNode();
      }
      if (nodes.length === 0) return;

      el.classList.add('is-cyber-decoding');
      let frame = 0;
      const totalFrames = 13;

      const timer = window.setInterval(() => {
        frame += 1;
        const progress = frame / totalFrames;
        if (withAudio && frame % 2 === 1) {
          sciFiSound.playCyberDecodeTick(frame);
        }

        nodes.forEach(({ node, text }) => {
          if (frame >= totalFrames) {
            node.nodeValue = text;
            return;
          }
          const revealCount = Math.floor(text.length * progress);
          let out = '';
          for (let i = 0; i < text.length; i += 1) {
            const ch = text[i];
            if (i < revealCount || !/[A-Za-z0-9]/.test(ch)) {
              out += ch;
            } else {
              out += HEX_GLYPHS[(i * 7 + frame * 3) % HEX_GLYPHS.length];
            }
          }
          node.nodeValue = out;
        });

        if (frame >= totalFrames) {
          window.clearInterval(timer);
          activeTimers.delete(el);
          el.classList.remove('is-cyber-decoding');
        }
      }, 34);

      activeTimers.set(el, { timer, nodes });
    };

    const targets = Array.from(document.querySelectorAll('.section-heading, .section-eyebrow'));
    const hoverHandlers = [];

    targets.forEach((el) => {
      const onEnter = () => triggerDecode(el, true);
      el.addEventListener('mouseenter', onEnter);
      hoverHandlers.push([el, onEnter]);
    });

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              triggerDecode(entry.target, false);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      targets.forEach((el) => io.observe(el));
    }

    return () => {
      if (io) io.disconnect();
      hoverHandlers.forEach(([el, fn]) => el.removeEventListener('mouseenter', fn));
      activeTimers.forEach(({ timer, nodes }, el) => {
        window.clearInterval(timer);
        el.classList.remove('is-cyber-decoding');
        nodes.forEach(({ node, text }) => {
          node.nodeValue = text;
        });
      });
      activeTimers.clear();
    };
  }, [lang]);

  return (
    <canvas
      ref={canvasRef}
      className="quantum-chip-overdrive-canvas"
      aria-hidden="true"
    />
  );
}
