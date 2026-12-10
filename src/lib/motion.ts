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

const STORAGE_KEY = 'amasee-motion-pref';
export type MotionPreference = 'full' | 'reduced' | 'auto';

/**
 * Preferencia de movimiento elegida por el usuario con el toggle
 * «Efectos» de la navbar. Gana sobre el ajuste del sistema:
 * 'full' fuerza las animaciones; 'reduced' las apaga; 'auto' sigue al SO.
 */
export function getMotionPreference(): MotionPreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'full' || v === 'reduced' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

export function setMotionPreference(pref: MotionPreference) {
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* almacenamiento no disponible */
  }
  document.documentElement.dataset.motion = pref;
  window.dispatchEvent(new Event('amasee-motion-change'));
}

export const systemPrefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Decisión del proyecto: los efectos van SIEMPRE activos (portafolio).
 * Se ignora el ajuste del sistema y cualquier preferencia guardada;
 * `main.tsx` fija `data-motion="full"` para que el CSS tampoco los apague.
 */
export const prefersReducedMotion = (): boolean => false;

/** Hook reactivo: true si el usuario pidió (o su sistema impone) movimiento reducido. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(prefersReducedMotion());
    onChange();
    mq.addEventListener('change', onChange);
    window.addEventListener('amasee-motion-change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('amasee-motion-change', onChange);
    };
  }, []);

  return reduced;
}

/** Solo escritorio con puntero fino (para cursor personalizado, parallax con mouse, etc.). */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;
