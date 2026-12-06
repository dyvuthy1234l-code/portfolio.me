import { useCallback, useRef } from 'react';

export default function TiltCard({
  children,
  className = '',
  maxTilt = 7,
  ...rest
}) {
  const cardRef = useRef(null);

  const handleMove = useCallback(
    (e) => {
      const el = cardRef.current;
      if (!el) return;
      if (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(pointer: coarse)').matches
      ) {
        return;
      }

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;

      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--px', `${((px - 0.5) * 2).toFixed(3)}`);
      el.style.setProperty('--py', `${((py - 0.5) * 2).toFixed(3)}`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      el.dataset.tilting = 'true';
    },
    [maxTilt]
  );

  const handleLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--px', '0');
    el.style.setProperty('--py', '0');
    el.dataset.tilting = 'false';
  }, []);

  return (
    <div
      ref={cardRef}
      className={`saga-tilt-card ${className}`.trim()}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      {children}
      <span className="saga-tilt-glare" aria-hidden="true" />
    </div>
  );
}
