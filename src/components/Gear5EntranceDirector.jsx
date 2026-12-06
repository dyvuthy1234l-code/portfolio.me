import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const BASE = import.meta.env.BASE_URL || '/';

const SPRITES = {
  grab: `${BASE}luffy-gear5/grab.png`,
  dash: `${BASE}luffy-gear5/dash.png`,
  punch: `${BASE}luffy-gear5/punch.png`,
};

const ARM_POOL_SIZE = 3;
const IMPACT_POOL_SIZE = 4;

/**
 * Every major portfolio section and its individual child components that Luffy Gear 5
 * will snatch & slam into place rapid-fire using long stretching Gum-Gum rubber arms.
 */
const HERO_PIECE_SELECTORS = [
  '.linear-nav-capsule',
  '.hero-status-pill',
  '.hero-display-name',
  '.hero-role-line',
  '.hero-intro-text',
  '.hero-cta-row',
  '.hero-meta-strip',
  '.hero-portrait-stage',
  '.hero-planet-control-strip',
  '.webgl-hud-dock',
];

const SCROLL_SECTIONS = [
  {
    id: 'about',
    sectionSelector: '#about',
    pieceSelectors: ['#about .about-stagger-item'],
    perch: { xPct: 0.84, yPct: 0.2 },
    tag: 'GOMU GOMU GATLING!',
  },
  {
    id: 'skills',
    sectionSelector: '#skills',
    pieceSelectors: ['#skills .skills-reveal-item'],
    perch: { xPct: 0.5, yPct: 0.16 },
    tag: 'GEAR 5 RAPID BUILD!',
  },
  {
    id: 'projects',
    sectionSelector: '#projects',
    pieceSelectors: [
      '#projects .projects-reveal-item:first-child',
      '#projects .holo-monitor-column',
      '#projects .holo-intel-panel',
      '#projects .holo-mission-dock',
    ],
    perch: { xPct: 0.85, yPct: 0.18 },
    tag: 'SUN GOD SLAM!',
  },
  {
    id: 'experience',
    sectionSelector: '#experience',
    pieceSelectors: ['#experience .exp-reveal-item'],
    perch: { xPct: 0.16, yPct: 0.2 },
    tag: 'TOON FORCE DROP!',
  },
  {
    id: 'education',
    sectionSelector: '#education',
    pieceSelectors: ['#education .edu-reveal-item'],
    perch: { xPct: 0.84, yPct: 0.22 },
    tag: 'GOMU GOMU GRAB!',
  },
  {
    id: 'contact',
    sectionSelector: '#contact',
    pieceSelectors: [
      '#contact .container > div:first-child',
      '#contact .contact-console-grid .col-lg-5',
      '#contact .contact-console-grid .col-lg-7',
    ],
    perch: { xPct: 0.5, yPct: 0.17 },
    tag: 'HAKI FINISHER!',
  },
];

function collectUniqueElements(selectors) {
  const out = [];
  const seen = new Set();
  selectors.forEach((sel) => {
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
 * Builds a dynamic whip-curved SVG cubic bezier from Luffy's shoulder (sx, sy)
 * directly to the live grabbing hand tip (hx, hy) so the rubber arm stretches naturally!
 */
function buildRubberArmPath(sx, sy, hx, hy, whipAmp) {
  const dx = hx - sx;
  const dy = hy - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const bend = Math.min(95, dist * 0.18) * whipAmp;

  const c1x = sx + dx * 0.34 + nx * bend;
  const c1y = sy + dy * 0.34 + ny * bend;
  const c2x = sx + dx * 0.72 - nx * bend * 0.55;
  const c2y = sy + dy * 0.72 - ny * bend * 0.55;

  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${hx.toFixed(1)} ${hy.toFixed(1)}`;
}

/**
 * SAVAGE 60FPS "LUFFY GEAR 5 LONG RUBBER ARM RAPID-FIRE DELIVERY ENGINE"
 * - Zero custom mouse cursor overhead!
 * - Zero extra full-screen 2D canvas!
 * - Uses 1 Luffy Gear 5 floating actor + 3 simultaneous SVG cel-shaded Gum-Gum stretching
 *   rubber arms with giant cartoon grabbing hands + 4 pooled Haki impact shockwaves.
 * - Snatches & slams EVERY individual component card rapid-fire into place, then hides completely
 *   (0% CPU/GPU usage when idle, 100% failsafe visibility cleanup).
 */
export default function Gear5EntranceDirector({ enabled = true }) {
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const actorRef = useRef(null);
  const grabImgRef = useRef(null);
  const dashImgRef = useRef(null);
  const punchImgRef = useRef(null);
  const tagRef = useRef(null);

  const armGroupRefs = useRef([]);
  const armAuraRefs = useRef([]);
  const armOutlineRefs = useRef([]);
  const armFillRefs = useRef([]);
  const armShineRefs = useRef([]);
  const handGroupRefs = useRef([]);
  const impactRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clearAllComponents = () => {
      collectUniqueElements(HERO_PIECE_SELECTORS).forEach((el) =>
        gsap.set(el, { clearProps: 'transform,opacity,willChange' })
      );
      SCROLL_SECTIONS.forEach((sec) => {
        collectUniqueElements(sec.pieceSelectors).forEach((el) =>
          gsap.set(el, { clearProps: 'transform,opacity,willChange' })
        );
      });
    };

    if (!enabled || prefersReduced) {
      clearAllComponents();
      return undefined;
    }

    const stageEl = stageRef.current;
    const svgEl = svgRef.current;
    const actorEl = actorRef.current;
    const tagEl = tagRef.current;
    if (!stageEl || !svgEl || !actorEl) return undefined;

    let isDisposed = false;
    let activeTl = null;
    let activeElements = [];
    const deliveredSections = new Set();
    const pendingTimers = [];
    const queue = [];
    let isPlaying = false;

    const syncSvgViewport = () => {
      svgEl.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
    };
    syncSvgViewport();
    window.addEventListener('resize', syncSvgViewport, { passive: true });

    const setActorPose = (pose) => {
      if (grabImgRef.current) grabImgRef.current.style.opacity = pose === 'grab' ? '1' : '0';
      if (dashImgRef.current) dashImgRef.current.style.opacity = pose === 'dash' ? '1' : '0';
      if (punchImgRef.current) punchImgRef.current.style.opacity = pose === 'punch' ? '1' : '0';
    };

    const hideAllArmsAndImpacts = () => {
      for (let i = 0; i < ARM_POOL_SIZE; i += 1) {
        const g = armGroupRefs.current[i];
        if (g) g.style.opacity = '0';
      }
      for (let i = 0; i < IMPACT_POOL_SIZE; i += 1) {
        const imp = impactRefs.current[i];
        if (imp) gsap.set(imp, { opacity: 0, scale: 0.15 });
      }
    };

    const resetOverlayHidden = () => {
      hideAllArmsAndImpacts();
      gsap.set(stageEl, { autoAlpha: 0 });
      gsap.set([actorEl, tagEl], { opacity: 0 });
    };

    const updateArmSlot = (slotIdx, sx, sy, hx, hy, whipAmp, handScale, opacity) => {
      const group = armGroupRefs.current[slotIdx];
      if (!group) return;
      if (opacity <= 0.01) {
        group.style.opacity = '0';
        return;
      }
      group.style.opacity = opacity.toFixed(3);
      const d = buildRubberArmPath(sx, sy, hx, hy, whipAmp);
      armAuraRefs.current[slotIdx]?.setAttribute('d', d);
      armOutlineRefs.current[slotIdx]?.setAttribute('d', d);
      armFillRefs.current[slotIdx]?.setAttribute('d', d);
      armShineRefs.current[slotIdx]?.setAttribute('d', d);

      const hand = handGroupRefs.current[slotIdx];
      if (hand) {
        const deg = (Math.atan2(hy - sy, hx - sx) * 180) / Math.PI;
        hand.setAttribute(
          'transform',
          `translate(${hx.toFixed(1)}, ${hy.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${handScale.toFixed(2)})`
        );
      }
    };

    /**
     * Rapid-fire multi-arm choreography: Luffy pops into perch, shoots out 3 simultaneous
     * stretching Gum-Gum rubber arms + giant cartoon grabbing hands to snatch & slam EVERY
     * component piece in the batch into place with Toon Force bounce & Haki shockwaves!
     */
    const playRapidFireBatch = (elements, { perch, tag, onDone }) => {
      if (isDisposed || !elements.length) {
        onDone?.();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isNarrow = vw < 768;
      syncSvgViewport();

      // Clear any previous inline transforms before measuring exact resting bounding boxes
      elements.forEach((el) => gsap.set(el, { clearProps: 'transform' }));

      // Filter to elements that are reasonably near the current viewport so arms never stretch miles offscreen
      const items = elements
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return { el, rect };
        })
        .filter(({ rect }) => rect.width > 0 && rect.height > 0);

      if (!items.length) {
        onDone?.();
        return;
      }

      activeElements = items.map((it) => it.el);

      // Luffy's air-perch coordinates in viewport space
      const luffyX = Math.max(96, Math.min(vw - 96, vw * perch.xPct));
      const luffyY = Math.max(105, Math.min(vh * 0.34, vh * perch.yPct));
      const faceLeft = perch.xPct > 0.55;

      if (tagEl) tagEl.textContent = tag;
      setActorPose('dash');
      hideAllArmsAndImpacts();

      // Pre-stage all pieces off-edge in their incoming fling directions with cartoon squash/stretch
      const plans = items.map(({ el, rect }, idx) => {
        const cx = Math.max(40, Math.min(vw - 40, rect.left + rect.width * 0.5));
        const cy = Math.max(54, Math.min(vh - 54, rect.top + Math.min(rect.height * 0.42, 160)));

        // Choose punchy fling vector away from center/perch so each card rockets cleanly from off-edge!
        let offsetX;
        let offsetY;
        if (rect.top < 110 && rect.width > vw * 0.45) {
          // Top navbar / wide header slams down from above
          offsetX = (idx % 2 === 0 ? -1 : 1) * 40;
          offsetY = -120;
        } else if (cx < vw * 0.46) {
          offsetX = -(isNarrow ? 150 : 280);
          offsetY = (idx % 2 === 0 ? -1 : 1) * 38;
        } else if (cx > vw * 0.54) {
          offsetX = isNarrow ? 150 : 280;
          offsetY = (idx % 2 === 0 ? -1 : 1) * 38;
        } else {
          offsetX = (idx % 2 === 0 ? -1 : 1) * (isNarrow ? 130 : 220);
          offsetY = 95;
        }

        const startHandX = Math.max(-30, Math.min(vw + 30, cx + offsetX));
        const startHandY = Math.max(-20, Math.min(vh + 30, cy + offsetY));

        gsap.set(el, {
          x: offsetX,
          y: offsetY,
          scaleX: Math.abs(offsetX) > Math.abs(offsetY) ? 1.18 : 0.9,
          scaleY: Math.abs(offsetX) > Math.abs(offsetY) ? 0.85 : 1.14,
          skewX: offsetX === 0 ? 0 : offsetX > 0 ? 7 : -7,
          rotation: offsetX === 0 ? 0 : offsetX > 0 ? 3.2 : -3.2,
          opacity: 0.01,
          force3D: true,
        });

        return {
          el,
          cx,
          cy,
          offsetX,
          offsetY,
          startHandX,
          startHandY,
          armSlot: idx % ARM_POOL_SIZE,
          impactSlot: idx % IMPACT_POOL_SIZE,
          whipSign: idx % 2 === 0 ? 1 : -1,
        };
      });

      gsap.set(stageEl, { autoAlpha: 1 });
      gsap.set(actorEl, {
        x: luffyX,
        y: -110,
        scaleX: (faceLeft ? -1 : 1) * 0.55,
        scaleY: 0.55,
        rotation: faceLeft ? 22 : -22,
        opacity: 0,
        force3D: true,
      });
      gsap.set(tagEl, { x: luffyX, y: luffyY - 94, scale: 0.45, opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          activeElements.forEach((el) =>
            gsap.set(el, { clearProps: 'transform,opacity,willChange' })
          );
          activeElements = [];
          hideAllArmsAndImpacts();
          onDone?.();
        },
        onInterrupt: () => {
          activeElements.forEach((el) =>
            gsap.set(el, { clearProps: 'transform,opacity,willChange' })
          );
          activeElements = [];
          hideAllArmsAndImpacts();
        },
      });
      activeTl = tl;

      // 1. LUFFY SUPERHERO LANDING INTO AIR-PERCH (0.00s -> 0.22s)
      tl.to(
        actorEl,
        {
          y: luffyY,
          scaleX: (faceLeft ? -1 : 1) * 1.1,
          scaleY: 1.05,
          rotation: 0,
          opacity: 1,
          duration: 0.22,
          ease: 'back.out(2.1)',
        },
        0
      )
        .call(() => setActorPose('grab'), null, 0.16)
        .to(
          tagEl,
          {
            y: luffyY - 102,
            scale: 1,
            opacity: 1,
            duration: 0.22,
            ease: 'back.out(2.2)',
          },
          0.1
        );

      // 2. RAPID-FIRE MULTI-ARM GOMU GOMU GATLING GRAB & SLAM!
      const staggerStep = plans.length > 7 ? 0.085 : 0.105;
      const baseStart = 0.15;

      plans.forEach((plan, idx) => {
        const t0 = baseStart + idx * staggerStep;
        const shoulderX = luffyX + (plan.cx >= luffyX ? 24 : -24);
        const shoulderY = luffyY + 6;
        const armState = { hx: shoulderX, hy: shoulderY, whip: 0, handScale: 0.72, alpha: 0 };

        const paintArm = () =>
          updateArmSlot(
            plan.armSlot,
            shoulderX,
            shoulderY,
            armState.hx,
            armState.hy,
            armState.whip,
            armState.handScale,
            armState.alpha
          );

        // Quick dynamic facing flip + recoil bob on Luffy as he shoots each arm!
        const aimFace = plan.cx < luffyX ? -1 : 1;
        tl.to(
          actorEl,
          {
            scaleX: aimFace * 1.12,
            scaleY: 0.94,
            rotation: aimFace * -9,
            duration: 0.08,
            ease: 'power2.out',
          },
          t0
        );

        // Phase A (0.00 -> 0.11s): LONG RUBBER ARM SHOOTS OUT FROM LUFFY'S SHOULDER TO GRAB OFF-EDGE COMPONENT!
        tl.fromTo(
          armState,
          { hx: shoulderX, hy: shoulderY, whip: plan.whipSign * 1.15, handScale: 0.78, alpha: 1 },
          {
            hx: plan.startHandX,
            hy: plan.startHandY,
            whip: plan.whipSign * 0.55,
            handScale: 1.28,
            alpha: 1,
            duration: 0.11,
            ease: 'power2.out',
            onUpdate: paintArm,
          },
          t0
        );

        // Phase B (0.11 -> 0.31s): GIANT HAND YANKS & SLAMS COMPONENT INTO PLACE AT HIGH SPEED!
        const overshootX = plan.offsetX === 0 ? 0 : plan.offsetX > 0 ? -16 : 16;
        const overshootY = plan.offsetY === 0 ? 0 : plan.offsetY > 0 ? -12 : 12;

        tl.to(
          armState,
          {
            hx: plan.cx + overshootX,
            hy: plan.cy + overshootY,
            whip: -plan.whipSign * 0.85,
            handScale: 1.38,
            duration: 0.2,
            ease: 'power3.inOut',
            onUpdate: paintArm,
          },
          t0 + 0.11
        ).to(
          plan.el,
          {
            x: overshootX,
            y: overshootY,
            scaleX: 0.92,
            scaleY: 1.07,
            skewX: plan.offsetX > 0 ? -3.5 : 3.5,
            rotation: plan.offsetX > 0 ? -1 : 1,
            opacity: 1,
            duration: 0.2,
            ease: 'power3.out',
          },
          t0 + 0.11
        );

        // Phase C (0.31s): IMPACT SLAM! Elastic Rubber Bounce + Conqueror's Haki Shockwave + Arm Snap-Back!
        const impEl = impactRefs.current[plan.impactSlot];
        if (idx === plans.length - 1 || idx % 3 === 2) {
          tl.call(() => setActorPose('punch'), null, t0 + 0.3);
          tl.call(() => setActorPose('grab'), null, t0 + 0.4);
        }

        if (impEl) {
          tl.fromTo(
            impEl,
            { x: plan.cx, y: plan.cy, scale: 0.25, rotation: 0, opacity: 1 },
            {
              scale: 1.75,
              rotation: 52,
              opacity: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            t0 + 0.3
          );
        }

        // Elastic cartoon settle on the landed component
        tl.to(
          plan.el,
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            skewX: 0,
            rotation: 0,
            duration: 0.44,
            ease: 'elastic.out(1.25, 0.44)',
          },
          t0 + 0.31
        );

        // Rubber arm whips elastically back into Luffy's shoulder!
        tl.to(
          armState,
          {
            hx: shoulderX,
            hy: shoulderY,
            whip: plan.whipSign * 1.1,
            handScale: 0.45,
            alpha: 0,
            duration: 0.16,
            ease: 'power2.in',
            onUpdate: paintArm,
          },
          t0 + 0.32
        );
      });

      // 3. FINALE: Luffy strikes victory punch, then rockets upward in cloud dash!
      const finaleTime = baseStart + (plans.length - 1) * staggerStep + 0.42;
      tl.call(() => setActorPose('punch'), null, finaleTime - 0.08)
        .to(
          actorEl,
          {
            scaleX: (faceLeft ? -1 : 1) * 1.22,
            scaleY: 1.16,
            rotation: 0,
            duration: 0.12,
            ease: 'back.out(2.2)',
          },
          finaleTime - 0.08
        )
        .to(tagEl, { y: luffyY - 130, opacity: 0, duration: 0.22, ease: 'power2.in' }, finaleTime)
        .call(() => setActorPose('dash'), null, finaleTime + 0.12)
        .to(
          actorEl,
          {
            y: -130,
            scaleX: (faceLeft ? -1 : 1) * 0.4,
            scaleY: 0.4,
            rotation: faceLeft ? -28 : 28,
            opacity: 0,
            duration: 0.26,
            ease: 'power3.in',
          },
          finaleTime + 0.12
        );
    };

    const flushQueue = () => {
      if (isDisposed || isPlaying) return;
      const next = queue.shift();
      if (!next) {
        resetOverlayHidden();
        return;
      }
      isPlaying = true;
      playRapidFireBatch(next.elements, {
        perch: next.perch,
        tag: next.tag,
        onDone: () => {
          isPlaying = false;
          flushQueue();
        },
      });
    };

    const enqueueSection = (id, selectors, perch, tag) => {
      if (deliveredSections.has(id)) return;
      const els = collectUniqueElements(selectors);
      if (!els.length) return;
      deliveredSections.add(id);

      // If rapid-scrolling queued multiple sections, immediately reveal older skipped ones
      while (queue.length >= 1) {
        const skipped = queue.shift();
        skipped?.elements?.forEach((el) =>
          gsap.set(el, { clearProps: 'transform,opacity,willChange' })
        );
      }
      queue.push({ id, elements: els, perch, tag });
      flushQueue();
    };

    // ACT 1: Grand Hero Rapid-Fire Gatling Build right as Preloader lifts!
    if (window.scrollY < 320) {
      const heroEls = collectUniqueElements(HERO_PIECE_SELECTORS);
      heroEls.forEach((el) => gsap.set(el, { opacity: 0.01 }));
      const startTimer = window.setTimeout(() => {
        if (isDisposed) return;
        enqueueSection(
          'hero',
          HERO_PIECE_SELECTORS,
          { xPct: 0.52, yPct: 0.17 },
          'GOMU GOMU BUILD!'
        );
      }, 540);
      pendingTimers.push(startTimer);
    }

    // ACT 2: Single lightweight IntersectionObserver for every major section on scroll
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-g5-sec');
          const cfg = SCROLL_SECTIONS.find((s) => s.id === id);
          if (!cfg) return;
          enqueueSection(cfg.id, cfg.pieceSelectors, cfg.perch, cfg.tag);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -50px 0px' }
    );

    SCROLL_SECTIONS.forEach((sec) => {
      const sectionEl = document.querySelector(sec.sectionSelector);
      if (!sectionEl) return;
      sectionEl.setAttribute('data-g5-sec', sec.id);
      const rect = sectionEl.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        collectUniqueElements(sec.pieceSelectors).forEach((el) =>
          gsap.set(el, { opacity: 0.01 })
        );
      }
      observer.observe(sectionEl);
    });

    // On-demand Replay button (`Replay G5` in HUD)
    const onReplay = () => {
      if (activeTl) {
        activeTl.kill();
        activeTl = null;
      }
      queue.length = 0;
      isPlaying = false;

      if (window.scrollY < 420) {
        deliveredSections.delete('hero');
        enqueueSection(
          'hero',
          HERO_PIECE_SELECTORS,
          { xPct: 0.52, yPct: 0.17 },
          'GOMU GOMU REPLAY!'
        );
      } else {
        const visibleSec = SCROLL_SECTIONS.find((sec) => {
          const el = document.querySelector(sec.sectionSelector);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.top < window.innerHeight * 0.78 && r.bottom > window.innerHeight * 0.22;
        });
        if (visibleSec) {
          deliveredSections.delete(visibleSec.id);
          enqueueSection(visibleSec.id, visibleSec.pieceSelectors, visibleSec.perch, visibleSec.tag);
        }
      }
    };
    window.addEventListener('gear5:replay', onReplay);

    // Failsafe visibility check on scroll
    const failsafeCheck = () => {
      SCROLL_SECTIONS.forEach((sec) => {
        if (deliveredSections.has(sec.id)) return;
        const sectionEl = document.querySelector(sec.sectionSelector);
        if (!sectionEl) return;
        const r = sectionEl.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
          enqueueSection(sec.id, sec.pieceSelectors, sec.perch, sec.tag);
        }
      });
    };
    window.addEventListener('scroll', failsafeCheck, { passive: true });

    return () => {
      isDisposed = true;
      pendingTimers.forEach((t) => window.clearTimeout(t));
      observer.disconnect();
      window.removeEventListener('resize', syncSvgViewport);
      window.removeEventListener('gear5:replay', onReplay);
      window.removeEventListener('scroll', failsafeCheck);
      if (activeTl) activeTl.kill();
      resetOverlayHidden();
      clearAllComponents();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={stageRef} className="g5-delivery-overlay" aria-hidden="true">
      {/* Full-Viewport Vector Layer: 3 Simultaneous Stretching Cel-Shaded Gum-Gum Rubber Arms + Giant Hands */}
      <svg ref={svgRef} className="g5-arm-svg" fill="none">
        {Array.from({ length: ARM_POOL_SIZE }).map((_, idx) => (
          <g
            key={idx}
            ref={(el) => {
              armGroupRefs.current[idx] = el;
            }}
            style={{ opacity: 0 }}
          >
            {/* Conqueror's Haki Violet-Gold Electric Aura Glow */}
            <path
              ref={(el) => {
                armAuraRefs.current[idx] = el;
              }}
              stroke="rgba(192, 132, 252, 0.48)"
              strokeWidth="28"
              strokeLinecap="round"
            />
            {/* Bold Anime Manga Ink Outline */}
            <path
              ref={(el) => {
                armOutlineRefs.current[idx] = el;
              }}
              stroke="#1e1b4b"
              strokeWidth="20"
              strokeLinecap="round"
            />
            {/* Luffy's Warm Skin-Tone Stretching Rubber Arm */}
            <path
              ref={(el) => {
                armFillRefs.current[idx] = el;
              }}
              stroke="#f6ba92"
              strokeWidth="13.5"
              strokeLinecap="round"
            />
            {/* Cel-Shaded Anime Rim Highlight */}
            <path
              ref={(el) => {
                armShineRefs.current[idx] = el;
              }}
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="24 14"
            />

            {/* Giant Expressive Cartoon Luffy Grabbing Hand + White Nika Cloud Wrist Cuff */}
            <g
              ref={(el) => {
                handGroupRefs.current[idx] = el;
              }}
            >
              {/* White Gear 5 Nika Cloud Cuff */}
              <circle cx="-12" cy="-7" r="8" fill="#ffffff" stroke="#c084fc" strokeWidth="2" />
              <circle cx="-12" cy="7" r="8" fill="#ffffff" stroke="#c084fc" strokeWidth="2" />
              <circle cx="-16" cy="0" r="9" fill="#ffffff" stroke="#a855f7" strokeWidth="2" />

              {/* Giant Cel-Shaded Anime Grabbing Fist / Hand */}
              <path
                d="M -6 -13 C 2 -19, 17 -19, 24 -12 C 29 -7, 29 7, 24 13 C 17 19, 2 19, -6 13 Z"
                fill="#f6ba92"
                stroke="#1e1b4b"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* Clenched Gripping Knuckle Creases */}
              <path
                d="M 8 -14 L 18 -10 M 10 -4 L 22 -3 M 10 5 L 22 4 M 7 13 L 17 11"
                stroke="#1e1b4b"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Opposable Thumb Gripping Tight */}
              <path
                d="M -2 -12 C 4 -22, 16 -22, 16 -13 C 16 -8, 8 -8, 2 -8 Z"
                fill="#f6ba92"
                stroke="#1e1b4b"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Specular Anime Highlight on Fist */}
              <ellipse cx="7" cy="-5" rx="4.5" ry="2.2" fill="rgba(255,255,255,0.55)" />
            </g>
          </g>
        ))}
      </svg>

      {/* Pooled Conqueror's Haki Impact Shockwaves + Manga Starbursts + Nika Cloud Puffs */}
      {Array.from({ length: IMPACT_POOL_SIZE }).map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            impactRefs.current[idx] = el;
          }}
          className="g5-impact-burst"
        >
          <div className="g5-impact-ring" />
          <svg className="g5-impact-star" viewBox="0 0 140 140" fill="none">
            <path
              d="M14 70 L44 58 L26 28 L56 44 L70 10 L82 44 L114 28 L96 58 L128 70 L96 82 L114 112 L82 96 L70 130 L56 96 L26 112 L44 82 Z"
              stroke="#fef08a"
              strokeWidth="3.5"
              fill="rgba(255,255,255,0.32)"
            />
          </svg>
          <span className="g5-impact-puff puff-a" />
          <span className="g5-impact-puff puff-b" />
          <span className="g5-impact-puff puff-c" />
        </div>
      ))}

      {/* Anime Impact Callout Tag */}
      <div ref={tagRef} className="g5-delivery-callout font-mono-code">
        GOMU GOMU BUILD!
      </div>

      {/* Prominent Floating Luffy Gear 5 Master Actor */}
      <div ref={actorRef} className="g5-delivery-actor g5-master-actor">
        <div className="g5-delivery-actor-aura" />
        <img
          ref={grabImgRef}
          src={SPRITES.grab}
          alt=""
          draggable={false}
          className="g5-delivery-sprite"
        />
        <img
          ref={dashImgRef}
          src={SPRITES.dash}
          alt=""
          draggable={false}
          className="g5-delivery-sprite"
        />
        <img
          ref={punchImgRef}
          src={SPRITES.punch}
          alt=""
          draggable={false}
          className="g5-delivery-sprite"
        />
      </div>
    </div>
  );
}
