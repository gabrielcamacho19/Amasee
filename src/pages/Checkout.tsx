import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  HandCoins,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { SteamRiser } from '../components/CoffeeFx';
import Reveal from '../components/Reveal';
import { formatCOP, shipping } from '../config/site';
import { createOrder } from '../lib/api';
import { useCart } from '../context/CartContext';
import { navigate, routes } from '../lib/router';

interface FormState {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  department: string;
  notes: string;
}

const initialForm: FormState = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  department: '',
  notes: '',
};

type Errors = Partial<Record<keyof FormState, string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 3) e.name = 'Escribe tu nombre completo (mínimo 3 letras).';
  if (!/^[+\d][\d\s()-]{6,}$/.test(f.phone.trim())) e.phone = 'Ingresa un teléfono válido. Ej.: 300 123 4567';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Ingresa un correo válido. Ej.: nombre@correo.com';
  if (f.address.trim().length < 8) e.address = 'Ingresa tu dirección completa (calle, n.º, barrio).';
  if (f.city.trim().length < 2) e.city = 'Ingresa la ciudad de entrega.';
  if (f.department.trim().length < 2) e.department = 'Ingresa el departamento.';
  return e;
}

const paymentMethods = [
  { id: 'nequi', icon: Smartphone, label: 'Nequi (simulado)', desc: 'Aprobación simulada por app' },
  { id: 'tarjeta', icon: CreditCard, label: 'Tarjeta (simulada)', desc: 'Crédito o débito, sin cobro real' },
  { id: 'contraentrega', icon: HandCoins, label: 'Pago contraentrega', desc: 'Pagas al recibir (ejemplo)' },
] as const;

export default function Checkout() {
  const { items, subtotal, updateQty, removeItem, clear } = useCart();
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [payment, setPayment] = useState<string>('nequi');
  const [order, setOrder] = useState<{
    number: string;
    total: number;
    email: string;
    checkoutUrl?: string | null;
    simulated?: boolean;
    pending?: boolean;
    localFallback?: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = subtotal - discount;
  const shippingCost =
    discountedSubtotal === 0 || discountedSubtotal >= shipping.freeAbove ? 0 : shipping.cost;
  const total = discountedSubtotal + shippingCost;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'HOLA10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Código no válido. En esta demo prueba con HOLA10.');
    }
  };

  const summary = useMemo(
    () => ({ items: items.length, distinct: new Set(items.map((i) => i.key)).size }),
    [items],
  );
  void summary;

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setSubmitting(true);
    try {
      // Orden real en el backend: el servidor recalcula precios y crea el pago.
      const res = await createOrder({
        customer: { ...form },
        items: items.map((i) => ({
          productId: i.productId,
          presentation: i.presentation,
          grind: i.grind,
          qty: i.qty,
        })),
        paymentMethod: payment,
        promoCode: promoApplied ? 'HOLA10' : undefined,
      });
      clear();
      setOrder({
        number: res.order.number,
        total: res.order.total,
        email: form.email,
        checkoutUrl: res.payment.checkoutUrl,
        simulated: res.payment.simulated,
        pending: res.payment.status !== 'approved',
      });
    } catch {
      // Respaldo local (demo sin servidor): orden simulada solo en este navegador.
      const number = `AMA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      clear();
      setOrder({ number, total, email: form.email, simulated: true, localFallback: true });
    } finally {
      setSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const inputClass = (invalid?: string) =>
    `min-h-12 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-forest-900 shadow-card ring-2 transition placeholder:font-medium placeholder:text-cocoa-500/60 ${
      invalid ? 'ring-red-400' : 'ring-sanddark/25 focus:ring-gold'
    }`;

  const field = (
    label: string,
    key: keyof FormState,
    props: React.InputHTMLAttributes<HTMLInputElement>,
    hint?: string,
  ) => (
    <div>
      <label htmlFor={`co-${key}`} className="text-xs font-extrabold uppercase tracking-wider text-forest-900">
        {label}
      </label>
      <input
        id={`co-${key}`}
        name={key}
        value={form[key]}
        onChange={set(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `err-${key}` : hint ? `hint-${key}` : undefined}
        className={`${inputClass(errors[key])} mt-2`}
        {...props}
      />
      {errors[key] && (
        <p id={`err-${key}`} role="alert" className="mt-1.5 text-xs font-bold text-red-600">{errors[key]}</p>
      )}
      {!errors[key] && hint && (
        <p id={`hint-${key}`} className="mt-1.5 text-[11px] font-semibold text-cocoa-500">{hint}</p>
      )}
    </div>
  );

  if (order) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-36 text-center sm:px-6">
        <Reveal>
          <span className="relative mx-auto grid h-24 w-24 place-items-center rounded-full bg-forest-900 text-gold shadow-lift">
            <CheckCircle2 size={52} aria-hidden />
            <SteamRiser className="absolute -top-9 left-1/2 -translate-x-1/2" count={2} />
          </span>
          <h1 className="mt-6 font-display text-4xl font-semibold text-forest-900 sm:text-5xl">
            {order.pending ? '¡Pedido creado!' : '¡Pedido confirmado!'}
          </h1>
          <p className="mx-auto mt-4 max-w-lg leading-relaxed text-cocoa-700">
            Gracias por tu compra de ejemplo. Tu orden es{' '}
            <span className="font-extrabold text-forest-900">{order.number}</span> por{' '}
            <span className="font-extrabold text-forest-900">{formatCOP(order.total)}</span>.
            En una tienda real recibirías la confirmación en{' '}
            <span className="font-extrabold text-forest-900">{order.email}</span>.
          </p>
          <div className="mx-auto mt-6 max-w-md rounded-2xl bg-cream p-4 text-sm font-semibold text-cocoa-700 ring-1 ring-sanddark/30">
            {order.checkoutUrl ? (
              <>
                <p>Tu pago está pendiente en la pasarela. Completa el checkout seguro para confirmar la orden.</p>
                <a
                  href={order.checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-12 items-center rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream transition hover:bg-terracotta active:scale-95"
                >
                  Continuar al pago seguro
                </a>
              </>
            ) : order.localFallback ? (
              <p>
                Pago simulado — no se realizó ningún cobro. El servidor no estaba disponible, así
                que esta orden quedó solo en tu navegador (modo local de respaldo).
              </p>
            ) : (
              <p>Pago simulado — no se realizó ningún cobro. Este número de orden es demostrativo.</p>
            )}
          </div>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(routes.shop)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-terracotta px-7 text-sm font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-95"
            >
              Seguir explorando cafés
            </button>
            <button
              type="button"
              onClick={() => navigate(routes.home)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-sm font-extrabold text-forest-900 ring-1 ring-sanddark/40 transition hover:bg-cream active:scale-95"
            >
              Ir al inicio
            </button>
          </div>
        </Reveal>
      </main>
    );
  }

  return (
    <main className="bg-bone">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <button
          type="button"
          onClick={() => navigate(routes.shop)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-extrabold text-forest-900 transition hover:bg-cream"
        >
          <ArrowLeft size={17} aria-hidden /> Seguir comprando
        </button>
        <h1 className="mt-3 font-display text-4xl font-semibold text-forest-900 sm:text-5xl">Finalizar tu pedido</h1>
        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-cocoa-700">
          <ShieldCheck size={17} className="text-forest-700" aria-hidden />
          Checkout demostrativo: el pago se simula y nunca se procesa un cobro real.
        </p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-[2rem] bg-cream px-6 py-16 text-center ring-1 ring-sanddark/30">
            <h2 className="font-display text-2xl font-semibold text-forest-900">Tu carrito está vacío</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-cocoa-700">
              Agrega un café desde la tienda para poder finalizar tu pedido de ejemplo.
            </p>
            <button
              type="button"
              onClick={() => navigate(routes.shop)}
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-forest-900 px-6 text-sm font-extrabold text-cream shadow-soft transition hover:bg-forest-700 active:scale-95"
            >
              Ver productos
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-10 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div className="space-y-6">
              <section className="rounded-3xl bg-cream p-5 ring-1 ring-sanddark/30 sm:p-7" aria-labelledby="datos-title">
                <h2 id="datos-title" className="font-display text-2xl font-semibold text-forest-900">Tus datos y entrega</h2>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {field('Nombre completo', 'name', { autoComplete: 'name', placeholder: 'Ej.: Ana María Torres', required: true })}
                  {field('Teléfono / WhatsApp', 'phone', { autoComplete: 'tel', inputMode: 'tel', placeholder: '300 123 4567', required: true })}
                  {field('Correo electrónico', 'email', { autoComplete: 'email', inputMode: 'email', placeholder: 'nombre@correo.com', required: true })}
                  {field('Ciudad', 'city', { autoComplete: 'address-level2', placeholder: 'Ej.: Bogotá', required: true })}
                  {field('Departamento', 'department', { autoComplete: 'address-level1', placeholder: 'Ej.: Cundinamarca', required: true })}
                  <div className="sm:col-span-2">
                    {field('Dirección completa', 'address', { autoComplete: 'street-address', placeholder: 'Carrera 10 n.º 20-30, apto 402, barrio Centro', required: true })}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="co-notes" className="text-xs font-extrabold uppercase tracking-wider text-forest-900">
                      Notas del pedido <span className="normal-case font-bold text-cocoa-500">(opcional)</span>
                    </label>
                    <textarea
                      id="co-notes"
                      name="notes"
                      value={form.notes}
                      onChange={set('notes')}
                      rows={3}
                      placeholder="Ej.: Entregar en portería, timbrar dos veces, dejar con seguridad…"
                      className={`${inputClass()} mt-2 resize-none`}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-3xl bg-cream p-5 ring-1 ring-sanddark/30 sm:p-7" aria-labelledby="pago-title">
                <h2 id="pago-title" className="font-display text-2xl font-semibold text-forest-900">Método de pago <span className="font-sans text-sm font-bold text-terracotta">(simulado)</span></h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Método de pago simulado">
                  {paymentMethods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={payment === m.id}
                      onClick={() => setPayment(m.id)}
                      className={`min-h-24 rounded-2xl p-4 text-left ring-2 transition active:scale-[0.98] ${
                        payment === m.id ? 'bg-forest-900 text-cream ring-forest-900' : 'bg-white text-forest-900 ring-sanddark/30 hover:ring-gold'
                      }`}
                    >
                      <m.icon size={24} className={payment === m.id ? 'text-gold-light' : 'text-terracotta'} aria-hidden />
                      <span className="mt-2 block text-sm font-extrabold">{m.label}</span>
                      <span className={`block text-xs font-semibold ${payment === m.id ? 'text-cream/70' : 'text-cocoa-500'}`}>{m.desc}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-xs leading-relaxed text-cocoa-700 ring-1 ring-sanddark/25">
                  Integración preparada para el futuro: aquí conectarás la pasarela real
                  (Wompi, Mercado Pago, Bold, entre otras). Hoy todo el flujo es local y demostrativo.
                </p>
              </section>
            </div>

            <aside className="rounded-3xl bg-forest-900 p-5 text-cream shadow-lift sm:p-7 lg:sticky lg:top-24" aria-label="Resumen del pedido">
              <h2 className="font-display text-2xl font-semibold">Resumen</h2>
              <ul className="mt-5 space-y-4">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-3 rounded-2xl bg-white/[0.07] p-3 ring-1 ring-white/10">
                    <img src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold">{item.name}</p>
                      <p className="text-xs font-semibold text-cream/60">{item.presentation} · {item.grind}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
                          <button type="button" onClick={() => updateQty(item.key, item.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/20 active:scale-90" aria-label={`Disminuir ${item.name}`}>
                            <Minus size={14} aria-hidden />
                          </button>
                          <span className="min-w-6 text-center text-sm font-extrabold">{item.qty}</span>
                          <button type="button" onClick={() => updateQty(item.key, item.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/20 active:scale-90" aria-label={`Aumentar ${item.name}`}>
                            <Plus size={14} aria-hidden />
                          </button>
                        </div>
                        <p className="text-sm font-extrabold">{formatCOP(item.price * item.qty)}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeItem(item.key)} className="self-start rounded-full p-1.5 text-red-300 transition hover:bg-white/10 active:scale-90" aria-label={`Eliminar ${item.name}`}>
                      <Trash2 size={17} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Cupón promocional (marketing) */}
              <div className="mt-6 border-t border-white/15 pt-5">
                {promoApplied ? (
                  <p className="flex items-center justify-between rounded-2xl bg-gold/15 px-4 py-3 text-sm font-bold text-gold-light ring-1 ring-gold/40">
                    <span>Código HOLA10 aplicado (−10%)</span>
                    <button
                      type="button"
                      onClick={() => { setPromoApplied(false); setPromoInput(''); }}
                      className="min-h-9 rounded-full px-2 text-xs font-extrabold underline underline-offset-2 hover:text-cream"
                    >
                      Quitar
                    </button>
                  </p>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <label htmlFor="co-promo" className="sr-only">Código promocional</label>
                      <input
                        id="co-promo"
                        value={promoInput}
                        onChange={(e) => { setPromoInput(e.target.value); setPromoError(''); }}
                        placeholder="Código promocional (ej.: HOLA10)"
                        className="min-h-12 min-w-0 flex-1 rounded-full bg-white/10 px-4 text-sm font-semibold uppercase text-cream ring-1 ring-white/20 placeholder:normal-case placeholder:text-cream/40 focus:ring-gold"
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        className="min-h-12 shrink-0 rounded-full bg-gold px-4 text-sm font-extrabold text-forest-950 transition hover:bg-gold-light active:scale-95"
                      >
                        Aplicar
                      </button>
                    </div>
                    {promoError && (
                      <p role="alert" className="mt-2 text-xs font-bold text-red-300">{promoError}</p>
                    )}
                  </>
                )}
              </div>

              <dl className="mt-5 space-y-2 border-t border-white/15 pt-5 text-sm font-semibold text-cream/80">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div>
                {discount > 0 && (
                  <div className="flex justify-between text-gold-light">
                    <dt>Descuento HOLA10 (−10%)</dt>
                    <dd>−{formatCOP(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between"><dt>Envío</dt><dd>{shippingCost === 0 ? 'Gratis' : formatCOP(shippingCost)}</dd></div>
                <div className="flex justify-between"><dt>Impuestos</dt><dd>Incluidos</dd></div>
                <div className="flex justify-between pt-1 text-lg font-extrabold text-cream"><dt>Total (ejemplo)</dt><dd>{formatCOP(total)}</dd></div>
              </dl>
              <p className="mt-1 text-[11px] text-cream/50">
                {discountedSubtotal >= shipping.freeAbove
                  ? 'Tienes envío gratis en este pedido.'
                  : `Te faltan ${formatCOP(shipping.freeAbove - discountedSubtotal)} para envío gratis.`}
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-gold text-base font-extrabold text-forest-950 shadow-lift transition hover:bg-gold-light active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? 'Procesando pago simulado…' : `Confirmar pedido · ${formatCOP(total)}`}
              </button>
              <p className="mt-3 text-center text-[11px] text-cream/50">Sin cobros reales · Datos demostrativos</p>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
