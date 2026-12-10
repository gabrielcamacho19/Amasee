import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { BeanField } from '../components/CoffeeFx';
import Reveal from '../components/Reveal';
import { site, whatsappLink } from '../config/site';
import { sendContact } from '../lib/api';

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const initial: FormState = { name: '', email: '', phone: '', message: '' };
type Errors = Partial<Record<keyof FormState, string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 3) e.name = 'Escribe tu nombre (mínimo 3 letras).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Ingresa un correo válido.';
  if (f.phone.trim() && !/^[+\d][\d\s()-]{6,}$/.test(f.phone.trim())) e.phone = 'Revisa el teléfono: parece incompleto.';
  if (f.message.trim().length < 10) e.message = 'Cuéntanos un poco más (mínimo 10 caracteres).';
  return e;
}

export default function Contact() {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await sendContact({ ...form });
      setSavedId(res.id);
    } catch {
      // Respaldo local (demo sin servidor): el mensaje se confirma solo en pantalla.
      setSavedId(null);
    } finally {
      setSending(false);
      setSent(true);
    }
  };

  const inputClass = (invalid?: string) =>
    `min-h-12 w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-forest-900 shadow-card ring-2 transition placeholder:font-medium placeholder:text-cocoa-500/60 ${
      invalid ? 'ring-red-400' : 'ring-sanddark/25 focus:ring-gold'
    }`;

  const field = (label: string, key: keyof FormState, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`ct-${key}`} className="text-xs font-extrabold uppercase tracking-wider text-forest-900">{label}</label>
      <input id={`ct-${key}`} name={key} value={form[key]} onChange={set(key)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `cerr-${key}` : undefined} className={`${inputClass(errors[key])} mt-2`} {...props} />
      {errors[key] && <p id={`cerr-${key}`} role="alert" className="mt-1.5 text-xs font-bold text-red-600">{errors[key]}</p>}
    </div>
  );

  return (
    <main className="bg-bone">
      <section className="grain relative overflow-hidden bg-forest-950 pb-16 pt-40 lg:pb-20">
        <BeanField className="text-cream/15" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-gold-light">Hablemos de café</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-cream sm:text-6xl">Contacto</h1>
          <p className="mt-4 max-w-2xl text-cream/80">
            Pedidos mayoristas, regalos, dudas de molienda o simplemente saludar: escríbenos.
            Respondemos en horario laboral (ejemplo). Todos los datos de esta página son demostrativos.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-20">
        <Reveal>
          {sent ? (
            <div className="rounded-[2rem] bg-forest-900 px-6 py-14 text-center text-cream shadow-lift">
              <CheckCircle2 size={56} className="mx-auto text-gold" aria-hidden />
              <h2 className="mt-5 font-display text-3xl font-semibold">¡Mensaje listo, {form.name.split(' ')[0]}!</h2>
              <p className="mx-auto mt-3 max-w-md text-cream/80">
                {savedId !== null ? (
                  <>
                    Tu mensaje quedó guardado en el servidor (registro{' '}
                    <span className="font-bold text-gold-light">#{savedId}</span>) y te responderemos a{' '}
                    <span className="font-bold text-gold-light">{form.email}</span>.
                  </>
                ) : (
                  <>
                    En una tienda real lo recibirías en <span className="font-bold text-gold-light">{site.email}</span> y te
                    responderíamos a <span className="font-bold text-gold-light">{form.email}</span>. El servidor no estaba
                    disponible, así que esta confirmación es solo local (respaldo de demo).
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => { setForm(initial); setSent(false); setSavedId(null); }}
                className="mt-7 inline-flex min-h-12 items-center rounded-full bg-gold px-6 text-sm font-extrabold text-forest-950 shadow transition hover:bg-gold-light active:scale-95"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="rounded-[2rem] bg-cream p-6 ring-1 ring-sanddark/30 sm:p-8" aria-label="Formulario de contacto">
              <h2 className="font-display text-2xl font-semibold text-forest-900">Escríbenos</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {field('Nombre completo', 'name', { autoComplete: 'name', placeholder: 'Ej.: Ana María Torres', required: true })}
                {field('Correo electrónico', 'email', { autoComplete: 'email', inputMode: 'email', placeholder: 'nombre@correo.com', required: true })}
                <div className="sm:col-span-2">
                  {field('Teléfono / WhatsApp (opcional)', 'phone', { autoComplete: 'tel', inputMode: 'tel', placeholder: '300 123 4567' })}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ct-message" className="text-xs font-extrabold uppercase tracking-wider text-forest-900">Tu mensaje</label>
                  <textarea
                    id="ct-message"
                    name="message"
                    value={form.message}
                    onChange={set('message')}
                    rows={5}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'cerr-message' : undefined}
                    placeholder="Cuéntanos qué café buscas, para cuántas personas o qué duda tienes…"
                    className={`${inputClass(errors.message)} mt-2 resize-none`}
                  />
                  {errors.message && <p id="cerr-message" role="alert" className="mt-1.5 text-xs font-bold text-red-600">{errors.message}</p>}
                </div>
              </div>
              <button
                type="submit"
                disabled={sending}
                className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-terracotta py-3.5 text-base font-extrabold text-white shadow-soft transition hover:bg-cocoa-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
              >
                <Send size={18} aria-hidden /> {sending ? 'Enviando…' : 'Enviar mensaje'}
              </button>
              <p className="mt-3 text-center text-xs font-semibold text-cocoa-500">
                Tu mensaje se guarda en la base de datos del servidor local (demo). Sin servidor, se confirma solo en pantalla.
              </p>
            </form>
          )}
        </Reveal>

        <div className="space-y-5">
          <Reveal delay={80}>
            <aside className="rounded-3xl bg-forest-900 p-6 text-cream shadow-lift" aria-label="Datos de contacto de ejemplo">
              <h2 className="font-display text-xl font-semibold text-gold-light">Datos de ejemplo</h2>
              <ul className="mt-4 space-y-3.5 text-sm">
                <li className="flex gap-3"><MapPin size={19} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span><strong className="block">Ubicación</strong>{site.address}</span></li>
                <li className="flex gap-3"><Phone size={19} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span><strong className="block">Teléfono</strong>{site.phone}</span></li>
                <li className="flex gap-3"><Mail size={19} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span><strong className="block">Correo</strong><a href={`mailto:${site.email}`} className="hover:text-gold-light">{site.email}</a></span></li>
                <li className="flex gap-3"><Clock size={19} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span><strong className="block">Horario</strong>{site.schedule}</span></li>
              </ul>
              <div className="mt-6 grid grid-cols-3 gap-2">
                <a href={whatsappLink('Hola Amasee, quiero información sobre su café de Garzón.')} target="_blank" rel="noreferrer" className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl bg-white/10 px-2 text-[11px] font-extrabold transition hover:bg-gold hover:text-forest-950">
                  <MessageCircle size={18} aria-hidden /> WhatsApp
                </a>
                <a href={site.social.instagram} target="_blank" rel="noreferrer" className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl bg-white/10 px-2 text-[11px] font-extrabold transition hover:bg-gold hover:text-forest-950">
                  <Instagram size={18} aria-hidden /> Instagram
                </a>
                <a href={site.social.facebook} target="_blank" rel="noreferrer" className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl bg-white/10 px-2 text-[11px] font-extrabold transition hover:bg-gold hover:text-forest-950">
                  <Facebook size={18} aria-hidden /> Facebook
                </a>
              </div>
              <p className="mt-3 text-[11px] text-cream/50">Enlaces y números configurables en <code className="font-mono">src/config/site.ts</code>.</p>
            </aside>
          </Reveal>

          <Reveal delay={160}>
            <figure className="overflow-hidden rounded-3xl shadow-card ring-1 ring-sanddark/30">
              <iframe
                title="Mapa de referencia de Garzón, Huila, Colombia"
                src="https://maps.google.com/maps?q=Garz%C3%B3n%2C%20Huila%2C%20Colombia&t=&z=12&ie=UTF8&iwloc=&output=embed"
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <figcaption className="bg-cream px-5 py-3 text-xs font-bold text-cocoa-700">
                Referencia visual de Garzón, Huila. Reemplaza la dirección de ejemplo por la real de la marca en producción.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
