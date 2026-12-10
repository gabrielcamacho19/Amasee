import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../lib/motion';
import { navigate, routes } from '../lib/router';

gsap.registerPlugin(ScrollTrigger);

/**
 * ETAPA 1 — escena + scrub.
 * Secuencia de fotogramas WebP (public/ritual/frames/) dibujada en
 * canvas según el progreso del scroll. Precarga progresiva: el
 * poster cubre la carga y los fotogramas solo se piden cuando la
 * sección se acerca al viewport. Zoom de cámara acumulativo leve
 * y cambios de fondo, todo en una sola línea de tiempo GSAP.
 */

const FRAME_COUNT = 63; // frame-001.webp … frame-063.webp (6 fps × 10,5 s)
const CANVAS_W = 960;
const CANVAS_H = 540;

const ritualAsset = (p: string) => `${import.meta.env.BASE_URL}ritual/${p}`;
const frameUrl = (i: number) => ritualAsset(`frames/frame-${String(i + 1).padStart(3, '0')}.webp`);

/** Los 5 capítulos de la narración (sincronizados por progreso del scroll). */
const chapters = [
  {
    n: '01',
    eyebrow: 'Origen',
    title: 'Garzón, Huila',
    body: '1.750 metros sobre el nivel del mar. Ahí, entre montañas verdes y mañanas frías, crece el café que estás a punto de ver servirse.',
  },
  {
    n: '02',
    eyebrow: 'La cosecha',
    title: 'La cosecha',
    body: 'Recolección manual, cereza a cereza. Solo las maduras pasan la selección; el resto se queda en la planta, esperando su momento.',
  },
  {
    n: '03',
    eyebrow: 'El tueste',
    title: 'El tueste',
    body: 'Tostamos en lotes pequeños para cuidar el dulzor natural del Huila: panela, chocolate y fruta roja en cada grano.',
    note: 'Cifras de ejemplo en esta demo.',
  },
  {
    n: '04',
    eyebrow: 'El vertido',
    title: 'El vertido',
    body: '',
    lines: ['Cae el chorro.', 'Sube el nivel.', 'Huele a panela.'],
  },
] as const;

const roastChips = ['Tueste medio', 'Lotes de 12 kg', '48 horas de reposo'];

export default function RealisticRitual() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);

  // Menos fotogramas en móvil / equipos modestos (se dibuja cada 2º)
  const [step] = useState<number>(() =>
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4)
      ? 2
      : 1,
  );

  const playlistRef = useRef<number[]>([]);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetRef = useRef(0);
  const drawnRef = useRef(-1);
  const nearRef = useRef(false);

  if (playlistRef.current.length === 0) {
    const list: number[] = [];
    for (let i = 0; i < FRAME_COUNT; i += step) list.push(i);
    if (list[list.length - 1] !== FRAME_COUNT - 1) list.push(FRAME_COUNT - 1);
    playlistRef.current = list;
    framesRef.current = new Array(FRAME_COUNT).fill(null);
  }

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    const img = framesRef.current[index];
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Encuadre "cover" con foco en la taza (30% x, 48% y de la escena):
    // en formatos más verticales (móvil) recorta hacia la taza, no al centro.
    const cw = canvas.width || CANVAS_W;
    const ch = canvas.height || CANVAS_H;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    let x = (cw - w) / 2;
    let y = (ch - h) / 2;
    if (w > cw) {
      const focalPx = img.naturalWidth * scale * 0.3;
      x = Math.min(0, Math.max(cw - w, cw / 2 - focalPx));
    }
    if (h > ch) {
      const focalPy = img.naturalHeight * scale * 0.48;
      y = Math.min(0, Math.max(ch - h, ch / 2 - focalPy));
    }
    ctx.drawImage(img, x, y, w, h);
    canvas.style.opacity = '1';
    drawnRef.current = index;
  };

  const drawNearestLoaded = (target: number) => {
    if (framesRef.current[target]) {
      drawFrame(target);
      return;
    }
    const list = playlistRef.current;
    const pos = list.indexOf(target);
    for (let d = 1; d < list.length; d++) {
      const before = list[pos - d];
      const after = list[pos + d];
      if (before !== undefined && framesRef.current[before]) return drawFrame(before);
      if (after !== undefined && framesRef.current[after]) return drawFrame(after);
    }
  };

  // Precarga progresiva cuando la sección se acerca
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    let cancelled = false;
    let failures = 0;

    const loadAll = async () => {
      // Precarga en paralelo (6 trabajadores): la secuencia entera queda lista en ~1 s
      let cursor = 0;
      const worker = async () => {
        while (!cancelled) {
          const pos = cursor++;
          if (pos >= playlistRef.current.length) return;
          const idx = playlistRef.current[pos];
          if (framesRef.current[idx]) continue;
          try {
            const img = new Image();
            img.src = frameUrl(idx);
            await img.decode();
            framesRef.current[idx] = img;
          } catch {
            failures += 1;
            if (failures >= 3 && !framesRef.current[0]) {
              setFailed(true);
              return;
            }
            continue;
          }
          if (idx === targetRef.current || drawnRef.current === -1) {
            drawFrame(targetRef.current);
          }
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !nearRef.current) {
          nearRef.current = true;
          void loadAll();
        }
      },
      { rootMargin: '2500px 0px' },
    );
    observer.observe(section);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
    // drawFrame es estable por refs; no se incluye en dependencias
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // El canvas se ajusta al tamaño real del marco (móvil 4:3, escritorio 16:10)
  // y el encuadre focal en la taza se reaplica al redimensionar.
  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (reduced || !canvas || !parent) return;
    const resize = () => {
      const r = parent.getBoundingClientRect();
      const w = Math.max(320, Math.round(r.width));
      const h = Math.max(180, Math.round(r.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      drawNearestLoaded(targetRef.current);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();
    return () => ro.disconnect();
    // drawNearestLoaded usa refs; estable entre renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Línea de tiempo maestra: pin + zoom acumulativo + fondos + dibujo por progreso
  useLayoutEffect(() => {
    if (reduced || failed || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=2800',
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const list = playlistRef.current;
            const pos = self.progress * (list.length - 1);
            const target = list[Math.round(pos)] ?? 0;
            targetRef.current = target;
            if (target !== drawnRef.current) drawNearestLoaded(target);

            // Contador y puntos del riel según el capítulo en curso
            const p = self.progress;
            const chapter = p < 0.18 ? 1 : p < 0.38 ? 2 : p < 0.58 ? 3 : p < 0.8 ? 4 : 5;
            if (counterRef.current) {
              counterRef.current.textContent = `0${chapter}`;
            }
            dotRefs.current.forEach((dot, i) => {
              if (!dot) return;
              const active = i + 1 === chapter;
              const past = i + 1 < chapter;
              dot.style.opacity = active || past ? '1' : '0.35';
              dot.style.transform = active ? 'scale(1.5)' : 'scale(1)';
              dot.style.backgroundColor = active || past ? '#C08A3E' : 'transparent';
              dot.style.color = active || past ? '#0E2A1F' : '#C2622B';
            });
          },
        },
      });

      // Fondos por capítulo: crema → arena → cálido → verde profundo
      tl.to(sectionRef.current, { backgroundColor: '#F3E9D7', duration: 2.5 }, 0)
        .to(sectionRef.current, { backgroundColor: '#EADFC8', duration: 2.5 }, 2.5)
        .to(sectionRef.current, { backgroundColor: '#DCC9A8', duration: 2.5 }, 5)
        .to(sectionRef.current, { backgroundColor: '#123527', duration: 2.5 }, 7.5);

      // Zoom de cámara acumulativo muy leve, centrado en la taza
      tl.to(
        zoomRef.current,
        { scale: window.innerWidth < 768 ? 1.38 : 1.16, transformOrigin: '30% 48%', duration: 10, ease: 'none' },
        0,
      );

      // ── Capítulos: textos en máscara y el riel de progreso ──
      tl.to('.ritual-rail-progress', { scaleY: 1, duration: 10, ease: 'none' }, 0);

      // La ayuda "Desliza" desaparece con el primer scroll
      tl.to('.ritual-hint', { autoAlpha: 0, y: -10, duration: 0.4 }, 0.5);

      // 01 · El origen (visible al entrar)
      gsap.set('.ritual-stage-1', { autoAlpha: 1, y: 0 });
      tl.to('.ritual-stage-1', { autoAlpha: 0, y: -20, duration: 0.4 }, 1.7);

      // 02 · La cosecha (≈0.22)
      tl.fromTo('.ritual-stage-2', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 2.0)
        .to('.ritual-stage-2', { autoAlpha: 0, y: -20, duration: 0.4 }, 3.8);

      // 03 · El tueste (≈0.45) + etiquetas flotantes de datos
      tl.fromTo('.ritual-stage-3', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 4.2)
        .to('.ritual-stage-3', { autoAlpha: 0, y: -20, duration: 0.4 }, 6.1)
        .fromTo(
          '.ritual-chip',
          { autoAlpha: 0, y: 14, scale: 0.92 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.18 },
          4.7,
        )
        .to('.ritual-chip', { autoAlpha: 0, y: -10, duration: 0.35, stagger: 0.08 }, 6.0);

      // 04 · El vertido (≈0.68)
      tl.fromTo('.ritual-stage-4', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 6.4)
        .to('.ritual-stage-4', { autoAlpha: 0, y: -20, duration: 0.4 }, 8.2);

      // 05 · La taza (≈0.88): el texto pasa a claro sobre el verde profundo
      tl.fromTo('.ritual-stage-5', { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 8.45)
        .to('.ritual-final-title', { color: '#F7F1E6', duration: 0.8 }, 8.45)
        .to('.ritual-final-body', { color: 'rgba(247,241,230,0.82)', duration: 0.8 }, 8.45)
        .to('.ritual-chrome', { color: '#D9A85C', duration: 0.8 }, 8.45);
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
    // drawNearestLoaded usa refs; estable entre renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, failed]);

  if (reduced || failed) {
    return (
      <section aria-label="El ritual del café Amasee" className="bg-cream px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <img
            src={ritualAsset('poster-full.jpg')}
            alt="Taza de café de cerámica llena y humeante sobre una mesa de madera, servida desde una prensa francesa"
            className="aspect-[16/10] w-full rounded-[2rem] object-cover shadow-lift"
            loading="lazy"
          />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-terracotta">El ritual</p>
            <h3 className="mt-4 font-display text-5xl font-semibold text-forest-900">Así sabe el café de Garzón</h3>
            <p className="mt-4 leading-relaxed text-cocoa-700">
              Del origen de Garzón a tu cocina: así se sirve Amasee. Tueste fresco, dulzor de
              panela y el aroma del Huila en cada sorbo.
            </p>
            <ol className="mt-8 space-y-5">
              {chapters.map((c) => (
                <li key={c.n} className="border-t border-forest-900/15 pt-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-terracotta">
                    N.º {c.n} · {c.eyebrow}
                  </p>
                  <p className="mt-1.5 font-display text-xl font-semibold text-forest-900">{c.title}</p>
                  {'lines' in c && c.lines ? (
                    <p className="mt-1 italic leading-relaxed text-cocoa-700">{c.lines.join(' ')}</p>
                  ) : (
                    <p className="mt-1 leading-relaxed text-cocoa-700">{'body' in c ? c.body : ''}</p>
                  )}
                </li>
              ))}
              <li className="border-t border-forest-900/15 pt-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-terracotta">N.º 05 · La taza</p>
                <p className="mt-1.5 leading-relaxed text-cocoa-700">
                  Huele a Garzón, sabe a casa. Tueste fresco, origen trazable.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(routes.shop)}
                  className="btn-line mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-7 text-sm font-extrabold text-cream transition-colors hover:bg-terracotta active:scale-95"
                >
                  Comprar café
                  <ArrowRight size={17} aria-hidden />
                </button>
              </li>
            </ol>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="El ritual del café Amasee: secuencia cinematográfica del vertido, sincronizada con el scroll"
      className="relative overflow-hidden bg-[#FBF8F2]"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-4 pb-12 pt-16 sm:px-6 lg:min-h-svh lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-24">
        <div className="relative order-2 flex gap-5 sm:gap-8 lg:order-1">
          {/* Riel vertical de capítulos con indicador dorado */}
          <div className="relative hidden w-10 shrink-0 flex-col items-center justify-between py-1 sm:flex" aria-hidden>
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-gold/30" />
            <span className="ritual-rail-progress absolute inset-y-2 left-1/2 w-[2px] -translate-x-1/2 origin-top scale-y-0 bg-gold" />
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                ref={(el) => {
                  dotRefs.current[n - 1] = el;
                }}
                className="relative z-10 grid h-8 w-8 place-items-center rounded-full border border-gold/70 text-[10px] font-extrabold text-terracotta transition-transform duration-300"
              >
                {n}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex max-w-md items-center justify-between">
              <p className="ritual-chrome flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.28em] text-terracotta">
                <span className="h-px w-10 bg-gold" aria-hidden /> El ritual
              </p>
              <p className="ritual-chrome text-xs font-extrabold tracking-[0.2em] text-cocoa-500" aria-hidden>
                <span ref={counterRef}>01</span> / 05
              </p>
            </div>

            <div className="relative mt-4 h-[195px] sm:h-[215px] lg:mt-6 lg:h-[270px]" aria-live="polite">
              {chapters.map((c, i) => (
                <div
                  key={c.n}
                  className={`ritual-stage ritual-stage-${i + 1} absolute inset-x-0 top-0 max-w-md`}
                  style={i > 0 ? { opacity: 0 } : undefined}
                  aria-hidden={i > 0}
                >
                  <p className="ritual-chrome text-[11px] font-extrabold uppercase tracking-[0.24em] text-terracotta">
                    N.º {c.n} · {c.eyebrow}
                  </p>
                  <h3 className="mt-2 font-display text-4xl font-semibold text-forest-950 sm:text-5xl">{c.title}</h3>
                  {'lines' in c && c.lines ? (
                    <p className="mt-4 space-y-1.5 font-display text-xl italic text-cocoa-700">
                      {c.lines.map((line) => (
                        <span key={line} className="block">{line}</span>
                      ))}
                    </p>
                  ) : (
                    <p className="mt-4 leading-relaxed text-cocoa-700">{'body' in c ? c.body : ''}</p>
                  )}
                  {'note' in c && c.note && (
                    <p className="mt-3 text-[11px] font-semibold text-cocoa-500">{c.note}</p>
                  )}
                </div>
              ))}

              {/* Capítulo 05 · La taza */}
              <div
                className="ritual-stage ritual-stage-5 absolute inset-x-0 top-0 max-w-md"
                style={{ opacity: 0 }}
                aria-hidden
              >
                <p className="ritual-chrome text-[11px] font-extrabold uppercase tracking-[0.24em] text-terracotta">
                  N.º 05 · La taza
                </p>
                <h3 className="ritual-final-title mt-2 font-display text-4xl font-semibold text-forest-950 sm:text-5xl">
                  Así sabe el café de Garzón
                </h3>
                <p className="ritual-final-body mt-4 leading-relaxed text-cocoa-700">
                  Huele a Garzón, sabe a casa. Tueste fresco, origen trazable.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(routes.shop)}
                  className="btn-line group mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-extrabold text-forest-950 transition-colors hover:bg-cream active:scale-95"
                >
                  Comprar café
                  <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-forest-900/10 sm:aspect-[16/10] lg:order-2">
          <div ref={zoomRef} className="absolute inset-0 will-change-transform">
            <img
              src={ritualAsset('poster.jpg')}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover"
            />
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500"
              aria-hidden
            />
          </div>

          {/* Viñeta cinematográfica + grano de película muy sutil */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 52%, rgba(20,12,6,0.30) 100%)',
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Etiquetas flotantes del tueste (capítulo 03) */}
          {roastChips.map((chip, i) => (
            <span
              key={chip}
              className={`ritual-chip absolute rounded-full bg-cream/90 px-3.5 py-1.5 text-[11px] font-extrabold text-forest-900 shadow-soft backdrop-blur ${
                ['left-4 top-4', 'right-5 top-[22%]', 'bottom-[18%] left-6'][i]
              }`}
              style={{ opacity: 0 }}
              aria-hidden
            >
              {chip}
            </span>
          ))}

          {/* Ayuda inicial: desaparece al primer scroll */}
          <span className="ritual-hint absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-forest-950/70 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream backdrop-blur">
            Desliza para servir
            <ArrowDown size={14} className="animate-bounce" aria-hidden />
          </span>
        </div>
        <p className="sr-only">
          Secuencia fotográfica del ritual: una taza de cerámica vacía sobre una mesa de madera
          recibe café desde una prensa francesa; el nivel sube con vapor suave hasta llenarla.
          El texto describe cada etapa: origen en Garzón a 1.750 metros, cosecha manual, tueste
          en lotes pequeños, el vertido y la taza final.
        </p>
      </div>
    </section>
  );
}
