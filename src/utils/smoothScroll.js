import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenisInstance = null;

export function registerLenis(instance) {
  lenisInstance = instance;
}

export function smoothScrollTo(target, offset = -12) {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (target === 'top' || target === 0) {
    if (lenisInstance && !prefersReduced) {
      lenisInstance.scrollTo(0, {
        duration: 1.25,
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
    return;
  }

  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;

  if (!el) return;

  if (lenisInstance && !prefersReduced) {
    lenisInstance.scrollTo(el, {
      offset,
      duration: 1.15,
      onComplete: () => ScrollTrigger.refresh(),
    });
  } else {
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
    window.setTimeout(() => ScrollTrigger.refresh(), 320);
  }
}
