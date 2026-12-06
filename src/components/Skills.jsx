import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skillCards, skillGroups } from '../data/portfolioData';
import { translations } from '../data/translations';
import { TechLogo } from './BrandEmblems';
import SectionChipCircuitWeb from './SectionChipCircuitWeb';
import TiltCard from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

const SKILL_FILTERS = ['All', 'Frontend', 'Backend', 'Database', 'Game Dev', 'Tools'];

export default function Skills({ lang, cinemaMotionEnabled = true }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const t = (translations[lang] || translations.en).skills;

  const visibleCards =
    activeFilter === 'All'
      ? skillCards
      : skillCards.filter((card) => card.category === activeFilter);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || cinemaMotionEnabled || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.skills-reveal-item', {
        y: 26,
        scale: 0.97,
        opacity: 0,
        duration: 0.68,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          fastScrollEnd: true,
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [cinemaMotionEnabled]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section-shell"
      aria-labelledby="skills-heading"
    >
      <div ref={containerRef} className="container section-chip-container position-relative">
        <SectionChipCircuitWeb containerRef={containerRef} variant="skills" watchKey={activeFilter} />

        <div className="row align-items-end justify-content-between g-4 mb-5 skills-reveal-item section-chip-layer">
          <div className="col-lg-6">
            <div className="section-eyebrow">{t.eyebrow}</div>
            <h2 id="skills-heading" className="section-heading">
              {t.titleMain}
              <span className="text-gradient-blue">{t.titleAccent}</span>
            </h2>
            <p className="section-subtitle mb-0">{t.subtitle}</p>
          </div>

          <div className="col-lg-6 d-flex justify-content-lg-end">
            <div
              className="filter-pill-bar"
              role="group"
              aria-label="Filter technical skills by category"
            >
              {SKILL_FILTERS.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`filter-pill-btn ${activeFilter === category ? 'is-active' : ''}`}
                  aria-pressed={activeFilter === category}
                  onClick={() => setActiveFilter(category)}
                >
                  {category === 'All' ? t.allTab : category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Highlighted Core Stack Cards with Official Brand Logos */}
        <div className="row g-3 mb-5 section-chip-layer">
          {visibleCards.map((card) => (
            <div key={card.id} className="col-sm-6 col-lg-3 skills-reveal-item">
              <TiltCard className="glass-panel skill-bento-card" maxTilt={6}>
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <TechLogo name={card.name} size={23} framed />
                  <span className="project-tech-tag">{card.category}</span>
                </div>
                <div>
                  <h3 className="h6 fw-bold text-main mb-1">{card.name}</h3>
                  <p className="small text-muted mb-0 lh-base">{card.desc}</p>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>

        {/* Complete Categorized Stack Directory with Mini Brand Logos */}
        <div className="row g-4 section-chip-layer">
          {skillGroups.map((group) => (
            <div key={group.id} className="col-md-6 col-lg-4 skills-reveal-item">
              <div className="glass-panel skill-group-card">
                <h3 className="h6 fw-bold text-main mb-1">{group.title}</h3>
                <p className="x-small text-muted mb-0">{group.subtitle}</p>
                <div className="skill-pills-wrap">
                  {group.items.map((item) => (
                    <span key={item} className="skill-pill">
                      <TechLogo name={item} size={14} />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
