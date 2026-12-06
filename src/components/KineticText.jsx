import { useEffect, useState } from 'react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

function isReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Sequential masked kinetic typography reveal.
 * - mode="words": slides each word sequentially from a cinema curtain with blur-to-sharp ease.
 * - mode="chars": slides each character sequentially (ideal for monumental Latin display titles).
 */
export default function KineticText({
  text,
  mode = 'words',
  baseDelay = 0,
  stepDelay = 55,
  immediate = false,
  className = '',
  tokenClassName = '',
}) {
  const { ref, isVisible } = useRevealOnScroll({ threshold: 0.08 });
  const [mountActive, setMountActive] = useState(isReducedMotion);

  useEffect(() => {
    if (!immediate || mountActive) return undefined;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setMountActive(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [immediate, mountActive]);

  const active = immediate ? mountActive : isVisible;

  const hasNonLatin = /[^\x20-\x7E]/.test(text);
  const effectiveMode = mode === 'chars' && hasNonLatin ? 'words' : mode;

  if (effectiveMode === 'chars') {
    const chars = Array.from(text);
    return (
      <span
        ref={ref}
        className={`kinetic-text-wrap ${active ? 'is-revealed' : ''} ${className}`.trim()}
      >
        {chars.map((ch, idx) =>
          ch === ' ' ? (
            <span key={idx} className="kinetic-space">
              &nbsp;
            </span>
          ) : (
            <span key={idx} className="kinetic-mask">
              <span
                className={`kinetic-token ${tokenClassName}`.trim()}
                style={{ '--k-delay': `${baseDelay + idx * stepDelay}ms` }}
              >
                {ch}
              </span>
            </span>
          )
        )}
      </span>
    );
  }

  const words = text.trim().split(/\s+/);
  return (
    <span
      ref={ref}
      className={`kinetic-text-wrap ${active ? 'is-revealed' : ''} ${className}`.trim()}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="kinetic-word-group">
          <span className="kinetic-mask">
            <span
              className={`kinetic-token ${tokenClassName}`.trim()}
              style={{ '--k-delay': `${baseDelay + idx * stepDelay}ms` }}
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? <span className="kinetic-space">&nbsp;</span> : null}
        </span>
      ))}
    </span>
  );
}
