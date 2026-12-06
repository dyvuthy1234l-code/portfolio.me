import { useCallback, useRef } from 'react';

export default function MagneticButton({
  as = 'button',
  className = '',
  strength = 0.28,
  children,
  ...rest
}) {
  const elRef = useRef(null);

  const handleMove = useCallback(
    (e) => {
      const el = elRef.current;
      if (!el) return;
      if (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(pointer: coarse)').matches
      ) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    },
    [strength]
  );

  const handleLeave = useCallback(() => {
    const el = elRef.current;
    if (!el) return;
    el.style.transform = 'translate3d(0, 0, 0)';
  }, []);

  const Tag = as;

  return (
    <Tag
      ref={elRef}
      className={`magnetic-btn ${className}`.trim()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      {children}
      <span className="btn-gold-sheen" aria-hidden="true" />
    </Tag>
  );
}
