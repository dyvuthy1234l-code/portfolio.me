import { useEffect, useState } from 'react';
import { FiCommand, FiGithub, FiMenu, FiSearch, FiX } from 'react-icons/fi';
import { contactInfo, navLinks, profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import { smoothScrollTo } from '../utils/smoothScroll';
import { VuthyLogoMark } from './BrandEmblems';

export default function Navbar({
  activeSection,
  lang,
  onToggleLang,
  onOpenCommand,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const t = translations[lang] || translations.en;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);
    smoothScrollTo(id, id === 'home' ? 0 : -16);
  };

  return (
    <header
      className={`linear-navbar-wrap ${isScrolled ? 'is-scrolled' : ''}`}
      role="banner"
    >
      <nav
        className="linear-nav-capsule"
        aria-label="Primary Portfolio Navigation"
      >
        <a
          href="#home"
          className="linear-brand"
          onClick={(e) => handleNavClick(e, 'home')}
          aria-label="DY VUTHY Home"
        >
          <VuthyLogoMark size={26} />
          <span>
            {profile.logoText}
            <span className="brand-dot">{profile.logoAccent}</span>
          </span>
        </a>

        <ul className="linear-nav-links">
          {navLinks.map((link) => {
            const label = t.nav[link.id] || link.label;
            const isActive = activeSection === link.id;
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => handleNavClick(e, link.id)}
                  className={`linear-nav-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="linear-nav-actions">
          <button
            type="button"
            className="nav-cmd-trigger"
            onClick={onOpenCommand}
            aria-label="Open Command Palette (Ctrl+K)"
            title="Quick Command Palette (Ctrl+K)"
          >
            <FiSearch size={14} aria-hidden="true" />
            <span className="cmd-trigger-label">Search</span>
            <kbd className="nav-kbd">Ctrl K</kbd>
          </button>

          <div
            className="lang-toggle-pill"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              className={`lang-toggle-btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => onToggleLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-toggle-btn ${lang === 'kh' ? 'is-active' : ''}`}
              onClick={() => onToggleLang('kh')}
              aria-pressed={lang === 'kh'}
            >
              KH
            </button>
          </div>

          <a
            href={contactInfo.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-icon-btn d-none d-sm-inline-flex"
            aria-label="GitHub Profile"
            title="GitHub Profile"
          >
            <FiGithub size={16} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="mobile-nav-drawer d-lg-none"
          role="dialog"
          aria-label="Mobile Navigation"
        >
          <ul className="mobile-nav-list">
            {navLinks.map((link) => {
              const label = t.nav[link.id] || link.label;
              const isActive = activeSection === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => handleNavClick(e, link.id)}
                    className={`mobile-nav-link ${isActive ? 'is-active' : ''}`}
                  >
                    <span>{label}</span>
                    {isActive && <span className="hud-live-dot" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top border-subtle">
            <button
              type="button"
              className="btn-outline-subtle flex-grow-1 py-2"
              onClick={() => {
                setMenuOpen(false);
                onOpenCommand();
              }}
            >
              <FiCommand size={15} aria-hidden="true" />
              <span>Command Palette</span>
            </button>
            <a
              href={contactInfo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent flex-grow-1 py-2"
            >
              <FiGithub size={15} aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
