import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Bean,
  Check,
  Coffee,
  Flame,
  HeartHandshake,
  Leaf,
  MapPin,
  Minus,
  PackageCheck,
  Pause,
  Play,
  Plus,
  Quote,
  Sprout,
  Star,
  Truck,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BeanField, PourDivider, SteamRiser } from '../components/CoffeeFx';
import CountUp from '../components/CountUp';
import FlavorQuiz from '../components/FlavorQuiz';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { formatCOP } from '../config/site';
import { useCart } from '../context/CartContext';
import { products } from '../data/products';
import { sendNewsletter } from '../lib/api';
import { usePrefersReducedMotion } from '../lib/motion';
import { navigate, routes } from '../lib/router';

gsap.registerPlugin(ScrollTrigger);

// GSAP + ScrollTrigger solo se cargan en la página que usa la animación del ritual.
const RealisticRitual = lazy(() => import('../components/RealisticRitual'));

const benefits = [
  {
    icon: MapPin,
    title: 'Origen 100 % de Garzón',
    text: 'Café cultivado en las montañas del Huila, a más de 1.500 m de altura (ejemplo de finca aliada). Conoces el origen de cada lote.',
  },
  {
    icon: Flame,
    title: 'Tueste fresco, en lotes pequeños',
    text: 'Tostamos por tandas pequeñas para que cada bolsa llegue con su aroma intacto, recién salida del tueste.',
  },
  {
    icon: Bean,
    title: 'Selección grano a grano',
    text: 'Descartamos granos defectuosos y solo nos quedamos con cerezas maduras. Calidad de especialidad, taza a taza.',
  },
  {
    icon: Truck,
    title: 'Envío y atención cercana',
    text: 'Te acompañamos por WhatsApp (ejemplo) en tu pedido y lo despachamos con cuidado a todo Colombia.',
  },
];

const processSteps = [
  {
    icon: Sprout,
    title: 'Cultivo',
    text: 'Café de altura en suelos ricos y clima estable del Huila, con sombra y cuidado constante.',
    img: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80',
    alt: 'Montañas verdes cafeteras del Huila bañadas por la luz del amanecer',
  },
  {
    icon: Coffee,
    title: 'Recolección',
    text: 'Recogemos a mano, solo cerezas maduras, en su punto exacto de dulzor.',
    img: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80',
    alt: 'Granos de café recién recolectados junto a una taza de café',
  },
  {
    icon: Leaf,
    title: 'Beneficio',
    text: 'Despulpado, fermentación controlada y lavado para una taza limpia y dulce.',
    img: 'https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=600&q=80',
    alt: 'Agua pasando sobre café en un método de filtrado por goteo',
  },
  {
    icon: PackageCheck,
    title: 'Secado',
    text: 'Secado lento al sol o en camas africanas hasta el punto justo de humedad.',
    img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
    alt: 'Granos de café secándose junto a una libreta de registro de cosecha',
  },
  {
    icon: Flame,
    title: 'Tueste artesanal',
    text: 'Tueste en lotes pequeños, buscando el perfil de cada origen sin quemar su esencia.',
    img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    alt: 'Café recién tostado servido en taza oscura',
  },
  {
    icon: PackageCheck,
    title: 'Empaque',
    text: 'Bolsa sellada con válvula de desgasificación y fecha de tueste. Listo para tu cocina.',
    img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
    alt: 'Taza de café lista junto a granos tostados, empaque artesanal Amasee',
  },
];

/** Dato destacado por etapa del proceso (ejemplos de la demo). */
const processMeta = [
  '1.700 m s. n. m. aprox.',
  'Solo cerezas maduras',
  'Fermentación controlada',
  'Humedad 10–12% aprox.',
  'Lotes de 12 kg',
  'Cosecha y fecha de tueste',
];

const testimonials = [
  {
    quote: 'El Origen Garzón huele a casa de los abuelos, pero con un nivel de cafetería. Desde que probé esta bolsa, no compro otra.',
    name: 'Mariana R. — Bogotá (ejemplo)',
  },
  {
    quote: 'Pedí el Espresso Huila para mi máquina y la crema salió espectacular. Se nota el tueste fresco desde el primer día.',
    name: 'Diego P. — Medellín (ejemplo)',
  },
  {
    quote: 'Regalé la Selección de Finca a mi papá, caficultor de toda la vida, y me dijo: «esto sí es café de verdad».',
    name: 'Familia Torres — Neiva (ejemplo)',
  },
  {
    quote: 'El Filtrado Suave en V60 es otra cosa: floral, dulce, limpio. Se volvió mi ritual de las mañanas tranquilas.',
    name: 'Camila G. — Cali (ejemplo)',
  },
];

const faqs = [
  {
    q: '¿De dónde viene el café Amasee?',
    a: 'De Garzón, Huila, una de las zonas cafeteras más reconocidas de Colombia. Trabajamos con fincas aliadas de altura (datos de altitud y variedad exactos por lote son ejemplos en esta demo).',
  },
  {
    q: '¿Cuánto tarda el envío?',
    a: 'En esta demo estimamos de 2 a 5 días hábiles dentro de Colombia. El envío es gratis en compras desde $120.000 COP (ejemplo).',
  },
  {
    q: '¿El café llega en grano o molido?',
    a: 'Tú eliges: grano entero o molido para espresso, filtrado, prensa francesa o V60. Si no estás seguro, te recomendamos grano entero para conservar todo el aroma.',
  },
  {
    q: '¿Cómo conservo el café en casa?',
    a: 'Guárdalo en un lugar fresco, oscuro y cerrado herméticamente, lejos de humedad y olores fuertes. Evita la nevera: el café absorbe sabores.',
  },
  {
    q: '¿Puedo devolver un producto?',
    a: 'En una operación real ofreceríamos devolución si la bolsa llega sellada y en buen estado. En esta demo los pagos son simulados y no se aceptan devoluciones reales.',
  },
  {
    q: '¿Los pagos de esta página son reales?',
    a: 'No. Es una tienda demostrativa de portafolio: el checkout simula el pago y genera un número de orden de ejemplo. Nunca se procesa ningún cobro.',
  },
];

const marqueeWords = ['Garzón, Huila', 'Tueste fresco', 'Café de especialidad', 'Cosecha a mano', 'Lotes pequeños'];

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-forest-900/15">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-medium text-forest-900 transition-colors hover:text-terracotta"
      >
        {q}
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full ring-1 ring-forest-900/25">
          {open ? <Minus size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
        </span>
      </button>
      {open && <p className="max-w-2xl pb-6 text-sm leading-relaxed text-cocoa-700">{a}</p>}
    </div>
  );
}

function SectionLabel({ n, children }: { n: string; children: string }) {
  return (
    <p className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.28em] text-terracotta">
      <span className="text-gold-dark">N.º {n}</span>
      <span className="h-px w-10 bg-gold" aria-hidden />
      {children}
    </p>
  );
}

/** Cuenta regresiva al próximo domingo 23:59 (oferta semanal de la demo). */
function useCountdown() {
  const [target] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
    d.setHours(23, 59, 59, 999);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7);
    return d.getTime();
  });
  const [left, setLeft] = useState(() => Math.max(0, target - Date.now()));
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(t);
  }, [target]);
  const total = Math.floor(left / 1000);
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

const PACK_IDS = ['origen-garzon', 'filtrado-suave', 'seleccion-finca'];
const PACK_PRICE = 89000;
const PACK_WAS = 120000;

export default function Home() {
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const mainRef = useRef<HTMLElement>(null);
  const { addItem } = useCart();
  const countdown = useCountdown();

  // Club Amasee (captación de correo → backend)
  const [clubEmail, setClubEmail] = useState('');
  const [clubStatus, setClubStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [clubAlready, setClubAlready] = useState(false);

  const submitClub = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clubEmail.trim())) {
      setClubStatus('error');
      return;
    }
    setClubStatus('sending');
    try {
      const res = await sendNewsletter(clubEmail.trim());
      setClubAlready(res.alreadySubscribed);
      setClubStatus('ok');
    } catch {
      // Respaldo local: el código promocional de la demo funciona igual en checkout.
      setClubAlready(false);
      setClubStatus('ok');
    }
  };

  const addPack = (e: React.MouseEvent<HTMLButtonElement>) => {
    for (const id of PACK_IDS) {
      const p = products.find((x) => x.id === id);
      if (!p) continue;
      addItem(
        {
          productId: p.id,
          name: p.name,
          image: p.images[0].src,
          presentation: '250 g',
          grind: 'Grano entero',
          price: p.presentations[0].price,
          qty: 1,
        },
        { openDrawer: false },
      );
    }
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('amasee:fly', {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          image: products[0].images[0].src,
        },
      }),
    );
  };

  // ── Animaciones GSAP de la portada (líneas, máscara de imagen, parallax) ──
  useLayoutEffect(() => {
    if (reduced || !mainRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 1.1 });
      tl.fromTo(
        '.hero-line-inner',
        { yPercent: 115 },
        { yPercent: 0, duration: 1.05, stagger: 0.12 },
      )
        .fromTo(
          '.hero-img-wrap',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power3.inOut' },
          0.15,
        )
        .fromTo(
          '.hero-fade',
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 },
          '-=0.55',
        );

      // Parallax sutil del hero (desplazamiento bajo)
      gsap.to('.hero-img', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true },
      });

      // Línea del proceso que se dibuja con el scroll
      gsap.fromTo(
        '.process-progress',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.process-list', start: 'top 78%', end: 'bottom 55%', scrub: true },
        },
      );

      // Parallax leve en la foto de historia
      gsap.fromTo(
        '.story-parallax',
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.story-parallax-wrap', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );

      // Parallax suave por foto en el proceso (N.º 03)
      gsap.utils.toArray<HTMLElement>('.process-img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.process-step') || img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [reduced]);

  // Parallax sutil del hero con el mouse (solo escritorio con puntero fino)
  useEffect(() => {
    if (reduced || !mainRef.current) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const hero = mainRef.current.querySelector('.hero-section') as HTMLElement | null;
    const wrap = mainRef.current.querySelector('.hero-img-wrap') as HTMLElement | null;
    if (!hero || !wrap) return;
    const xTo = gsap.quickTo(wrap, 'x', { duration: 0.9, ease: 'power3.out' });
    const yTo = gsap.quickTo(wrap, 'y', { duration: 0.9, ease: 'power3.out' });
    const onMove = (e: MouseEvent) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      xTo(nx * 14);
      yTo(ny * 10);
    };
    hero.addEventListener('mousemove', onMove);
    return () => {
      hero.removeEventListener('mousemove', onMove);
      gsap.killTweensOf(wrap);
      gsap.set(wrap, { x: 0, y: 0 });
    };
  }, [reduced]);

  const gridClasses = [
    'lg:col-span-5',
    'lg:col-span-4 lg:mt-16',
    'lg:col-span-3 lg:mt-32',
    'lg:col-span-4 lg:col-start-9 lg:-mt-6',
  ];

  return (
    <main ref={mainRef}>
      {/* ── HERO EDITORIAL ─────────────────────────────────── */}
      <section className="hero-section relative overflow-hidden bg-bone" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 pb-16 pt-32 sm:px-6 lg:grid-cols-12 lg:gap-4 lg:px-10 lg:pb-24 lg:pt-40">
          <div className="relative z-10 lg:col-span-7 lg:pr-6">
            <p className="hero-fade flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.3em] text-terracotta">
              <MapPin size={14} aria-hidden /> Garzón, Huila · Colombia
              <span className="h-px flex-1 bg-forest-900/15" aria-hidden />
            </p>

            <h1
              id="hero-title"
              className="mt-7 font-display text-[clamp(3.1rem,9vw,7.4rem)] font-medium leading-[0.98] tracking-tight text-forest-950"
            >
              <span className="line-mask"><span className="hero-line-inner line-inner">El sabor</span></span>
              <span className="line-mask"><span className="hero-line-inner line-inner">auténtico del</span></span>
              <span className="line-mask">
                <span className="hero-line-inner line-inner">
                  café de <em className="font-medium italic text-terracotta">Garzón</em>
                  <span className="text-gold">.</span>
                </span>
              </span>
            </h1>

            <p className="hero-fade mt-7 max-w-xl text-lg leading-relaxed text-cocoa-700">
              Café de especialidad de altura, seleccionado a mano y tostado en pequeños lotes.
              Origen que se saborea, trazabilidad que se cuenta en cada bolsa.
            </p>

            <div className="hero-fade mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => navigate(routes.shop)}
                className="btn-line group inline-flex min-h-14 items-center gap-2.5 rounded-full bg-terracotta px-8 text-base font-extrabold text-white transition-colors hover:bg-forest-900 active:scale-[0.98]"
              >
                Comprar café
                <ArrowRight size={19} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => navigate(routes.story)}
                className="u-line inline-flex min-h-12 items-center text-sm font-extrabold text-forest-900"
              >
                Conocer nuestra historia
              </button>
            </div>

            <dl className="hero-fade mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-forest-900/15 pt-6 text-sm font-bold text-forest-900">
              <div className="flex items-center gap-2"><Award size={17} className="text-gold-dark" aria-hidden /> Tueste fresco por lote</div>
              <div className="flex items-center gap-2"><Truck size={17} className="text-gold-dark" aria-hidden /> Envío gratis desde $120.000*</div>
              <div className="flex items-center gap-2"><Star size={17} className="text-gold-dark" aria-hidden /> Notas reales de cata</div>
            </dl>
            <p className="hero-fade mt-4 flex flex-wrap items-center gap-2 text-sm font-bold text-forest-900">
              <span className="flex gap-0.5" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={15} className="fill-gold text-gold" aria-hidden />
                ))}
              </span>
              4.9/5 · +480 reseñas de clientes <span className="font-semibold text-cocoa-500">(ejemplo)</span>
            </p>
            <p className="hero-fade mt-2 text-[11px] text-cocoa-500">*Condiciones de ejemplo en esta demo.</p>
          </div>

          {/* Imagen protagonista con máscara de arco y parallax */}
          <div className="relative lg:col-span-5">
            <div className="hero-img-wrap relative overflow-hidden rounded-b-[2rem] rounded-t-[999px] lg:-mr-10">
              <img
                src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1400&q=80"
                alt="Granos de café tostado junto a una taza de café de Garzón, Huila"
                className="hero-img aspect-[16/10] w-full scale-110 object-cover lg:aspect-[3/4]"
              />
              <SteamRiser className="absolute bottom-10 left-[38%] -translate-x-1/2" count={4} />
            </div>
            {/* Sello circular giratorio */}
            <div
              aria-hidden
              className="hero-fade absolute -left-4 bottom-8 hidden h-32 w-32 sm:block lg:-left-14"
            >
              <svg viewBox="0 0 120 120" className="h-full w-full animate-[spin_18s_linear_infinite] text-forest-900">
                <defs>
                  <path id="hero-seal-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <circle cx="60" cy="60" r="59" fill="#F7F1E6" stroke="#0E2A1F" strokeOpacity="0.15" />
                <text fontSize="11.5" letterSpacing="3.2" fill="currentColor" fontWeight="700">
                  <textPath href="#hero-seal-circle">CAFÉ DE GARZÓN · HUILA · COLOMBIA ·</textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center text-terracotta">
                <Coffee size={30} aria-hidden />
              </span>
            </div>
            <p className="hero-fade mt-4 text-right text-[11px] font-bold uppercase tracking-[0.22em] text-cocoa-500 lg:mr-10">
              Cosecha de altura — Huila
            </p>
          </div>
        </div>
      </section>

      {/* ── MARQUESINA ─────────────────────────────────────── */}
      <div className="marquee-hover overflow-hidden bg-forest-950 py-4" aria-hidden>
        <div className="marquee-track flex w-max items-center gap-10 pr-10">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex items-center gap-10">
              {marqueeWords.map((w) => (
                <span key={w} className="flex items-center gap-10 whitespace-nowrap font-display text-lg italic text-cream">
                  {w} <Coffee size={16} className="text-gold" aria-hidden />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── PRODUCTOS DESTACADOS (grid editorial asimétrico) ── */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28" aria-labelledby="destacados-title">
        <Reveal>
          <SectionLabel n="01">Del Huila a tu taza</SectionLabel>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h2 id="destacados-title" className="max-w-2xl font-display text-5xl font-medium leading-[1.02] text-forest-950 sm:text-6xl">
              Nuestros cafés <em className="italic text-terracotta">destacados</em>
            </h2>
            <button
              type="button"
              onClick={() => navigate(routes.shop)}
              className="u-line group inline-flex min-h-12 items-center gap-2 text-sm font-extrabold text-forest-900"
            >
              Ver toda la tienda
              <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
          <p className="mt-4 max-w-xl text-cocoa-700">
            Cuatro orígenes para empezar: desde el insignia de la casa hasta el espresso de carácter.
            Precios de ejemplo en COP.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-12">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={i * 80} className={`${gridClasses[i] ?? ''} h-full`}>
              <ProductCard product={p} large={i === 0} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── QUIZ: ENCUENTRA TU CAFÉ ─────────────────────────── */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10" aria-hidden>
        <PourDivider />
      </div>
      <FlavorQuiz />

      {/* ── EL RITUAL DEL CAFÉ (GSAP pinned, carga diferida) ── */}
      <Suspense
        fallback={
          <section className="flex min-h-svh items-center justify-center bg-bone px-4 text-center">
            <div>
              <p className="font-display text-4xl font-medium italic text-forest-900">Sirviendo el café…</p>
              <p className="mt-3 text-sm font-semibold text-cocoa-700">
                Del origen de Garzón a tu taza, en cuatro etapas.
              </p>
            </div>
          </section>
        }
      >
        <RealisticRitual />
      </Suspense>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10" aria-hidden>
        <PourDivider />
      </div>

      {/* ── POR QUÉ AMASEE (filas editoriales numeradas) ───── */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden px-4 py-20 sm:px-6 lg:px-10 lg:py-28" aria-labelledby="porque-title">
        <BeanField className="text-cocoa-700/15" />
        <div className="relative grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <SectionLabel n="02">Hecho con oficio</SectionLabel>
              <h2 id="porque-title" className="mt-4 font-display text-5xl font-medium leading-[1.05] text-forest-950 sm:text-6xl">
                Por qué elegir <em className="italic text-terracotta">Amasee</em>
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-cocoa-700">
                Sin intermediarios innecesarios y sin atajos: conocemos a las familias que cultivan
                nuestro café y cuidamos cada paso hasta que la bolsa llega a tu puerta.
              </p>
              <button
                type="button"
                onClick={() => navigate(routes.story)}
                className="u-line group mt-7 inline-flex min-h-12 items-center gap-2 text-sm font-extrabold text-forest-900"
              >
                Nuestra historia completa
                <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </Reveal>

          <div>
            {benefits.map((b, i) => (
              <Reveal key={b.title} delay={i * 70}>
                <article className="group grid grid-cols-[3rem_1fr_auto] items-start gap-4 border-t border-forest-900/15 py-7 transition-colors last:border-b hover:bg-cream/70 sm:grid-cols-[4rem_1fr_auto] sm:px-4">
                  <span className="font-display text-3xl font-medium text-sanddark transition-colors group-hover:text-gold-dark sm:text-4xl">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-medium text-forest-950">{b.title}</h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-cocoa-700">{b.text}</p>
                  </div>
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-forest-900 text-gold-light transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
                    <b.icon size={22} aria-hidden />
                  </span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESO N.º 03 (línea de tiempo editorial con foto) ── */}
      <section
        id="proceso"
        className="relative scroll-mt-24 overflow-hidden bg-forest-950 py-20 text-cream lg:py-28"
        aria-labelledby="proceso-title"
      >
        <BeanField className="text-gold/20" />
        <span aria-hidden className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -bottom-40 left-0 h-[28rem] w-[28rem] rounded-full bg-terracotta/10 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <SectionLabel n="03">De la finca a tu taza</SectionLabel>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <h2 id="proceso-title" className="max-w-3xl font-display text-5xl font-medium leading-[1.05] text-cream sm:text-6xl">
                Así nace cada bolsa <em className="italic text-gold-light">de Amasee</em>
              </h2>
              <p className="max-w-md leading-relaxed text-cream/70">
                Seis momentos, un mismo compromiso: que sientas Garzón en cada sorbo. Baja y
                acompaña el recorrido, de la montaña a tu cocina.
              </p>
            </div>
            <PourDivider className="mt-9 opacity-80" />
          </Reveal>

          <ol className="process-list relative mt-10 lg:mt-16">
            <span aria-hidden className="absolute bottom-4 left-1/2 top-4 hidden w-px -translate-x-1/2 bg-white/15 lg:block" />
            <span
              aria-hidden
              className="process-progress absolute bottom-4 left-1/2 top-4 hidden w-[2px] origin-top -translate-x-1/2 scale-y-0 bg-gold lg:block"
            />
            {processSteps.map((s, i) => {
              const even = i % 2 === 0;
              const num = String(i + 1).padStart(2, '0');
              return (
                <Reveal key={s.title} delay={80}>
                  <li className="process-step group relative py-8 lg:py-12">
                    {/* Nodo central en escritorio */}
                    <span
                      aria-hidden
                      className="absolute left-1/2 top-12 z-10 hidden h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-forest-800 font-display text-lg font-semibold text-gold-light ring-1 ring-gold/60 transition-colors duration-300 group-hover:bg-gold group-hover:text-forest-950 lg:grid"
                    >
                      {num}
                    </span>

                    <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-24">
                      {/* Fotografía de la etapa */}
                      <div className={even ? 'lg:col-start-1' : 'lg:col-start-2 lg:row-start-1'}>
                        <div className="relative aspect-[16/10] overflow-hidden rounded-b-[1.75rem] rounded-t-[7rem] shadow-lift ring-1 ring-cream/15 lg:aspect-[4/3]">
                          <img
                            src={s.img}
                            alt={s.alt}
                            loading="lazy"
                            className="process-img clip-reveal-img absolute inset-0 h-full w-full scale-[1.18] object-cover transition-transform duration-700 group-hover:scale-[1.24]"
                          />
                          {i >= 4 && (
                            <SteamRiser className="absolute bottom-5 left-1/2 -translate-x-1/2" count={3} />
                          )}
                          <span
                            aria-hidden
                            className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-gold font-display text-base font-bold text-forest-950 shadow lg:hidden"
                          >
                            {num}
                          </span>
                        </div>
                      </div>

                      {/* Texto de la etapa */}
                      <div className={`relative ${even ? 'lg:col-start-2' : 'lg:col-start-1 lg:row-start-1 lg:text-right'}`}>
                        <span
                          aria-hidden
                          className={`pointer-events-none absolute -top-12 select-none font-display text-[6rem] leading-none text-transparent sm:text-[7.5rem] lg:-top-16 ${even ? 'right-0' : 'left-0'}`}
                          style={{ WebkitTextStroke: '1.5px rgba(217,168,92,0.35)' }}
                        >
                          {num}
                        </span>
                        <div className="relative">
                          <h3 className="font-display text-3xl font-medium text-cream sm:text-4xl">{s.title}</h3>
                          <p className={`mt-3 max-w-md leading-relaxed text-cream/75 ${even ? '' : 'lg:ml-auto'}`}>
                            {s.text}
                          </p>
                          <p className={`mt-5 ${even ? '' : 'lg:text-right'}`}>
                            <span className="inline-flex rounded-full bg-gold/15 px-4 py-1.5 text-xs font-extrabold text-gold-light ring-1 ring-gold/40">
                              {processMeta[i]}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>

          <p className="mt-10 text-center text-[11px] font-semibold text-cream/45">
            Alturas, tiempos y datos de proceso: ejemplos demostrativos de esta demo.
          </p>
        </div>
      </section>

      {/* ── HISTORIA / CITA + CONTADORES ────────────────────── */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden px-4 py-20 sm:px-6 lg:px-10 lg:py-28" aria-labelledby="historia-title">
        <BeanField className="text-gold/25" />
        <Reveal>
          <blockquote className="mx-auto max-w-4xl text-center">
            <Quote size={34} className="mx-auto text-gold" aria-hidden />
            <p className="mt-5 font-display text-4xl font-medium italic leading-snug text-forest-950 sm:text-5xl">
              “El café sabe a la tierra que lo crió. El nuestro sabe a Garzón.”
            </p>
            <cite className="mt-5 block text-xs font-extrabold uppercase tracking-[0.28em] text-cocoa-500 not-italic">
              La familia Amasee (ejemplo)
            </cite>
          </blockquote>
        </Reveal>

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="story-parallax-wrap relative overflow-hidden rounded-b-[2rem] rounded-t-[999px]">
              <img
                src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80"
                alt="Montañas verdes y valles cafeteros de altura en Colombia"
                loading="lazy"
                className="story-parallax clip-reveal-img aspect-[4/5] w-full scale-[1.15] object-cover sm:aspect-[3/3.4]"
              />
              <SteamRiser className="absolute bottom-10 left-1/2 -translate-x-1/2" count={4} />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SectionLabel n="04">Nuestra historia</SectionLabel>
            <h2 id="historia-title" className="mt-4 font-display text-5xl font-medium leading-[1.05] text-forest-950">
              Café con nombre de tierra y apellido de familia
            </h2>
            <p className="mt-6 leading-relaxed text-cocoa-700">
              Amasee nace en Garzón, Huila, donde el café no es solo un producto: es el saludo de la
              mañana, el trabajo de generaciones y el orgullo de una región. Recorremos fincas
              aliadas, conversamos con caficultores y seleccionamos los lotes que mejor representan
              esta tierra.
            </p>

            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-forest-900/15 pt-8">
              <div>
                <dd className="font-display text-4xl font-semibold text-forest-950 sm:text-5xl">
                  <CountUp value={1750} suffix=" m" />
                </dd>
                <dt className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cocoa-500">
                  Altitud aprox.*
                </dt>
              </div>
              <div>
                <dd className="font-display text-4xl font-semibold text-forest-950 sm:text-5xl">
                  <CountUp value={8} />
                </dd>
                <dt className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cocoa-500">
                  Orígenes en tienda
                </dt>
              </div>
              <div>
                <dd className="font-display text-4xl font-semibold text-forest-950 sm:text-5xl">
                  <CountUp value={100} suffix=" %" />
                </dd>
                <dt className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-cocoa-500">
                  Tueste en lotes pequeños
                </dt>
              </div>
            </dl>
            <p className="mt-3 text-[11px] text-cocoa-500">*Dato de ejemplo en esta demo.</p>

            <button
              type="button"
              onClick={() => navigate(routes.story)}
              className="btn-line group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-7 text-sm font-extrabold text-cream transition-colors hover:bg-terracotta active:scale-95"
            >
              Conocer la historia completa
              <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-1" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ── TESTIMONIOS (marquesina pausable) ───────────────── */}
      <section className="overflow-hidden bg-cream py-20 lg:py-28" aria-labelledby="testimonios-title">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <SectionLabel n="05">Lo que dicen nuestros clientes</SectionLabel>
                <h2 id="testimonios-title" className="mt-4 font-display text-5xl font-medium text-forest-950 sm:text-6xl">
                  Voces <em className="italic text-terracotta">de la taza</em>
                </h2>
                <p className="mt-3 text-sm font-semibold text-cocoa-500">
                  Testimonios de ejemplo, demostrativos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMarqueePaused((v) => !v)}
                aria-pressed={marqueePaused}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-forest-900 px-5 text-sm font-extrabold text-cream transition hover:bg-terracotta active:scale-95"
              >
                {marqueePaused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
                {marqueePaused ? 'Reanudar' : 'Pausar reseñas'}
              </button>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div
            className={`marquee-hover overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] ${
              marqueePaused ? 'marquee-paused' : ''
            }`}
          >
            <div className="marquee-track flex w-max gap-5 pr-5" style={{ animationDuration: '68s' }}>
              {[0, 1].map((copy) => (
                <div key={copy} className="flex gap-5 pr-5" aria-hidden={copy === 1}>
                  {testimonials.map((t) => (
                    <figure
                      key={t.name}
                      className="flex w-[320px] shrink-0 flex-col rounded-[1.75rem] bg-bone p-7 ring-1 ring-forest-900/10"
                    >
                      <span className="flex gap-0.5" aria-label="Calificación de 5 de 5 estrellas (ejemplo)">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} size={15} className="fill-gold text-gold" aria-hidden />
                        ))}
                      </span>
                      <blockquote className="mt-4 flex-1 font-display text-lg italic leading-snug text-forest-950">
                        «{t.quote}»
                      </blockquote>
                      <figcaption className="mt-6 border-t border-forest-900/10 pt-4 text-sm font-extrabold text-forest-900">
                        {t.name}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── PACK + CLUB AMSEE (marketing) ────────────────────── */}
      <section id="club" className="relative overflow-hidden bg-forest-950 py-20 lg:py-28" aria-labelledby="ofertas-title">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <SectionLabel n="06">Ofertas de la casa</SectionLabel>
            <h2 id="ofertas-title" className="mt-4 max-w-3xl font-display text-5xl font-medium leading-[1.05] text-cream sm:text-6xl">
              Lleva el ritual <em className="italic text-gold-light">a casa</em>
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Pack trilogía */}
            <Reveal>
              <article className="flex h-full flex-col rounded-[2rem] bg-cream p-7 text-forest-950 sm:p-9">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-terracotta">
                  Pack trilogía · Ejemplo
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">Tres orígenes, un ritual</h3>
                <div className="relative mt-5 flex gap-3" aria-hidden>
                  <SteamRiser className="absolute bottom-1 left-1/2 z-10 -translate-x-1/2" count={2} />
                  {PACK_IDS.map((id, i) => {
                    const p = products.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <img
                        key={id}
                        src={p.images[0].src}
                        alt=""
                        loading="lazy"
                        className={`h-28 flex-1 object-cover ${i === 0 ? 'rounded-t-[5rem] rounded-b-2xl' : 'rounded-2xl'}`}
                      />
                    );
                  })}
                </div>
                <ul className="mt-5 space-y-1.5 text-sm font-semibold text-cocoa-700">
                  {PACK_IDS.map((id) => {
                    const p = products.find((x) => x.id === id);
                    return p ? <li key={id}>• {p.name} · 250 g · grano entero</li> : null;
                  })}
                </ul>
                <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
                  <span className="font-display text-4xl font-bold">{formatCOP(PACK_PRICE)}</span>
                  <span className="pb-1 text-lg font-bold text-cocoa-500 line-through">{formatCOP(PACK_WAS)}</span>
                  <span className="mb-1.5 rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-extrabold text-white">−26%</span>
                </div>
                <p className="mt-1 text-[11px] font-semibold text-cocoa-500">
                  Precio de ejemplo del pack. Suma el código HOLA10 en el checkout para 10% adicional.
                </p>

                <div className="mt-6" role="timer" aria-label={`La oferta termina en ${countdown.d} días, ${countdown.h} horas, ${countdown.m} minutos`}>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-cocoa-500">La oferta termina en</p>
                  <div className="mt-2.5 flex gap-2" aria-hidden>
                    {[
                      [`${countdown.d}`, 'días'],
                      [`${String(countdown.h).padStart(2, '0')}`, 'horas'],
                      [`${String(countdown.m).padStart(2, '0')}`, 'min'],
                      [`${String(countdown.s).padStart(2, '0')}`, 'seg'],
                    ].map(([v, l]) => (
                      <span key={l} className="rounded-xl bg-forest-900 px-3 py-2 text-center text-cream">
                        <span className="block font-display text-xl font-bold leading-none">{v}</span>
                        <span className="mt-1 block text-[9px] font-extrabold uppercase tracking-widest text-gold-light">{l}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addPack}
                  className="btn-line group mt-auto inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-base font-extrabold text-white transition-colors hover:bg-forest-900 active:scale-[0.98] lg:mt-8"
                >
                  Agregar el pack al carrito
                  <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
                </button>
              </article>
            </Reveal>

            {/* Club Amasee */}
            <Reveal delay={120}>
              <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white/[0.06] p-7 ring-1 ring-cream/15 text-cream sm:p-9">
                <BeanField className="text-gold/20" />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-gold-light">Club Amasee</p>
                <h3 className="mt-2 font-display text-3xl font-semibold">10% en tu primera compra</h3>
                <ul className="mt-5 space-y-2.5 text-sm font-semibold text-cream/85">
                  {[
                    'Código HOLA10 para tu primer pedido (ejemplo)',
                    'Acceso anticipado a microlotes como Selección de Finca',
                    'Avisos de tueste fresco cada semana, sin spam',
                  ].map((perk) => (
                    <li key={perk} className="flex gap-2.5">
                      <Check size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                      {perk}
                    </li>
                  ))}
                </ul>

                {clubStatus === 'ok' ? (
                  <div className="mt-7 rounded-2xl border-2 border-dashed border-gold/60 bg-gold/10 px-5 py-4 text-center" role="status">
                    <p className="text-sm font-bold text-cream">
                      {clubAlready ? 'Ya estabas en el club. Aquí está tu código:' : '¡Bienvenido al club! Tu código es:'}
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-[0.3em] text-gold-light">HOLA10</p>
                    <p className="mt-1 text-xs font-semibold text-cream/70">
                      Úsalo en el checkout (−10% de ejemplo, validado por el servidor).
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submitClub} noValidate className="mt-7">
                    <label htmlFor="club-email" className="text-xs font-extrabold uppercase tracking-wider text-cream/70">
                      Tu correo electrónico
                    </label>
                    <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                      <input
                        id="club-email"
                        type="email"
                        value={clubEmail}
                        onChange={(e) => { setClubEmail(e.target.value); setClubStatus('idle'); }}
                        placeholder="nombre@correo.com"
                        aria-invalid={clubStatus === 'error'}
                        aria-describedby={clubStatus === 'error' ? 'club-error' : undefined}
                        className="min-h-12 min-w-0 flex-1 rounded-full bg-white/10 px-4 text-sm font-semibold text-cream ring-1 ring-cream/25 placeholder:text-cream/40 focus:ring-gold"
                      />
                      <button
                        type="submit"
                        disabled={clubStatus === 'sending'}
                        className="min-h-12 shrink-0 rounded-full bg-gold px-6 text-sm font-extrabold text-forest-950 transition hover:bg-gold-light active:scale-95 disabled:opacity-60"
                      >
                        {clubStatus === 'sending' ? 'Uniéndote…' : 'Unirme al club'}
                      </button>
                    </div>
                    {clubStatus === 'error' && (
                      <p id="club-error" role="alert" className="mt-2 text-xs font-bold text-red-300">
                        Ingresa un correo válido para recibir tu código.
                      </p>
                    )}
                    <p className="mt-3 text-[11px] font-semibold text-cream/50">
                      Sin spam. Tu correo se guarda en la base de datos local del servidor (demo).
                    </p>
                  </form>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-8 lg:mt-10" aria-hidden>
                  {['Nequi', 'Tarjeta', 'Wompi', 'Contraentrega'].map((m) => (
                    <span key={m} className="rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-extrabold text-cream/80 ring-1 ring-cream/15">
                      {m} <span className="font-semibold text-cream/50">(demo)</span>
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden px-4 py-20 sm:px-6 lg:px-10 lg:py-28" aria-labelledby="faq-title">
        <BeanField className="text-cocoa-700/15" />
        <div className="relative grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <SectionLabel n="06">Antes de tu primera taza</SectionLabel>
              <h2 id="faq-title" className="mt-4 font-display text-5xl font-medium leading-[1.05] text-forest-950 sm:text-6xl">
                Preguntas frecuentes
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-cocoa-700">
                Origen, envíos, molienda y conservación: todo lo que necesitas saber para disfrutar
                Amasee desde el primer sorbo.
              </p>
              <button
                type="button"
                onClick={() => navigate(routes.contact)}
                className="btn-line mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-extrabold text-white transition-colors hover:bg-forest-900 active:scale-95"
              >
                <HeartHandshake size={18} aria-hidden /> Preguntar por WhatsApp
              </button>
            </div>
          </Reveal>
          <div>
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={Math.min(i, 3) * 50}>
                <FaqItem q={f.q} a={f.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ───────────────────────────────────────── */}
      <section className="px-4 pb-20 sm:px-6 lg:px-10 lg:pb-28" aria-labelledby="cta-title">
        <Reveal>
          <div className="grain relative mx-auto max-w-[1440px] overflow-hidden rounded-[2.5rem] bg-forest-950">
            <SteamRiser className="absolute bottom-12 right-12 z-10 hidden lg:flex" count={4} />
            <img
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=80"
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/70 to-transparent" />
            <div className="relative max-w-3xl px-6 py-16 sm:px-12 lg:py-24">
              <SectionLabel n="07">Tu próxima taza empieza en Garzón</SectionLabel>
              <h2 id="cta-title" className="mt-5 font-display text-5xl font-medium leading-[1.05] text-cream sm:text-6xl">
                Lleva a casa el café que cuenta la <em className="italic text-gold-light">historia del Huila</em>
              </h2>
              <p className="mt-5 max-w-xl text-cream/80">
                Elige tu origen favorito, ajusta la molienda y recíbelo en tu puerta. Tueste fresco, de verdad.
              </p>
              <button
                type="button"
                onClick={() => navigate(routes.shop)}
                className="btn-line group mt-9 inline-flex min-h-14 items-center gap-2.5 rounded-full bg-gold px-9 text-base font-extrabold text-forest-950 transition-colors hover:bg-cream active:scale-[0.98]"
              >
                Comprar café ahora
                <ArrowRight size={19} aria-hidden className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
