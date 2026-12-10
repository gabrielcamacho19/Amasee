import { useEffect } from 'react';
import { prefersReducedMotion } from '../lib/motion';

export interface FlyDetail {
  x: number;
  y: number;
  image: string;
}

/**
 * Animación "el producto vuela al carrito":
 * escucha el evento `amasee:fly` (lo emite ProductCard), anima una
 * miniatura del producto hasta el botón del carrito (#cart-button)
 * con la Web Animations API y al aterrizar emite `amasee:landed`
 * (la Navbar rebota el contador y abre el carrito).
 * Con movimiento reducido aterriza al instante, sin vuelo.
 */
export default function FlyLayer() {
  useEffect(() => {
    const onFly = (e: Event) => {
      const detail = (e as CustomEvent<FlyDetail>).detail;
      const landed = () => window.dispatchEvent(new Event('amasee:landed'));

      if (!detail || prefersReducedMotion()) {
        landed();
        return;
      }

      const cart = document.getElementById('cart-button');
      if (!cart) {
        landed();
        return;
      }
      const target = cart.getBoundingClientRect();
      const tx = target.left + target.width / 2;
      const ty = target.top + target.height / 2;

      const img = document.createElement('img');
      img.src = detail.image;
      img.alt = '';
      Object.assign(img.style, {
        position: 'fixed',
        left: `${detail.x - 36}px`,
        top: `${detail.y - 36}px`,
        width: '72px',
        height: '72px',
        objectFit: 'cover',
        borderRadius: '16px',
        zIndex: '95',
        pointerEvents: 'none',
        boxShadow: '0 18px 40px -12px rgba(14,42,31,.5)',
      } as CSSStyleDeclaration);
      document.body.appendChild(img);

      const dx = tx - detail.x;
      const dy = ty - detail.y;
      const midX = dx * 0.55;
      const midY = dy * 0.55 - 110; // arco ascendente

      const anim = img.animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
          { transform: `translate(${midX}px, ${midY}px) scale(.55) rotate(6deg)`, opacity: 0.95, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(0deg)`, opacity: 0.4 },
        ],
        { duration: 780, easing: 'cubic-bezier(.22,1,.36,1)' },
      );

      anim.finished
        .catch(() => undefined)
        .then(() => {
          img.remove();
          landed();
        });
    };

    window.addEventListener('amasee:fly', onFly);
    return () => window.removeEventListener('amasee:fly', onFly);
  }, []);

  return null;
}
