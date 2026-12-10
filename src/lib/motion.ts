import { useEffect, useState } from 'react';

/** Design tokens de movimiento — fuente única para animaciones en toda la web. */
export const motion = {
  easing: {
    out: 'cubic-bezier(.22,1,.36,1)',
    inOut: 'cubic-bezier(.76,0,.24,1)',
  },
  duration: {
    fast: 0.35,
    base: 0.7,
    slow: 1.1,
  },
};

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hook reactivo: true si el usuario pidió movimiento reducido. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' ? prefersReducedMotion() : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/** Solo escritorio con puntero fino (para cursor personalizado, parallax con mouse, etc.). */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;
