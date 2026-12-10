import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coffee,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Snowflake,
  Truck,
} from 'lucide-react';
import ProductCard, { IntensityDots, RatingStars } from '../components/ProductCard';
import { SteamRiser } from '../components/CoffeeFx';
import Reveal from '../components/Reveal';
import { formatCOP } from '../config/site';
import { useCart } from '../context/CartContext';
import { GRINDS, getProduct, relatedProducts } from '../data/products';
import { navigate, routes } from '../lib/router';

export default function ProductDetail({ id }: { id: string }) {
  const product = getProduct(id);
  const { addItem } = useCart();

  const [imageIndex, setImageIndex] = useState(0);
  const [presentationIdx, setPresentationIdx] = useState(0);
  const [grind, setGrind] = useState<string>(GRINDS[0]);
  const [qty, setQty] = useState(1);

  // Al cambiar de producto, reinicia selecciones
  useEffect(() => {
    setImageIndex(0);
    setPresentationIdx(0);
    setGrind(GRINDS[0]);
    setQty(1);
    window.scrollTo({ top: 0 });
  }, [id]);

  const related = useMemo(() => (product ? relatedProducts(product) : []), [product]);

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-40 text-center">
        <h1 className="font-display text-4xl font-semibold text-forest-900">Este café no está en el catálogo</h1>
        <p className="mt-3 text-cocoa-700">Puede que el enlace esté incompleto o que el lote ya no esté disponible.</p>
        <button
          type="button"
          onClick={() => navigate(routes.shop)}
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream shadow-soft transition hover:bg-forest-700 active:scale-95"
        >
          <ArrowLeft size={17} aria-hidden /> Volver a la tienda
        </button>
      </main>
    );
  }

  const presentation = product.presentations[presentationIdx];
  const unitPrice = presentation.price;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.images[0].src,
      presentation: presentation.label,
      grind,
      price: unitPrice,
      qty,
    });
  };

  return (
    <main className="bg-bone">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <button
          type="button"
          onClick={() => navigate(routes.shop)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-extrabold text-forest-900 transition hover:bg-cream"
        >
          <ArrowLeft size={17} aria-hidden /> Volver a la tienda
        </button>

        <div className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Galería */}
          <div>
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
              <img
                key={product.images[imageIndex].src}
                src={product.images[imageIndex].src}
                alt={product.images[imageIndex].alt}
                className="aspect-[4/3] w-full object-cover animate-fadeUp"
              />
              <SteamRiser className="absolute bottom-6 right-8" count={3} />
              {product.badge && (
                <span className="absolute left-5 top-5 rounded-full bg-gold px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-forest-950 shadow">
                  {product.badge}
                </span>
              )}
            </div>
            <div className="mt-4 flex gap-3" role="tablist" aria-label="Imágenes del producto">
              {product.images.map((img, i) => (
                <button
                  key={img.src + i}
                  type="button"
                  role="tab"
                  aria-selected={imageIndex === i}
                  aria-label={`Ver imagen ${i + 1}: ${img.alt}`}
                  onClick={() => setImageIndex(i)}
                  className={`overflow-hidden rounded-2xl ring-2 transition ${imageIndex === i ? 'ring-terracotta' : 'ring-transparent hover:ring-sanddark'}`}
                >
                  <img src={img.src} alt="" loading="lazy" className="h-20 w-24 object-cover sm:h-24 sm:w-32" />
                </button>
              ))}
            </div>

            {/* Info de origen — datos de ejemplo etiquetados */}
            <dl className="mt-6 grid grid-cols-2 gap-3 rounded-3xl bg-cream p-5 ring-1 ring-sanddark/30">
              {[
                ['Origen', product.origin],
                ['Altitud', product.altitude],
                ['Variedad', product.variety],
                ['Proceso', product.process],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] font-extrabold uppercase tracking-wider text-terracotta">{k}</dt>
                  <dd className="mt-1 text-sm font-bold leading-snug text-forest-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Compra */}
          <div>
            <Reveal>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-terracotta">
                Garzón, Huila · {product.roast}
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-forest-900 sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-3 text-lg font-semibold text-cocoa-700">{product.tagline}</p>

              <div className="mt-4 flex flex-wrap gap-2" aria-label="Notas de cata">
                {product.notes.map((n) => (
                  <span key={n} className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-extrabold text-cream">
                    <Check size={13} className="text-gold" aria-hidden /> {n}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <RatingStars productId={product.id} />
                <IntensityDots level={product.intensity} label={`Intensidad ${product.intensityLabel}`} />
              </div>

              <p className="mt-5 leading-relaxed text-cocoa-700">{product.longDescription}</p>
              <p className="mt-3 text-sm font-semibold text-cocoa-700">
                Ideal para: <span className="font-extrabold text-forest-900">{product.methods.join(' · ')}</span>
              </p>
            </Reveal>

            <Reveal delay={100}>
              <div className="mt-7 rounded-3xl bg-white p-5 shadow-card ring-1 ring-sanddark/25 sm:p-6">
                <fieldset>
                  <legend className="text-xs font-extrabold uppercase tracking-wider text-forest-900">
                    Presentación <span className="normal-case font-bold text-cocoa-500">(precios en COP · ejemplo)</span>
                  </legend>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {product.presentations.map((p, i) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPresentationIdx(i)}
                        aria-pressed={presentationIdx === i}
                        className={`min-h-14 rounded-2xl px-2 py-2 text-center ring-2 transition active:scale-[0.97] ${
                          presentationIdx === i
                            ? 'bg-forest-900 text-cream ring-forest-900'
                            : 'bg-cream text-forest-900 ring-sanddark/30 hover:ring-gold'
                        }`}
                      >
                        <span className="block text-sm font-extrabold">{p.label}</span>
                        <span className={`block text-xs font-bold ${presentationIdx === i ? 'text-gold-light' : 'text-cocoa-500'}`}>
                          {formatCOP(p.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-5">
                  <legend className="text-xs font-extrabold uppercase tracking-wider text-forest-900">Molienda</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {GRINDS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGrind(g)}
                        aria-pressed={grind === g}
                        className={`min-h-11 rounded-full px-4 text-[13px] font-extrabold ring-2 transition active:scale-95 ${
                          grind === g
                            ? 'bg-terracotta text-white ring-terracotta'
                            : 'bg-white text-forest-900 ring-sanddark/40 hover:ring-gold'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {grind === g && <Coffee size={14} aria-hidden />}
                          {g}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-cocoa-500">Cantidad</span>
                    <div className="mt-1.5 flex items-center gap-1 rounded-full bg-cream p-1.5 ring-1 ring-sanddark/40">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm transition active:scale-90"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus size={16} aria-hidden />
                      </button>
                      <span className="min-w-9 text-center text-base font-extrabold" aria-live="polite" aria-label={`Cantidad: ${qty}`}>
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(20, q + 1))}
                        className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm transition active:scale-90"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus size={16} aria-hidden />
                      </button>
                    </div>
                  </div>
                  <div className="ml-auto text-right">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-cocoa-500">Total</span>
                    <p className="font-display text-3xl font-bold text-forest-900">{formatCOP(unitPrice * qty)}</p>
                    <p className="text-xs font-semibold text-cocoa-500">{formatCOP(unitPrice)} por bolsa · {presentation.label}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-terracotta text-base font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-[0.98]"
                >
                  <ShoppingBag size={20} aria-hidden /> Agregar al carrito
                </button>
                <p className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-xs font-semibold text-cocoa-500">
                  <span>Pago simulado · Sin cobros reales</span>
                  <span aria-hidden>·</span>
                  <span>Envío 2–5 días hábiles (ejemplo)</span>
                  <span aria-hidden>·</span>
                  <span>Origen trazable Garzón, Huila</span>
                </p>
              </div>
            </Reveal>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Truck, title: 'Envío', text: '2 a 5 días hábiles (ejemplo). Gratis desde $120.000 COP.' },
                { icon: RotateCcw, title: 'Devoluciones', text: 'Bolsa sellada en buen estado (política de ejemplo).' },
                { icon: Snowflake, title: 'Conservación', text: 'Lugar fresco y oscuro, bien cerrado. Evita la nevera.' },
              ].map((b) => (
                <div key={b.title} className="rounded-2xl bg-cream p-4 ring-1 ring-sanddark/30">
                  <b.icon size={20} className="text-terracotta" aria-hidden />
                  <h3 className="mt-2 text-sm font-extrabold text-forest-900">{b.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-cocoa-700">{b.text}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-cocoa-500">
              <Package size={15} className="mt-0.5 shrink-0" aria-hidden />
              Altitud, variedad y proceso son datos de ejemplo en esta demo; en la operación real se
              publican por lote con trazabilidad verificable.
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="relacionados-title">
            <h2 id="relacionados-title" className="font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
              También te puede gustar
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Barra fija de compra en móvil: precio dinámico + agregar siempre a la vista */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sanddark/40 bg-cream/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3 py-3 pl-4 pr-[76px] sm:pl-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-forest-900">{product.name}</p>
            <p className="text-sm font-bold text-cocoa-700">
              {formatCOP(unitPrice * qty)}
              <span className="ml-1 text-[11px] font-semibold text-cocoa-500">
                {presentation.label} · {qty} ×
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="ml-auto inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-terracotta px-5 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-95"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            <ShoppingBag size={17} aria-hidden /> Agregar
          </button>
        </div>
      </div>
    </main>
  );
}
