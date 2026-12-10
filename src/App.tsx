import { lazy, Suspense, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { ArrowLeft, Coffee } from 'lucide-react';
import CartDrawer from './components/CartDrawer';
import ChatWidget from './components/ChatWidget';
import CursorFollower from './components/CursorFollower';
import FlyLayer from './components/FlyLayer';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Preloader from './components/Preloader';
import RouteVeil from './components/RouteVeil';
import { CartProvider } from './context/CartContext';
import { getProduct } from './data/products';
import { navigate, parseRoute, routes, type Route } from './lib/router';
import { prefersReducedMotion } from './lib/motion';
import { scrollToTopImmediate, setLenis } from './lib/scroll';

// Páginas con carga diferida: GSAP/Lenis pesado solo viaja a quien lo usa
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Story = lazy(() => import('./pages/Story'));
const Contact = lazy(() => import('./pages/Contact'));
const Checkout = lazy(() => import('./pages/Checkout'));

const titles: Record<Route['name'], string> = {
  home: 'Amasee | Café de especialidad de Garzón, Huila',
  shop: 'Tienda de café | Amasee — Garzón, Huila',
  product: 'Café | Amasee — Garzón, Huila',
  story: 'Nuestra historia | Amasee — Garzón, Huila',
  contact: 'Contacto | Amasee — Garzón, Huila',
  checkout: 'Checkout (demo) | Amasee',
  notfound: 'Página no encontrada | Amasee',
};

function PageFallback() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-bone px-4 pt-24 text-center">
      <p className="font-display text-4xl font-medium italic text-forest-900">
        Amasee<span className="text-gold">.</span>
        <span className="mt-3 block font-sans text-sm font-bold not-italic text-cocoa-500">
          Preparando tu café…
        </span>
      </p>
    </main>
  );
}

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-44 text-center">
      <Coffee size={56} className="mx-auto text-terracotta" aria-hidden />
      <h1 className="mt-4 font-display text-5xl font-semibold text-forest-900">Ups, esta taza se derramó</h1>
      <p className="mt-3 text-cocoa-700">La página que buscas no existe o cambió de dirección.</p>
      <button
        type="button"
        onClick={() => navigate(routes.home)}
        className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream shadow-soft transition hover:bg-forest-700 active:scale-95"
      >
        <ArrowLeft size={17} aria-hidden /> Volver al inicio
      </button>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  const routeKey = JSON.stringify(route);

  // ── Scroll suave con Lenis (se omite con movimiento reducido) ──
  // Integración oficial Lenis ↔ GSAP: el ticker de GSAP impulsa a Lenis
  // y ScrollTrigger se actualiza en cada frame de scroll. Sin esto, el
  // pin del ritual se desincroniza del scroll suave en el sitio público.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    setLenis(lenis);

    let cancelled = false;
    let raf = 0;
    let tickerFn: ((time: number) => void) | null = null;
    let onScroll: (() => void) | null = null;
    let gsapRef: { ticker: { add: (fn: (time: number) => void) => void; remove: (fn: (time: number) => void) => void; lagSmoothing: (v: number) => void } } | null = null;

    // Bucle propio mientras GSAP carga (dinámico, no bloquea el bundle inicial)
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    void (async () => {
      try {
        const gsapMod = await import('gsap');
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        if (cancelled) return;
        const gsap = gsapMod.default;
        gsap.registerPlugin(ScrollTrigger);
        gsapRef = gsap;
        onScroll = () => ScrollTrigger.update();
        lenis.on('scroll', onScroll);
        tickerFn = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerFn);
        gsap.ticker.lagSmoothing(0);
        cancelAnimationFrame(raf);
      } catch {
        /* si GSAP falla, el bucle propio de arriba sigue impulsando a Lenis */
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (gsapRef && tickerFn) gsapRef.ticker.remove(tickerFn);
      if (onScroll) lenis.off('scroll', onScroll);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    // Título SEO por ruta + scroll arriba al cambiar de página
    if (route.name === 'product') {
      const p = getProduct(route.id);
      document.title = p ? `${p.name} | Amasee — Garzón, Huila` : titles.product;
    } else {
      document.title = titles[route.name];
    }
    scrollToTopImmediate();
  }, [route]);

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-sm focus:font-extrabold focus:text-forest-950"
        >
          Saltar al contenido
        </a>
        <Preloader />
        <RouteVeil routeKey={routeKey} />
        <CursorFollower />
        <FlyLayer />
        <Navbar route={route} />
        <div id="contenido" className="flex-1">
          <Suspense fallback={<PageFallback />}>
            {route.name === 'home' && <Home />}
            {route.name === 'shop' && <Shop />}
            {route.name === 'product' && <ProductDetail id={route.id} />}
            {route.name === 'story' && <Story />}
            {route.name === 'contact' && <Contact />}
            {route.name === 'checkout' && <Checkout />}
            {route.name === 'notfound' && <NotFound />}
          </Suspense>
        </div>
        <Footer />
        <CartDrawer />
        <ChatWidget />
      </div>
    </CartProvider>
  );
}
