import { useRef, useState } from 'react';
import {
  FiCheck,
  FiCopy,
  FiExternalLink,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiSend,
} from 'react-icons/fi';
import { contactInfo, profile } from '../data/portfolioData';
import { translations } from '../data/translations';
import MagneticButton from './MagneticButton';
import SectionChipCircuitWeb from './SectionChipCircuitWeb';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export default function Contact({ lang }) {
  const containerRef = useRef(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState({ type: 'idle', text: '', mailtoLink: '' });
  const [copiedKey, setCopiedKey] = useState('');
  const t = (translations[lang] || translations.en).contact;
  const isKh = lang === 'kh';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', text: '', mailtoLink: '' });
    }
  };

  const copyText = async (text, key, successMessage) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (successMessage) {
        setStatus((prev) => ({ ...prev, type: 'success', text: successMessage }));
      }
      window.setTimeout(() => setCopiedKey(''), 2400);
    } catch {
      setStatus((prev) => ({
        ...prev,
        type: 'info',
        text: isKh
          ? 'កម្មវិធីរុករកមិនអនុញ្ញាតឱ្យ Copy ស្វ័យប្រវត្តិទេ សូម Copy ដោយដៃ។'
          : 'Clipboard access was blocked by the browser. Please copy manually.',
      }));
    }
  };

  const formatMessageBody = () =>
    [
      `Hello ${profile.fullName}! (Portfolio Contact)`,
      `Name: ${formData.name.trim()}`,
      `Email: ${formData.email.trim()}`,
      `Subject: ${formData.subject.trim() || 'Portfolio Inquiry'}`,
      '',
      formData.message.trim(),
    ].join('\n');

  const buildEmailFallbackLink = (subject, body) =>
    `mailto:${contactInfo.email}?subject=${encodeURIComponent(
      subject || 'Portfolio Inquiry'
    )}&body=${encodeURIComponent(body)}`;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setStatus({
        type: 'error',
        text: isKh
          ? 'សូមបំពេញឈ្មោះ អ៊ីមែល និងសាររបស់អ្នកជាមុនសិន។'
          : 'Please fill in your name, email address, and message before sending.',
        mailtoLink: '',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus({
        type: 'error',
        text: isKh
          ? 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។'
          : 'Please enter a valid email address.',
        mailtoLink: '',
      });
      return;
    }

    const formattedText = formatMessageBody();
    const mailtoLink = buildEmailFallbackLink(formData.subject.trim(), formattedText);

    setStatus({
      type: 'sending',
      text: t.sendingBtn,
      mailtoLink: '',
    });

    try {
      const res = await fetch(contactInfo.telegramApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject: formData.subject.trim() || 'Portfolio Inquiry',
          message,
          website: formData.website,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setFormData(INITIAL_FORM);
        setStatus({
          type: 'success',
          text: isKh
            ? 'ផ្ញើសារជោគជ័យ! សាររបស់អ្នកបានលោតចូល Telegram របស់ DY VUTHY ដោយស្វ័យប្រវត្តិហើយ។'
            : "Message delivered! It has popped straight into DY VUTHY's Telegram chat automatically.",
          mailtoLink: '',
        });
        return;
      }

      if (data.code === 'NOT_CONFIGURED' || res.status === 404) {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(formattedText).catch(() => {});
        }
        setStatus({
          type: 'info',
          text: isKh
            ? `Telegram Bot មិនទាន់ភ្ជាប់ Token នៅឡើយ — សារត្រូវបាន Copy ទុកហើយ អ្នកអាចផ្ញើតាមអ៊ីមែល (${contactInfo.email}) ខាងក្រោមបាន។`
            : `Telegram Bot token is not configured yet — your message was copied to clipboard. You can send via email (${contactInfo.email}) below.`,
          mailtoLink,
        });
        return;
      }

      setStatus({
        type: 'error',
        text: isKh
          ? 'មិនអាចផ្ញើតាម Bot បានទេ — សូមផ្ញើតាមអ៊ីមែលខាងក្រោមជំនួសវិញ។'
          : `${data.error || 'Could not deliver via Telegram Bot.'} You can send via email below instead.`,
        mailtoLink,
      });
    } catch {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(formattedText).catch(() => {});
      }
      setStatus({
        type: 'error',
        text: isKh
          ? 'មានបញ្ហាការតភ្ជាប់ — សារត្រូវបាន Copy ទុកហើយ សូមផ្ញើតាមអ៊ីមែលខាងក្រោម។'
          : 'Network error reaching Telegram Bot — your message was copied to clipboard. You can send via email below.',
        mailtoLink,
      });
    }
  };

  return (
    <section
      id="contact"
      className="section-shell"
      aria-labelledby="contact-heading"
    >
      <div ref={containerRef} className="container section-chip-container position-relative">
        <SectionChipCircuitWeb containerRef={containerRef} variant="contact" />

        <div className="mb-5 section-chip-layer">
          <div className="section-eyebrow">{t.eyebrow}</div>
          <h2 id="contact-heading" className="section-heading">
            {t.titleMain}
            <span className="text-gradient-blue">{t.titleAccent}</span>
          </h2>
          <p className="section-subtitle mb-0">{t.subtitle}</p>
        </div>

        <div className="blue-beam-frame section-chip-layer">
          <div className="blue-beam-inner contact-console-grid">
            <div className="row g-4 g-lg-5 align-items-start">
              {/* Left Column: Verified Identity & Direct Channels */}
              <div className="col-lg-5">
                <div className="d-flex align-items-center gap-3 pb-4 mb-4 border-bottom border-subtle">
                  <div className="contact-avatar-ring">
                    <img
                      src={profile.avatarUrl}
                      alt={`${profile.fullName} formal headshot`}
                      className="contact-avatar-img"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="fw-bold text-main text-truncate">
                      {profile.fullName}
                    </div>
                    <div className="small text-cyan text-truncate">
                      {profile.headline}
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-3">
                  {/* Location */}
                  <div className="contact-info-row">
                    <div className="d-flex align-items-center gap-3 contact-info-content">
                      <span className="contact-icon-badge" aria-hidden="true">
                        <FiMapPin size={17} />
                      </span>
                      <div className="contact-info-content">
                        <div className="x-small font-mono-code text-muted text-uppercase">
                          Location
                        </div>
                        <div className="small fw-medium text-main contact-info-value">
                          {contactInfo.location}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Verified GitHub */}
                  <div className="contact-info-row">
                    <div className="d-flex align-items-center gap-3 contact-info-content">
                      <span className="contact-icon-badge" aria-hidden="true">
                        <FiGithub size={17} />
                      </span>
                      <div className="contact-info-content">
                        <div className="x-small font-mono-code text-muted text-uppercase">
                          GitHub
                        </div>
                        <a
                          href={contactInfo.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="small fw-medium text-accent-secondary contact-info-value d-inline-flex align-items-center gap-1"
                        >
                          <span>{contactInfo.githubHandle}</span>
                          <FiExternalLink size={12} aria-hidden="true" className="flex-shrink-0" />
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost-subtle py-1 px-2 x-small flex-shrink-0"
                      onClick={() => copyText(contactInfo.githubUrl, 'github')}
                      aria-label="Copy GitHub profile URL"
                    >
                      {copiedKey === 'github' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                    </button>
                  </div>

                  {/* Telegram Auto-Delivery Bot (Private — No Phone Exposed) */}
                  <div className="contact-info-row">
                    <div className="d-flex align-items-center gap-3 contact-info-content">
                      <span className="contact-icon-badge" aria-hidden="true">
                        <FiMessageCircle size={17} />
                      </span>
                      <div className="contact-info-content">
                        <div className="x-small font-mono-code text-muted text-uppercase">
                          Telegram (Auto-Bot)
                        </div>
                        <button
                          type="button"
                          onClick={() => document.getElementById('contact-name')?.focus()}
                          className="small fw-medium text-accent-secondary contact-info-value d-inline-flex align-items-center gap-1 border-0 bg-transparent p-0 text-start"
                        >
                          <span>
                            {isKh
                              ? 'ផ្ញើសារចូល Telegram ស្វ័យប្រវត្តិ'
                              : contactInfo.telegramDisplay}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Direct Email (Gmail) */}
                  <div className="contact-info-row">
                    <div className="d-flex align-items-center gap-3 contact-info-content">
                      <span className="contact-icon-badge" aria-hidden="true">
                        <FiMail size={17} />
                      </span>
                      <div className="contact-info-content">
                        <div className="x-small font-mono-code text-muted text-uppercase">
                          Email
                        </div>
                        <a
                          href={`mailto:${contactInfo.email}`}
                          className="small fw-medium text-main contact-info-value d-block"
                        >
                          {contactInfo.email}
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost-subtle px-2 py-1"
                      onClick={() =>
                        copyText(
                          contactInfo.email,
                          'email',
                          isKh
                            ? `បាន Copy អ៊ីមែល (${contactInfo.email}) រួចរាល់!`
                            : `Email (${contactInfo.email}) copied.`
                        )
                      }
                      aria-label="Copy email address"
                    >
                      {copiedKey === 'email' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                    </button>
                  </div>

                  {/* LinkedIn Placeholder */}
                  <div className="contact-info-row">
                    <div className="d-flex align-items-center gap-3 contact-info-content">
                      <span className="contact-icon-badge" aria-hidden="true">
                        <FiLinkedin size={17} />
                      </span>
                      <div className="contact-info-content">
                        <div className="x-small font-mono-code text-muted text-uppercase">
                          LinkedIn
                        </div>
                        {contactInfo.linkedinUrl ? (
                          <a
                            href={contactInfo.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="small fw-medium text-accent-secondary contact-info-value d-block"
                          >
                            View LinkedIn Profile
                          </a>
                        ) : (
                          <div className="small text-muted contact-info-value">
                            {contactInfo.linkedinPlaceholder}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Validated Contact Form */}
              <div className="col-lg-7">
                <form onSubmit={handleSubmit} noValidate>
                  {/* Hidden anti-spam honeypot field */}
                  <div className="visually-hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name" className="form-label-dark">
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="form-control-dark"
                        placeholder="e.g. Recruiter or Client Name"
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email" className="form-label-dark">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="form-control-dark"
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-subject" className="form-label-dark">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleChange}
                        className="form-control-dark"
                        placeholder="Internship, Full-Stack Role, or Freelance Project"
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message" className="form-label-dark">
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        required
                        value={formData.message}
                        onChange={handleChange}
                        className="form-control-dark"
                        placeholder="Tell me about the opportunity or project..."
                      />
                    </div>

                    {status.type !== 'idle' && (
                      <div className="col-12">
                        <div
                          role="status"
                          className={`form-feedback-box ${
                            status.type === 'success'
                              ? 'form-feedback-success'
                              : status.type === 'error'
                                ? 'form-feedback-error'
                                : 'form-feedback-info'
                          }`}
                        >
                          <div>{status.text}</div>
                          {status.mailtoLink && (
                            <div className="mt-2">
                              <a
                                href={status.mailtoLink}
                                className="small fw-semibold text-accent-secondary d-inline-flex align-items-center gap-1"
                              >
                                <FiMail size={14} aria-hidden="true" />
                                <span>
                                  {isKh
                                    ? `ផ្ញើតាម Gmail (${contactInfo.email})`
                                    : `Send via Email (${contactInfo.email})`}
                                </span>
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="col-12 d-flex flex-wrap align-items-center gap-3 pt-1">
                      <MagneticButton
                        type="submit"
                        disabled={status.type === 'sending'}
                        className="btn-accent"
                      >
                        <FiSend size={15} aria-hidden="true" />
                        <span>
                          {status.type === 'sending' ? t.sendingBtn : t.sendBtn}
                        </span>
                      </MagneticButton>

                      <a
                        href={`mailto:${contactInfo.email}?subject=${encodeURIComponent(
                          formData.subject.trim() || 'Portfolio Inquiry'
                        )}&body=${encodeURIComponent(
                          formData.message.trim() ? formatMessageBody() : ''
                        )}`}
                        className="btn-outline-subtle"
                      >
                        <FiMail size={15} aria-hidden="true" />
                        <span>{isKh ? 'ផ្ញើតាម Gmail' : 'Send via Gmail'}</span>
                      </a>

                      <button
                        type="button"
                        className="btn-ghost-subtle"
                        onClick={() => {
                          if (!formData.name.trim() && !formData.message.trim()) {
                            setStatus({
                              type: 'info',
                              text: isKh
                                ? 'សូមបញ្ចូលឈ្មោះ និងសារជាមុនសិនដើម្បី Copy។'
                                : 'Enter your name and message first to copy a formatted inquiry.',
                              mailtoLink: '',
                            });
                            return;
                          }
                          copyText(
                            formatMessageBody(),
                            'copy-manual',
                            isKh
                              ? 'បាន Copy សារទុករួចរាល់!'
                              : 'Formatted inquiry copied to clipboard.'
                          );
                        }}
                      >
                        {copiedKey === 'copy-manual' ? (
                          <FiCheck size={15} aria-hidden="true" />
                        ) : (
                          <FiCopy size={15} aria-hidden="true" />
                        )}
                        <span>{isKh ? 'Copy សារ' : 'Copy Message'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
