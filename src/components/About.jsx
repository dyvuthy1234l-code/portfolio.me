import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiCheckCircle, FiCompass, FiMapPin, FiTerminal } from 'react-icons/fi';
import { profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import { ItMajorLogo, RuppCrestLogo, TechLogo } from './BrandEmblems';
import { AboutSectionVascularWeb, IdeVascularBackdrop } from './AboutVascularNetwork';
import CyberOrganicHeart3D from './CyberOrganicHeart3D';
import CyberSpider3DAura from './CyberSpider3DAura';
import TiltCard from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

const IDE_FILES = {
  'profile.js': [
    <>
      <span className="tok-cm">{'// Verified developer profile — Phnom Penh, KH'}</span>
    </>,
    <>
      <span className="tok-kw">export const</span> <span className="tok-fn">developer</span> = {'{'}
    </>,
    <>
      {'  '}
      <span className="tok-prop">name</span>: <span className="tok-str">&apos;DY VUTHY&apos;</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">role</span>: <span className="tok-str">&apos;Aspiring Full-Stack Developer&apos;</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">university</span>: <span className="tok-str">&apos;Royal University of Phnom Penh (RUPP)&apos;</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">department</span>: <span className="tok-str">&apos;Computer Science&apos;</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">major</span>: <span className="tok-str">&apos;Information Technology&apos;</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">year</span>: <span className="tok-num">3</span>,
    </>,
    <>
      {'  '}
      <span className="tok-prop">internship</span>: <span className="tok-str">&apos;ETEC Center (Vue.js Frontend)&apos;</span>,
    </>,
    <>{'};'}</>,
  ],
  'stack.json': [
    <>{'{'}</>,
    <>
      {'  '}
      <span className="tok-prop">&quot;frontend&quot;</span>: [<span className="tok-str">&quot;React.js&quot;</span>, <span className="tok-str">&quot;Vue 3&quot;</span>, <span className="tok-str">&quot;Tailwind CSS&quot;</span>, <span className="tok-str">&quot;Bootstrap 5&quot;</span>],
    </>,
    <>
      {'  '}
      <span className="tok-prop">&quot;backend&quot;</span>: [<span className="tok-str">&quot;Java&quot;</span>, <span className="tok-str">&quot;Spring Boot&quot;</span>, <span className="tok-str">&quot;PHP&quot;</span>],
    </>,
    <>
      {'  '}
      <span className="tok-prop">&quot;database&quot;</span>: [<span className="tok-str">&quot;MySQL&quot;</span>],
    </>,
    <>
      {'  '}
      <span className="tok-prop">&quot;gameDev&quot;</span>: [<span className="tok-str">&quot;Roblox Studio&quot;</span>, <span className="tok-str">&quot;Lua&quot;</span>],
    </>,
    <>
      {'  '}
      <span className="tok-prop">&quot;tools&quot;</span>: [<span className="tok-str">&quot;VS Code&quot;</span>, <span className="tok-str">&quot;Git&quot;</span>, <span className="tok-str">&quot;GitHub&quot;</span>, <span className="tok-str">&quot;Postman&quot;</span>, <span className="tok-str">&quot;Maven&quot;</span>, <span className="tok-str">&quot;Node.js&quot;</span>]
    </>,
    <>{'}'}</>,
  ],
  'goals.ts': [
    <>
      <span className="tok-kw">interface</span> <span className="tok-fn">CareerMission</span> {'{'}
    </>,
    <>
      {'  '}
      <span className="tok-prop">goal</span>: <span className="tok-str">&apos;Become a professional Full-Stack Developer&apos;</span>;
    </>,
    <>
      {'  '}
      <span className="tok-prop">openTo</span>: [<span className="tok-str">&apos;Internships&apos;</span>, <span className="tok-str">&apos;Job Applications&apos;</span>, <span className="tok-str">&apos;Freelance&apos;</span>];
    </>,
    <>
      {'  '}
      <span className="tok-prop">focus</span>: <span className="tok-str">&apos;Practical, user-friendly, innovative software&apos;</span>;
    </>,
    <>{'}'}</>,
  ],
};

const PILLAR_LOGOS = [
  ['React.js', 'Vue 3', 'Tailwind CSS', 'Bootstrap 5'],
  ['Java', 'Spring Boot', 'PHP', 'MySQL'],
  ['Roblox Studio', 'Lua', 'Git', 'Node.js'],
];

export default function About({ lang, cinemaMotionEnabled = true }) {
  const [activeTab, setActiveTab] = useState('profile.js');
  const [portrait3DReady, setPortrait3DReady] = useState(false);
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const t = translations[lang] || translations.en;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || cinemaMotionEnabled || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.about-stagger-item', {
        y: 28,
        scale: 0.97,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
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

  const renderFactBadge = (index) => {
    if (index === 0) {
      return (
        <span className="contact-icon-badge" aria-hidden="true">
          <FiMapPin size={17} />
        </span>
      );
    }
    if (index === 1) return <RuppCrestLogo size={38} />;
    if (index === 2) return <ItMajorLogo size={38} />;
    return (
      <span className="contact-icon-badge" aria-hidden="true">
        <FiCompass size={17} />
      </span>
    );
  };

  const codeLines = IDE_FILES[activeTab] || IDE_FILES['profile.js'];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-shell"
      aria-labelledby="about-heading"
    >
      <div ref={containerRef} className="container about-vascular-container position-relative">
        <AboutSectionVascularWeb containerRef={containerRef} />

        <div className="mb-5 about-stagger-item about-vascular-layer">
          <div className="section-eyebrow">{t.about.eyebrow}</div>
          <h2 id="about-heading" className="section-heading">
            {t.about.titleMain}
            <span className="text-gradient-blue">{t.about.titleAccent}</span>
          </h2>
        </div>

        <div className="row g-4 align-items-stretch mb-4 about-vascular-layer">
          {/* Formal 3:4 Executive Portrait Card with 3D Pop-Out Tang San Eight Spider Lances */}
          <div className="col-lg-5 about-stagger-item about-portrait-col">
            <div className="blue-beam-frame about-portrait-card-wrap about-portrait-popout-frame h-100">
              <TiltCard className="blue-beam-inner about-portrait-popout-inner" maxTilt={3}>
                <div
                  className={`about-portrait-frame about-portrait-3d-aura about-portrait-popout-stage h-100${
                    portrait3DReady ? ' is-portrait-3d-ready' : ''
                  }`}
                >
                  <div className="about-portrait-studio-bg" aria-hidden="true" />
                  <CyberSpider3DAura
                    portraitSrc="/images/vuthy-cutout.png"
                    onPortraitReady={setPortrait3DReady}
                  />
                  <div className="about-portrait-fg-clip">
                    <img
                      src="/images/vuthy-cutout.png"
                      alt={`${profile.fullName} — 3D Formal Studio Portrait`}
                      className="about-portrait-img about-portrait-exact-cutout"
                      draggable={false}
                    />
                    <div className="about-portrait-aura-vignette" aria-hidden="true" />
                  </div>
                  <div className="about-portrait-caption">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <ItMajorLogo size={34} />
                      <div className="min-w-0">
                        <div className="fw-bold text-main text-truncate">
                          {profile.fullName}
                        </div>
                        <div className="small text-muted d-flex align-items-center gap-1">
                          <FiMapPin size={12} className="text-cyan flex-shrink-0" aria-hidden="true" />
                          <span className="text-truncate">{profile.location}</span>
                        </div>
                      </div>
                    </div>
                    <span className="timeline-badge flex-shrink-0">RUPP · IT Y3</span>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Right Bento: Live IDE Code Inspector + Bio Narrative (sits above right pop-out tips) */}
          <div className="col-lg-7 d-flex flex-column gap-4 about-bento-right-col">
            <div className="blue-beam-frame about-ide-card-wrap about-stagger-item">
              <div className="blue-beam-inner ide-window">
                <div className="ide-topbar">
                  <div className="d-flex align-items-center gap-3">
                    <div className="ide-dots" aria-hidden="true">
                      <span className="ide-dot ide-dot-red" />
                      <span className="ide-dot ide-dot-yellow" />
                      <span className="ide-dot ide-dot-green" />
                    </div>
                    <div className="ide-tabs" role="tablist" aria-label="Developer Profile Files">
                      {Object.keys(IDE_FILES).map((filename) => (
                        <button
                          key={filename}
                          type="button"
                          role="tab"
                          aria-selected={activeTab === filename}
                          className={`ide-tab-btn ${activeTab === filename ? 'is-active' : ''}`}
                          onClick={() => setActiveTab(filename)}
                        >
                          {filename}
                        </button>
                      ))}
                    </div>
                  </div>
                  <span className="x-small font-mono-code text-muted d-none d-sm-inline-flex align-items-center gap-1">
                    <FiTerminal size={12} className="text-cyan" aria-hidden="true" />
                    <span>read-only</span>
                  </span>
                </div>

                <div className="ide-body-split">
                  <IdeVascularBackdrop />

                  <pre className="ide-code-body" aria-live="polite">
                    <code>
                      {codeLines.map((line, index) => (
                        <div key={index} className="ide-line">
                          <span className="ide-ln">{index + 1}</span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </code>
                  </pre>

                  <div className="ide-heart-dock">
                    <CyberOrganicHeart3D />
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-panel about-bio-card-wrap p-4 flex-grow-1 about-stagger-item">
              <div className="d-flex flex-column gap-3">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx} className="mb-0 text-secondary-light lh-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Verified Quick Facts with RUPP & IT Major Emblems */}
        <div className="row g-3 mb-4 about-vascular-layer">
          {t.about.facts.map((fact, idx) => (
            <div key={fact.label} className="col-sm-6 col-lg-3 about-stagger-item">
              <div className="about-fact-card d-flex align-items-center gap-3">
                {renderFactBadge(idx)}
                <div className="min-w-0">
                  <div className="x-small font-mono-code text-cyan text-uppercase mb-1">
                    {fact.label}
                  </div>
                  <div className="fw-semibold text-main small">{fact.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3 Core Engineering Pillars with Real Tech Brand Logos */}
        <div className="row g-4 about-vascular-layer">
          {t.about.pillars.map((pillar, idx) => (
            <div key={pillar.num} className="col-md-4 about-stagger-item">
              <TiltCard className="glass-panel about-pillar-card d-flex flex-column" maxTilt={6}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div className="pillar-index mb-0">{pillar.num}</div>
                  <div className="d-flex align-items-center gap-2">
                    {(PILLAR_LOGOS[idx] || []).map((tech) => (
                      <TechLogo key={tech} name={tech} size={16} />
                    ))}
                  </div>
                </div>
                <h3 className="h5 fw-bold text-main mb-2 d-flex align-items-center gap-2">
                  <FiCheckCircle size={16} className="text-cyan flex-shrink-0" aria-hidden="true" />
                  <span>{pillar.title}</span>
                </h3>
                <p className="small text-muted mb-0 lh-base">{pillar.desc}</p>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
