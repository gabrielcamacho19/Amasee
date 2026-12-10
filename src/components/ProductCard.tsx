import { ArrowUpRight, Plus, Star } from 'lucide-react';
import { formatCOP } from '../config/site';
import { useCart } from '../context/CartContext';
import { productRatings, type Product } from '../data/products';
import { SteamRiser } from './CoffeeFx';
import { navigate, routes } from '../lib/router';

export function IntensityDots({ level, label }: { level: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Intensidad ${label ?? level} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-5 rounded-full ${n <= level ? 'bg-gold' : 'bg-sanddark/50'}`}
        />
      ))}
      {label && <span className="ml-1 text-xs font-semibold text-cocoa-700">{label}</span>}
    </span>
  );
}

/**
 * Tarjeta editorial de producto: imagen protagonista con zoom leve
 * en hover, etiquetas de cata que aparecen, botón que se desliza
 * desde la imagen y quick-add (+) siempre visible para táctil.
 * Al agregar, la miniatura "vuela" al carrito (ver FlyLayer).
 */
export function RatingStars({ productId, className = '' }: { productId: string; className?: string }) {
  const data = productRatings[productId];
  if (!data) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} aria-label={`Calificación ${data.rating} de 5 con ${data.reviews} reseñas (ejemplo)`}>
      <span className="flex gap-0.5" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={13} className={n <= Math.round(data.rating) ? 'fill-gold text-gold' : 'text-sanddark'} aria-hidden />
        ))}
      </span>
      <span className="text-xs font-extrabold text-forest-900">{data.rating.toFixed(1)}</span>
      <span className="text-[11px] font-semibold text-cocoa-500">({data.reviews} ej.)</span>
    </span>
  );
}

const LOW_STOCK = new Set(['seleccion-finca', 'madrugada-andina']);

export default function ProductCard({ product, large = false }: { product: Product; large?: boolean }) {
  const { addItem } = useCart();
  const base = product.presentations[0];

  const quickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(
      {
        productId: product.id,
        name: product.name,
        image: product.images[0].src,
        presentation: base.label,
        grind: 'Grano entero',
        price: base.price,
        qty: 1,
      },
      { openDrawer: false },
    );
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('amasee:fly', {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          image: product.images[0].src,
        },
      }),
    );
  };

  return (
    <article className="group flex h-full flex-col">
      <button
        type="button"
        onClick={() => navigate(routes.product(product.id))}
        className="relative block overflow-hidden rounded-t-[10rem] bg-sand text-left focus-visible:rounded-t-[10rem]"
        aria-label={`Ver detalle de ${product.name}`}
      >
        <img
          src={product.images[0].src}
          alt={product.images[0].alt}
          loading="lazy"
          className={`w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06] ${
            large ? 'aspect-[16/10] lg:aspect-[5/4]' : 'aspect-[16/10] sm:aspect-[5/4]'
          }`}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
        />
        {(product.badge || product.isNew) && (
          <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream/95 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-900 shadow-md ring-1 ring-forest-900/10">
            {product.badge ?? 'Nuevo'}
            {product.isNew && product.badge ? ' · Nuevo' : ''}
          </span>
        )}
        {/* Notas de cata: aparecen en hover / foco de teclado */}
        <SteamRiser
          count={2}
          className="absolute bottom-16 right-6 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <span className="absolute inset-x-4 bottom-4 flex translate-y-3 flex-wrap gap-1.5 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          {product.notes.map((n) => (
            <span key={n} className="rounded-full bg-forest-950/85 px-3 py-1 text-[11px] font-bold text-cream backdrop-blur">
              {n}
            </span>
          ))}
        </span>
      </button>

      <div className="flex flex-1 flex-col border-b border-forest-900/15 pb-5 pt-4">
        <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-terracotta">
          <span>Garzón, Huila</span>
          <span className="text-cocoa-500">{product.roast}</span>
        </p>
        <button
          type="button"
          onClick={() => navigate(routes.product(product.id))}
          className="mt-1.5 flex items-start justify-between gap-2 text-left font-display text-[1.35rem] font-semibold leading-tight text-forest-900 transition-colors hover:text-forest-700"
        >
          <span>{product.name}</span>
          <ArrowUpRight
            size={20}
            aria-hidden
            className="mt-1 shrink-0 text-gold-dark transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-cocoa-700/90">{product.description}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <RatingStars productId={product.id} />
          <IntensityDots level={product.intensity} label={product.intensityLabel} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-cocoa-500">250 g · ejemplo</p>
            <p className="font-display text-2xl font-bold text-forest-900">{formatCOP(base.price)}</p>
            {LOW_STOCK.has(product.id) && (
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-extrabold text-terracotta">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-terracotta" aria-hidden />
                Últimas bolsas de la cosecha (ejemplo)
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={quickAdd}
            className="btn-line inline-flex min-h-11 items-center gap-1.5 rounded-full bg-forest-900 px-4 py-2.5 text-sm font-bold text-cream transition-colors duration-300 hover:bg-terracotta active:scale-95"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            <Plus size={16} aria-hidden /> Agregar
          </button>
        </div>
      </div>
    </article>
  );
}
