import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiExternalLink,
  FiGithub,
  FiGlobe,
  FiImage,
  FiLayers,
  FiMonitor,
  FiSmartphone,
  FiUser,
  FiX,
  FiZap,
} from 'react-icons/fi';
import { smoothScrollTo } from '../utils/smoothScroll';
import { DomainBadgeIcon, TechLogo } from './BrandEmblems';
import MagneticButton from './MagneticButton';
import ScaledLiveFrame from './ScaledLiveFrame';

export default function ProjectModal({
  project,
  projects = [],
  onSelectProject,
  onClose,
}) {
  const [preferGallery, setPreferGallery] = useState(true);
  const [deviceMode, setDeviceMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [iframeMounted, setIframeMounted] = useState(false);

  const backdropRef = useRef(null);
  const vaultRef = useRef(null);
  const closeBtnRef = useRef(null);

  const viewMode = project?.liveUrl && !preferGallery ? 'live' : 'gallery';

  const gallery = useMemo(() => {
    if (!project) return [];
    if (Array.isArray(project.gallery) && project.gallery.length > 0) {
      return project.gallery;
    }
    return [{ label: 'Preview', src: project.thumbnail }];
  }, [project]);

  const currentIdx = useMemo(() => {
    if (!project || !projects.length) return -1;
    return projects.findIndex((p) => p.id === project.id);
  }, [project, projects]);

  const safeShot = gallery[Math.min(activeShotIdx, Math.max(0, gallery.length - 1))];

  const switchProject = (delta) => {
    if (!onSelectProject || projects.length <= 1 || currentIdx < 0) return;
    const nextIdx = (currentIdx + delta + projects.length) % projects.length;
    setPreferGallery(true);
    setDeviceMode('desktop');
    setActiveShotIdx(0);
    onSelectProject(projects[nextIdx]);
  };

  // Mount cross-origin iframe cleanly right after modal entrance completes (zero OOPIF detach!)
  useEffect(() => {
    if (!project) return undefined;
    const t = window.setTimeout(() => setIframeMounted(true), 320);
    return () => {
      window.clearTimeout(t);
      setIframeMounted(false);
    };
  }, [project]);

  // Body scroll lock & keyboard shortcuts
  useEffect(() => {
    if (!project) return undefined;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && projects.length > 1) {
        const nextIdx = (currentIdx + 1) % projects.length;
        setPreferGallery(true);
        setDeviceMode('desktop');
        setActiveShotIdx(0);
        onSelectProject?.(projects[nextIdx]);
      }
      if (e.key === 'ArrowLeft' && projects.length > 1) {
        const prevIdx = (currentIdx - 1 + projects.length) % projects.length;
        setPreferGallery(true);
        setDeviceMode('desktop');
        setActiveShotIdx(0);
        onSelectProject?.(projects[prevIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, projects, currentIdx, onClose, onSelectProject]);

  // Crisp GPU entrance animation
  useEffect(() => {
    if (!project) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const tl = gsap.timeline();
    if (backdropRef.current) {
      tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' }, 0);
    }
    if (vaultRef.current) {
      tl.fromTo(
        vaultRef.current,
        { opacity: 0, y: 22, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
        },
        0.02
      );
      const items = vaultRef.current.querySelectorAll('.vault-stagger');
      if (items.length > 0) {
        tl.fromTo(
          items,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.12
        );
      }
    }
    return () => tl.kill();
  }, [project?.id, project]);

  if (!project) return null;

  const accentColor = project.accentColor || '#38bdf8';
  const accentGlow = project.accentGlow || 'rgba(56, 189, 248, 0.38)';
  const hasLinks = Boolean(project.githubUrl || project.liveUrl);

  return (
    <div
      ref={backdropRef}
      className="studio-vault-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-vault-title"
    >
      <div
        ref={vaultRef}
        className="studio-vault-shell"
        style={{
          '--vault-accent': accentColor,
          '--vault-glow': accentGlow,
        }}
      >
        <div className="studio-vault-top-laser" aria-hidden="true" />

        {/* COMPACT SINGLE-ROW EXECUTIVE HEADER */}
        <header className="studio-vault-header">
          <div className="d-flex align-items-center gap-2 min-w-0 flex-wrap">
            <span className="project-category-badge py-1 px-2">
              <DomainBadgeIcon category={project.category} size={12} />
              <span>{project.category}</span>
            </span>

            <h2 id="studio-vault-title" className="studio-vault-title mb-0 text-truncate">
              {project.title}
            </h2>

            {project.liveUrl ? (
              <span className="holo-live-tag font-mono-code">
                <span className="browser-live-dot" aria-hidden="true" />
                <span>LIVE</span>
              </span>
            ) : project.status ? (
              <span className="project-status-badge py-0 px-2">
                <FiClock size={11} aria-hidden="true" />
                <span>{project.status}</span>
              </span>
            ) : (
              <span className="mini-desk-pill">DESKTOP</span>
            )}
          </div>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            {currentIdx >= 0 && (
              <span className="x-small font-mono-code text-cyan d-none d-md-inline me-1">
                {String(currentIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
            )}

            {projects.length > 1 && (
              <div className="d-inline-flex align-items-center gap-1">
                <button
                  type="button"
                  className="holo-mini-nav"
                  onClick={() => switchProject(-1)}
                  aria-label="Previous project case study"
                  title="Previous Project (←)"
                >
                  <FiChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="holo-mini-nav"
                  onClick={() => switchProject(1)}
                  aria-label="Next project case study"
                  title="Next Project (→)"
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            )}

            <button
              ref={closeBtnRef}
              type="button"
              className="studio-vault-close"
              onClick={onClose}
              aria-label="Close case study"
            >
              <FiX size={18} />
            </button>
          </div>
        </header>

        {/* SPLIT-SCREEN PRO STUDIO BODY (64% Left Live/Media Stage + 36% Right Executive Intel Sidebar) */}
        <div className="studio-vault-split">
          {/* LEFT STAGE: FULL-HEIGHT LIVE INTERACTIVE APP / IPHONE PRO / HD GALLERY */}
          <div className="studio-stage-pane">
            {/* Integrated Browser & Device Toolbar */}
            <div className="studio-stage-toolbar">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <div className="ide-dots d-none d-sm-flex me-1" aria-hidden="true">
                  <span className="ide-dot ide-dot-red" />
                  <span className="ide-dot ide-dot-yellow" />
                  <span className="ide-dot ide-dot-green" />
                </div>

                <div className="theater-mode-tabs" role="tablist" aria-label="Preview display mode">
                  {project.liveUrl && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === 'live'}
                      className={`theater-tab-btn ${viewMode === 'live' ? 'is-active' : ''}`}
                      onClick={() => setPreferGallery(false)}
                    >
                      <FiMonitor size={13} aria-hidden="true" />
                      <span>Interactive Live App</span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'gallery'}
                    className={`theater-tab-btn ${viewMode === 'gallery' ? 'is-active' : ''}`}
                    onClick={() => setPreferGallery(true)}
                  >
                    <FiImage size={13} aria-hidden="true" />
                    <span>Screenshots</span>
                  </button>
                </div>
              </div>

              {viewMode === 'live' && project.liveUrl ? (
                <div className="theater-device-toggle" role="group" aria-label="Preview device width">
                  <button
                    type="button"
                    className={`theater-tab-btn ${deviceMode === 'desktop' ? 'is-active' : ''}`}
                    onClick={() => setDeviceMode('desktop')}
                  >
                    <FiMonitor size={13} aria-hidden="true" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    className={`theater-tab-btn ${deviceMode === 'mobile' ? 'is-active' : ''}`}
                    onClick={() => setDeviceMode('mobile')}
                  >
                    <FiSmartphone size={13} aria-hidden="true" />
                    <span>Mobile</span>
                  </button>
                </div>
              ) : gallery.length > 1 ? (
                <div className="d-flex align-items-center gap-1 flex-wrap">
                  {gallery.map((shot, idx) => (
                    <button
                      key={shot.src}
                      type="button"
                      className={`holo-shot-pill font-mono-code ${idx === activeShotIdx ? 'is-active' : ''}`}
                      onClick={() => setActiveShotIdx(idx)}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Viewport Container (100% fills left column height with zero dead black voids!) */}
            <div
              className={`studio-stage-viewport ${
                viewMode === 'live' && deviceMode === 'mobile' ? 'is-phone-showcase' : ''
              }`}
            >
              {viewMode === 'live' && project.liveUrl ? (
                deviceMode === 'mobile' ? (
                  /* Realistic Titanium iPhone Pro Showcase with Dynamic Island & Colored Aura */
                  <div className="studio-iphone-stage">
                    <div className="studio-iphone-aura" aria-hidden="true" />
                    <div className="studio-iphone-frame">
                      <div className="studio-iphone-island" aria-hidden="true">
                        <span className="studio-iphone-lens" />
                      </div>
                      <div className="studio-iphone-screen">
                        {iframeMounted ? (
                          <iframe
                            key={`${project.id}-mobile`}
                            src={project.liveUrl}
                            aria-label={`${project.title} mobile preview`}
                            className="theater-iframe"
                            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                          />
                        ) : (
                          <img
                            src={project.thumbnail}
                            alt={project.title}
                            className="studio-gallery-img"
                          />
                        )}
                      </div>
                      <div className="studio-iphone-homebar" aria-hidden="true" />
                    </div>
                  </div>
                ) : (
                  <ScaledLiveFrame
                    key={`${project.id}-desktop`}
                    src={iframeMounted ? project.liveUrl : null}
                    title={`${project.title} desktop live app`}
                    fallbackImage={project.thumbnail}
                    interactive
                    className="studio-desktop-live-fill"
                  />
                )
              ) : (
                <div className="studio-gallery-wrap">
                  <img
                    src={safeShot?.src || project.thumbnail}
                    alt={`${project.title} — ${safeShot?.label || 'Preview'}`}
                    className="studio-gallery-img"
                  />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR: EXECUTIVE ARCHITECTURE & ENGINEERING INTEL (Visible Immediately!) */}
          <aside className="studio-intel-sidebar">
            {/* Role + Domain Info Strip */}
            <div className="studio-meta-card vault-stagger">
              <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap min-w-0">
                <span className="d-inline-flex align-items-center gap-2 small">
                  <FiUser size={13} style={{ color: accentColor }} aria-hidden="true" />
                  <span className="text-muted">
                    Role: <strong className="text-main">{project.role}</strong>
                  </span>
                </span>
                {project.displayUrl && (
                  <span className="studio-meta-url font-mono-code x-small text-cyan">
                    <FiGlobe size={12} className="flex-shrink-0" aria-hidden="true" />
                    <span className="text-truncate">{project.displayUrl}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Overview */}
            <div className="studio-sidebar-block vault-stagger">
              <div className="holo-section-label font-mono-code mb-2">
                <FiLayers size={11} style={{ color: accentColor }} aria-hidden="true" />
                <span>PROJECT OVERVIEW</span>
              </div>
              <p className="small text-secondary mb-0 lh-base">{project.description}</p>
            </div>

            {/* Key Capabilities Checklist */}
            <div className="studio-sidebar-block vault-stagger">
              <div className="holo-section-label font-mono-code mb-2">
                <FiCheckCircle size={11} style={{ color: accentColor }} aria-hidden="true" />
                <span>KEY CAPABILITIES</span>
              </div>
              <div className="studio-features-list">
                {project.features.map((feature) => (
                  <div key={feature} className="studio-feature-row">
                    <FiCheckCircle size={13} style={{ color: accentColor }} aria-hidden="true" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack Arsenal */}
            <div className="studio-sidebar-block vault-stagger">
              <div className="holo-section-label font-mono-code mb-2">
                <FiZap size={11} style={{ color: accentColor }} aria-hidden="true" />
                <span>TECH STACK</span>
              </div>
              <div className="studio-tech-grid">
                {project.technologies.map((tech) => (
                  <div key={tech} className="studio-tech-chip">
                    <TechLogo name={tech} size={15} />
                    <span className="text-truncate">{tech}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="studio-sidebar-actions mt-auto vault-stagger">
              {hasLinks ? (
                <>
                  {project.liveUrl && (
                    <MagneticButton
                      as="a"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-accent py-2 px-3 small flex-grow-1 justify-content-center"
                    >
                      <FiExternalLink size={14} aria-hidden="true" />
                      <span>Open Full Website</span>
                    </MagneticButton>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-subtle py-2 px-3 small justify-content-center"
                    >
                      <FiGithub size={14} aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    smoothScrollTo('#contact');
                  }}
                  className="btn-accent py-2 px-3 small w-100 justify-content-center"
                >
                  <span>
                    {project.status
                      ? `${project.status} — Ask via Contact Form`
                      : 'Request Private Demo'}
                  </span>
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
