/**
 * ─────────────────────────────────────────────────────────────
 * CONFIGURACIÓN CENTRAL DE AMASEE
 * Cambia aquí textos, contacto, redes y reglas de envío.
 * Los valores por defecto son DATOS DE EJEMPLO (ficticios).
 * Puedes sobreescribirlos con variables VITE_* (ver .env.example).
 * ─────────────────────────────────────────────────────────────
 */
const env = (key: string, fallback: string): string =>
  (import.meta.env?.[key] as string | undefined) || fallback;

export const site = {
  brand: 'Amasee',
  tagline: 'Café de especialidad · Garzón, Huila',
  location: 'Garzón, Huila, Colombia',
  // Datos de EJEMPLO — reemplazar por datos reales de la marca
  email: env('VITE_CONTACT_EMAIL', 'hola@amasee.example'),
  phone: env('VITE_CONTACT_PHONE', '+57 300 123 4567'),
  whatsappNumber: env('VITE_WHATSAPP_NUMBER', '573001234567'),
  address: 'Calle de ejemplo 123, Garzón, Huila (dirección demostrativa)',
  schedule: 'Lunes a sábado · 8:00 a. m. – 6:00 p. m. (ejemplo)',
  social: {
    instagram: env('VITE_INSTAGRAM_URL', 'https://instagram.com/amasee.ejemplo'),
    facebook: env('VITE_FACEBOOK_URL', 'https://facebook.com/amasee.ejemplo'),
  },
};

export const shipping = {
  freeAbove: 120000, // Envío gratis desde este subtotal (COP, ejemplo)
  cost: 12000, // Costo de envío estándar (COP, ejemplo)
  taxRate: 0, // IVA incluido en los precios de esta demo
  estimatedDays: '2 a 5 días hábiles (ejemplo)',
};

export const formatCOP = (value: number): string =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);

export const whatsappLink = (message: string): string =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
