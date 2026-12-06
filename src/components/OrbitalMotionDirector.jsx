import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FiVolume2, FiZap } from 'react-icons/fi';
import { sciFiSound } from '../utils/sciFiSoundEngine';

const IMPACT_POOL = 4;
const RETICLE_POOL = 2;
const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * 17 INDIVIDUAL HERO ELEMENTS SCATTERED WILDLY 360° IN ZERO-GRAVITY CHAOS!
 * The exact millisecond Preloader blasts open ("ផុង!"), EVERY piece is ALREADY visible
 * mid-air — spinning 120°–260°, swooping across Earth in curved chaotic arcs from totally
 * unpredictable directions, then violently whipping & locking into perfect formation!
 */
const HERO_CHAOS_PIECES = [
  { selector: '.linear-nav-capsule', x0: 420, y0: -340, mx: -140, my: 85, r0: 36, rx0: 62, ry0: -48, heavy: true },
  { selector: '.hero-status-pill', x0: 820, y0: 380, mx: 180, my: -140, r0: -175, rx0: -45, ry0: 55, heavy: false },
  { selector: '.hero-greeting', x0: -480, y0: 460, mx: 240, my: -90, r0: 145, rx0: 50, ry0: -40, heavy: false },
  { selector: '.hero-display-name', x0: 760, y0: -380, mx: -180, my: 140, r0: 78, rx0: -58, ry0: 64, heavy: true, reticle: true, glitch: true },
  { selector: '.hero-role-line', x0: -680, y0: 440, mx: 290, my: -110, r0: -92, rx0: 44, ry0: -58, heavy: false },
  { selector: '.hero-intro-text', x0: 720, y0: 360, mx: -160, my: -130, r0: 64, rx0: -48, ry0: 52, heavy: false },
  // Split EVERY individual CTA button to whirl in from 3 completely opposite corners!
  { selector: '.hero-cta-row > *:nth-child(1)', x0: -620, y0: -520, mx: 260, my: 180, r0: -230, rx0: 65, ry0: -60, heavy: true },
  { selector: '.hero-cta-row > *:nth-child(2)', x0: 920, y0: -140, mx: -190, my: 210, r0: 205, rx0: -60, ry0: 65, heavy: false },
  { selector: '.hero-cta-row > *:nth-child(3)', x0: -480, y0: 490, mx: 340, my: -160, r0: -185, rx0: 55, ry0: 55, heavy: false },
  // Split EVERY individual credential pill (Phnom Penh, RUPP, IT, ETEC) 360°!
  { selector: '.hero-meta-strip > *:nth-child(1)', x0: 640, y0: -460, mx: -220, my: 140, r0: 215, rx0: -55, ry0: 45, heavy: false },
  { selector: '.hero-meta-strip > *:nth-child(2)', x0: -560, y0: -320, mx: 310, my: 120, r0: -190, rx0: 50, ry0: -55, heavy: false },
  { selector: '.hero-meta-strip > *:nth-child(3)', x0: 780, y0: 340, mx: -210, my: -150, r0: 165, rx0: -50, ry0: 60, heavy: false },
  { selector: '.hero-meta-strip > *:nth-child(4)', x0: -620, y0: 380, mx: 220, my: -170, r0: -225, rx0: 60, ry0: -45, heavy: false },
  { selector: '.hero-scroll-cue', x0: 520, y0: 320, mx: -180, my: -90, r0: 140, rx0: 40, ry0: 40, heavy: false },
  // DY VUTHY Original Portrait rockets ALL THE WAY ACROSS EARTH from far top-left & slams right!
  { selector: '.hero-portrait-stage', x0: -980, y0: -360, mx: -220, my: 190, r0: -245, rx0: 48, ry0: 110, heavy: true, reticle: true },
  { selector: '.hero-planet-control-strip', x0: -840, y0: 420, mx: 190, my: -160, r0: 175, rx0: -52, ry0: -64, heavy: false },
  { selector: '.webgl-hud-dock', x0: -480, y0: -640, mx: 240, my: 120, r0: -115, rx0: 60, ry0: -45, heavy: true },
];

const SCROLL_SECTIONS = [
  { id: 'about', sectionSelector: '#about', itemSelector: '#about .about-stagger-item' },
  { id: 'skills', sectionSelector: '#skills', itemSelector: '#skills .skills-reveal-item' },
  {
    id: 'projects',
    sectionSelector: '#projects',
    itemSelector:
      '#projects .projects-reveal-item:first-child, #projects .holo-monitor-column, #projects .holo-intel-panel, #projects .holo-mission-dock',
  },
  { id: 'experience', sectionSelector: '#experience', itemSelector: '#experience .exp-reveal-item' },
  { id: 'education', sectionSelector: '#education', itemSelector: '#education .edu-reveal-item' },
  {
    id: 'contact',
    sectionSelector: '#contact',
    itemSelector:
      '#contact .container > div:first-child, #contact .contact-console-grid .col-lg-5, #contact .contact-console-grid .col-lg-7',
  },
];

const SPOTLIGHT_SELECTOR =
  '.glass-panel, .blue-beam-frame, .holo-monitor-shell, .holo-intel-panel, .hero-planet-control-strip, .linear-nav-capsule';

function collectUnique(selectors) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  const seen = new Set();
  const out = [];
  list.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        out.push(el);
      }
    });
  });
  return out;
}

/**
 * Deterministic golden-angle 360° chaos generator so EVERY card in any section
 * flies in from a wildly different unpredictable angle & curved mid-air vortex path!
 */
function buildChaosVector(idx, distMul) {
  const angle = idx * 2.3999632 + 0.65; // Golden angle = pure unpredictable 360° spread
  const radius = (420 + (idx % 4) * 145) * distMul;
  const x0 = Math.cos(angle) * radius;
  const y0 = Math.sin(angle) * (radius * 0.72);
  // Mid-air swirl waypoint offset ~115° around the vortex so paths CURVE wildly across each other!
  const midAngle = angle + (idx % 2 === 0 ? 1.95 : -1.95);
  const midRadius = (130 + (idx % 3) * 65) * distMul;
  const mx = Math.cos(midAngle) * midRadius;
  const my = Math.sin(midAngle) * (midRadius * 0.75);
  const r0 = (idx % 2 === 0 ? 1 : -1) * (115 + (idx % 5) * 34);
  const rx0 = (idx % 3 === 0 ? 1 : -1) * (38 + (idx % 3) * 14);
  const ry0 = (idx % 2 === 0 ? -1 : 1) * (44 + (idx % 4) * 15);
  return { x0, y0, mx, my, r0, rx0, ry0 };
}

/**
 * SAVAGE 360° ZERO-GRAVITY CHAOS VORTEX -> MAGNETIC MECH REASSEMBLY ENGINE v3.0
 * - Right when Preloader BLASTS OPEN ("ផុង!"), a center shockwave erupts and ALL 17 Hero
 *   elements are ALREADY VISIBLE tumbling, spinning 180°-245°, and swooping through wild
 *   curved trajectories from every unpredictable angle — before magnetic vortex lock SNAPS
 *   every piece together with Heavy Mech Steel Clangs, Welding Sparks & Seismic Shake!
 * - Same 360° chaotic zero-gravity vortex assembly on every scroll section (`#about`..`#contact`)!
 * - Zero `backdrop-filter`, zero `filter: blur()`, zero extra `<canvas>` — locked <30ms fast!
 */
export default function OrbitalMotionDirector({ enabled = true }) {
  const beamRef = useRef(null);
  const blastRingRef = useRef(null);
  const warpFlashRef = useRef(null);
  const reticleRefs = useRef([]);
  const impactRefs = useRef([]);
  const [soundState, setSoundState] = useState(() => sciFiSound.getState());
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Arm Web Audio cleanly on first user interaction
  useEffect(() => {
    const unsub = sciFiSound.subscribe(setSoundState);
    const armAudio = () => {
      sciFiSound.unlock();
    };
    window.addEventListener('pointerdown', armAudio, { passive: true, once: true });
    window.addEventListener('keydown', armAudio, { passive: true, once: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', armAudio);
      window.removeEventListener('keydown', armAudio);
    };
  }, []);

  // Linear/Vercel Magnetic Glass Spotlight (1 rAF, <0.2ms/frame)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (coarse) return undefined;

    let activeCard = null;
    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;

    const paintSpotlight = () => {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      activeCard.style.setProperty('--spot-x', `${(pointerX - rect.left).toFixed(1)}px`);
      activeCard.style.setProperty('--spot-y', `${(pointerY - rect.top).toFixed(1)}px`);
    };

    const onPointerMove = (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      const target = e.target instanceof Element ? e.target.closest(SPOTLIGHT_SELECTOR) : null;
      if (target !== activeCard) {
        if (activeCard) activeCard.classList.remove('is-spot-lit');
        activeCard = target;
        if (activeCard) activeCard.classList.add('is-spot-lit');
      }
      if (activeCard && !rafId) {
        rafId = window.requestAnimationFrame(paintSpotlight);
      }
    };

    const onPointerLeave = () => {
      if (activeCard) {
        activeCard.classList.remove('is-spot-lit');
        activeCard = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (activeCard) activeCard.classList.remove('is-spot-lit');
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  // Main 360° Chaos Vortex -> Magnetic Mech Assembly Engine
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = window.innerWidth < 768;

    const clearAll = () => {
      const mainEl = document.querySelector('.app-main');
      if (mainEl) gsap.set(mainEl, { clearProps: 'transform' });
      HERO_CHAOS_PIECES.forEach(({ selector }) => {
        const el = document.querySelector(selector);
        if (el) gsap.set(el, { clearProps: 'transform,opacity' });
      });
      SCROLL_SECTIONS.forEach((sec) => {
        collectUnique(sec.itemSelector).forEach((el) =>
          gsap.set(el, { clearProps: 'transform,opacity' })
        );
      });
    };

    if (!enabled || prefersReduced) {
      clearAll();
      return undefined;
    }

    const beamEl = beamRef.current;
    const blastRingEl = blastRingRef.current;
    const warpFlashEl = warpFlashRef.current;
    const timers = [];
    const tweens = [];
    const revealed = new Set();
    let heroHasBlasted = false;
    let impactCursor = 0;
    let reticleCursor = 0;

    // 1. Seismic Camera Recoil Shake
    const triggerSeismicShake = (intensity = 6) => {
      const mainEl = document.querySelector('.app-main');
      if (!mainEl) return;
      gsap.killTweensOf(mainEl, 'x,y');
      const s = gsap.timeline({
        onComplete: () => gsap.set(mainEl, { clearProps: 'transform' }),
      });
      s.to(mainEl, { x: intensity, y: intensity * 0.72, duration: 0.032, ease: 'none' })
        .to(mainEl, { x: -intensity * 0.9, y: -intensity * 0.65, duration: 0.034, ease: 'none' })
        .to(mainEl, { x: intensity * 0.5, y: -intensity * 0.3, duration: 0.03, ease: 'none' })
        .to(mainEl, { x: 0, y: 0, duration: 0.048, ease: 'power2.out' });
      tweens.push(s);
    };

    // 2. Center Screen "ផុង!" Loading Explosion Shockwave + Plasma Horizon Beam
    const triggerCenterBlast = () => {
      if (blastRingEl) {
        gsap.killTweensOf(blastRingEl);
        const bt = gsap.timeline();
        bt.fromTo(
          blastRingEl,
          { scale: 0.08, opacity: 1 },
          { scale: 4.8, opacity: 0, duration: 0.58, ease: 'power3.out' }
        );
        tweens.push(bt);
      }
      if (beamEl) {
        gsap.killTweensOf(beamEl);
        gsap.set(beamEl, { top: '50%', scaleX: 0, opacity: 0 });
        const tl = gsap.timeline();
        tl.to(beamEl, { scaleX: 1, opacity: 1, duration: 0.2, ease: 'power4.out' }).to(
          beamEl,
          { opacity: 0, scaleX: 1.12, duration: 0.36, ease: 'power2.inOut' },
          0.16
        );
        tweens.push(tl);
      }
    };

    // 3. JARVIS Targeting Lock-On Reticle (`┌ LOCKING ┐`)
    const fireTargetingReticle = (cx, cy, w, h, stepIdx) => {
      const retEl = reticleRefs.current[reticleCursor % RETICLE_POOL];
      reticleCursor += 1;
      if (!retEl) return;
      const rw = Math.max(90, Math.min(420, w));
      const rh = Math.max(54, Math.min(260, h));

      sciFiSound.playTargetLock(stepIdx);
      gsap.killTweensOf(retEl);
      gsap.set(retEl, {
        x: cx,
        y: cy,
        xPercent: -50,
        yPercent: -50,
        width: rw,
        height: rh,
        scale: 1.42,
        rotation: -18,
        opacity: 0,
        force3D: true,
      });

      const rt = gsap.timeline();
      rt.to(retEl, {
        scale: 1,
        rotation: 0,
        opacity: 0.96,
        duration: 0.16,
        ease: 'power3.out',
      }).to(retEl, { scale: 0.92, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0.26);
      tweens.push(rt);
    };

    // 4. 8-Way Metallic Welding Sparks + Shockwave Ring
    const fireWeldingImpact = (cx, cy, heavy = false) => {
      const impEl = impactRefs.current[impactCursor % IMPACT_POOL];
      impactCursor += 1;
      if (!impEl) return;

      gsap.killTweensOf(impEl);
      const ringEl = impEl.querySelector('.mech-shock-ring');
      const sparks = impEl.querySelectorAll('.mech-spark-needle');

      gsap.set(impEl, { x: cx, y: cy, opacity: 1 });
      if (ringEl) {
        gsap.fromTo(
          ringEl,
          { scale: 0.16, opacity: 1 },
          {
            scale: heavy ? 2.65 : 1.7,
            opacity: 0,
            duration: heavy ? 0.36 : 0.26,
            ease: 'power3.out',
          }
        );
      }

      sparks.forEach((sp, i) => {
        const rad = (SPARK_ANGLES[i] * Math.PI) / 180;
        const dist = (heavy ? 124 : 76) + (i % 2) * 28;
        gsap.fromTo(
          sp,
          { x: 0, y: 0, scaleX: 0.35, opacity: 1 },
          {
            x: Math.cos(rad) * dist,
            y: Math.sin(rad) * dist,
            scaleX: heavy ? 1.7 : 1.15,
            opacity: 0,
            duration: heavy ? 0.34 : 0.24,
            ease: 'power3.out',
          }
        );
      });
    };

    const flashModuleImpact = (el, glitch = false) => {
      if (!el?.classList) return;
      el.classList.add('mech-locked-flash');
      if (glitch) el.classList.add('mech-rgb-glitch');
      window.setTimeout(() => {
        el.classList.remove('mech-locked-flash');
        el.classList.remove('mech-rgb-glitch');
      }, 230);
    };

    /**
     * ACT 1: ZERO-GRAVITY 360° CHAOS VORTEX -> MAGNETIC MECH LOCK!
     * Fires the exact instant Preloader blasts open ("ផុង!") or when user clicks `Assemble`.
     */
    const playHeroChaosAssembly = () => {
      const distMul = isNarrow ? 0.42 : 1.0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const entries = HERO_CHAOS_PIECES.map((bp) => {
        const el = document.querySelector(bp.selector);
        if (!el) return null;
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'transform,opacity' });
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
          ...bp,
          el,
          cx: Math.max(50, Math.min(vw - 50, rect.left + rect.width * 0.5)),
          cy: Math.max(40, Math.min(vh - 40, rect.top + rect.height * 0.5)),
          rw: rect.width,
          rh: rect.height,
        };
      }).filter(Boolean);

      if (!entries.length) return;

      // Scatter ALL 17 pieces WILDLY across 360° — ALREADY VISIBLE (`opacity: 0.88`) so the
      // moment Loading blasts open ("ផុង!"), you watch EVERYTHING whirling chaotically mid-air!
      entries.forEach((p) => {
        gsap.set(p.el, {
          x: p.x0 * distMul,
          y: p.y0 * distMul,
          rotation: p.r0,
          rotateX: p.rx0,
          rotateY: p.ry0,
          scale: 0.34,
          transformPerspective: 1000,
          opacity: 0.88,
          force3D: true,
        });
      });

      triggerCenterBlast();
      sciFiSound.playWarpJump();
      triggerSeismicShake(6.5);

      const tl = gsap.timeline({
        onComplete: () => {
          entries.forEach(({ el }) => gsap.set(el, { clearProps: 'transform,opacity' }));
          sciFiSound.playReactorPowerUp();
        },
      });

      entries.forEach((item, idx) => {
        const { el, mx, my, r0, rx0, ry0, cx, cy, rw, rh, heavy, reticle, glitch } = item;
        // Tight chaotic overlap so EVERYTHING is whirling simultaneously across the whole screen!
        const t0 = 0.02 + idx * 0.036;
        const swirlDur = 0.42;
        const snapDur = heavy ? 0.34 : 0.28;

        if (reticle) {
          tl.call(() => fireTargetingReticle(cx, cy, rw, rh, idx), null, t0 + swirlDur - 0.14);
        }
        if (heavy || idx % 4 === 0) {
          tl.call(() => sciFiSound.playOrbitalDropWhoosh(idx), null, t0 + 0.08);
        }

        // STAGE 1: Wild Curved Zero-Gravity Swirl Across Screen ("ក្រវិក្រវាត់")!
        tl.to(
          el,
          {
            x: mx * distMul,
            y: my * distMul,
            rotation: r0 * -0.28,
            rotateX: rx0 * -0.35,
            rotateY: ry0 * -0.35,
            scale: heavy ? 1.16 : 1.08,
            opacity: 1,
            duration: swirlDur,
            ease: 'sine.inOut',
          },
          t0
        )
          // STAGE 2: High-Speed Magnetic Vortex Slam into Exact Pixel Coordinates!
          .to(
            el,
            {
              x: 0,
              y: 0,
              rotation: 0,
              rotateX: 0,
              rotateY: 0,
              scale: heavy ? 0.955 : 0.975,
              duration: snapDur,
              ease: 'power4.in',
              onComplete: () => {
                flashModuleImpact(el, glitch);
                if (heavy || idx % 2 === 0) {
                  fireWeldingImpact(cx, cy, heavy);
                }
                sciFiSound.playHeavyMechSlam(idx, heavy);
                if (heavy) {
                  triggerSeismicShake(item.selector === '.hero-portrait-stage' ? 7.2 : 4.8);
                }
              },
            },
            t0 + swirlDur
          )
          // STAGE 3: Crisp Metallic Detent Compression Settle
          .to(
            el,
            {
              scale: 1,
              duration: 0.16,
              ease: 'back.out(2.8)',
            },
            t0 + swirlDur + snapDur
          );
      });

      const haloRingEl = document.querySelector('.hero-figure-aura-ring');
      if (haloRingEl) {
        tl.fromTo(
          haloRingEl,
          { scale: 1.7, rotation: -90, opacity: 0 },
          { scale: 1, rotation: 0, opacity: 0.54, duration: 0.55, ease: 'power4.out', clearProps: 'transform' },
          0.88
        );
      }

      tweens.push(tl);
    };

    // Listen to Preloader's exact "ផុង!" blast event (plus fallback timer if reduced/already mounted)
    const onPreloaderBlast = () => {
      if (heroHasBlasted || window.scrollY >= 320) return;
      heroHasBlasted = true;
      playHeroChaosAssembly();
    };
    window.addEventListener('preloader:blast', onPreloaderBlast);

    if (window.scrollY < 320) {
      // Pre-scatter while Preloader covers screen so the exact frame Preloader blasts open, chaos is LIVE!
      const distMul = isNarrow ? 0.42 : 1.0;
      HERO_CHAOS_PIECES.forEach((p) => {
        const el = document.querySelector(p.selector);
        if (el) {
          gsap.set(el, {
            x: p.x0 * distMul,
            y: p.y0 * distMul,
            rotation: p.r0,
            scale: 0.34,
            opacity: 0.01,
            force3D: true,
          });
        }
      });
      const fallbackTimer = window.setTimeout(() => {
        if (!heroHasBlasted && window.scrollY < 320) {
          heroHasBlasted = true;
          playHeroChaosAssembly();
        }
      }, 650);
      timers.push(fallbackTimer);
    }

    /**
     * ACT 2: 360° CHAOS VORTEX SWIRL -> MAGNETIC SLAM FOR EVERY SCROLL SECTION!
     */
    const dockSection = (sec, forceReplay = false) => {
      if (!forceReplay && revealed.has(sec.id)) return;
      revealed.add(sec.id);

      const items = collectUnique(sec.itemSelector);
      if (!items.length) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const distMul = isNarrow ? 0.45 : 1.0;

      items.forEach((el) => gsap.set(el, { clearProps: 'transform,opacity' }));
      const plans = items.map((el, idx) => {
        const rect = el.getBoundingClientRect();
        const cx = Math.max(50, Math.min(vw - 50, rect.left + rect.width * 0.5));
        const cy = Math.max(60, Math.min(vh - 60, rect.top + Math.min(rect.height * 0.42, 160)));
        const v = buildChaosVector(idx + sec.id.length, distMul);
        return {
          el,
          cx,
          cy,
          rw: rect.width,
          rh: rect.height,
          ...v,
          heavy: idx === 1 || idx === items.length - 1,
        };
      });

      sciFiSound.playOrbitalDropWhoosh(2);
      const stagger = plans.length > 8 ? 0.032 : 0.055;
      const tl = gsap.timeline({
        onComplete: () => {
          plans.forEach(({ el }) => gsap.set(el, { clearProps: 'transform,opacity' }));
        },
      });

      plans.forEach((p, idx) => {
        const t0 = idx * stagger;
        const swirlDur = 0.34;
        const snapDur = p.heavy ? 0.3 : 0.24;

        gsap.set(p.el, {
          x: p.x0,
          y: p.y0,
          rotation: p.r0,
          rotateX: p.rx0,
          rotateY: p.ry0,
          scale: 0.42,
          transformPerspective: 1000,
          opacity: 0.82,
          force3D: true,
        });

        if (idx === 1 && p.cy > 60 && p.cy < vh - 60) {
          tl.call(() => fireTargetingReticle(p.cx, p.cy, p.rw, p.rh, idx), null, t0 + swirlDur - 0.12);
        }

        // Wild curved zero-gravity swirl -> violent magnetic slam-lock!
        tl.to(
          p.el,
          {
            x: p.mx,
            y: p.my,
            rotation: p.r0 * -0.25,
            rotateX: p.rx0 * -0.3,
            rotateY: p.ry0 * -0.3,
            scale: 1.08,
            opacity: 1,
            duration: swirlDur,
            ease: 'sine.inOut',
          },
          t0
        )
          .to(
            p.el,
            {
              x: 0,
              y: 0,
              rotation: 0,
              rotateX: 0,
              rotateY: 0,
              scale: 0.965,
              duration: snapDur,
              ease: 'power4.in',
              onComplete: () => {
                if (idx < 7 || idx === plans.length - 1) {
                  flashModuleImpact(p.el, idx === 0);
                  if (p.cy > 40 && p.cy < vh - 40) {
                    fireWeldingImpact(p.cx, p.cy, p.heavy);
                  }
                  sciFiSound.playHeavyMechSlam(idx, p.heavy);
                  if (p.heavy) triggerSeismicShake(5.0);
                }
              },
            },
            t0 + swirlDur
          )
          .to(
            p.el,
            {
              scale: 1,
              duration: 0.15,
              ease: 'back.out(2.5)',
            },
            t0 + swirlDur + snapDur
          );
      });

      tweens.push(tl);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const secId = entry.target.getAttribute('data-orbital-sec');
          const sec = SCROLL_SECTIONS.find((s) => s.id === secId);
          if (!sec) return;
          dockSection(sec);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    SCROLL_SECTIONS.forEach((sec) => {
      const el = document.querySelector(sec.sectionSelector);
      if (!el) return;
      el.setAttribute('data-orbital-sec', sec.id);
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        collectUnique(sec.itemSelector).forEach((item) => gsap.set(item, { opacity: 0.01 }));
      }
      observer.observe(el);
    });

    // ACT 3: Hyper-Space Warp Jump SFX + Beam + Shake
    const onWarpEvent = () => {
      triggerCenterBlast();
      sciFiSound.playWarpJump();
      triggerSeismicShake(4.2);
      if (!warpFlashEl) return;
      gsap.killTweensOf(warpFlashEl);
      const ftl = gsap.timeline();
      ftl
        .fromTo(
          warpFlashEl,
          { opacity: 0, scale: 0.94 },
          { opacity: 0.92, scale: 1.04, duration: 0.18, ease: 'power2.out' }
        )
        .to(warpFlashEl, { opacity: 0, scale: 1.12, duration: 0.44, ease: 'power3.out' });
      tweens.push(ftl);
    };

    // ACT 4: Full-Volume 360° Chaos Vortex Replay (`Assemble` button or Launch Pill!)
    const onAssembleReplay = () => {
      sciFiSound.setEnabled(true);
      sciFiSound.unlock().then(() => {
        setBannerDismissed(true);
        if (window.scrollY < 400) {
          playHeroChaosAssembly();
        } else {
          const visibleSec = SCROLL_SECTIONS.find((sec) => {
            const el = document.querySelector(sec.sectionSelector);
            if (!el) return false;
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight * 0.78 && r.bottom > window.innerHeight * 0.22;
          });
          if (visibleSec) {
            dockSection(visibleSec, true);
          }
        }
      });
    };

    window.addEventListener('solar3d:warp', onWarpEvent);
    window.addEventListener('orbital:assemble', onAssembleReplay);

    const onScrollFailsafe = () => {
      SCROLL_SECTIONS.forEach((sec) => {
        if (revealed.has(sec.id)) return;
        const el = document.querySelector(sec.sectionSelector);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.94 && r.bottom > 0) {
          dockSection(sec);
        }
      });
    };
    window.addEventListener('scroll', onScrollFailsafe, { passive: true });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      tweens.forEach((t) => t.kill());
      observer.disconnect();
      window.removeEventListener('preloader:blast', onPreloaderBlast);
      window.removeEventListener('solar3d:warp', onWarpEvent);
      window.removeEventListener('orbital:assemble', onAssembleReplay);
      window.removeEventListener('scroll', onScrollFailsafe);
      clearAll();
    };
  }, [enabled]);

  const showAudioArmBanner = enabled && soundState.enabled && !soundState.unlocked && !bannerDismissed;

  return (
    <>
      <div ref={beamRef} className="orbital-horizon-beam" aria-hidden="true" />
      <div ref={blastRingRef} className="orbital-blast-ring" aria-hidden="true" />
      <div ref={warpFlashRef} className="orbital-warp-vignette" aria-hidden="true" />

      {/* Fixed Sci-Fi Mech Impact Overlay (0% GPU cost when idle!) */}
      <div className="mech-fx-layer" aria-hidden="true">
        {Array.from({ length: RETICLE_POOL }).map((_, idx) => (
          <div
            key={`ret-${idx}`}
            ref={(el) => {
              reticleRefs.current[idx] = el;
            }}
            className="mech-target-reticle"
          >
            <span className="mech-corner tl" />
            <span className="mech-corner tr" />
            <span className="mech-corner bl" />
            <span className="mech-corner br" />
            <span className="mech-reticle-tag font-mono-code">LOCKING</span>
          </div>
        ))}

        {Array.from({ length: IMPACT_POOL }).map((_, idx) => (
          <div
            key={`imp-${idx}`}
            ref={(el) => {
              impactRefs.current[idx] = el;
            }}
            className="mech-impact-node"
          >
            <div className="mech-shock-ring" />
            {SPARK_ANGLES.map((deg, sIdx) => (
              <span
                key={deg}
                className={`mech-spark-needle ${sIdx % 2 === 0 ? 'is-gold' : ''}`}
                style={{ '--spark-deg': `${deg}deg` }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* 1-Click Audio-Armed Mech Drop Launcher Pill */}
      {showAudioArmBanner && (
        <button
          type="button"
          className="mech-audio-launch-pill"
          onClick={() => window.dispatchEvent(new CustomEvent('orbital:assemble'))}
          aria-label="Enable Sci-Fi Mechanical Audio and Launch Orbital Mech Drop"
        >
          <FiZap size={14} className="text-cyan" aria-hidden="true" />
          <FiVolume2 size={14} aria-hidden="true" />
          <span className="font-mono-code">LAUNCH MECH DROP · AUDIO ON</span>
        </button>
      )}
    </>
  );
}
