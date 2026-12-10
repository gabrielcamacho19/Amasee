import { Coffee, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Reveal from './Reveal';
import { SteamRiser } from './CoffeeFx';
import { site, whatsappLink } from '../config/site';
import { navigate, routes } from '../lib/router';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-cream">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-20 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-cream/15 pb-10">
            <p className="max-w-md font-display text-3xl font-medium italic leading-snug text-cream">
              “El café sabe a la tierra que lo crió. El nuestro sabe a{' '}
              <span className="text-gold-light">Garzón</span>.”
            </p>
            <div className="flex gap-2">
              <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram de Amasee (ejemplo)" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-cream/25 transition hover:bg-gold hover:text-forest-950">
                <Instagram size={19} aria-hidden />
              </a>
              <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook de Amasee (ejemplo)" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-cream/25 transition hover:bg-gold hover:text-forest-950">
                <Facebook size={19} aria-hidden />
              </a>
              <a href={whatsappLink('Hola Amasee, quiero información sobre su café.')} target="_blank" rel="noreferrer" aria-label="WhatsApp de Amasee (ejemplo)" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-cream/25 transition hover:bg-gold hover:text-forest-950">
                <MessageCircle size={18} aria-hidden />
              </a>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-12 py-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-gold-light">Explora</h3>
            <ul className="mt-5 space-y-3 font-display text-xl font-medium">
              <li><button type="button" className="u-line hover:text-gold-light" onClick={() => navigate(routes.shop)}>Tienda de café</button></li>
              <li><button type="button" className="u-line hover:text-gold-light" onClick={() => navigate(routes.story)}>Nuestra historia</button></li>
              <li><button type="button" className="u-line hover:text-gold-light" onClick={() => navigate(routes.contact)}>Contacto</button></li>
              <li><button type="button" className="u-line hover:text-gold-light" onClick={() => navigate(routes.checkout)}>Mi carrito y pago</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-gold-light">Contacto (ejemplo)</h3>
            <ul className="mt-5 space-y-3.5 text-sm text-cream/80">
              <li className="flex gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span>{site.address}</span></li>
              <li className="flex gap-2.5"><Phone size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden /><span>{site.phone}</span></li>
              <li className="flex gap-2.5"><Mail size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden /><a href={`mailto:${site.email}`} className="hover:text-gold-light">{site.email}</a></li>
            </ul>
            <p className="mt-4 text-[11px] leading-relaxed text-cream/50">
              Datos demostrativos: reemplázalos en <code className="font-mono">src/config/site.ts</code>.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-gold-light">Envíos y compras</h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/80">
              <li>Envío gratis en compras desde $120.000 COP (ejemplo).</li>
              <li>Pagos 100 % simulados en esta demo; sin cobros reales.</li>
              <li>Despacho en 24–48 h hábiles (ejemplo).</li>
              <li>Garzón, Huila — Colombia.</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-gold-light">La casa</h3>
            <p className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-cream/80">
              <Coffee size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden />
              Café de especialidad de Garzón, Huila. Origen, tueste fresco y comercio cercano con las
              familias caficultoras de nuestra tierra.
            </p>
            <p className="mt-3 text-[11px] text-cream/50">Redes sociales de ejemplo.</p>
          </div>
        </div>
      </div>

      {/* Wordmark gigante de cierre */}
      <Reveal>
        <div className="relative select-none px-4" aria-hidden>
          <SteamRiser className="absolute left-1/2 top-2 -translate-x-1/2" count={4} />
          <p className="text-center font-display text-[21vw] font-semibold leading-[0.78] tracking-tight text-cream/[0.13] lg:text-[19rem]">
            Amasee<span className="text-gold/40">.</span>
          </p>
        </div>
      </Reveal>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-cream/55 sm:px-6 md:flex-row md:text-left lg:px-10">
          <p>© {new Date().getFullYear()} Amasee · Garzón, Huila, Colombia. Proyecto demostrativo de portafolio.</p>
          <p>Precios, testimonios y datos de contacto son ejemplos ficticios.</p>
          <p className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Medios de pago aceptados en la demo: Nequi, tarjeta, Wompi y contraentrega, simulados">
            <span className="font-bold text-cream/70">Paga con</span>
            {['Nequi', 'Tarjeta', 'Wompi', 'Contraentrega'].map((m) => (
              <span key={m} className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-cream/85 ring-1 ring-cream/15">
                {m} (demo)
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
