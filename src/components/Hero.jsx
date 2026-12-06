import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  FiArrowDownRight,
  FiFileText,
  FiGithub,
  FiGlobe,
  FiMapPin,
} from 'react-icons/fi';
import { contactInfo, profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import { smoothScrollTo } from '../utils/smoothScroll';
import { EtecEmblemLogo, ItMajorLogo, RuppCrestLogo } from './BrandEmblems';
import HeroChipCircuitNetwork from './HeroChipCircuitNetwork';
import KineticText from './KineticText';
import MagneticButton from './MagneticButton';

const PLANET_LABELS = {
  earth: 'Earth & Moon',
  mars: 'Mars',
  saturn: 'Saturn & Rings',
  jupiter: 'Jupiter',
  neptune: 'Neptune',
};

export default function Hero({
  lang,
  onOpenCv,
  shapeMode,
  onCycleShape,
  cinemaMotionEnabled = true,
}) {
  const heroRef = useRef(null);
  const containerRef = useRef(null);
  const t = translations[lang] || translations.en;

  const setChipOverclock = (active) => {
    if (heroRef.current) {
      heroRef.current.classList.toggle('is-chip-overclock', active);
    }
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || cinemaMotionEnabled || !heroRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero-anim-in', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.085,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, [cinemaMotionEnabled]);

  const handleScrollTo = (event, sectionId) => {
    event.preventDefault();
    smoothScrollTo(sectionId, -16);
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="hero-stage"
      aria-label="Hero Introduction"
    >
      <div ref={containerRef} className="container hero-chip-container position-relative">
        <HeroChipCircuitNetwork containerRef={containerRef} />

        <div className="row align-items-center g-4 g-lg-5 hero-chip-layer">
          <div className="col-lg-7">
            <div className="hero-copy-scrim">
              <div className="hero-status-pill hero-chip-node hero-anim-in">
                <span className="hud-live-dot" aria-hidden="true" />
                <span>{t.hero.badge}</span>
              </div>

              <p className="hero-greeting hero-anim-in">{t.hero.greeting}</p>

              <h1 className="hero-display-name hero-anim-in">
                <KineticText
                  text={`${profile.fullName}.`}
                  mode="chars"
                  immediate
                  baseDelay={140}
                  stepDelay={34}
                  tokenClassName="chip-letter-glow"
                />
              </h1>

              <h2 className="hero-role-line hero-anim-in">
                <span>{t.hero.headlineLead} </span>
                <span className="text-gradient-blue">
                  <KineticText
                    text={t.hero.headlineAccent}
                    mode="words"
                    immediate
                    baseDelay={360}
                    stepDelay={65}
                    tokenClassName="text-gradient-blue chip-word-glow"
                  />
                </span>
              </h2>

              <p className="hero-intro-text hero-anim-in">{t.hero.intro}</p>

              <div
                className="hero-cta-row hero-anim-in"
                onMouseEnter={() => setChipOverclock(true)}
                onMouseLeave={() => setChipOverclock(false)}
              >
                <MagneticButton
                  as="a"
                  href="#projects"
                  onClick={(e) => handleScrollTo(e, 'projects')}
                  className="btn-accent"
                >
                  <span>{t.hero.ctaProjects}</span>
                  <FiArrowDownRight size={17} aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={onOpenCv}
                  className="btn-outline-subtle"
                >
                  <FiFileText size={16} aria-hidden="true" />
                  <span>{t.hero.ctaCv}</span>
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href={contactInfo.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-subtle"
                >
                  <FiGithub size={16} aria-hidden="true" />
                  <span>GitHub</span>
                </MagneticButton>
              </div>

              {/* Verified Credentials Bar with RUPP, IT Major & ETEC Emblems */}
              <div className="hero-meta-strip hero-anim-in">
                <div className="hero-meta-item">
                  <FiMapPin size={15} className="text-cyan" aria-hidden="true" />
                  <span>{profile.location}</span>
                </div>
                <div className="hero-meta-item">
                  <RuppCrestLogo size={20} />
                  <span>
                    <strong>RUPP</strong> · {lang === 'kh' ? 'ឆ្នាំទី ៣' : 'Year 3'}
                  </span>
                </div>
                <div className="hero-meta-item">
                  <ItMajorLogo size={20} />
                  <span>
                    Major: <strong>{profile.major}</strong>
                  </span>
                </div>
                <div className="hero-meta-item">
                  <EtecEmblemLogo size={20} />
                  <span>
                    <strong>ETEC Center</strong> Intern
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="hero-scroll-cue d-none d-lg-inline-flex hero-anim-in"
                onClick={(e) => handleScrollTo(e, 'about')}
                aria-label="Scroll down to About section"
              >
                <span className="scroll-mouse-shell" aria-hidden="true">
                  <span className="scroll-mouse-dot" />
                </span>
                <span>Scroll to explore Solar System</span>
              </button>
            </div>
          </div>

          {/* Right column: Clean Original Portrait + Silicon CPU Ring + 3D Planet Switcher */}
          <div className="col-lg-5 hero-webgl-stage-col hero-figure-stage-col hero-anim-in">
            <div
              className="hero-figure-showcase"
              onMouseEnter={() => setChipOverclock(true)}
              onMouseLeave={() => setChipOverclock(false)}
            >
              <div className="hero-portrait-stage">
                {/* Soft Radial Aura & Subtle Orbital Ring */}
                <div className="hero-figure-aura-core" aria-hidden="true" />
                <div className="hero-figure-aura-ring" aria-hidden="true" />

                {/* Rotating Segmented Silicon CPU Die Ring */}
                <svg
                  className="hero-cpu-ring-svg"
                  viewBox="0 0 360 360"
                  fill="none"
                  aria-hidden="true"
                >
                  <g className="hero-cpu-ring-outer">
                    <circle
                      cx="180"
                      cy="180"
                      r="168"
                      stroke="rgba(56, 189, 248, 0.36)"
                      strokeWidth="1.5"
                      strokeDasharray="24 14 6 14"
                    />
                    <circle
                      cx="180"
                      cy="180"
                      r="174"
                      stroke="rgba(139, 92, 246, 0.28)"
                      strokeWidth="1"
                      strokeDasharray="4 18"
                    />
                  </g>
                  <g className="hero-cpu-ring-inner">
                    <circle
                      cx="180"
                      cy="180"
                      r="158"
                      stroke="rgba(125, 211, 252, 0.44)"
                      strokeWidth="1.35"
                      strokeDasharray="36 28 10 24"
                    />
                    <circle cx="180" cy="22" r="3" fill="#7dd3fc" />
                    <circle cx="338" cy="180" r="3" fill="#c4b5fd" />
                    <circle cx="180" cy="338" r="3" fill="#7dd3fc" />
                    <circle cx="22" cy="180" r="3" fill="#c4b5fd" />
                  </g>
                </svg>

                <div className="hero-original-frame">
                  <img
                    src="/images/profile-original.jpg"
                    alt={`${profile.fullName} portrait`}
                    draggable={false}
                    className="hero-original-img"
                  />
                </div>

                {/* Clean Floating Name Tag (No Hover Spotlight) */}
                <div className="hero-figure-float-tag hero-chip-node">
                  <span className="hero-figure-tag-name">{profile.fullName}</span>
                </div>
              </div>

              {/* Compact 3D Planet Switcher Strip Below Figure */}
              <div className="hero-planet-control-strip hero-chip-node">
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <span className="hud-live-dot flex-shrink-0" aria-hidden="true" />
                  <span className="x-small font-mono-code text-cyan text-truncate">
                    3D: {PLANET_LABELS[shapeMode] || 'Earth & Moon'}
                  </span>
                </div>

                <button
                  type="button"
                  className="webgl-morph-btn flex-shrink-0"
                  onClick={onCycleShape}
                  aria-label="Switch 3D Solar System Planet"
                >
                  <FiGlobe size={13} aria-hidden="true" />
                  <span>Next Planet</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
