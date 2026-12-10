import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/**
 * Velo de transición entre rutas: un panel verde bosque cubre la
 * pantalla un instante mostrando la marca y sube para revelar la
 * nueva página. Se omite en la primera carga (ahí actúa el preloader)
 * y con movimiento reducido.
 */
export default function RouteVeil({ routeKey }: { routeKey: string }) {
  const [visible, setVisible] = useState(false);
  const isFirst = useRef(true);

  useEffect(() => {
    // La primera carga la cubre el Preloader; el velo actúa entre rutas
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    if (prefersReducedMotion()) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 900);
    return () => clearTimeout(t);
    // Solo al cambiar de ruta (routeKey ya codifica el cambio)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="animate-veil pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-forest-900"
    >
      <span className="font-display text-4xl font-semibold italic text-cream">
        Amasee<span className="not-italic text-gold">.</span>
      </span>
    </div>
  );
}
