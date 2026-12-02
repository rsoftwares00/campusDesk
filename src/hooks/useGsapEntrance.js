import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { animatePageEntrance } from '../animations/gsapPresets.js';

export function useGsapEntrance(deps = []) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      animatePageEntrance(el);
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return containerRef;
}
