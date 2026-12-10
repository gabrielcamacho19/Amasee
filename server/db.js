import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, 'data');
mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(join(dataDir, 'amasee.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    notes_json TEXT NOT NULL DEFAULT '[]',
    methods_json TEXT NOT NULL DEFAULT '[]',
    intensity INTEGER NOT NULL DEFAULT 3,
    presentations_json TEXT NOT NULL DEFAULT '[]',
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    department TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    items_json TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_payment',
    payment_provider TEXT NOT NULL DEFAULT '',
    payment_status TEXT NOT NULL DEFAULT '',
    payment_ref TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    provider TEXT NOT NULL,
    provider_ref TEXT NOT NULL DEFAULT '',
    amount INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'COP',
    status TEXT NOT NULL DEFAULT 'pending',
    raw_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS chat_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    user_message TEXT NOT NULL,
    bot_reply TEXT NOT NULL,
    intent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );
`);

// Migración: columna de descuento en órdenes existentes (cupones de marketing)
const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
if (!orderCols.includes('discount')) {
  db.exec('ALTER TABLE orders ADD COLUMN discount INTEGER NOT NULL DEFAULT 0');
}

// ── Semilla de productos (espejo del catálogo de la tienda) ──────────────
function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
  if (count > 0) return;
  const seed = JSON.parse(readFileSync(join(dataDir, 'products.json'), 'utf8'));
  const insert = db.prepare(
    `INSERT INTO products (id, name, description, notes_json, methods_json, intensity, presentations_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const p of seed) {
    insert.run(
      p.id,
      p.name,
      p.description,
      JSON.stringify(p.notes),
      JSON.stringify(p.methods),
      p.intensity,
      JSON.stringify(p.presentations),
    );
  }
}
seedProducts();

const parse = (row) =>
  row
    ? {
        ...row,
        notes: JSON.parse(row.notes_json),
        methods: JSON.parse(row.methods_json),
        presentations: JSON.parse(row.presentations_json),
      }
    : null;

export const productsRepo = {
  list: () =>
    db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY name').all().map(parse),
  byId: (id) => parse(db.prepare('SELECT * FROM products WHERE id = ?').get(id)),
};

const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function orderNumber() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const n = `AMA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const exists = db.prepare('SELECT 1 FROM orders WHERE number = ?').get(n);
    if (!exists) return n;
  }
  return uid('AMA');
}

export const ordersRepo = {
  create(data) {
    const id = uid('ord');
    const number = orderNumber();
    const ts = now();
    db.prepare(
      `INSERT INTO orders (id, number, customer_name, phone, email, address, city, department, notes,
        items_json, subtotal, discount, shipping, total, status, payment_provider, payment_status, payment_ref, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      number,
      data.customer.name,
      data.customer.phone,
      data.customer.email,
      data.customer.address,
      data.customer.city,
      data.customer.department,
      data.customer.notes || '',
      JSON.stringify(data.items),
      data.subtotal,
      data.discount || 0,
      data.shipping,
      data.total,
      data.status,
      data.paymentProvider || '',
      data.paymentStatus || '',
      data.paymentRef || '',
      ts,
      ts,
    );
    return ordersRepo.byNumber(number);
  },
  byNumber: (number) => {
    const row = db
      .prepare('SELECT * FROM orders WHERE number = ?')
      .get(String(number).toUpperCase());
    return row ? { ...row, items: JSON.parse(row.items_json) } : null;
  },
  updatePayment(number, { status, paymentStatus, paymentProvider, paymentRef }) {
    db.prepare(
      `UPDATE orders SET status = ?, payment_status = ?, payment_provider = COALESCE(NULLIF(?, ''), payment_provider),
       payment_ref = COALESCE(NULLIF(?, ''), payment_ref), updated_at = ? WHERE number = ?`,
    ).run(status, paymentStatus, paymentProvider || '', paymentRef || '', now(), String(number).toUpperCase());
    return ordersRepo.byNumber(number);
  },
};

export const paymentsRepo = {
  create({ orderId, provider, providerRef, amount, currency, status, raw }) {
    const id = uid('pay');
    db.prepare(
      `INSERT INTO payments (id, order_id, provider, provider_ref, amount, currency, status, raw_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, orderId, provider, providerRef || '', amount, currency, status, JSON.stringify(raw || {}), now());
    return id;
  },
};

export const messagesRepo = {
  create({ name, email, phone, message }) {
    const info = db
      .prepare('INSERT INTO messages (name, email, phone, message, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(name, email, phone || '', message, now());
    return Number(info.lastInsertRowid);
  },
  list: () => db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 200').all(),
  markRead: (id) => db.prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(id),
};

export const chatRepo = {
  log(sessionId, userMessage, botReply, intent) {
    try {
      db.prepare(
        'INSERT INTO chat_logs (session_id, user_message, bot_reply, intent, created_at) VALUES (?, ?, ?, ?, ?)',
      ).run(sessionId || 'anon', userMessage.slice(0, 500), botReply.slice(0, 2000), intent || '', now());
    } catch {
      /* el registro del chat nunca debe romper la respuesta */
    }
  },
};

export const subscribersRepo = {
  /** Devuelve { id, created } — created=false si el correo ya existía. */
  add(email) {
    const existing = db.prepare('SELECT id FROM subscribers WHERE email = ?').get(email);
    if (existing) return { id: existing.id, created: false };
    const info = db
      .prepare('INSERT INTO subscribers (email, created_at) VALUES (?, ?)')
      .run(email, now());
    return { id: Number(info.lastInsertRowid), created: true };
  },
  list: () => db.prepare('SELECT * FROM subscribers ORDER BY id DESC LIMIT 500').all(),
};

export function closeDb() {
  try {
    db.close();
  } catch {
    /* noop */
  }
}
