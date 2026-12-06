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
  const t = translations[lang] || translations.en;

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
      <div className="container">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-7">
            <div className="hero-copy-scrim">
              <div className="hero-status-pill hero-anim-in">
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
                    tokenClassName="text-gradient-blue"
                  />
                </span>
              </h2>

              <p className="hero-intro-text hero-anim-in">{t.hero.intro}</p>

              <div className="hero-cta-row hero-anim-in">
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

          {/* Right column: Clean Original Portrait + 3D Planet Switcher */}
          <div className="col-lg-5 hero-webgl-stage-col hero-figure-stage-col hero-anim-in">
            <div className="hero-figure-showcase">
              <div className="hero-portrait-stage">
                {/* Soft Radial Aura & Subtle Orbital Ring */}
                <div className="hero-figure-aura-core" aria-hidden="true" />
                <div className="hero-figure-aura-ring" aria-hidden="true" />

                <div className="hero-original-frame">
                  <img
                    src="/images/profile-original.jpg"
                    alt={`${profile.fullName} portrait`}
                    draggable={false}
                    className="hero-original-img"
                  />
                </div>

                {/* Clean Floating Name Tag (No Hover Spotlight) */}
                <div className="hero-figure-float-tag">
                  <span className="hero-figure-tag-name">{profile.fullName}</span>
                </div>
              </div>

              {/* Compact 3D Planet Switcher Strip Below Figure */}
              <div className="hero-planet-control-strip">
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
