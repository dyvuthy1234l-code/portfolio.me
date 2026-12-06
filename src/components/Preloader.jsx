import { useEffect, useState } from 'react';
import { VuthyLogoMark } from './BrandEmblems';

export default function Preloader() {
  const [phase, setPhase] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done';
    }
    return 'loading';
  });

  useEffect(() => {
    if (phase === 'done') return undefined;
    const tExit = window.setTimeout(() => {
      setPhase('exiting');
      window.dispatchEvent(new CustomEvent('preloader:blast'));
    }, 560);
    const tDone = window.setTimeout(() => setPhase('done'), 940);
    return () => {
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`linear-preloader ${phase === 'exiting' ? 'is-exiting' : ''}`}
      aria-hidden="true"
    >
      <div className="linear-preloader-inner">
        <div className="mb-3 d-flex justify-content-center">
          <VuthyLogoMark size={46} />
        </div>
        <div className="linear-preloader-brand">
          VUTHY<span className="brand-dot">.</span>
        </div>
        <div className="linear-preloader-bar">
          <span className="linear-preloader-fill" />
        </div>
        <div className="linear-preloader-meta font-mono-code">
          INITIALIZING 3D SOLAR SYSTEM
        </div>
      </div>
    </div>
  );
}
