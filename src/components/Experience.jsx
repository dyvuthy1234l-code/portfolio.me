import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiFileText,
  FiMapPin,
} from 'react-icons/fi';
import { education, experiences, profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import {
  EtecEmblemLogo,
  ItMajorLogo,
  RuppCrestLogo,
  TechLogo,
} from './BrandEmblems';
import MagneticButton from './MagneticButton';
import SectionChipCircuitWeb from './SectionChipCircuitWeb';
import TiltCard from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

export default function Experience({ lang, onOpenCv, cinemaMotionEnabled = true }) {
  const expRef = useRef(null);
  const eduRef = useRef(null);
  const expContainerRef = useRef(null);
  const eduContainerRef = useRef(null);
  const tExp = (translations[lang] || translations.en).experience;
  const tEdu = (translations[lang] || translations.en).education;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || cinemaMotionEnabled) return undefined;

    const ctx = gsap.context(() => {
      if (expRef.current) {
        gsap.from(expRef.current.querySelectorAll('.exp-reveal-item'), {
          y: 26,
          scale: 0.98,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: expRef.current,
            start: 'top 92%',
            fastScrollEnd: true,
            once: true,
          },
        });
      }

      if (eduRef.current) {
        gsap.from(eduRef.current.querySelectorAll('.edu-reveal-item'), {
          y: 26,
          scale: 0.98,
          opacity: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: eduRef.current,
            start: 'top 92%',
            fastScrollEnd: true,
            once: true,
          },
        });
      }
    });

    return () => ctx.revert();
  }, [cinemaMotionEnabled]);

  return (
    <div>
      {/* Experience Section */}
      <section
        id="experience"
        ref={expRef}
        className="section-shell pb-5"
        aria-labelledby="experience-heading"
      >
        <div ref={expContainerRef} className="container section-chip-container position-relative">
          <SectionChipCircuitWeb containerRef={expContainerRef} variant="experience" />

          <div className="row align-items-end justify-content-between g-4 mb-5 exp-reveal-item section-chip-layer">
            <div className="col-lg-7">
              <div className="section-eyebrow">{tExp.eyebrow}</div>
              <h2 id="experience-heading" className="section-heading">
                {tExp.titleMain}
                <span className="text-gradient-blue">{tExp.titleAccent}</span>
              </h2>
              <p className="section-subtitle mb-0">{tExp.subtitle}</p>
            </div>
            <div className="col-lg-5 d-flex justify-content-lg-end">
              <MagneticButton
                type="button"
                onClick={onOpenCv}
                className="btn-outline-subtle"
              >
                <FiFileText size={16} aria-hidden="true" />
                <span>{tExp.previewCv}</span>
              </MagneticButton>
            </div>
          </div>

          <div className="row g-4 align-items-stretch section-chip-layer">
            <div className="col-lg-7 exp-reveal-item">
              <div className="timeline-rail h-100">
                {experiences.map((exp) => (
                  <div key={exp.id} className="timeline-node">
                    <TiltCard className="glass-panel p-4 p-md-5" maxTilt={4}>
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                        <span className="timeline-badge">
                          <FiBriefcase size={13} aria-hidden="true" />
                          <span>{exp.type}</span>
                        </span>
                        <span className="small font-mono-code text-accent-secondary d-inline-flex align-items-center gap-1">
                          <FiCalendar size={13} aria-hidden="true" />
                          <span>{exp.period}</span>
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-3 mb-3">
                        <EtecEmblemLogo size={50} />
                        <div className="min-w-0">
                          <h3 className="h4 fw-bold text-main mb-1">
                            {exp.position}
                          </h3>
                          <div className="text-cyan fw-semibold d-flex flex-wrap align-items-center gap-3 small">
                            <span>{exp.organization}</span>
                            <span className="text-muted d-inline-flex align-items-center gap-1">
                              <FiMapPin size={13} aria-hidden="true" />
                              <span>{exp.location}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-secondary-light small lh-lg mb-4">
                        {exp.note}
                      </p>

                      <div>
                        <div className="x-small font-mono-code text-muted text-uppercase mb-2">
                          Technologies Applied
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          {exp.technologies.map((tech) => (
                            <span key={tech} className="skill-pill">
                              <TechLogo name={tech} size={14} />
                              <span>{tech}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </TiltCard>
                  </div>
                ))}
              </div>
            </div>

            {/* Photorealistic Executive Workspace Showcase */}
            <div className="col-lg-5 exp-reveal-item">
              <div className="blue-beam-frame h-100">
                <TiltCard className="blue-beam-inner d-flex flex-column h-100" maxTilt={5}>
                  <div className="workspace-showcase-frame">
                    <img
                      src={profile.workspaceImageUrl}
                      alt={`${profile.fullName} — Executive Software Engineering Workspace`}
                      className="workspace-showcase-img"
                    />
                  </div>
                  <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between">
                    <div>
                      <div className="x-small font-mono-code text-cyan text-uppercase mb-1">
                        Engineering Focus
                      </div>
                      <h3 className="h5 fw-bold text-main mb-2">
                        Production-Minded Frontend &amp; Full-Stack Craft
                      </h3>
                      <p className="small text-muted mb-3 lh-base">
                        Building responsive, maintainable interfaces with Vue.js, React.js,
                        Java, PHP, and MySQL — focused on clarity, structure, and real-world
                        usability.
                      </p>
                      <div className="d-flex flex-wrap gap-2">
                        {['Vue.js', 'React.js', 'Java', 'PHP', 'MySQL'].map((t) => (
                          <span key={t} className="project-tech-tag">
                            <TechLogo name={t} size={13} />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Education & Major Crest Section */}
      <section
        id="education"
        ref={eduRef}
        className="section-shell pt-5"
        aria-labelledby="education-heading"
      >
        <div ref={eduContainerRef} className="container section-chip-container position-relative">
          <SectionChipCircuitWeb containerRef={eduContainerRef} variant="education" />

          <div className="mb-5 edu-reveal-item section-chip-layer">
            <div className="section-eyebrow">{tEdu.eyebrow}</div>
            <h2 id="education-heading" className="section-heading">
              {tEdu.titleMain}
              <span className="text-gradient-blue">{tEdu.titleAccent}</span>
            </h2>
            <p className="section-subtitle mb-0">{tEdu.subtitle}</p>
          </div>

          <div className="timeline-rail edu-reveal-item section-chip-layer">
            {education.map((edu) => (
              <div key={edu.id} className="timeline-node">
                <div className="blue-beam-frame">
                  <TiltCard className="blue-beam-inner p-4 p-md-5" maxTilt={4}>
                    <div className="row align-items-center g-4">
                      <div className="col-lg-7">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                          <span className="timeline-badge">
                            <FiBookOpen size={13} aria-hidden="true" />
                            <span>{edu.academicLevel}</span>
                          </span>
                          <span className="small font-mono-code text-accent-secondary d-inline-flex align-items-center gap-1">
                            <FiCalendar size={13} aria-hidden="true" />
                            <span>{edu.period}</span>
                          </span>
                        </div>

                        <div className="d-flex align-items-center gap-3 mb-3">
                          <RuppCrestLogo size={58} />
                          <div className="min-w-0">
                            <h3 className="h4 fw-bold text-main mb-1">
                              {edu.institution}
                            </h3>
                            <div className="small text-muted d-inline-flex align-items-center gap-1">
                              <FiMapPin size={13} className="text-cyan" aria-hidden="true" />
                              <span>{edu.location}</span>
                            </div>
                          </div>
                        </div>

                        <p className="small text-secondary-light mb-0 lh-base">
                          Faculty of Science — Department of {edu.department}, focusing on
                          software engineering, databases, algorithms, and full-stack web
                          application architecture.
                        </p>
                      </div>

                      {/* Highlighted Major Crest Box */}
                      <div className="col-lg-5">
                        <div className="major-crest-box mb-3">
                          <ItMajorLogo size={48} />
                          <div className="min-w-0">
                            <div className="x-small font-mono-code text-cyan text-uppercase">
                              Major Emblem
                            </div>
                            <div className="fw-bold text-main">
                              {edu.degree}
                            </div>
                            <div className="x-small text-muted">
                              Department of {edu.department}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <span className="skill-pill">
                            <TechLogo name="Java" size={14} />
                            <span>Computer Science</span>
                          </span>
                          <span className="skill-pill">
                            <TechLogo name="MySQL" size={14} />
                            <span>Database Systems</span>
                          </span>
                          <span className="skill-pill">
                            <TechLogo name="React.js" size={14} />
                            <span>Web Engineering</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
