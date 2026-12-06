import React, { useEffect, useRef } from 'react';
import { profile, education, experiences, skillGroups, projects, contactInfo } from '../data/portfolioData';

/**
 * CvModal Component
 * An accessible CV preview and printable summary modal.
 * Displayed when profile.cvUrl is null.
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Modal visibility state.
 * @param {Function} props.onClose - Callback to close the modal.
 */
const CvModal = ({ isOpen, onClose }) => {
  const closeButtonRef = useRef(null);
  const modalRef = useRef(null);

  // Handle Focus and Scroll Lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
      }
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div 
      className="modal-backdrop-custom" 
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
    >
      <div className="modal-panel-custom" ref={modalRef} style={{ maxWidth: '850px' }}>
        {/* Modal Header */}
        <div className="modal-header-custom">
          <div>
            <h2 id="cv-modal-title" className="h5 mb-0" style={{ color: 'var(--text-main)', fontWeight: 700 }}>
              CV / Resume Preview
            </h2>
            <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>
              Verified Portfolio Summary
            </p>
          </div>
          <button 
            ref={closeButtonRef}
            onClick={onClose}
            className="btn-ghost-subtle"
            aria-label="Close modal"
            style={{ padding: '0.5rem', minWidth: 'auto' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body-custom">
          {/* Information Banner */}
          <div 
            className="mb-4" 
            style={{ 
              padding: '1rem 1.25rem', 
              borderRadius: '0.75rem', 
              backgroundColor: 'var(--accent-soft)', 
              border: '1px solid var(--accent-border)',
              fontSize: '0.9rem',
              color: 'var(--text-main)'
            }}
          >
            <div className="d-flex gap-3 align-items-start">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-secondary)" strokeWidth="2.5" className="mt-1 flex-shrink-0">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <div>
                <p className="mb-2" style={{ fontWeight: 600 }}>No PDF file attached yet.</p>
                <p className="mb-0 text-muted" style={{ lineHeight: 1.5 }}>
                  The formal document <code>public/DY-VUTHY-CV.pdf</code> is currently being updated. In the meantime, you can print or save this <strong>live summary</strong> of DY VUTHY's verified professional details directly from this portfolio.
                </p>
              </div>
            </div>
          </div>

          {/* Printable CV Content */}
          <div className="cv-print-sheet">
            {/* Header Section */}
            <header className="mb-4 text-center text-md-start">
              <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
                {profile.fullName}
              </h1>
              <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start align-items-center mb-3">
                <span className="fw-bold text-accent" style={{ color: 'var(--accent-secondary)' }}>{profile.headline}</span>
                <span style={{ color: 'var(--text-subtle)' }}>•</span>
                <span>{profile.location}</span>
                <span style={{ color: 'var(--text-subtle)' }}>•</span>
                <a href={`mailto:${contactInfo.email}`} style={{ color: 'var(--accent-secondary)', fontWeight: 500 }}>
                  {contactInfo.email}
                </a>
                <span style={{ color: 'var(--text-subtle)' }}>•</span>
                <a href={contactInfo.githubUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-secondary)', fontWeight: 500 }}>
                  github.com/{contactInfo.githubHandle}
                </a>
              </div>
            </header>

            {/* Profile Summary */}
            <section className="mb-4 pb-4 border-bottom border-secondary-subtle" style={{ borderColor: 'var(--border-subtle) !important' }}>
              <h3 className="h6 text-uppercase fw-bold mb-3" style={{ letterSpacing: '0.1em', color: 'var(--text-subtle)' }}>Professional Summary</h3>
              <p className="mb-2">{profile.aboutParagraphs[0]}</p>
              <p className="mb-0"><strong>Goal:</strong> {profile.careerGoal}</p>
            </section>

            <div className="row g-4">
              <div className="col-12 col-md-7">
                {/* Education */}
                <section className="mb-4">
                  <h3 className="h6 text-uppercase fw-bold mb-3" style={{ letterSpacing: '0.1em', color: 'var(--text-subtle)' }}>Education</h3>
                  {education.map(edu => (
                    <div key={edu.id} className="mb-3">
                      <h4 className="h6 mb-1 fw-bold">{edu.institution}</h4>
                      <p className="mb-1 text-accent" style={{ color: 'var(--accent-secondary)', fontSize: '0.9rem' }}>
                        {edu.degree}, {edu.department} — {edu.academicLevel}
                      </p>
                      <div className="d-flex justify-content-between align-items-center small text-muted">
                        <span>{edu.location}</span>
                        <span className="font-mono-code">{edu.period}</span>
                      </div>
                    </div>
                  ))}
                </section>

                {/* Experience */}
                <section className="mb-4">
                  <h3 className="h6 text-uppercase fw-bold mb-3" style={{ letterSpacing: '0.1em', color: 'var(--text-subtle)' }}>Internship Experience</h3>
                  {experiences.map(exp => (
                    <div key={exp.id} className="mb-3">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h4 className="h6 mb-0 fw-bold">{exp.organization}</h4>
                        <span className="timeline-badge" style={{ fontSize: '0.65rem' }}>{exp.type}</span>
                      </div>
                      <p className="mb-1 text-accent" style={{ color: 'var(--accent-secondary)', fontSize: '0.9rem' }}>{exp.position}</p>
                      <div className="d-flex justify-content-between align-items-center small text-muted mb-2">
                        <span>{exp.location}</span>
                        <span className="font-mono-code">{exp.period}</span>
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        {exp.technologies.map(tech => (
                          <span key={tech} className="project-tech-tag" style={{ fontSize: '0.65rem' }}>{tech}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>

                {/* Projects */}
                <section>
                  <h3 className="h6 text-uppercase fw-bold mb-3" style={{ letterSpacing: '0.1em', color: 'var(--text-subtle)' }}>Featured Projects</h3>
                  <div className="row g-3">
                    {projects.map(proj => (
                      <div key={proj.id} className="col-12">
                        <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}>
                          <h4 className="h6 mb-1 fw-bold" style={{ fontSize: '0.85rem' }}>{proj.title}</h4>
                          <p className="mb-2 x-small" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Role: {proj.role}</p>
                          <div className="d-flex flex-wrap gap-1">
                            {proj.technologies.slice(0, 4).map(tech => (
                              <span key={tech} className="skill-pill" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem' }}>{tech}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="col-12 col-md-5">
                {/* Technical Skills */}
                <section>
                  <h3 className="h6 text-uppercase fw-bold mb-3" style={{ letterSpacing: '0.1em', color: 'var(--text-subtle)' }}>Technical Skills</h3>
                  {skillGroups.map(group => (
                    <div key={group.id} className="mb-4">
                      <h4 className="fw-bold mb-2" style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>{group.title}</h4>
                      <div className="d-flex flex-wrap gap-1">
                        {group.items.map(skill => (
                          <span key={skill} className="skill-pill" style={{ fontSize: '0.75rem' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer-custom">
          <button 
            type="button" 
            className="btn-outline-subtle" 
            onClick={onClose}
          >
            Close
          </button>
          <button 
            type="button" 
            className="btn-accent" 
            onClick={handlePrint}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="me-2">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default CvModal;