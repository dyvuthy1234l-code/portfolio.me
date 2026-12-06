import { useEffect, useRef, useState } from 'react';

function shouldRevealImmediately() {
  if (typeof window === 'undefined') return true;
  if (typeof IntersectionObserver === 'undefined') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useRevealOnScroll(options = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(shouldRevealImmediately);

  const normalizedThreshold =
    typeof options === 'number' ? options : (options.threshold ?? 0.06);
  const normalizedRootMargin =
    typeof options === 'number' ? '0px 0px -24px 0px' : (options.rootMargin ?? '0px 0px -24px 0px');

  useEffect(() => {
    if (isVisible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: normalizedThreshold, rootMargin: normalizedRootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, normalizedThreshold, normalizedRootMargin]);

  return { ref, isVisible };
}

export default useRevealOnScroll;
