import gsap from 'gsap';

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animatePageEntrance(container) {
  if (!container || prefersReducedMotion()) return;
  const targets = container.querySelectorAll('[data-animate="card"], [data-animate="section"]');
  if (!targets.length) return;

  gsap.fromTo(
    targets,
    { y: 14, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function animateModalEnter(panel) {
  if (!panel || prefersReducedMotion()) return;
  gsap.fromTo(
    panel,
    { scale: 0.96, y: 10, opacity: 0 },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      duration: 0.25,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function animateBarColumns(bars) {
  if (!bars || !bars.length || prefersReducedMotion()) return;
  gsap.fromTo(
    bars,
    { scaleY: 0, transformOrigin: 'bottom center' },
    {
      scaleY: 1,
      duration: 0.55,
      stagger: 0.03,
      ease: 'power2.out',
      clearProps: 'transform',
    }
  );
}

export function animateTableRows(rows) {
  if (!rows || !rows.length || prefersReducedMotion()) return;
  gsap.fromTo(
    rows,
    { y: 8, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.3,
      stagger: 0.025,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );
}
