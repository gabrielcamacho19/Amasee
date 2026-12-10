import { useMemo, useState } from 'react';
import { Coffee, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { BeanField } from '../components/CoffeeFx';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { formatCOP } from '../config/site';
import { products, type Product } from '../data/products';

type SortKey = 'destacados' | 'precio-asc' | 'precio-desc' | 'novedades' | 'vendidos';

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'destacados', label: 'Destacados' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
  { value: 'novedades', label: 'Novedades' },
  { value: 'vendidos', label: 'Más vendidos' },
];

const ALL_METHODS = ['Espresso', 'Filtrado', 'V60', 'Chemex', 'Prensa francesa', 'Moka', 'Cold brew'];
const MAX_PRICE = 60000;

function matchesMethod(p: Product, method: string): boolean {
  if (method === 'Filtrado') return p.methods.some((m) => m.toLowerCase().includes('filtrado'));
  return p.methods.some((m) => m.toLowerCase() === method.toLowerCase());
}

export default function Shop() {
  const [query, setQuery] = useState('');
  const [method, setMethod] = useState('Todos');
  const [intensity, setIntensity] = useState('Todas');
  const [presentation, setPresentation] = useState('250 g');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sort, setSort] = useState<SortKey>('destacados');
  const [showFilters, setShowFilters] = useState(false);

  const availableMethods = useMemo(
    () => ['Todos', ...ALL_METHODS.filter((m) => products.some((p) => matchesMethod(p, m)))],
    [],
  );

  const priceOf = (p: Product) => p.presentations.find((x) => x.label === presentation)?.price ?? p.presentations[0].price;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.notes.some((n) => n.toLowerCase().includes(q)) ||
        p.roast.toLowerCase().includes(q);
      const matchesM = method === 'Todos' || matchesMethod(p, method);
      const matchesI =
        intensity === 'Todas' ||
        (intensity === 'Suave' && p.intensity <= 2) ||
        (intensity === 'Media' && p.intensity === 3) ||
        (intensity === 'Alta' && p.intensity >= 4);
      const matchesP = priceOf(p) <= maxPrice;
      return matchesQuery && matchesM && matchesI && matchesP;
    });

    const sorted = [...filtered];
    switch (sort) {
      case 'precio-asc':
        sorted.sort((a, b) => priceOf(a) - priceOf(b));
        break;
      case 'precio-desc':
        sorted.sort((a, b) => priceOf(b) - priceOf(a));
        break;
      case 'novedades':
        sorted.sort((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false) || b.sales - a.sales);
        break;
      case 'vendidos':
        sorted.sort((a, b) => b.sales - a.sales);
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured ?? false) - Number(a.isFeatured ?? false) || b.sales - a.sales);
    }
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, method, intensity, presentation, maxPrice, sort]);

  const reset = () => {
    setQuery('');
    setMethod('Todos');
    setIntensity('Todas');
    setPresentation('250 g');
    setMaxPrice(MAX_PRICE);
    setSort('destacados');
  };

  const selectClass =
    'min-h-12 w-full rounded-2xl bg-white px-4 text-sm font-bold text-forest-900 shadow-card ring-1 ring-sanddark/30';

  return (
    <main className="bg-bone">
      <section className="grain relative overflow-hidden bg-forest-950 pb-14 pt-36 lg:pb-20">
        <img
          src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1800&q=80"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 to-forest-950/40" />
        <BeanField className="text-cream/15" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold-light">Tienda Amasee · Garzón, Huila</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-cream sm:text-6xl">Nuestros cafés</h1>
          <p className="mt-4 max-w-2xl text-cream/80">
            Orígenes de altura, tueste fresco y notas de cata honestas. Filtra por método, intensidad
            o precio y encuentra tu favorito. Precios en COP, de ejemplo.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-label="Catálogo de productos">
        {/* Barra de búsqueda y orden */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Buscar café por nombre, nota de cata o tueste</span>
            <Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-500" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre, nota (chocolate, panela…) o tueste"
              className="min-h-[52px] w-full rounded-full bg-white py-3.5 pl-11 pr-4 text-sm font-semibold shadow-card ring-1 ring-sanddark/30 placeholder:text-cocoa-500/70"
            />
          </label>
          <label className="flex items-center gap-2 lg:w-72">
            <span className="sr-only">Ordenar productos</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={selectClass} aria-label="Ordenar productos">
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 text-sm font-extrabold text-cream shadow-soft transition active:scale-95 lg:hidden"
          >
            <SlidersHorizontal size={18} aria-hidden /> Filtros
          </button>
        </div>

        {/* Filtros */}
        <div className={`${showFilters ? 'grid' : 'hidden'} mt-5 gap-4 rounded-3xl bg-cream p-5 ring-1 ring-sanddark/30 lg:grid lg:grid-cols-4`}>
          <div>
            <label htmlFor="f-metodo" className="text-xs font-extrabold uppercase tracking-wider text-forest-900">Método recomendado</label>
            <select id="f-metodo" value={method} onChange={(e) => setMethod(e.target.value)} className={`${selectClass} mt-2`}>
              {availableMethods.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-intensidad" className="text-xs font-extrabold uppercase tracking-wider text-forest-900">Intensidad</label>
            <select id="f-intensidad" value={intensity} onChange={(e) => setIntensity(e.target.value)} className={`${selectClass} mt-2`}>
              <option>Todas</option>
              <option>Suave</option>
              <option>Media</option>
              <option>Alta</option>
            </select>
          </div>
          <div>
            <label htmlFor="f-presentacion" className="text-xs font-extrabold uppercase tracking-wider text-forest-900">Presentación (precio)</label>
            <select id="f-presentacion" value={presentation} onChange={(e) => setPresentation(e.target.value)} className={`${selectClass} mt-2`}>
              <option>250 g</option>
              <option>500 g</option>
              <option>1 kg</option>
            </select>
          </div>
          <div>
            <label htmlFor="f-precio" className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-forest-900">
              <span>Precio máximo</span>
              <span className="normal-case text-terracotta">{formatCOP(maxPrice)}</span>
            </label>
            <input
              id="f-precio"
              type="range"
              min={25000}
              max={MAX_PRICE}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-4 w-full accent-terracotta"
              aria-valuetext={`${formatCOP(maxPrice)}`}
            />
            <p className="mt-1 flex justify-between text-[11px] font-semibold text-cocoa-500">
              <span>{formatCOP(25000)}</span>
              <span>{formatCOP(MAX_PRICE)}+</span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-forest-900 px-5 py-3 text-center text-xs font-extrabold text-cream sm:text-sm">
          <span className="text-gold-light">Club Amasee:</span>
          <span>usa el código <span className="rounded-md bg-gold px-2 py-0.5 font-mono text-forest-950">HOLA10</span> y recibe 10% en el checkout (ejemplo)</span>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-cocoa-700" role="status">
            {results.length} {results.length === 1 ? 'café encontrado' : 'cafés encontrados'}
            {' · '}mostrando precios en {presentation} (ejemplo)
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-terracotta transition hover:bg-cream"
          >
            <RotateCcw size={15} aria-hidden /> Limpiar filtros
          </button>
        </div>

        {results.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-[2rem] bg-cream px-6 py-20 text-center ring-1 ring-sanddark/30">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-sand text-forest-700">
              <Coffee size={34} aria-hidden />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold text-forest-900">Sin resultados para tu búsqueda</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-cocoa-700">
              Probemos con otras palabras o ajusta el precio máximo. Seguro hay un Amasee esperando por ti.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream shadow-soft transition hover:bg-forest-700 active:scale-95"
            >
              <RotateCcw size={16} aria-hidden /> Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((p, i) => (
              <Reveal
                key={p.id}
                delay={Math.min(i, 7) * 60}
                className={i === 0 && results.length > 1 ? 'h-full sm:col-span-2 lg:col-span-1 xl:col-span-2' : 'h-full'}
              >
                <ProductCard product={p} large={i === 0 && results.length > 1} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-14">
          <aside className="rounded-3xl bg-forest-900 px-6 py-8 text-center text-cream sm:px-10">
            <h2 className="font-display text-2xl font-semibold">¿No sabes cuál elegir?</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-cream/80">
              Empieza por el Origen Garzón si vas a filtrado en casa, o por Espresso Huila si tienes
              máquina. Y si dudas, combina dos presentaciones de 250 g: el envío gratis llega desde
              $120.000 COP (ejemplo).
            </p>
          </aside>
        </Reveal>
      </section>
    </main>
  );
}
