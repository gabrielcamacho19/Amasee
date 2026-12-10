import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { formatCOP } from '../config/site';
import { products, type Product } from '../data/products';
import { navigate, routes } from '../lib/router';
import { BeanField } from './CoffeeFx';
import { RatingStars } from './ProductCard';
import Reveal from './Reveal';

interface Option {
  value: string;
  label: string;
  hint: string;
}

const steps: { question: string; options: Option[] }[] = [
  {
    question: '¿Cómo preparas tu café?',
    options: [
      { value: 'espresso', label: 'Espresso', hint: 'Máquina o moka, corto e intenso' },
      { value: 'filtrado', label: 'Filtrado', hint: 'V60, Chemex o goteo lento' },
      { value: 'prensa', label: 'Prensa francesa', hint: 'Cuerpo y calma, método de casa' },
    ],
  },
  {
    question: '¿Qué perfil te gusta?',
    options: [
      { value: 'suave', label: 'Suave y ligero', hint: 'Flores, fruta y dulzor delicado' },
      { value: 'intenso', label: 'Intenso', hint: 'Cacao, cuerpo y carácter' },
      { value: 'dulce', label: 'Dulce y redondo', hint: 'Panela, caramelo, chocolate con leche' },
    ],
  },
  {
    question: '¿Para qué ocasión es?',
    options: [
      { value: 'diario', label: 'El de todos los días', hint: 'Mi ritual de la mañana' },
      { value: 'regalo', label: 'Para regalar', hint: 'Algo que se note especial' },
      { value: 'descubrir', label: 'Descubrir sabores', hint: 'Quiero probar algo nuevo' },
    ],
  },
];

const weights: Record<string, Record<string, number>> = {
  'origen-garzon': { espresso: 2, filtrado: 2, prensa: 3, suave: 1, intenso: 1, dulce: 3, diario: 3 },
  'reserva-especial': { espresso: 2, prensa: 2, dulce: 3, regalo: 2 },
  'espresso-huila': { espresso: 3, intenso: 3 },
  'filtrado-suave': { filtrado: 3, suave: 3, diario: 1 },
  'tueste-oscuro': { espresso: 2, prensa: 2, intenso: 3 },
  'seleccion-finca': { filtrado: 3, intenso: 1, dulce: 1, regalo: 3, descubrir: 3 },
  'madrugada-andina': { filtrado: 2, suave: 2, descubrir: 2 },
  'herencia-huilense': { filtrado: 1, prensa: 2, dulce: 2, diario: 3 },
};

function recommend(answers: string[]): Product {
  let best: Product = products[0];
  let bestScore = -1;
  for (const p of products) {
    const w = weights[p.id] || {};
    const score = answers.reduce((acc, a) => acc + (w[a] || 0), 0) + p.sales / 1000;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

/** Quiz de descubrimiento: recomienda un café según método, perfil y ocasión. */
export default function FlavorQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const result = useMemo(
    () => (answers.length === steps.length ? recommend(answers) : null),
    [answers],
  );

  const choose = (value: string) => {
    const next = [...answers];
    next[step] = value;
    setAnswers(next);
    if (step < steps.length - 1) setStep(step + 1);
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  const reset = () => {
    setStep(0);
    setAnswers([]);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 lg:px-10 lg:pb-28" aria-labelledby="quiz-title">
      <Reveal>
        <div className="relative grid gap-10 overflow-hidden rounded-[2.5rem] bg-cream p-7 ring-1 ring-sanddark/40 sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:p-14">
          <BeanField className="text-cocoa-700/10" />
          <div>
            <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.28em] text-terracotta">
              <Sparkles size={15} aria-hidden /> Descubre tu café
            </p>
            <h2 id="quiz-title" className="mt-4 font-display text-4xl font-medium leading-tight text-forest-950 sm:text-5xl">
              Encuentra tu <em className="italic text-terracotta">Amasee</em> en 3 preguntas
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-cocoa-700">
              Cuéntanos cómo preparas tu café y qué te gusta probar; te sugerimos el origen de
              Garzón que combina contigo.
            </p>
            <div className="mt-8 max-w-sm" aria-hidden>
              <div className="flex justify-between text-[11px] font-extrabold uppercase tracking-[0.18em] text-cocoa-500">
                <span>{result ? 'Tu recomendación' : `Paso ${step + 1} de ${steps.length}`}</span>
                <span>{Math.round(((result ? steps.length : step) / steps.length) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sanddark/40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-terracotta transition-all duration-500"
                  style={{ width: `${result ? 100 : (step / steps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            {result ? (
              <div className="flex animate-fadeUp flex-col gap-5 sm:flex-row sm:items-center" role="status">
                <img
                  src={result.images[0].src}
                  alt={result.images[0].alt}
                  className="h-44 w-full rounded-t-[6rem] object-cover sm:h-52 sm:w-44"
                  loading="lazy"
                />
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-terracotta">
                    Tu match · {result.roast}
                  </p>
                  <h3 className="mt-1.5 font-display text-3xl font-semibold text-forest-950">{result.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa-700">{result.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <RatingStars productId={result.id} />
                    <span className="font-display text-xl font-bold text-forest-900">
                      {formatCOP(result.presentations[0].price)}
                      <span className="ml-1 font-sans text-[11px] font-bold text-cocoa-500">250 g · ejemplo</span>
                    </span>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(routes.product(result.id))}
                      className="btn-line group inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream transition-colors hover:bg-terracotta active:scale-95"
                    >
                      Ver mi café
                      <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-1" />
                    </button>
                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-bold text-forest-900 transition hover:bg-sand/70 active:scale-95"
                    >
                      <RotateCcw size={16} aria-hidden /> Repetir quiz
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div role="group" aria-label={steps[step].question}>
                <h3 className="font-display text-2xl font-semibold text-forest-950 sm:text-3xl">
                  {steps[step].question}
                </h3>
                <div className="mt-5 grid gap-3">
                  {steps[step].options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => choose(opt.value)}
                      aria-pressed={answers[step] === opt.value}
                      className={`flex min-h-16 items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left ring-2 transition active:scale-[0.99] ${
                        answers[step] === opt.value
                          ? 'bg-forest-900 text-cream ring-forest-900'
                          : 'bg-white text-forest-900 ring-sanddark/40 hover:ring-gold'
                      }`}
                    >
                      <span>
                        <span className="block font-display text-lg font-semibold">{opt.label}</span>
                        <span className={`block text-xs font-semibold ${answers[step] === opt.value ? 'text-cream/70' : 'text-cocoa-500'}`}>
                          {opt.hint}
                        </span>
                      </span>
                      <ArrowRight size={18} aria-hidden className="shrink-0 text-gold-dark" />
                    </button>
                  ))}
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={back}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-forest-900 transition hover:bg-sand/70 active:scale-95"
                  >
                    <ArrowLeft size={16} aria-hidden /> Atrás
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
