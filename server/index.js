import express from 'express';
import cors from 'cors';
import { config, resolvePaymentProvider, allowedOrigins } from './config.js';
import { productsRepo, ordersRepo, paymentsRepo, messagesRepo, chatRepo, subscribersRepo, closeDb } from './db.js';
import { createPaymentIntent, handleWompiWebhook, handleStripeWebhook, verifyStripeWebhook } from './services/payments.js';
import { chatReply } from './services/chat.js';

const app = express();
app.disable('x-powered-by');

// Cabeceras de seguridad básicas (equivalente ligero a helmet, sin dependencias)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ['GET', 'POST', 'PATCH'],
    allowedHeaders: ['Content-Type', 'x-admin-token'],
  }),
);

// Guarda el cuerpo crudo para verificar la firma de Stripe
app.use(
  express.json({
    limit: '100kb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  }),
);

// ── Rate limit en memoria (sencillo, por IP) ──────────────────────────────
function rateLimit(maxPerMinute, label) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = `${label}:${req.ip}`;
    const list = (hits.get(key) || []).filter((t) => now - t < 60_000);
    list.push(now);
    hits.set(key, list);
    if (list.length > maxPerMinute) {
      return res.status(429).json({ error: 'Demasiadas solicitudes. Inténtalo en un momento.' });
    }
    next();
  };
}

// ── Validadores compartidos ───────────────────────────────────────────────
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
const phoneOk = (p) => /^[+\d][\d\s()-]{6,}$/.test(String(p || '').trim());
const str = (v, max = 300) => String(v ?? '').trim().slice(0, max);

function validateCustomer(body) {
  const errors = {};
  const c = {
    name: str(body?.name, 120),
    phone: str(body?.phone, 40),
    email: str(body?.email, 160),
    address: str(body?.address, 300),
    city: str(body?.city, 120),
    department: str(body?.department, 120),
    notes: str(body?.notes, 500),
  };
  if (c.name.length < 3) errors.name = 'Escribe tu nombre completo (mínimo 3 letras).';
  if (!phoneOk(c.phone)) errors.phone = 'Ingresa un teléfono válido.';
  if (!emailOk(c.email)) errors.email = 'Ingresa un correo válido.';
  if (c.address.length < 8) errors.address = 'Ingresa tu dirección completa.';
  if (c.city.length < 2) errors.city = 'Ingresa la ciudad.';
  if (c.department.length < 2) errors.department = 'Ingresa el departamento.';
  return { customer: c, errors };
}

function priceItems(rawItems) {
  const errors = [];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { errors: ['El pedido no tiene productos.'], items: [], subtotal: 0 };
  }
  const items = [];
  let subtotal = 0;
  for (const raw of rawItems.slice(0, 50)) {
    const product = productsRepo.byId(String(raw?.productId || ''));
    if (!product) {
      errors.push(`Producto no encontrado: ${raw?.productId || '?'}`);
      continue;
    }
    const presentation = product.presentations.find((p) => p.label === String(raw?.presentation || '250 g'));
    if (!presentation) {
      errors.push(`Presentación no disponible para ${product.name}.`);
      continue;
    }
    const qty = Number.parseInt(raw?.qty, 10);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      errors.push(`Cantidad inválida para ${product.name}.`);
      continue;
    }
    const grind = str(raw?.grind || 'Grano entero', 60);
    items.push({
      productId: product.id,
      name: product.name,
      presentation: presentation.label,
      grind,
      price: presentation.price,
      qty,
    });
    subtotal += presentation.price * qty;
  }
  return { errors, items, subtotal };
}

// ── Rutas ─────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'amasee-api',
    paymentsProvider: resolvePaymentProvider(),
    aiChatEnabled: Boolean(config.openai.apiKey),
    adminTokenIsDefault: config.adminToken === 'dev-admin-token',
    time: new Date().toISOString(),
  });
});

app.get('/api/products', (_req, res) => {
  res.json({ products: productsRepo.list() });
});

app.get('/api/products/:id', (req, res) => {
  const product = productsRepo.byId(req.params.id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });
  res.json({ product });
});

// Crear orden + intento de pago (el precio lo recalcula el servidor)
app.post('/api/orders', rateLimit(20, 'orders'), async (req, res) => {
  const { customer, errors: customerErrors } = validateCustomer(req.body?.customer || req.body || {});
  const { errors: itemErrors, items, subtotal } = priceItems(req.body?.items);
  const errors = { ...customerErrors };
  if (itemErrors.length) errors.items = itemErrors;
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ error: 'Datos inválidos.', errors });
  }

  // Cupón promocional (marketing): valida en servidor y descuenta del subtotal
  const promoCode = str(req.body?.promoCode, 40).toUpperCase();
  let discount = 0;
  if (promoCode) {
    if (promoCode === config.promoCode) {
      discount = Math.round(subtotal * config.promoRate);
    } else {
      return res.status(422).json({ error: 'Código promocional no válido.', errors: { promoCode: 'Código promocional no válido.' } });
    }
  }
  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal >= config.freeAbove ? 0 : config.shippingCost;
  const total = discountedSubtotal + shipping;
  const provider = resolvePaymentProvider();

  const order = ordersRepo.create({
    customer,
    items,
    subtotal,
    discount,
    shipping,
    total,
    status: 'pending_payment',
    paymentProvider: provider,
    paymentStatus: 'pending',
  });

  let intent;
  try {
    intent = await createPaymentIntent(order);
  } catch (err) {
    ordersRepo.updatePayment(order.number, {
      status: 'payment_failed',
      paymentStatus: 'failed',
      paymentProvider: provider,
    });
    paymentsRepo.create({
      orderId: order.id,
      provider,
      amount: total,
      currency: config.currency,
      status: 'failed',
      raw: { error: err.message },
    });
    return res.status(err.status || 502).json({
      error: err.message || 'No se pudo iniciar el pago.',
      orderNumber: order.number,
    });
  }

  paymentsRepo.create({
    orderId: order.id,
    provider: intent.provider,
    providerRef: intent.reference,
    amount: total,
    currency: config.currency,
    status: intent.status,
    raw: { simulated: Boolean(intent.simulated) },
  });

  let finalOrder = order;
  if (intent.status === 'approved') {
    finalOrder = ordersRepo.updatePayment(order.number, {
      status: 'paid',
      paymentStatus: 'approved',
      paymentProvider: intent.provider,
      paymentRef: intent.reference,
    });
  }

  return res.status(201).json({
    order: {
      number: finalOrder.number,
      subtotal: finalOrder.subtotal,
      discount: finalOrder.discount || 0,
      shipping: finalOrder.shipping,
      total: finalOrder.total,
      status: finalOrder.status,
      items: finalOrder.items,
    },
    payment: {
      provider: intent.provider,
      status: intent.status,
      reference: intent.reference,
      checkoutUrl: intent.checkoutUrl || null,
      clientSecret: intent.clientSecret || null,
      simulated: Boolean(intent.simulated),
    },
  });
});

// Consulta pública de orden (requiere el correo de la compra)
app.get('/api/orders/:number', (req, res) => {
  const order = ordersRepo.byNumber(req.params.number);
  if (!order) return res.status(404).json({ error: 'Orden no encontrada.' });
  const email = String(req.query.email || '').trim().toLowerCase();
  if (email && email !== order.email.toLowerCase()) {
    return res.status(403).json({ error: 'Los datos no coinciden con la orden.' });
  }
  return res.json({
    order: {
      number: order.number,
      status: order.status,
      paymentStatus: order.payment_status,
      total: order.total,
      city: order.city,
      items: order.items,
      createdAt: order.created_at,
    },
  });
});

// Webhook del proveedor simulado (confirmación en demo)
app.post('/api/payments/webhook/mock', rateLimit(60, 'webhook'), (req, res) => {
  const number = String(req.body?.orderNumber || '');
  const order = ordersRepo.byNumber(number);
  if (!order) return res.status(404).json({ error: 'Orden no encontrada.' });
  const updated = ordersRepo.updatePayment(order.number, {
    status: 'paid',
    paymentStatus: 'approved',
    paymentProvider: 'mock',
    paymentRef: `mock-${order.number.toLowerCase()}`,
  });
  res.json({ ok: true, orderNumber: updated.number, status: updated.status });
});

// Webhook Wompi
app.post('/api/payments/webhook/wompi', rateLimit(60, 'webhook'), (req, res) => {
  const result = handleWompiWebhook(req.body);
  if (!result?.reference) return res.status(400).json({ error: 'Evento inválido.' });
  const order = ordersRepo.byNumber(result.reference);
  if (!order) return res.status(404).json({ error: 'Orden no encontrada.' });
  if (result.approved) {
    ordersRepo.updatePayment(order.number, {
      status: 'paid',
      paymentStatus: 'approved',
      paymentProvider: 'wompi',
      paymentRef: result.reference,
    });
  }
  res.json({ ok: true, verified: result.verified, approved: result.approved });
});

// Webhook Stripe
app.post('/api/payments/webhook/stripe', rateLimit(60, 'webhook'), (req, res) => {
  if (config.stripe.webhookSecret) {
    const ok = verifyStripeWebhook(req.rawBody || '', req.get('stripe-signature') || '');
    if (!ok) return res.status(401).json({ error: 'Firma inválida.' });
  }
  const result = handleStripeWebhook(req.body);
  if (!result?.reference) return res.status(400).json({ error: 'Evento inválido.' });
  const order = ordersRepo.byNumber(result.reference);
  if (order && result.approved) {
    ordersRepo.updatePayment(order.number, {
      status: 'paid',
      paymentStatus: 'approved',
      paymentProvider: 'stripe',
      paymentRef: result.reference,
    });
  }
  res.json({ ok: true, approved: result.approved });
});

// Contacto (formulario web → base de datos)
app.post('/api/contact', rateLimit(10, 'contact'), (req, res) => {
  const name = str(req.body?.name, 120);
  const email = str(req.body?.email, 160);
  const phone = str(req.body?.phone, 40);
  const message = str(req.body?.message, 2000);
  const errors = {};
  if (name.length < 3) errors.name = 'Escribe tu nombre (mínimo 3 letras).';
  if (!emailOk(email)) errors.email = 'Ingresa un correo válido.';
  if (phone && !phoneOk(phone)) errors.phone = 'Revisa el teléfono: parece incompleto.';
  if (message.length < 10) errors.message = 'Cuéntanos un poco más (mínimo 10 caracteres).';
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ error: 'Datos inválidos.', errors });
  }
  const id = messagesRepo.create({ name, email, phone, message });
  return res.status(201).json({ ok: true, id });
});

// Administración básica de mensajes (token por header x-admin-token)
function adminAuth(req, res, next) {
  const token = req.get('x-admin-token') || '';
  if (token !== config.adminToken) {
    return res.status(401).json({ error: 'No autorizado. Envía el header x-admin-token.' });
  }
  next();
}
app.get('/api/admin/messages', adminAuth, (_req, res) => {
  res.json({ messages: messagesRepo.list() });
});
app.patch('/api/admin/messages/:id/read', adminAuth, (req, res) => {
  messagesRepo.markRead(Number.parseInt(req.params.id, 10));
  res.json({ ok: true });
});

// Newsletter / Club Amasee (captación de correos para marketing)
app.post('/api/newsletter', rateLimit(10, 'newsletter'), (req, res) => {
  const email = str(req.body?.email, 160).toLowerCase();
  if (!emailOk(email)) {
    return res.status(422).json({ error: 'Ingresa un correo válido.', errors: { email: 'Ingresa un correo válido.' } });
  }
  const { id, created } = subscribersRepo.add(email);
  return res.status(created ? 201 : 200).json({
    ok: true,
    id,
    alreadySubscribed: !created,
    promoCode: config.promoCode,
    discountRate: config.promoRate,
  });
});

app.get('/api/admin/subscribers', adminAuth, (_req, res) => {
  res.json({ subscribers: subscribersRepo.list() });
});

// Chatbot
app.post('/api/chat', rateLimit(30, 'chat'), async (req, res) => {
  const message = str(req.body?.message, 500);
  const sessionId = str(req.body?.sessionId, 80) || 'anon';
  if (!message) return res.status(422).json({ error: 'Escribe un mensaje.' });
  const answer = await chatReply(message);
  chatRepo.log(sessionId, message, answer.reply, answer.intent);
  res.json({ reply: answer.reply, intent: answer.intent, quickReplies: answer.quickReplies || [] });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

// Manejo de errores
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

const server = app.listen(config.port, () => {
  console.log(`Amasee API escuchando en http://localhost:${config.port} (pagos: ${resolvePaymentProvider()})`);
});

const shutdown = () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
