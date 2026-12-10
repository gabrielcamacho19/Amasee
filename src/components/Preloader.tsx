import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/**
 * Pantalla de carga inicial: el nombre Amasee aparece letra a letra
 * con máscara y una línea dorada se dibuja; luego el panel sube.
 * Con movimiento reducido se oculta casi al instante.
 */
export default function Preloader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setGone(true);
      return;
    }
    const t1 = setTimeout(() => setLeaving(true), 1250);
    const t2 = setTimeout(() => setGone(true), 1950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (gone) return null;

  const letters = 'Amasee'.split('');

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-forest-950 transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] ${
        leaving ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <span className="overflow-hidden">
        <span className="flex" role="presentation">
          {letters.map((l, i) => (
            <span
              key={i}
              className="animate-preloadLetter font-display text-6xl font-semibold tracking-tight text-cream sm:text-7xl"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              {l}
            </span>
          ))}
        </span>
      </span>
      <span className="animate-preloadLine mt-5 block h-px w-44 origin-left bg-gold" />
      <span className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.34em] text-gold-light">
        Garzón · Huila
      </span>
    </div>
  );
}
