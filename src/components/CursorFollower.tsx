import { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '../lib/motion';

/**
 * Cursor personalizado opcional (solo escritorio con puntero fino):
 * un anillo dorado sigue al mouse con inercia suave y crece sobre
 * elementos interactivos. El cursor nativo se mantiene visible;
 * si hay movimiento reducido o pantalla táctil, no se monta nada.
 */
export default function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    const el = ref.current;
    if (!el) return;

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as HTMLElement | null;
      targetScale = t?.closest?.('a, button, [role="button"], input, select, textarea, label') ? 2 : 1;
    };

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      scale += (targetScale - scale) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[85] hidden md:block"
    >
      {/* Grano de café que sigue al cursor (el cursor nativo se mantiene visible) */}
      <span className="relative block h-8 w-6 rotate-[35deg] rounded-[50%] bg-gradient-to-br from-[#96683C] via-[#5C3A21] to-[#2E1A0E] shadow-[0_4px_14px_rgba(46,29,18,0.45)]">
        <span className="absolute bottom-1 left-1/2 top-1 w-[2px] -translate-x-1/2 rounded-full bg-cream/70 blur-[0.5px]" />
        <span className="absolute left-[18%] top-[16%] h-2 w-1.5 rounded-full bg-white/50 blur-[1px]" />
      </span>
    </div>
  );
}
