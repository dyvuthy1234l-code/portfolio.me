import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiExternalLink,
  FiGithub,
  FiGlobe,
  FiLayers,
  FiMaximize2,
  FiPause,
  FiPlay,
  FiUser,
  FiZap,
} from 'react-icons/fi';
import { projectCategories, projects } from '../data/portfolioData';
import { translations } from '../data/translations';
import { DomainBadgeIcon, TechLogo } from './BrandEmblems';
import MagneticButton from './MagneticButton';
import ScaledLiveFrame from './ScaledLiveFrame';
import SectionChipCircuitWeb from './SectionChipCircuitWeb';

export default function Projects({
  lang,
  onSelectProject,
  isModalOpen = false,
  cinemaMotionEnabled = true,
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [shotIndex, setShotIndex] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [preferSnapshot, setPreferSnapshot] = useState(true);
  const [isInView, setIsInView] = useState(false);

  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const monitorRef = useRef(null);
  const monitorMoveRafRef = useRef(0);
  const intelRef = useRef(null);
  const watermarkRef = useRef(null);
  const shockwaveRef = useRef(null);
  const scanBeamRef = useRef(null);
  const touchStartXRef = useRef(null);

  const t = (translations[lang] || translations.en).projects;

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredProjects.length - 1));
  const activeProject = filteredProjects[safeIndex] || projects[0];

  const activeGallery = useMemo(() => {
    if (!activeProject) return [];
    if (Array.isArray(activeProject.gallery) && activeProject.gallery.length > 0) {
      return activeProject.gallery;
    }
    return [{ label: 'Preview', src: activeProject.thumbnail }];
  }, [activeProject]);

  const safeShot =
    activeGallery[Math.min(shotIndex, Math.max(0, activeGallery.length - 1))] ||
    activeGallery[0];

  const isInlineLiveActive =
    Boolean(activeProject?.liveUrl) &&
    !isModalOpen &&
    !preferSnapshot &&
    isInView;

  // Bulletproof IntersectionObserver: mounts live website cleanly when approaching #projects
  // (never puts transform on the live iframe container so Chromium OOPIF stays 100% crisp!)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return undefined;

    let ran = false;
    let tween = null;

    const triggerReveal = () => {
      if (ran) return;
      ran = true;
      setIsInView(true);
      if (prefersReduced || cinemaMotionEnabled) return;
      const nodes = sectionEl.querySelectorAll('.projects-reveal-item');
      if (nodes.length > 0) {
        tween = gsap.fromTo(
          nodes,
          { opacity: 0.01 },
          {
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'opacity',
          }
        );
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      triggerReveal();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setIsInView(visible);
        if (visible) {
          triggerReveal();
        }
      },
      { threshold: 0.01, rootMargin: '160px 0px' }
    );
    observer.observe(sectionEl);

    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [cinemaMotionEnabled]);

  // SAVAGE 3D Hologram Warp + Watermark Slam + Shockwave + Staggered Intel Briefing on Project Switch
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const tl = gsap.timeline();

    if (monitorRef.current && !isInlineLiveActive) {
      tl.fromTo(
        monitorRef.current,
        {
          x: slideDir * 44,
          rotateY: slideDir * -13,
          scale: 0.93,
          opacity: 0.25,
        },
        {
          x: 0,
          rotateY: 0,
          scale: 1,
          opacity: 1,
          duration: 0.62,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        },
        0
      );
    }

    if (watermarkRef.current) {
      tl.fromTo(
        watermarkRef.current,
        { y: slideDir * 30, scale: 1.18, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'expo.out', clearProps: 'transform' },
        0
      );
    }

    if (shockwaveRef.current) {
      tl.fromTo(
        shockwaveRef.current,
        { scale: 0.42, opacity: 0.9 },
        { scale: 1.55, opacity: 0, duration: 0.85, ease: 'power3.out' },
        0
      );
    }

    if (scanBeamRef.current) {
      tl.fromTo(
        scanBeamRef.current,
        { yPercent: -110, opacity: 0.9 },
        { yPercent: 120, opacity: 0, duration: 0.72, ease: 'power2.out' },
        0.04
      );
    }

    if (intelRef.current) {
      const items = intelRef.current.querySelectorAll('.holo-intel-stagger');
      if (items.length > 0) {
        tl.fromTo(
          items,
          { x: slideDir * 18, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.045,
            ease: 'back.out(1.4)',
            clearProps: 'transform,opacity',
          },
          0.08
        );
      }
    }

    return () => tl.kill();
  }, [activeProject?.id, slideDir, isInlineLiveActive]);

  // Auto-Orbit Mission Cycle (pauses smoothly on hover, modal open, or inline live mode)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      prefersReduced ||
      !isAutoPlay ||
      isHovered ||
      isModalOpen ||
      isInlineLiveActive ||
      filteredProjects.length <= 1
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSlideDir(1);
      setShotIndex(0);
      setActiveIndex((prev) => (prev + 1) % filteredProjects.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [isAutoPlay, isHovered, isModalOpen, isInlineLiveActive, filteredProjects.length]);

  const selectProjectByIndex = useCallback(
    (targetIdx) => {
      if (targetIdx === safeIndex) return;
      setPreferSnapshot(true);
      setShotIndex(0);
      setSlideDir(targetIdx >= safeIndex ? 1 : -1);
      setActiveIndex(targetIdx);
    },
    [safeIndex]
  );

  const stepProject = useCallback(
    (delta) => {
      if (filteredProjects.length <= 1) return;
      setPreferSnapshot(true);
      setShotIndex(0);
      setSlideDir(delta >= 0 ? 1 : -1);
      setActiveIndex(
        (prev) => (prev + delta + filteredProjects.length) % filteredProjects.length
      );
    },
    [filteredProjects.length]
  );

  const handleCategoryChange = (category) => {
    setPreferSnapshot(true);
    setShotIndex(0);
    setSlideDir(1);
    setActiveCategory(category);
    setActiveIndex(0);
  };

  // Interactive 3D Spatial Tilt + Prismatic Spotlight on Hologram Monitor (rAF-throttled)
  const handleMonitorMove = (e) => {
    if (isInlineLiveActive || !monitorRef.current || monitorMoveRafRef.current) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    monitorMoveRafRef.current = window.requestAnimationFrame(() => {
      monitorMoveRafRef.current = 0;
      const el = monitorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / Math.max(rect.width, 1);
      const py = (clientY - rect.top) / Math.max(rect.height, 1);
      const rx = (0.5 - py) * 7.5;
      const ry = (px - 0.5) * 9.5;
      el.style.setProperty('--hm-rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--hm-ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--hm-mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--hm-my', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handleMonitorLeave = () => {
    if (!monitorRef.current) return;
    monitorRef.current.style.setProperty('--hm-rx', '0deg');
    monitorRef.current.style.setProperty('--hm-ry', '0deg');
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current == null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 48) {
      stepProject(dx < 0 ? 1 : -1);
    }
  };

  const accentColor = activeProject?.accentColor || '#38bdf8';
  const accentGlow = activeProject?.accentGlow || 'rgba(56, 189, 248, 0.42)';
  const indexLabel = String(safeIndex + 1).padStart(2, '0');
  const totalLabel = String(filteredProjects.length).padStart(2, '0');

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-shell holo-deck-section"
      aria-labelledby="projects-heading"
      style={{
        '--active-proj-accent': accentColor,
        '--active-proj-glow': accentGlow,
      }}
    >
      <div ref={containerRef} className="container section-chip-container position-relative">
        <SectionChipCircuitWeb
          containerRef={containerRef}
          variant="projects"
          watchKey={`${activeCategory}-${safeIndex}`}
        />

        {/* Domain Expansion Dual-Ring Energy Reactor + Giant Cyber Watermark Index */}
        <div className="projects-aura-reactor" aria-hidden="true">
          <div className="projects-aura-ring-outer" />
          <div className="projects-aura-ring-inner" />
          <div ref={shockwaveRef} className="projects-aura-shockwave" />
        </div>
        <div ref={watermarkRef} className="holo-bg-watermark font-mono-code" aria-hidden="true">
          {indexLabel}
        </div>

        {/* Section Header + Single-Row Domain Filters */}
        <div className="row align-items-end justify-content-between g-3 mb-4 projects-reveal-item position-relative section-chip-layer">
          <div className="col-lg-6">
            <div className="section-eyebrow">{t.eyebrow}</div>
            <h2 id="projects-heading" className="section-heading">
              {t.titleMain}
              <span className="text-gradient-blue">{t.titleAccent}</span>
            </h2>
            <p className="section-subtitle mb-0">{t.subtitle}</p>
          </div>

          <div className="col-lg-6 d-flex justify-content-lg-end">
            <div
              className="filter-pill-bar projects-filter-singleline"
              role="group"
              aria-label="Filter projects by category"
            >
              {projectCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`filter-pill-btn ${activeCategory === category ? 'is-active' : ''}`}
                  aria-pressed={activeCategory === category}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* =====================================================================
            SPATIAL HOLOGRAPHIC COMMAND DECK — 2-COLUMN CINEMA STAGE
            Left (62%): Floating 3D Hologram Monitor + Energy Pedestal + Live Switch
            Right (38%): Holographic Intel Briefing + Features Matrix + Tech Grid
            ===================================================================== */}
        {activeProject && (
          <div
            className="holo-command-grid projects-reveal-item section-chip-layer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* LEFT: FLOATING 3D HOLOGRAPHIC DISPLAY MONITOR */}
            <div className="holo-monitor-column">
              <div className={`holo-monitor-perspective ${isInlineLiveActive ? 'is-flat-live' : ''}`}>
                <div
                  ref={monitorRef}
                  className={`holo-monitor-frame ${isInlineLiveActive ? 'is-live-mode' : 'is-tilt-ready'}`}
                  onMouseMove={handleMonitorMove}
                  onMouseLeave={handleMonitorLeave}
                >
                  {/* Cyber Corner HUD Brackets */}
                  <span className="holo-bracket hb-tl" aria-hidden="true" />
                  <span className="holo-bracket hb-tr" aria-hidden="true" />
                  <span className="holo-bracket hb-bl" aria-hidden="true" />
                  <span className="holo-bracket hb-br" aria-hidden="true" />

                  <div className="holo-monitor-shell">
                    {/* Auto-Cycle Glowing Laser Progress Bar */}
                    {isAutoPlay && !isHovered && !isInlineLiveActive && filteredProjects.length > 1 && (
                      <div key={`hprog-${activeProject.id}`} className="holo-progress-laser" aria-hidden="true" />
                    )}

                    {/* Holographic Prismatic Mouse Glare */}
                    {!isInlineLiveActive && (
                      <div className="holo-glare-layer" aria-hidden="true" />
                    )}

                    {/* Top Cyber Telemetry Chrome Bar */}
                    <div className="holo-monitor-bar">
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <div className="ide-dots flex-shrink-0" aria-hidden="true">
                          <span className="ide-dot ide-dot-red" />
                          <span className="ide-dot ide-dot-yellow" />
                          <span className="ide-dot ide-dot-green" />
                        </div>

                        <div className="holo-url-chip">
                          {activeProject.liveUrl ? (
                            <span className="browser-live-dot" aria-hidden="true" />
                          ) : (
                            <FiGlobe size={11} className="text-muted flex-shrink-0" aria-hidden="true" />
                          )}
                          <span className="text-truncate font-mono-code">
                            {activeProject.displayUrl || activeProject.shortTitle}
                          </span>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        {activeProject.liveUrl ? (
                          <button
                            type="button"
                            className={`coverflow-live-switch ${!preferSnapshot ? 'is-live-now' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreferSnapshot((prev) => !prev);
                            }}
                            aria-pressed={!preferSnapshot}
                            title={preferSnapshot ? 'Switch to Live Interactive Website' : 'Switch to Snapshot Gallery'}
                          >
                            <span className="browser-live-dot" aria-hidden="true" />
                            <span>{preferSnapshot ? 'Switch to Live' : 'LIVE · Snapshot'}</span>
                          </button>
                        ) : activeProject.status ? (
                          <span className="project-status-badge py-0 px-2">
                            <FiClock size={10} aria-hidden="true" />
                            <span>
                              {lang === 'kh' && activeProject.statusKh
                                ? activeProject.statusKh
                                : activeProject.status}
                            </span>
                          </span>
                        ) : (
                          <span className="mini-desk-pill">DESKTOP</span>
                        )}

                        <button
                          type="button"
                          className="holo-expand-btn"
                          onClick={() => onSelectProject(activeProject)}
                          title="Open Full Case Study Theater"
                          aria-label={`Open full case study for ${activeProject.title}`}
                        >
                          <FiMaximize2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Bright Full-Fit Hologram Viewport */}
                    <div className="holo-viewport-screen">
                      <div ref={scanBeamRef} className="holo-scan-laser" aria-hidden="true" />

                      {isInlineLiveActive ? (
                        <ScaledLiveFrame
                          key={activeProject.id}
                          src={activeProject.liveUrl}
                          title={`${activeProject.title} — Live Interactive Preview`}
                          fallbackImage={activeProject.thumbnail}
                          interactive
                        />
                      ) : (
                        <div
                          className="holo-screen-clickable"
                          onClick={() => onSelectProject(activeProject)}
                        >
                          <img
                            src={safeShot?.src || activeProject.thumbnail}
                            alt={`${activeProject.title} — ${safeShot?.label || 'Preview'}`}
                            className="holo-screen-img"
                          />
                        </div>
                      )}
                    </div>

                    {/* Bottom Screen Strip: Multi-Shot Switcher + Nav Arrows + Auto Toggle */}
                    <div className="holo-monitor-footer">
                      <div className="d-flex align-items-center gap-1 flex-wrap">
                        {!isInlineLiveActive && activeGallery.length > 1 ? (
                          activeGallery.map((shot, idx) => (
                            <button
                              key={shot.src}
                              type="button"
                              className={`holo-shot-pill font-mono-code ${
                                idx === Math.min(shotIndex, activeGallery.length - 1) ? 'is-active' : ''
                              }`}
                              onClick={() => setShotIndex(idx)}
                            >
                              {shot.label}
                            </button>
                          ))
                        ) : (
                          <span className="x-small font-mono-code text-muted d-inline-flex align-items-center gap-1">
                            <FiZap size={11} style={{ color: accentColor }} aria-hidden="true" />
                            <span>
                              {isInlineLiveActive
                                ? 'LIVE INTERACTIVE SESSION'
                                : 'CLICK SCREEN FOR CASE STUDY'}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <span className="x-small font-mono-code text-cyan">
                          {indexLabel} / {totalLabel}
                        </span>
                        {filteredProjects.length > 1 && (
                          <>
                            <button
                              type="button"
                              className="holo-mini-nav"
                              onClick={() => stepProject(-1)}
                              aria-label="Previous project"
                            >
                              <FiChevronLeft size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="holo-mini-nav"
                              onClick={() => stepProject(1)}
                              aria-label="Next project"
                            >
                              <FiChevronRight size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="coverflow-auto-btn font-mono-code"
                              onClick={() => setIsAutoPlay((prev) => !prev)}
                              aria-label={isAutoPlay ? 'Pause auto cycle' : 'Start auto cycle'}
                            >
                              {isAutoPlay ? <FiPause size={11} /> : <FiPlay size={11} />}
                              <span>{isAutoPlay ? 'AUTO' : 'PAUSED'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Glowing Holographic Energy Pedestal Reflection Beneath Monitor */}
              <div className="holo-energy-pedestal" aria-hidden="true">
                <div className="holo-pedestal-ring" />
                <div className="holo-pedestal-core" />
              </div>
            </div>

            {/* RIGHT: HOLOGRAPHIC INTEL BRIEFING HUD */}
            <aside ref={intelRef} className="holo-intel-panel">
              <div className="holo-intel-top-glow" aria-hidden="true" />

              {/* Telemetry Header */}
              <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2 holo-intel-stagger">
                <div className="d-flex align-items-center gap-2">
                  <span className="project-category-badge">
                    <DomainBadgeIcon category={activeProject.category} size={12} />
                    <span>{activeProject.category}</span>
                  </span>
                  {activeProject.liveUrl && (
                    <span className="holo-live-tag font-mono-code">
                      <span className="browser-live-dot" aria-hidden="true" />
                      <span>ONLINE</span>
                    </span>
                  )}
                </div>

                <span className="holo-mission-code font-mono-code">
                  MISSION // {indexLabel}
                </span>
              </div>

              {/* Bold Project Title & Role */}
              <h3 className="holo-intel-title holo-intel-stagger">
                {activeProject.title}
              </h3>

              <div className="d-flex align-items-center gap-2 small text-muted mb-3 holo-intel-stagger">
                <FiUser size={13} style={{ color: accentColor }} aria-hidden="true" />
                <span>
                  Role: <strong className="text-main">{activeProject.role}</strong>
                </span>
              </div>

              {/* Concise Technical Overview */}
              <p className="holo-intel-desc small mb-3 holo-intel-stagger">
                {activeProject.description}
              </p>

              {/* Key Capabilities Matrix */}
              <div className="holo-section-label font-mono-code mb-2 holo-intel-stagger">
                <FiLayers size={11} style={{ color: accentColor }} aria-hidden="true" />
                <span>CORE CAPABILITIES</span>
              </div>
              <div className="holo-feature-matrix mb-3 holo-intel-stagger">
                {activeProject.features.slice(0, 4).map((feat) => (
                  <div key={feat} className="holo-feature-chip">
                    <FiCheckCircle size={12} style={{ color: accentColor }} aria-hidden="true" />
                    <span className="text-truncate">{feat}</span>
                  </div>
                ))}
              </div>

              {/* Official Colored Tech Stack Grid */}
              <div className="holo-section-label font-mono-code mb-2 holo-intel-stagger">
                <FiZap size={11} style={{ color: accentColor }} aria-hidden="true" />
                <span>TECH STACK</span>
              </div>
              <div className="d-flex flex-wrap gap-2 mb-3 holo-intel-stagger">
                {activeProject.technologies.map((tech) => (
                  <span key={tech} className="coverflow-tech-pill holo-tech-badge">
                    <TechLogo name={tech} size={13} />
                    <span>{tech}</span>
                  </span>
                ))}
              </div>

              {/* High-Voltage Action Buttons */}
              <div className="holo-intel-actions mt-auto holo-intel-stagger">
                <MagneticButton
                  type="button"
                  className="btn-accent py-2 px-3 small flex-grow-1 justify-content-center"
                  onClick={() => onSelectProject(activeProject)}
                >
                  <FiMaximize2 size={14} aria-hidden="true" />
                  <span>{t.viewDetails}</span>
                </MagneticButton>

                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-subtle py-2 px-3 small"
                  >
                    <FiExternalLink size={14} aria-hidden="true" />
                    <span>Live</span>
                  </a>
                )}

                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-subtle py-2 px-3 small"
                    aria-label={`View ${activeProject.title} source code on GitHub`}
                  >
                    <FiGithub size={14} aria-hidden="true" />
                    <span>Code</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* =====================================================================
            AAA GAME-STYLE VISUAL MISSION SELECTOR DOCK (6 GLOWING PREVIEW CARDS)
            Hover or click any mission card to 3D-warp the Hologram Stage + Aura!
            ===================================================================== */}
        <div
          className="holo-mission-dock projects-reveal-item"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          role="tablist"
          aria-label="Select featured project"
        >
          {filteredProjects.map((project, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`holo-mission-card ${isActive ? 'is-active' : ''}`}
                style={{
                  '--card-accent': project.accentColor || '#38bdf8',
                  '--card-glow': project.accentGlow || 'rgba(56, 189, 248, 0.36)',
                }}
                onClick={() => {
                  if (isActive) onSelectProject(project);
                  else selectProjectByIndex(index);
                }}
              >
                <span className="holo-mission-laser" aria-hidden="true" />

                <div className="holo-mission-thumb-wrap">
                  <img
                    src={project.thumbnail}
                    alt={project.title}
                    className="holo-mission-thumb"
                    loading="lazy"
                  />
                  <span className="holo-mission-num font-mono-code">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {project.liveUrl ? (
                    <span className="holo-mission-badge is-live font-mono-code">LIVE</span>
                  ) : project.status ? (
                    <span className="holo-mission-badge is-wip font-mono-code">
                      {lang === 'kh' && project.statusKh ? project.statusKh : 'WIP'}
                    </span>
                  ) : (
                    <span className="holo-mission-badge font-mono-code">APP</span>
                  )}
                </div>

                <div className="holo-mission-meta">
                  <div className="holo-mission-title text-truncate">{project.shortTitle}</div>
                  <div className="holo-mission-cat">
                    <DomainBadgeIcon category={project.category} size={10} />
                    <span>{project.category}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
