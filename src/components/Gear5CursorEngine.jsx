import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import LuffyGear5Rig from './LuffyGear5Rig';

const RUBBER_SELECTOR = [
  '.glass-panel',
  '.btn-accent',
  '.btn-outline-subtle',
  '.btn-ghost-subtle',
  '.skill-pill',
  '.project-tech-tag',
  '.coverflow-tech-pill',
  '.tech-marquee-chip',
  '.about-fact-card',
  '.contact-info-row',
  '.linear-nav-link',
  '.filter-pill-btn',
  '.hero-status-pill',
  '.major-crest-box',
  '.theater-feature-box',
  '.theater-tech-item',
  '.coverflow-arrow',
  '.coverflow-live-switch',
  '.holo-mission-card',
  '.holo-feature-chip',
  '.holo-shot-pill',
  '.holo-mini-nav',
  '.spotlight-nav-btn',
].join(', ');

function createCloudSprite() {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(24, 24, 4, 24, 24, 23);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.72)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(24, 24, 15, 0, Math.PI * 2);
  g.arc(32, 26, 11, 0, Math.PI * 2);
  g.arc(16, 26, 11, 0, Math.PI * 2);
  g.fill();
  return c;
}

function createEmberSprite(rgb) {
  const c = document.createElement('canvas');
  c.width = 20;
  c.height = 20;
  const g = c.getContext('2d');
  if (!g) return c;
  const grad = g.createRadialGradient(10, 10, 1, 10, 10, 10);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, `rgba(${rgb}, 0.78)`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 20, 20);
  return c;
}

/**
 * ULTRA-FAST 60FPS Luffy Gear 5 (Sun God Nika) Interactive Anime Cursor Engine
 * Zero shadowBlur, GPU-cached cloud & ember sprites, event-driven iframe handoff,
 * 5 real-time anime gestures (idle, dash, grab, punch, scroll), and GSAP elastic rubber wobble.
 */
export default function Gear5CursorEngine({ enabled = true, paused = false }) {
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const [canUseCustomCursor, setCanUseCustomCursor] = useState(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 900;
    return !coarse && !reduced && !narrow;
  });

  useEffect(() => {
    const checkSupport = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const narrow = window.innerWidth < 900;
      setCanUseCustomCursor(!coarse && !reduced && !narrow);
    };
    window.addEventListener('resize', checkSupport, { passive: true });
    return () => window.removeEventListener('resize', checkSupport);
  }, []);

  const [isVisible, setIsVisible] = useState(false);
  const [overIframe, setOverIframe] = useState(false);
  const [deliveryActive, setDeliveryActive] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [pose, setPose] = useState('idle');

  const aimRef = useRef(null);
  const cursorWrapRef = useRef(null);
  const rigRef = useRef(null);
  const canvasRef = useRef(null);

  const active = enabled && canUseCustomCursor;

  useEffect(() => {
    if (!active || overIframe) {
      document.documentElement.classList.remove('gear5-cursor-active');
      return undefined;
    }
    document.documentElement.classList.add('gear5-cursor-active');
    return () => {
      document.documentElement.classList.remove('gear5-cursor-active');
    };
  }, [active, overIframe]);

  useEffect(() => {
    if (!active) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return undefined;

    // 1x DPR for ultra-smooth 60fps overlay (zero fill-rate bottleneck)
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    const resizeCanvas = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = vw;
      canvas.height = vh;
    };
    resizeCanvas();

    // Cached offscreen FX sprites (zero shadowBlur!)
    const cloudSprite = createCloudSprite();
    const emberSprites = [
      createEmberSprite('255, 255, 255'),
      createEmberSprite('253, 224, 71'),
      createEmberSprite('192, 132, 252'),
      createEmberSprite('56, 189, 248'),
    ];

    const mouse = { x: vw * 0.5, y: vh * 0.5, vx: 0, vy: 0 };
    const luffy = { x: vw * 0.5 + 58, y: vh * 0.5 + 10, vx: 0, vy: 0, facing: 1 };

    const clouds = [];
    const ripples = [];
    const bolts = [];
    const bursts = [];
    const embers = [];
    const lastRubberTime = new WeakMap();

    let lastSpawnDist = 0;
    let lastX = mouse.x;
    let lastY = mouse.y;
    let hoveringInteractive = false;
    let pointerInside = false;
    let pointerOverIframe = false;
    let hoveredRubberEl = null;
    let currentPose = 'idle';
    let punchUntil = 0;
    let scrollUntil = 0;
    let dashUntil = 0;
    let lastDrumBeat = 0;
    let lastAuraSpark = 0;

    const commitPose = (nextPose) => {
      if (currentPose !== nextPose) {
        currentPose = nextPose;
        setPose(nextPose);
      }
    };

    const setIframeState = (flag) => {
      if (pointerOverIframe !== flag) {
        pointerOverIframe = flag;
        setOverIframe(flag);
      }
    };

    const stopRubberHover = (el) => {
      if (!el) return;
      gsap.killTweensOf(el, 'scaleX,scaleY,skewX');
      gsap.to(el, {
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        duration: 0.28,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    };

    const spawnCloud = (x, y, burst = false) => {
      const count = burst ? 7 : 1;
      for (let i = 0; i < count; i += 1) {
        const angle = burst ? (Math.PI * 2 * i) / count + Math.random() * 0.45 : Math.random() * Math.PI * 2;
        const speed = burst ? 1.8 + Math.random() * 2.5 : 0.3 + Math.random() * 0.6;
        clouds.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (burst ? 0.5 : 0.35),
          size: burst ? 22 + Math.random() * 18 : 14 + Math.random() * 12,
          life: 1,
          decay: burst ? 0.028 : 0.026,
        });
      }
      if (clouds.length > 42) clouds.splice(0, clouds.length - 42);
    };

    const spawnRubberRipple = (x, y, maxRadius = 64, intensity = 1, rgb = '248, 250, 252') => {
      ripples.push({
        x,
        y,
        r: 9,
        maxR: maxRadius,
        life: 1,
        wobblePhase: Math.random() * Math.PI * 2,
        lobes: 7,
        intensity,
        rgb,
      });
      if (ripples.length > 10) ripples.shift();
    };

    const spawnLightning = (x, y, count = 2) => {
      for (let k = 0; k < count; k += 1) {
        const angle = Math.random() * Math.PI * 2;
        const segments = [];
        let cx = x;
        let cy = y;
        const steps = 4 + Math.floor(Math.random() * 2);
        for (let s = 0; s < steps; s += 1) {
          const stepLen = 11 + Math.random() * 12;
          const jitter = (Math.random() - 0.5) * 1.1;
          cx += Math.cos(angle + jitter) * stepLen;
          cy += Math.sin(angle + jitter) * stepLen;
          segments.push({ x: cx, y: cy });
        }
        bolts.push({ x, y, segments, life: 1 });
      }
      if (bolts.length > 12) bolts.splice(0, bolts.length - 12);
    };

    const spawnImpactBurst = (x, y) => {
      bursts.push({
        x,
        y,
        r: 8,
        maxR: 60,
        life: 1,
        spikes: 10,
        rotation: Math.random() * Math.PI,
      });
      if (bursts.length > 5) bursts.shift();
    };

    const spawnAuraEmber = (x, y, count = 2, intense = false) => {
      for (let i = 0; i < count; i += 1) {
        embers.push({
          x: x + (Math.random() - 0.5) * (intense ? 58 : 44),
          y: y + (Math.random() - 0.5) * (intense ? 50 : 36),
          vx: (Math.random() - 0.5) * (intense ? 1.5 : 0.65),
          vy: -(1.0 + Math.random() * (intense ? 2.2 : 1.3)),
          size: intense ? 11 + Math.random() * 7 : 8 + Math.random() * 5,
          life: 1,
          decay: 0.028 + Math.random() * 0.016,
          spriteIdx: Math.floor(Math.random() * emberSprites.length),
        });
      }
      if (embers.length > 48) embers.splice(0, embers.length - 48);
    };

    const triggerRubberWobble = (el, strong = false, keepWobbling = false) => {
      if (!el || el.closest('.native-live-wrap') || el.tagName === 'IFRAME') return;
      const now = performance.now();
      const prev = lastRubberTime.get(el) || 0;
      if (!strong && !keepWobbling && now - prev < 480) return;
      lastRubberTime.set(el, now);

      const isLargeCard =
        el.classList.contains('glass-panel') || el.classList.contains('major-crest-box');

      const sx = strong ? (isLargeCard ? 1.032 : 1.15) : isLargeCard ? 1.022 : 1.09;
      const sy = strong ? (isLargeCard ? 0.968 : 0.86) : isLargeCard ? 0.978 : 0.91;
      const skew = (Math.random() > 0.5 ? 1 : -1) * (isLargeCard ? 1.1 : 2.9);

      gsap.killTweensOf(el, 'scaleX,scaleY,skewX');
      gsap.fromTo(
        el,
        { scaleX: sx, scaleY: sy, skewX: skew },
        {
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          duration: strong ? 0.84 : 0.68,
          ease: 'elastic.out(1.28, 0.34)',
          onComplete: () => {
            if (!isLargeCard && keepWobbling && hoveredRubberEl === el && !pointerOverIframe) {
              const idleSx = 1.032;
              const idleSy = 0.968;
              const idleSkew = 1.05;
              gsap.fromTo(
                el,
                { scaleX: idleSx, scaleY: idleSy, skewX: -idleSkew },
                {
                  scaleX: 2 - idleSx,
                  scaleY: 2 - idleSy,
                  skewX: idleSkew,
                  duration: 0.42,
                  ease: 'sine.inOut',
                  repeat: -1,
                  yoyo: true,
                }
              );
            } else {
              gsap.set(el, { clearProps: 'transform' });
            }
          },
        }
      );
    };

    const isInsideIframeZone = (node) =>
      node instanceof Element && Boolean(node.closest('iframe, .native-live-wrap'));

    let lastInteractiveTarget = null;
    let lastInteractiveCheck = 0;

    const onPointerMove = (e) => {
      const target = e.target;
      const inIframe = isInsideIframeZone(target);
      setIframeState(inIframe);

      if (inIframe) {
        if (hoveredRubberEl) {
          stopRubberHover(hoveredRubberEl);
          hoveredRubberEl = null;
        }
        return;
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.vx = dx;
      mouse.vy = dy;

      if (!pointerInside) {
        pointerInside = true;
        luffy.x = e.clientX + 58;
        luffy.y = e.clientY + 10;
        setIsVisible(true);
      }

      const now = performance.now();
      if (dist > 18) {
        dashUntil = now + 220;
        if (dx > 8) luffy.facing = -1;
        else if (dx < -8) luffy.facing = 1;
      } else if (e.clientX > vw - 155) {
        luffy.facing = -1;
      } else if (e.clientX < 155) {
        luffy.facing = 1;
      }

      lastSpawnDist += dist;
      if (lastSpawnDist > 28) {
        lastSpawnDist = 0;
        spawnCloud(luffy.x, luffy.y + 18, false);
        if (dist > 32) {
          spawnLightning(e.clientX, e.clientY, 1);
        }
      }

      if (
        target instanceof Element &&
        target !== lastInteractiveTarget &&
        now - lastInteractiveCheck > 50
      ) {
        lastInteractiveTarget = target;
        lastInteractiveCheck = now;
        const interactiveEl = target.closest(
          'a, button, [role="button"], [role="tab"], input, textarea, select, .glass-panel, .skill-pill'
        );
        const nowInteractive = Boolean(interactiveEl);
        if (nowInteractive !== hoveringInteractive) {
          hoveringInteractive = nowInteractive;
          setIsInteractive(nowInteractive);
        }
      }
    };

    const onPointerOver = (e) => {
      if (!(e.target instanceof Element)) return;
      if (isInsideIframeZone(e.target)) {
        setIframeState(true);
        if (hoveredRubberEl) {
          stopRubberHover(hoveredRubberEl);
          hoveredRubberEl = null;
        }
        return;
      }
      setIframeState(false);

      const rubberEl = e.target.closest(RUBBER_SELECTOR);
      if (rubberEl && rubberEl !== hoveredRubberEl) {
        if (hoveredRubberEl) stopRubberHover(hoveredRubberEl);
        hoveredRubberEl = rubberEl;
        triggerRubberWobble(rubberEl, false, true);
        spawnRubberRipple(e.clientX, e.clientY, 58, 0.85);
      }
    };

    const onPointerOut = (e) => {
      if (isInsideIframeZone(e.relatedTarget)) {
        setIframeState(true);
        if (hoveredRubberEl) {
          stopRubberHover(hoveredRubberEl);
          hoveredRubberEl = null;
        }
        return;
      }
      if (hoveredRubberEl && (!(e.relatedTarget instanceof Node) || !hoveredRubberEl.contains(e.relatedTarget))) {
        const prev = hoveredRubberEl;
        hoveredRubberEl = null;
        stopRubberHover(prev);
      }
    };

    const onPointerDown = (e) => {
      if (isInsideIframeZone(e.target)) return;
      const now = performance.now();
      punchUntil = now + 360;
      commitPose('punch');

      luffy.facing = e.clientX > vw - 160 ? -1 : 1;

      spawnImpactBurst(e.clientX, e.clientY);
      spawnCloud(e.clientX, e.clientY, true);
      spawnAuraEmber(e.clientX, e.clientY, 12, true);
      spawnRubberRipple(e.clientX, e.clientY, 124, 1.35);
      spawnRubberRipple(e.clientX, e.clientY, 82, 1.0, '192, 132, 252');
      spawnLightning(e.clientX, e.clientY, 6);

      if (e.target instanceof Element) {
        const rubberEl = e.target.closest(RUBBER_SELECTOR);
        if (rubberEl) {
          hoveredRubberEl = rubberEl;
          triggerRubberWobble(rubberEl, true, true);
        }
      }

      if (rigRef.current) {
        gsap.killTweensOf(rigRef.current, 'scaleX,scaleY,x');
        gsap.fromTo(
          rigRef.current,
          { scaleX: 1.28, scaleY: 0.8, x: -10 },
          {
            scaleX: 1,
            scaleY: 1,
            x: 0,
            duration: 0.62,
            ease: 'elastic.out(1.35, 0.32)',
            clearProps: 'transform',
          }
        );
      }
    };

    const onWheel = () => {
      scrollUntil = performance.now() + 420;
      if (pointerInside && !pointerOverIframe) {
        spawnCloud(luffy.x, luffy.y + 24, false);
      }
    };

    const onWindowBlur = () => {
      if (document.activeElement?.tagName === 'IFRAME') {
        setIframeState(true);
      }
      if (hoveredRubberEl) {
        stopRubberHover(hoveredRubberEl);
        hoveredRubberEl = null;
      }
    };

    const onPointerLeave = () => {
      pointerInside = false;
      setIsVisible(false);
      if (hoveredRubberEl) {
        stopRubberHover(hoveredRubberEl);
        hoveredRubberEl = null;
      }
    };

    const onIframeHoverEvent = (e) => {
      const entering = Boolean(e.detail);
      setIframeState(entering);
      if (entering && hoveredRubberEl) {
        stopRubberHover(hoveredRubberEl);
        hoveredRubberEl = null;
      }
    };

    const onDeliveryActiveEvent = (e) => {
      setDeliveryActive(Boolean(e.detail));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onWindowBlur, { passive: true });
    window.addEventListener('gear5:iframe-hover', onIframeHoverEvent);
    window.addEventListener('gear5:delivery-active', onDeliveryActiveEvent);
    window.addEventListener('resize', resizeCanvas, { passive: true });

    let rafId = 0;
    let time = 0;
    let canvasDirty = false;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || pausedRef.current) return;

      const hasFx =
        clouds.length > 0 ||
        ripples.length > 0 ||
        bolts.length > 0 ||
        bursts.length > 0 ||
        embers.length > 0;

      // Skip all canvas clears & DOM transforms completely when pointer is outside or over iframe and FX settled
      if ((!pointerInside || pointerOverIframe) && !hasFx) {
        if (canvasDirty) {
          ctx.clearRect(0, 0, vw, vh);
          canvasDirty = false;
        }
        return;
      }

      time += 0.068;
      const now = performance.now();

      if (aimRef.current && pointerInside && !pointerOverIframe) {
        aimRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      }

      let desiredPose = 'idle';
      if (now < punchUntil) desiredPose = 'punch';
      else if (hoveringInteractive || hoveredRubberEl) desiredPose = 'grab';
      else if (now < scrollUntil) desiredPose = 'scroll';
      else if (now < dashUntil) desiredPose = 'dash';
      commitPose(desiredPose);

      const edgeFlip = mouse.x > vw - 155 ? -1 : luffy.facing;
      const activeOffsetX =
        desiredPose === 'punch'
          ? edgeFlip * 64
          : desiredPose === 'grab'
            ? edgeFlip * 62
            : desiredPose === 'dash' || desiredPose === 'scroll'
              ? edgeFlip * 66
              : edgeFlip * 58;
      const activeOffsetY = mouse.y > vh - 125 ? -36 : 10;

      const dx = mouse.x + activeOffsetX - luffy.x;
      const dy = mouse.y + activeOffsetY - luffy.y;
      luffy.vx = luffy.vx * 0.58 + dx * 0.28;
      luffy.vy = luffy.vy * 0.58 + dy * 0.28;
      luffy.x += luffy.vx;
      luffy.y += luffy.vy;

      const speed = Math.hypot(luffy.vx, luffy.vy);
      const stretchX = Math.min(1.18, 1 + speed * 0.0065);
      const stretchY = Math.max(0.86, 1 - speed * 0.0048);
      const tiltDeg =
        desiredPose === 'dash'
          ? Math.max(-22, Math.min(22, luffy.vx * 0.85))
          : desiredPose === 'scroll'
            ? Math.sin(time * 2.6) * 14
            : Math.max(-12, Math.min(12, luffy.vx * 0.45));

      if (cursorWrapRef.current) {
        cursorWrapRef.current.style.transform = `translate3d(${luffy.x.toFixed(1)}px, ${luffy.y.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(1)}deg) scale(${(edgeFlip * stretchX).toFixed(3)}, ${stretchY.toFixed(3)})`;
      }

      if (pointerInside && !pointerOverIframe) {
        const isAwakenedPose = desiredPose === 'grab' || desiredPose === 'punch' || desiredPose === 'dash';
        if (Math.random() < (isAwakenedPose ? 0.55 : 0.28)) {
          spawnAuraEmber(luffy.x, luffy.y + 8, isAwakenedPose ? 2 : 1, isAwakenedPose);
        }
        if (now - lastAuraSpark > (isAwakenedPose ? 280 : 680)) {
          lastAuraSpark = now;
          spawnLightning(
            luffy.x + (Math.random() - 0.5) * 52,
            luffy.y + (Math.random() - 0.5) * 44,
            1
          );
        }
        if (now - lastDrumBeat > 1150 && desiredPose === 'grab') {
          lastDrumBeat = now;
          spawnRubberRipple(mouse.x, mouse.y, 48, 0.65, '253, 224, 71');
        }
      }

      ctx.clearRect(0, 0, vw, vh);
      canvasDirty = true;

      // 1. Wavy Awakened Gear 5 Rubber Ground Ripple (Double-pass unblurred glow!)
      if (pointerInside && !pointerOverIframe) {
        const isAwakened = desiredPose === 'grab' || desiredPose === 'punch';
        const baseR = desiredPose === 'punch' ? 32 : isAwakened ? 26 : 16;
        const amp = desiredPose === 'punch' ? 5.4 : isAwakened ? 4.0 : 2.0;

        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.22) {
          const wobble = Math.sin(a * 7 + time * 2.2) * amp + Math.cos(a * 3 - time * 1.5) * 1.2;
          const r = baseR + wobble;
          const px = mouse.x + Math.cos(a) * r;
          const py = mouse.y + Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = isAwakened ? 'rgba(192, 132, 252, 0.34)' : 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = isAwakened ? 6 : 3.5;
        ctx.stroke();

        ctx.strokeStyle = isAwakened ? 'rgba(255, 255, 255, 0.85)' : 'rgba(186, 230, 253, 0.52)';
        ctx.lineWidth = isAwakened ? 1.9 : 1.2;
        ctx.stroke();

        if (isAwakened) {
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.26) {
            const r = 13 + Math.sin(a * 5 - time * 3.1) * 2.4;
            const px = mouse.x + Math.cos(a) * r;
            const py = mouse.y + Math.sin(a) * r;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.62)';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
      }

      // 2. Manga Starburst Impact Rings on Click (Unblurred double-pass!)
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.r += (b.maxR - b.r) * 0.24;
        b.life -= 0.072;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation);
        ctx.beginPath();
        for (let s = 0; s < b.spikes * 2; s += 1) {
          const rad = s % 2 === 0 ? b.r : b.r * 0.52;
          const ang = (Math.PI * s) / b.spikes;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(168, 85, 247, ${(b.life * 0.4).toFixed(3)})`;
        ctx.lineWidth = 6 * b.life;
        ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${(b.life * 0.94).toFixed(3)})`;
        ctx.lineWidth = 2.2 * b.life;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Expanding Wavy Rubber Shockwaves (Unblurred double-pass!)
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.14;
        rp.life -= 0.038;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        const waveAmp = 5.2 * rp.life * rp.intensity;
        for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.24) {
          const r = rp.r + Math.sin(a * rp.lobes + rp.wobblePhase + time * 2.4) * waveAmp;
          const px = rp.x + Math.cos(a) * r;
          const py = rp.y + Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(192, 132, 252, ${(rp.life * 0.3).toFixed(3)})`;
        ctx.lineWidth = 6 * rp.life;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${rp.rgb}, ${(rp.life * 0.82).toFixed(3)})`;
        ctx.lineWidth = 2.0 * rp.life;
        ctx.stroke();
      }

      // 4. Gear 5 White Cloud Puffs (Cached drawImage — zero blur!)
      for (let i = clouds.length - 1; i >= 0; i -= 1) {
        const c = clouds[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vx *= 0.95;
        c.vy *= 0.95;
        c.size += 0.22;
        c.life -= c.decay;
        if (c.life <= 0) {
          clouds.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = c.life * 0.72;
        ctx.drawImage(cloudSprite, c.x - c.size * 0.5, c.y - c.size * 0.5, c.size, c.size);
      }

      // 5. Rising Sun God Nika & Haki Glowing Aura Embers (Cached drawImage — zero blur!)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const em = embers[i];
        em.x += em.vx + Math.sin(time * 2 + i) * 0.25;
        em.y += em.vy;
        em.life -= em.decay;
        if (em.life <= 0) {
          embers.splice(i, 1);
          continue;
        }
        const sz = em.size * em.life;
        ctx.globalAlpha = em.life * 0.92;
        ctx.drawImage(emberSprites[em.spriteIdx], em.x - sz * 0.5, em.y - sz * 0.5, sz, sz);
      }

      // 6. Conqueror's Haki White-Violet Comic Lightning Bolts (Unblurred double-pass!)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const b = bolts[i];
        b.life -= 0.095;
        if (b.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        for (let s = 0; s < b.segments.length; s += 1) {
          ctx.lineTo(b.segments[s].x, b.segments[s].y);
        }
        ctx.globalAlpha = b.life;
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
        ctx.lineWidth = 6 * b.life;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.9 * b.life;
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (hoveredRubberEl) {
        stopRubberHover(hoveredRubberEl);
        hoveredRubberEl = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('gear5:iframe-hover', onIframeHoverEvent);
      window.removeEventListener('gear5:delivery-active', onDeliveryActiveEvent);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active]);

  if (!active) return null;

  const showOverlay = isVisible && !overIframe;
  const showFollower = showOverlay && !deliveryActive;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="gear5-fx-canvas"
        aria-hidden="true"
      />

      <div
        ref={aimRef}
        className={`gear5-aim-spark ${showOverlay ? 'is-visible' : ''} ${
          isInteractive ? 'is-awakened' : ''
        } ${pose === 'punch' ? 'is-punch' : ''}`}
        aria-hidden="true"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"
            fill="#ffffff"
            stroke="#c084fc"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="2.6" fill="#fde047" />
        </svg>
      </div>

      <div
        ref={cursorWrapRef}
        className={`gear5-cursor-follower ${showFollower ? 'is-visible' : ''} ${
          isInteractive ? 'is-awakened' : ''
        } pose-${pose}`}
        data-pose={pose}
        aria-hidden="true"
      >
        <LuffyGear5Rig ref={rigRef} pose={pose} />
      </div>
    </>
  );
}
