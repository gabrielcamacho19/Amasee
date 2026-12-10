// Configuración del backend — todo por variables de entorno (ver .env.example).
// Los valores por defecto son SOLO para desarrollo local.

const int = (v, fallback) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n : fallback;
};

/** Orígenes permitidos por CORS: FRONTEND_ORIGIN (coma-separado) + dev local habitual. */
export const allowedOrigins = [
  ...(process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()).filter(Boolean),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

export const config = {
  port: int(process.env.PORT, 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  adminToken: process.env.ADMIN_TOKEN || 'dev-admin-token',
  freeAbove: int(process.env.FREE_SHIPPING_ABOVE, 120000),
  shippingCost: int(process.env.SHIPPING_COST, 12000),
  promoCode: (process.env.PROMO_CODE || 'HOLA10').toUpperCase(),
  promoRate: Math.min(0.5, Math.max(0, Number.parseFloat(process.env.PROMO_RATE || '0.1') || 0.1)),
  currency: process.env.CURRENCY || 'COP',

  // Pagos: 'mock' | 'wompi' | 'stripe' | 'auto' (auto = según claves disponibles)
  paymentProvider: (process.env.PAYMENT_PROVIDER || 'auto').toLowerCase(),
  wompi: {
    publicKey: process.env.WOMPI_PUBLIC_KEY || '',
    integritySecret: process.env.WOMPI_INTEGRITY_SECRET || '',
    eventsSecret: process.env.WOMPI_EVENTS_SECRET || '',
    redirectUrl: process.env.WOMPI_REDIRECT_URL || '',
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  // Chatbot con IA opcional (sin clave usa el motor de reglas)
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  },
};

export function resolvePaymentProvider() {
  const p = config.paymentProvider;
  if (p === 'wompi' || p === 'stripe' || p === 'mock') return p;
  if (config.wompi.publicKey && config.wompi.integritySecret) return 'wompi';
  if (config.stripe.secretKey) return 'stripe';
  return 'mock';
}
