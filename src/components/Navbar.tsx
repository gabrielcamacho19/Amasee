import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Coffee, ShoppingBag, Sparkles, X } from 'lucide-react';
import { site } from '../config/site';
import { useCart } from '../context/CartContext';
import { navigate, routes, type Route } from '../lib/router';
import { scrollToTarget } from '../lib/scroll';
import { setMotionPreference, usePrefersReducedMotion } from '../lib/motion';

const announcements = [
  'Envío gratis en compras desde $120.000 · Ejemplo',
  'Club Amasee: 10% en tu primera compra con el código HOLA10',
  'Tueste fresco cada semana en Garzón, Huila',
];

/** Barra superior de anuncios rotativos (marketing). Estática si hay movimiento reducido. */
function AnnouncementBar() {
  const reduced = usePrefersReducedMotion();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % announcements.length), 4000);
    return () => clearInterval(t);
  }, [reduced]);

  return (
    <div className="flex h-9 items-center justify-center bg-forest-950 px-4" aria-live="off">
      <p key={idx} className="animate-fadeUp truncate text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-light">
        {announcements[idx]}
      </p>
    </div>
  );
}

const links = [
  { label: 'Inicio', href: routes.home, route: 'home' },
  { label: 'Productos', href: routes.shop, route: 'shop' },
  { label: 'Nuestra historia', href: routes.story, route: 'story' },
  { label: 'Proceso', href: `${routes.home}#proceso`, route: 'home-proceso' },
  { label: 'Contacto', href: routes.contact, route: 'contact' },
];

export default function Navbar({ route }: { route: Route }) {
  const { count, setOpen } = useCart();
  const reducedMotion = usePrefersReducedMotion();

  /** Fuerza o apaga todos los efectos (gana sobre el ajuste del sistema; recarga para reaplicar). */
  const toggleMotion = () => {
    setMotionPreference(reducedMotion ? 'full' : 'reduced');
    window.location.reload();
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bounce, setBounce] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  // Hero claro en Inicio y ficha de producto: texto oscuro desde arriba
  const lightTop = route.name === 'home' || route.name === 'product';
  const solid = scrolled || menuOpen || lightTop;

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${p})`;
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  // Bloquea el scroll con el menú móvil abierto
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // Al aterrizar el "vuelo" del producto: rebota el contador y abre el carrito
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onLanded = () => {
      setBounce(true);
      setOpen(true);
      t = setTimeout(() => setBounce(false), 500);
    };
    window.addEventListener('amasee:landed', onLanded);
    return () => {
      window.removeEventListener('amasee:landed', onLanded);
      clearTimeout(t);
    };
  }, [setOpen]);

  const go = (href: string) => {
    setMenuOpen(false);
    if (href.includes('#proceso')) {
      const scrollToProceso = () =>
        requestAnimationFrame(() => scrollToTarget('#proceso'));
      if (route.name !== 'home') {
        navigate(routes.home);
        setTimeout(scrollToProceso, 450);
      } else {
        scrollToProceso();
      }
      return;
    }
    navigate(href);
  };

  const isActive = (r: string) =>
    (r === 'home' && route.name === 'home') ||
    (r === 'shop' && (route.name === 'shop' || route.name === 'product')) ||
    (r === 'story' && route.name === 'story') ||
    (r === 'contact' && route.name === 'contact');

  const textTone = solid ? 'text-forest-900' : 'text-cream';
  const subTone = solid ? 'text-terracotta' : 'text-gold-light';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid && !menuOpen ? 'bg-cream/90 shadow-[0_1px_0_rgba(14,42,31,0.08)] backdrop-blur' : 'bg-transparent'
      } ${menuOpen ? 'pointer-events-none' : ''}`}
    >
      <AnnouncementBar />
      <nav
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Navegación principal"
      >
        <button
          type="button"
          onClick={() => go(routes.home)}
          className="flex items-center gap-2.5"
          aria-label="Amasee — ir al inicio"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-forest-950 shadow-sm">
            <Coffee size={22} aria-hidden />
          </span>
          <span className="text-left leading-none">
            <span className={`block font-display text-2xl font-bold tracking-tight ${textTone}`}>Amasee</span>
            <span className={`block text-[10px] font-bold uppercase tracking-[0.22em] ${subTone}`}>Garzón · Huila</span>
          </span>
        </button>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <button
                type="button"
                onClick={() => go(l.href)}
                className={`u-line rounded-full px-4 py-2.5 text-sm font-bold transition ${
                  isActive(l.route)
                    ? 'text-terracotta'
                    : solid
                      ? 'text-forest-900 hover:text-terracotta'
                      : 'text-cream hover:text-gold-light'
                }`}
                aria-current={isActive(l.route) ? 'page' : undefined}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={!reducedMotion}
            aria-label={reducedMotion ? 'Activar efectos animados' : 'Desactivar efectos animados'}
            title="Efectos animados de la página"
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-xs font-extrabold transition active:scale-95 ${
              solid ? 'bg-sand text-forest-900 hover:bg-sanddark/60' : 'bg-cream/15 text-cream backdrop-blur hover:bg-cream/25'
            }`}
          >
            <Sparkles size={16} aria-hidden />
            <span className="hidden md:inline">Efectos</span>
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${reducedMotion ? 'bg-cocoa-500' : 'bg-emerald-500'}`}
            />
          </button>
          <button
            type="button"
            onClick={() => go(routes.shop)}
            className={`btn-line hidden min-h-11 items-center rounded-full px-5 text-sm font-extrabold transition active:scale-95 sm:inline-flex ${
              solid ? 'bg-forest-900 text-cream hover:bg-terracotta' : 'bg-gold text-forest-950 hover:bg-gold-light'
            }`}
          >
            Comprar café
          </button>
          <button
            type="button"
            id="cart-button"
            onClick={() => setOpen(true)}
            className={`relative grid h-11 w-11 place-items-center rounded-full transition active:scale-95 ${
              solid ? 'bg-forest-900 text-cream' : 'bg-cream/15 text-cream backdrop-blur hover:bg-cream/25'
            }`}
            aria-label={`Abrir carrito, ${count} productos`}
          >
            <ShoppingBag size={20} aria-hidden />
            {count > 0 && (
              <span
                className={`absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-terracotta px-1 text-[11px] font-extrabold text-white ring-2 ring-cream ${
                  bounce ? 'animate-cartBounce' : ''
                }`}
              >
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`grid h-11 w-11 place-items-center rounded-full transition active:scale-95 lg:hidden ${
              solid ? 'bg-sand text-forest-900' : 'bg-cream/15 text-cream backdrop-blur'
            }`}
            aria-expanded={menuOpen}
            aria-label="Abrir menú"
          >
            <span className="flex flex-col gap-1.5" aria-hidden>
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-3.5 bg-current" />
            </span>
          </button>
        </div>
      </nav>

      {/* Línea de progreso de lectura */}
      <div
        ref={progressRef}
        aria-hidden
        className="h-[2px] origin-left scale-x-0 bg-gold"
      />

      {/* ── Menú móvil a pantalla completa ─────────────────── */}
      {menuOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col bg-forest-950 text-cream lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="flex h-[72px] items-center justify-between px-4 sm:px-6">
            <span className="flex items-center gap-2.5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-forest-950">
                <Coffee size={22} aria-hidden />
              </span>
              <span className="font-display text-2xl font-bold">Amasee</span>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-full bg-cream/10 transition active:scale-95"
              aria-label="Cerrar menú"
            >
              <X size={24} aria-hidden />
            </button>
          </div>

          <nav className="flex flex-1 flex-col justify-center px-6" aria-label="Menú móvil">
            <ul className="space-y-1">
              {links.map((l, i) => (
                <li
                  key={l.label}
                  className="animate-fadeUp border-b border-cream/10"
                  style={{ animationDelay: `${120 + i * 80}ms` }}
                >
                  <button
                    type="button"
                    onClick={() => go(l.href)}
                    className={`flex min-h-16 w-full items-center justify-between py-3 text-left font-display text-4xl font-medium transition-colors ${
                      isActive(l.route) ? 'text-gold-light' : 'text-cream hover:text-gold-light'
                    }`}
                    aria-current={isActive(l.route) ? 'page' : undefined}
                  >
                    {l.label}
                    <ArrowUpRight size={26} className="text-gold" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="animate-fadeUp px-6 pb-10 pt-4 text-sm text-cream/70" style={{ animationDelay: '560ms' }}>
            <p className="font-display text-lg italic text-cream">“El café de Garzón, directo a tu taza.”</p>
            <p className="mt-3">{site.location} · {site.email} (ejemplo)</p>
            <button
              type="button"
              onClick={() => go(routes.shop)}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center rounded-full bg-terracotta py-3.5 text-sm font-extrabold text-white active:scale-[0.98]"
            >
              Comprar café
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
