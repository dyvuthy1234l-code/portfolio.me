import { FiArrowUp, FiCommand, FiGithub, FiMail, FiMessageCircle } from 'react-icons/fi';
import { contactInfo, profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import { smoothScrollTo } from '../utils/smoothScroll';
import { VuthyLogoMark } from './BrandEmblems';

export default function Footer({ lang, onOpenCommand }) {
  const t = (translations[lang] || translations.en).contact;

  const scrollToTop = () => {
    smoothScrollTo('top');
  };

  return (
    <footer className="linear-footer" role="contentinfo">
      <div className="container">
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3 flex-wrap justify-content-center">
            <span className="linear-brand">
              <VuthyLogoMark size={24} />
              <span>
                {profile.logoText}
                <span className="brand-dot">{profile.logoAccent}</span>
              </span>
            </span>
            <span className="small text-muted">
              © 2026 {profile.fullName} · {profile.location}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
            <button
              type="button"
              className="btn-ghost-subtle small"
              onClick={onOpenCommand}
            >
              <FiCommand size={14} aria-hidden="true" />
              <span>Ctrl K</span>
            </button>

            <button
              type="button"
              className="btn-ghost-subtle small"
              onClick={() => smoothScrollTo('#contact')}
            >
              <FiMessageCircle size={14} aria-hidden="true" />
              <span>Telegram</span>
            </button>

            <a
              href={`mailto:${contactInfo.email}`}
              className="btn-ghost-subtle small"
            >
              <FiMail size={14} aria-hidden="true" />
              <span>Email</span>
            </a>

            <a
              href={contactInfo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-subtle small"
            >
              <FiGithub size={14} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              className="btn-outline-subtle py-2 px-3 small"
              onClick={scrollToTop}
            >
              <span>{t.backTop}</span>
              <FiArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
