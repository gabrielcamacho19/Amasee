import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { config, resolvePaymentProvider } from '../config.js';

/**
 * Capa de pasarelas de pago.
 * - mock:   sandbox local sin cobros (aprobación simulada inmediata).
 * - wompi:  genera la URL de checkout de Wompi con firma de integridad
 *           y procesa webhooks (verificación de checksum).
 * - stripe: crea un PaymentIntent por REST (sin SDK) y devuelve
 *           client_secret para confirmar desde el frontend.
 */

const sha256 = (text) => createHash('sha256').update(String(text)).digest('hex');

export function providerMode() {
  return resolvePaymentProvider();
}

/**
 * Crea un intento de pago para la orden.
 * Devuelve { provider, status, reference, checkoutUrl?, clientSecret? }
 */
export async function createPaymentIntent(order) {
  const provider = resolvePaymentProvider();
  const amount = order.total;

  if (provider === 'wompi') {
    if (!config.wompi.publicKey || !config.wompi.integritySecret) {
      const err = new Error('Wompi no está configurado (WOMPI_PUBLIC_KEY / WOMPI_INTEGRITY_SECRET).');
      err.status = 501;
      throw err;
    }
    const reference = order.number;
    const amountInCents = amount * 100;
    const signature = sha256(`${reference}${amountInCents}${config.currency}${config.wompi.integritySecret}`);
    const params = new URLSearchParams({
      'public-key': config.wompi.publicKey,
      currency: config.currency,
      'amount-in-cents': String(amountInCents),
      reference,
      'signature:integrity': signature,
    });
    if (config.wompi.redirectUrl) params.set('redirect-url', config.wompi.redirectUrl);
    return {
      provider: 'wompi',
      status: 'pending',
      reference,
      checkoutUrl: `https://checkout.wompi.co/p/?${params.toString()}`,
    };
  }

  if (provider === 'stripe') {
    if (!config.stripe.secretKey) {
      const err = new Error('Stripe no está configurado (STRIPE_SECRET_KEY).');
      err.status = 501;
      throw err;
    }
    const body = new URLSearchParams({
      amount: String(amount * 100),
      currency: config.currency.toLowerCase(),
      'metadata[order_number]': order.number,
      'automatic_payment_methods[enabled]': 'true',
    });
    const res = await fetch('https://api.stripe.com/v1/payment_intents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.stripe.secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(`Stripe rechazó la solicitud: ${data?.error?.message || res.status}`);
      err.status = 502;
      throw err;
    }
    return {
      provider: 'stripe',
      status: 'requires_confirmation',
      reference: data.id,
      clientSecret: data.client_secret,
    };
  }

  // mock (sandbox por defecto en desarrollo)
  return {
    provider: 'mock',
    status: 'approved',
    reference: `mock-${order.number.toLowerCase()}`,
    simulated: true,
  };
}

// ── Webhooks ──────────────────────────────────────────────────────────────

function getNested(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && typeof acc === 'object' ? acc[key] : undefined), obj);
}

/** Verifica el webhook de Wompi y devuelve { reference, approved } */
export function handleWompiWebhook(body) {
  const transaction = body?.data?.transaction;
  const signature = body?.signature;
  if (!transaction || !signature) return null;

  let verified = false;
  if (config.wompi.eventsSecret && Array.isArray(signature.properties)) {
    const concat = signature.properties.map((p) => getNested(body.data, p) ?? '').join('');
    const expected = sha256(`${concat}${body.timestamp ?? ''}${config.wompi.eventsSecret}`);
    verified = expected.toLowerCase() === String(signature.checksum || '').toLowerCase();
  }
  const approved = transaction.status === 'APPROVED' && verified !== false;
  return { reference: transaction.reference, approved, verified };
}

/** Verifica la firma de Stripe (header stripe-signature, HMAC-SHA256). */
export function verifyStripeWebhook(rawBody, signatureHeader) {
  const secret = config.stripe.webhookSecret;
  if (!secret || !signatureHeader) return false;
  try {
    const parts = Object.fromEntries(
      signatureHeader.split(',').map((kv) => {
        const idx = kv.indexOf('=');
        return [kv.slice(0, idx), kv.slice(idx + 1)];
      }),
    );
    if (!parts.t || !parts.v1) return false;
    const expected = createHmac('sha256', secret).update(`${parts.t}.${rawBody}`).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(parts.v1);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** Procesa el evento de Stripe y devuelve { reference, approved } */
export function handleStripeWebhook(body) {
  const obj = body?.data?.object;
  if (!obj) return null;
  const approved = body.type === 'payment_intent.succeeded';
  return { reference: obj.metadata?.order_number || obj.id, approved };
}
