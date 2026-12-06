import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiSearch,
  FiCompass,
  FiLayers,
  FiFileText,
  FiGithub,
  FiCopy,
  FiCheck,
  FiArrowRight,
  FiX,
  FiBox,
  FiMail,
  FiMessageCircle,
} from 'react-icons/fi';
import { navLinks, projects, contactInfo } from '../data/portfolioData';
import { smoothScrollTo } from '../utils/smoothScroll';

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectProject,
  onOpenCv,
  onCycleShape,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedGitHub, setCopiedGitHub] = useState(false);
  const inputRef = useRef(null);

  const commands = useMemo(() => {
    const quickItems = [
      {
        id: 'action-morph',
        group: '3D Solar System',
        label: 'Switch 3D Hero Planet',
        hint: 'Earth / Mars / Saturn / Jupiter / Neptune',
        icon: FiBox,
        action: () => {
          onCycleShape();
          onClose();
        },
      },
      {
        id: 'action-cv',
        group: 'Quick Actions',
        label: 'Preview / Print CV Resume',
        hint: 'PDF Summary',
        icon: FiFileText,
        action: () => {
          onClose();
          onOpenCv();
        },
      },
      {
        id: 'action-telegram',
        group: 'Quick Actions',
        label: 'Message via Telegram Bot',
        hint: 'Instant Contact Form',
        icon: FiMessageCircle,
        action: () => {
          onClose();
          smoothScrollTo('#contact');
        },
      },
      {
        id: 'action-email',
        group: 'Quick Actions',
        label: 'Send Email (Gmail)',
        hint: contactInfo.email,
        icon: FiMail,
        action: () => {
          window.location.href = `mailto:${contactInfo.email}`;
          onClose();
        },
      },
      {
        id: 'action-github',
        group: 'Quick Actions',
        label: 'Open GitHub Profile',
        hint: `@${contactInfo.githubHandle}`,
        icon: FiGithub,
        action: () => {
          window.open(contactInfo.githubUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'action-copy-github',
        group: 'Quick Actions',
        label: 'Copy GitHub Profile URL',
        hint: copiedGitHub ? 'Copied!' : 'Clipboard',
        icon: copiedGitHub ? FiCheck : FiCopy,
        action: () => {
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(contactInfo.githubUrl);
            setCopiedGitHub(true);
            setTimeout(() => setCopiedGitHub(false), 1800);
          }
        },
      },
    ];

    const projectItems = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      group: 'Projects',
      label: proj.title,
      hint: proj.category,
      keywords: `${proj.technologies.join(' ')} ${proj.role}`,
      icon: FiLayers,
      action: () => {
        onClose();
        onSelectProject(proj);
      },
    }));

    const navItems = navLinks.map((link, idx) => ({
      id: `nav-${link.id}`,
      group: 'Navigate',
      label: `Jump to ${link.label}`,
      hint: `0${idx + 1}`,
      icon: FiCompass,
      action: () => {
        onClose();
        smoothScrollTo(link.id, link.id === 'home' ? 0 : -16);
      },
    }));

    return [...quickItems, ...projectItems, ...navItems];
  }, [onClose, onSelectProject, onOpenCv, onCycleShape, copiedGitHub]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        (cmd.hint && cmd.hint.toLowerCase().includes(q)) ||
        (cmd.keywords && cmd.keywords.toLowerCase().includes(q))
    );
  }, [commands, query]);

  const safeIdx = filtered.length ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev + 1) % filtered.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[safeIdx]) {
        e.preventDefault();
        filtered[safeIdx].action();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, filtered, safeIdx, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-panel">
        <div className="cmd-search-row">
          <FiSearch className="text-accent-secondary flex-shrink-0" size={18} />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Search projects, sections, or morph 3D scene..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            aria-label="Search commands"
          />
          <button
            type="button"
            className="cmd-close-btn"
            onClick={onClose}
            aria-label="Close command palette"
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="cmd-results" role="listbox">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-muted small font-mono-code">
              No commands matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const selected = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`cmd-item ${selected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.action}
                >
                  <span className="d-flex align-items-center gap-3 min-w-0">
                    <span className="cmd-item-icon">
                      <Icon size={15} />
                    </span>
                    <span className="text-truncate">
                      <span className="cmd-item-group me-2">{item.group}</span>
                      <span className="cmd-item-label">{item.label}</span>
                    </span>
                  </span>
                  <span className="d-flex align-items-center gap-2 flex-shrink-0">
                    <span className="cmd-item-hint">{item.hint}</span>
                    <FiArrowRight size={13} className="cmd-item-arrow" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>Enter</kbd> Run
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
