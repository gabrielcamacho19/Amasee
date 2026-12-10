import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { formatCOP, shipping } from '../config/site';
import { useCart } from '../context/CartContext';
import { products } from '../data/products';
import { navigate, routes } from '../lib/router';

export default function CartDrawer() {
  const { items, isOpen, setOpen, updateQty, removeItem, subtotal, count, addItem } = useCart();
  const suggestion = products.find((p) => !items.some((i) => i.productId === p.id));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const freeShipping = subtotal >= shipping.freeAbove;
  const shippingCost = items.length === 0 || freeShipping ? 0 : shipping.cost;
  const progress = Math.min(100, Math.round((subtotal / shipping.freeAbove) * 100));

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      <button
        type="button"
        aria-label="Cerrar carrito"
        className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-bone shadow-lift animate-fadeUp">
        <header className="flex items-center justify-between border-b border-sanddark/40 px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-forest-900">
            <ShoppingBag size={20} aria-hidden /> Tu carrito
            {count > 0 && <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-extrabold text-forest-950">{count}</span>}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-11 w-11 place-items-center rounded-full bg-sand text-forest-900 transition hover:bg-sanddark active:scale-95"
            aria-label="Cerrar carrito"
          >
            <X size={20} aria-hidden />
          </button>
        </header>

        {items.length > 0 && (
          <div className="border-b border-sanddark/40 bg-cream px-5 py-3">
            <p className="flex items-center gap-2 text-xs font-bold text-forest-900">
              <Truck size={15} className="text-terracotta" aria-hidden />
              {freeShipping
                ? '¡Tienes envío gratis en este pedido! (ejemplo)'
                : `Te faltan ${formatCOP(shipping.freeAbove - subtotal)} para el envío gratis`}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-sanddark/40" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso hacia envío gratis">
              <div className="h-full rounded-full bg-gradient-to-r from-gold to-terracotta transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-sand text-forest-700">
                <ShoppingBag size={34} aria-hidden />
              </span>
              <p className="mt-4 font-display text-xl font-semibold text-forest-900">Tu carrito está vacío</p>
              <p className="mt-1 max-w-[260px] text-sm text-cocoa-700">
                Todavía no hay café en tu pedido. Échale un ojo a nuestros orígenes de Garzón.
              </p>
              <button
                type="button"
                onClick={() => { setOpen(false); navigate(routes.shop); }}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream shadow-soft transition hover:bg-forest-700 active:scale-95"
              >
                Ver productos <ArrowRight size={17} aria-hidden />
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-sanddark/25">
                  <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-forest-900">{item.name}</p>
                    <p className="text-xs font-semibold text-cocoa-500">{item.presentation} · {item.grind}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full bg-cream p-1 ring-1 ring-sanddark/40">
                        <button type="button" onClick={() => updateQty(item.key, item.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full bg-white font-bold shadow-sm active:scale-90" aria-label={`Disminuir cantidad de ${item.name}`}>
                          <Minus size={14} aria-hidden />
                        </button>
                        <span className="min-w-7 text-center text-sm font-extrabold" aria-label="Cantidad">{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.key, item.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full bg-white font-bold shadow-sm active:scale-90" aria-label={`Aumentar cantidad de ${item.name}`}>
                          <Plus size={14} aria-hidden />
                        </button>
                      </div>
                      <p className="text-sm font-extrabold text-forest-900">{formatCOP(item.price * item.qty)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    className="self-start rounded-full p-2 text-terracotta transition hover:bg-red-50 active:scale-90"
                    aria-label={`Eliminar ${item.name} del carrito`}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-sanddark/40 bg-white px-5 py-4">
            {suggestion && (
              <div className="mb-4 flex items-center gap-3 rounded-2xl bg-cream p-3 ring-1 ring-sanddark/40">
                <img src={suggestion.images[0].src} alt={suggestion.images[0].alt} className="h-12 w-12 shrink-0 rounded-xl object-cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-forest-900">{suggestion.name}</p>
                  <p className="text-xs font-semibold text-cocoa-500">
                    {formatCOP(suggestion.presentations[0].price)} · 250 g (ejemplo)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      productId: suggestion.id,
                      name: suggestion.name,
                      image: suggestion.images[0].src,
                      presentation: '250 g',
                      grind: 'Grano entero',
                      price: suggestion.presentations[0].price,
                      qty: 1,
                    })
                  }
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full bg-forest-900 px-3.5 text-xs font-extrabold text-cream transition hover:bg-terracotta active:scale-95"
                  aria-label={`Agregar ${suggestion.name} al carrito`}
                >
                  <Plus size={14} aria-hidden /> Agregar
                </button>
              </div>
            )}
            <dl className="space-y-1.5 text-sm font-semibold text-cocoa-700">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Envío</dt><dd>{shippingCost === 0 ? 'Gratis' : formatCOP(shippingCost)}</dd></div>
              <div className="flex justify-between text-base font-extrabold text-forest-900"><dt>Total</dt><dd>{formatCOP(subtotal + shippingCost)}</dd></div>
              <p className="pt-1 text-[11px] font-medium text-cocoa-500">IVA incluido. Precios de ejemplo en COP.</p>
            </dl>
            <button
              type="button"
              onClick={() => { setOpen(false); navigate(routes.checkout); }}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-terracotta text-base font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-[0.98]"
            >
              Ir a pagar <ArrowRight size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-2 min-h-11 w-full rounded-full text-sm font-bold text-forest-900 transition hover:bg-cream"
            >
              Seguir comprando
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
