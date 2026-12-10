import { useLayoutEffect, useRef } from 'react';
import { ArrowRight, HandHeart, Leaf, MapPin, Quote, Sprout } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BeanField, SteamRiser } from '../components/CoffeeFx';
import Reveal from '../components/Reveal';
import { usePrefersReducedMotion } from '../lib/motion';
import { navigate, routes } from '../lib/router';

gsap.registerPlugin(ScrollTrigger);

const values = [
  {
    icon: Sprout,
    title: 'Calidad sin atajos',
    text: 'Solo cerezas maduras, selección a mano y tueste que respeta el perfil de cada lote. Si no lo serviríamos en nuestra casa, no sale en la bolsa.',
  },
  {
    icon: MapPin,
    title: 'Origen con nombre propio',
    text: 'Trabajamos con caficultores de Garzón, Huila. Conocemos fincas, alturas y familias detrás de cada cosecha (datos de ejemplo en esta demo).',
  },
  {
    icon: Leaf,
    title: 'Sostenibilidad práctica',
    text: 'Sombra en los cafetales, manejo responsable del agua en el beneficio y empaques pensados para durar sin desperdiciar.',
  },
  {
    icon: HandHeart,
    title: 'Cercanía real',
    text: 'Atendemos pedidos y dudas como vecinos: con nombre, con calma y con respuestas claras, por WhatsApp o en persona.',
  },
];

const timeline = [
  { year: 'El inicio', title: 'Una finca y una promesa', text: 'En Garzón, una familia cafetera decide vender su propio café tostado en lugar de entregarlo a intermediarios. Nace la idea de Amasee.' },
  { year: 'Primeras cosechas', title: 'Aprender lote a lote', text: 'Año a año se afina la selección: maduración, fermentación y secado se registran para repetir lo que funciona en la taza.' },
  { year: 'Tueste artesanal', title: 'Pequeños lotes, grandes aromas', text: 'Se instala un tueste de tandas pequeñas. Cada perfil —del suave al oscuro— se prueba y se ajusta hasta encontrar su punto.' },
  { year: 'De Garzón al país', title: 'La tienda en línea', text: 'Amasee abre su vitrina digital para que cualquier casa en Colombia reciba café recién tostado, con historia incluida.' },
  { year: 'Hoy', title: 'Comunidad cafetera', text: 'Seguimos creciendo con las mismas reglas: origen claro, precio justo para el caficultor y café que sabe a Huila.' },
];

const gallery = [
  {
    src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
    alt: 'Valle verde de montañas cafeteras bañado por la luz del amanecer',
    caption: 'Las montañas del Huila, donde nace nuestro café',
  },
  {
    src: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
    alt: 'Granos de café tostado junto a una taza servida',
    caption: 'Del grano a la taza, sin intermediarios innecesarios',
  },
  {
    src: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80',
    alt: 'Barista entregando una taza de café de especialidad',
    caption: 'Barismo con calma: cada taza cuenta la finca',
  },
  {
    src: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=1200&q=80',
    alt: 'Ventana de una cafetería acogedora con café servido',
    caption: 'El café como excusa para reunirnos',
  },
  {
    src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    alt: 'Colinas verdes con niebla al amanecer en zona cafetera',
    caption: 'Mañanas de niebla sobre los cafetales',
  },
  {
    src: 'https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=1200&q=80',
    alt: 'Método de goteo lento preparando café filtrado',
    caption: 'Métodos lentos para sabores lentos',
  },
];

export default function Story() {
  const mainRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  // Línea de la línea de tiempo que se dibuja con el progreso del scroll
  useLayoutEffect(() => {
    if (reduced || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.story-progress',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.story-timeline',
            start: 'top 75%',
            end: 'bottom 55%',
            scrub: true,
          },
        },
      );
    }, mainRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <main ref={mainRef} className="bg-bone">
      {/* Portada */}
      <section className="grain relative overflow-hidden bg-forest-950 pb-20 pt-40 lg:pb-28">
        <img
          src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2000&q=80"
          alt="Colinas verdes del paisaje cafetero colombiano al amanecer"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/55 to-forest-950/30" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-gold-light">Garzón, Huila · Colombia</p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-tight text-cream sm:text-6xl">
            Nuestra historia sabe a montaña, a casa y a café recién tostado
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-cream/85">
            Amasee es el proyecto de una tierra que ha vivido del café por generaciones: Garzón.
            Aquí empieza todo —la finca, la familia y la taza—.
          </p>
        </div>
      </section>

      {/* Narrativa */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="historia-title">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative overflow-hidden rounded-b-[2rem] rounded-t-[999px]">
            <img
              src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80"
              alt="Paisaje verde de las montañas cafeteras del Huila"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sm:aspect-[4/4.4]"
            />
            <SteamRiser className="absolute bottom-10 left-1/2 -translate-x-1/2" count={3} />
          </Reveal>
          <Reveal delay={120}>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-terracotta">Raíces huilenses</p>
            <h2 id="historia-title" className="mt-2 font-display text-4xl font-semibold text-forest-900">
              De Garzón para Colombia, con orgullo campesino
            </h2>
            <div className="mt-5 space-y-4 leading-relaxed text-cocoa-700">
              <p>
                Garzón, en el sur del Huila, es tierra de café de altura: suelos volcánicos, mañanas
                frías y tardes doradas sobre cafetales verdes. En ese paisaje crecieron varias
                generaciones de familias caficultoras que aprendieron, árbol a árbol, cuándo una
                cereza está en su punto.
              </p>
              <p>
                Amasee nació para contar esa historia en cada bolsa. Caminamos las fincas aliadas,
                conversamos con quienes cuidan los árboles y seleccionamos los lotes con el rigor
                de un laboratorio y el cariño de una cocina familiar.
              </p>
              <p>
                Cuando abres una bolsa de Amasee no solo estás comprando café: estás apoyando
                economía campesina, conservando tradición cafetera y llevando a tu mesa un pedazo
                honesto del Huila.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(routes.shop)}
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-95"
            >
              Probar un origen de Garzón <ArrowRight size={17} aria-hidden />
            </button>
          </Reveal>
        </div>
      </section>

      {/* Cita destacada de la marca */}
      <section className="px-4 pb-4 sm:px-6 lg:px-8" aria-label="Cita de la marca Amasee">
        <Reveal>
          <blockquote className="mx-auto max-w-4xl text-center">
            <Quote size={32} className="mx-auto text-gold" aria-hidden />
            <p className="mt-5 font-display text-4xl font-medium italic leading-snug text-forest-950 sm:text-5xl">
              “Una bolsa de Amasee lleva detrás manos campesinas, montañas verdes y el orgullo de
              un pueblo entero: <span className="text-terracotta">Garzón</span>.”
            </p>
            <cite className="mt-5 block text-xs font-extrabold uppercase tracking-[0.28em] not-italic text-cocoa-500">
              Nuestra declaración de origen (ejemplo)
            </cite>
          </blockquote>
        </Reveal>
      </section>

      {/* Valores */}
      <section className="relative overflow-hidden bg-cream py-20 lg:py-24" aria-labelledby="valores-title">
        <BeanField className="text-cocoa-700/10" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-terracotta">Lo que nos mueve</p>
            <h2 id="valores-title" className="mt-2 font-display text-4xl font-semibold text-forest-900 sm:text-5xl">
              Valores que se tuestan con nosotros
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 80}>
                <article className="h-full rounded-3xl bg-white p-6 shadow-card ring-1 ring-sanddark/25 transition hover:-translate-y-1 hover:shadow-lift duration-300">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest-900 text-gold-light">
                    <v.icon size={26} aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-forest-900">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa-700">{v.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Línea de tiempo */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:py-24" aria-labelledby="timeline-title">
        <Reveal>
          <p className="text-center text-xs font-extrabold uppercase tracking-[0.22em] text-terracotta">El camino recorrido</p>
          <h2 id="timeline-title" className="mt-2 text-center font-display text-4xl font-semibold text-forest-900 sm:text-5xl">
            Hitos de Amasee y del café huilense
          </h2>
          <p className="mt-3 text-center text-sm font-semibold text-cocoa-500">Línea de tiempo demostrativa (ejemplo)</p>
        </Reveal>
        <ol className="story-timeline relative mt-12 space-y-8 border-l-2 border-dashed border-gold/50 pl-8 sm:pl-10">
          <span
            aria-hidden
            className="story-progress absolute -left-[2px] top-0 h-full w-[2px] origin-top bg-terracotta"
          />
          {timeline.map((t, i) => (
            <Reveal key={t.title} delay={i * 70}>
              <li className="relative">
                <span className="absolute -left-[43px] top-1 grid h-9 w-9 place-items-center rounded-full bg-gold font-display text-sm font-bold text-forest-950 shadow ring-4 ring-bone sm:-left-[51px]" aria-hidden>
                  {i + 1}
                </span>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-terracotta">{t.year}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-forest-900">{t.title}</h3>
                <p className="mt-2 max-w-2xl leading-relaxed text-cocoa-700">{t.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Galería */}
      <section className="bg-forest-900 py-20 lg:py-24" aria-labelledby="galeria-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold-light">Garzón en imágenes</p>
            <h2 id="galeria-title" className="mt-2 font-display text-4xl font-semibold text-cream sm:text-5xl">
              Paisaje, cosecha y taza
            </h2>
            <p className="mt-3 max-w-xl text-cream/70">
              Fotografías de referencia (Unsplash) que evocan nuestro territorio. Reemplázalas por
              fotos reales de la finca y la comunidad en producción.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g, i) => (
              <Reveal key={g.src} delay={i * 70}>
                <figure className="group relative overflow-hidden rounded-3xl shadow-lift">
                  <img
                    src={g.src}
                    alt={g.alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 to-transparent px-5 pb-4 pt-12 text-sm font-bold text-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {g.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
