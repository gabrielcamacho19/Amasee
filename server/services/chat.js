import { config } from '../config.js';
import { productsRepo, ordersRepo } from '../db.js';

/**
 * Chatbot de Amasee.
 * Motor de reglas en español (determinista, sin costos ni claves):
 * catálogo/precios, recomendaciones por método, envíos, pagos,
 * contacto/horario y estado de pedidos por número de orden.
 * Si existe OPENAI_API_KEY, intenta primero una respuesta con IA
 * (con timeout) y cae a las reglas si algo falla.
 */

const money = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

const norm = (t) =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const QUICK = {
  catalogo: ['Recomiéndame un espresso', '¿Cuánto cuesta el Origen Garzón?', 'Envíos y costos'],
  envio: ['¿Cuánto tarda el envío?', '¿El envío es gratis?', 'Ver la tienda'],
  pedido: ['Quiero encargar café', 'Medios de pago', 'Hablar con un humano'],
};

function findProduct(message) {
  const text = norm(message);
  const products = productsRepo.list();
  // Coincidencia por nombre corto, notas o palabras clave
  let best = null;
  let bestScore = 0;
  for (const p of products) {
    let score = 0;
    const nameWords = norm(p.name).replace('amasee', '').trim().split(/\s+/);
    for (const w of nameWords) if (w.length > 3 && text.includes(w)) score += 2;
    for (const note of p.notes) if (text.includes(norm(note))) score += 2;
    if (text.includes(norm(p.id.replace(/-/g, ' ')))) score += 3;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore > 0 ? best : null;
}

function ruleReply(rawMessage) {
  const text = norm(rawMessage);
  const products = productsRepo.list();

  // Estado de pedido: AMA-2026-1234
  const orderMatch = String(rawMessage).match(/AMA-\d{4}-\d+/i);
  if (orderMatch) {
    const order = ordersRepo.byNumber(orderMatch[0]);
    if (!order) {
      return {
        intent: 'order_not_found',
        reply: `No encontré la orden ${orderMatch[0].toUpperCase()} en nuestros registros (demo). Revisa el número de tu confirmación o escríbenos por el formulario de contacto.`,
        quickReplies: QUICK.pedido,
      };
    }
    const estado =
      order.status === 'paid'
        ? 'está pagada (simulado) y en preparación'
        : order.status === 'pending_payment'
          ? 'está pendiente de pago'
          : order.status;
    return {
      intent: 'order_status',
      reply: `Tu orden ${order.number} está en estado: ${estado}. Total: ${money(order.total)} · ${order.city}. Si necesitas ayuda extra, te atendemos por el formulario de contacto.`,
      quickReplies: QUICK.pedido,
    };
  }

  if (/\b(hola|buenas|buenos dias|hey|que tal)\b/.test(text)) {
    return {
      intent: 'greeting',
      reply: '¡Hola! Soy Amaseo, el asistente de Amasee. Puedo recomendarte un café, contarte precios y envíos, o consultar el estado de tu pedido. ¿Por dónde empezamos?',
      quickReplies: QUICK.catalogo,
    };
  }

  if (text.includes('envio') || text.includes('envian') || text.includes('despacho') || text.includes('domicilio')) {
    return {
      intent: 'shipping',
      reply: `Enviamos a todo Colombia en ${'2 a 5 días hábiles'} (ejemplo). El envío cuesta ${money(config.shippingCost)} y es **gratis** en compras desde ${money(config.freeAbove)}. Despachamos en 24–48 h hábiles.`,
      quickReplies: ['¿El envío es gratis?', 'Quiero encargar café'],
    };
  }

  if (text.includes('gratis')) {
    return {
      intent: 'free_shipping',
      reply: `Sí: el envío es gratis en pedidos desde ${money(config.freeAbove)} (ejemplo de la tienda). Por debajo de ese monto cuesta ${money(config.shippingCost)}.`,
      quickReplies: QUICK.pedido,
    };
  }

  if (text.includes('pago') || text.includes('nequi') || text.includes('tarjeta') || text.includes('wompi')) {
    return {
      intent: 'payment',
      reply: 'Aceptamos Nequi, tarjeta y pago contraentrega — en esta demo el pago es simulado y no se realiza ningún cobro. En producción se conectará la pasarela configurada en el servidor (Wompi/Stripe).',
      quickReplies: QUICK.pedido,
    };
  }

  if (text.includes('humano') || text.includes('persona') || text.includes('asesor') || text.includes('telefono') || text.includes('whatsapp') || text.includes('contacto')) {
    return {
      intent: 'human',
      reply: 'Claro. Puedes escribirnos por el formulario de Contacto (queda guardado en el servidor) o a los datos de ejemplo de la página. Horario de atención: lunes a sábado, 8 a. m. a 6 p. m. (ejemplo).',
      quickReplies: ['Horario de atención', 'Quiero encargar café'],
    };
  }
  if (text.includes('horario') || text.includes('atienden')) {
    return {
      intent: 'hours',
      reply: 'Atendemos de lunes a sábado, de 8:00 a. m. a 6:00 p. m. (horario de ejemplo). Los pedidos en línea están disponibles 24/7.',
      quickReplies: QUICK.pedido,
    };
  }

  if (text.includes('molienda') || text.includes('molido') || text.includes('entero')) {
    return {
      intent: 'grind',
      reply: 'Puedes elegir grano entero (recomendado para conservar el aroma) o molido para espresso, filtrado, prensa francesa o V60. Cada producto permite elegir la molienda al comprarlo.',
      quickReplies: ['Recomiéndame un espresso', '¿Cuánto cuesta el Origen Garzón?'],
    };
  }

  if (text.includes('espresso') || text.includes('moka') || text.includes('capuchino') || text.includes('leche')) {
    const p = productsRepo.byId('espresso-huila');
    return {
      intent: 'recommend_espresso',
      reply: `Para espresso te recomiendo **${p.name}**: ${p.description} Desde ${money(p.presentations[0].price)} la bolsa de 250 g (ejemplo). Notas: ${p.notes.join(', ')}.`,
      quickReplies: ['¿Cuánto cuesta el Origen Garzón?', 'Ver la tienda'],
    };
  }

  if (text.includes('v60') || text.includes('chemex') || text.includes('filtrado') || text.includes('goteo')) {
    const p = productsRepo.byId('filtrado-suave');
    return {
      intent: 'recommend_filter',
      reply: `Para métodos de goteo te recomiendo **${p.name}**: ${p.description} Desde ${money(p.presentations[0].price)} / 250 g (ejemplo). Notas: ${p.notes.join(', ')}.`,
      quickReplies: ['¿Cuánto cuesta el Origen Garzón?', 'Envíos y costos'],
    };
  }

  if (text.includes('suave') || text.includes('ligero') || text.includes('fuerte') || text.includes('intenso') || text.includes('oscuro')) {
    const strong = text.includes('fuerte') || text.includes('intenso') || text.includes('oscuro');
    const p = productsRepo.byId(strong ? 'tueste-oscuro' : 'filtrado-suave');
    return {
      intent: 'recommend_profile',
      reply: strong
        ? `Si buscas carácter, prueba **${p.name}**: ${p.description} Desde ${money(p.presentations[0].price)} / 250 g (ejemplo).`
        : `Si prefieres algo ligero, prueba **${p.name}**: ${p.description} Desde ${money(p.presentations[0].price)} / 250 g (ejemplo).`,
      quickReplies: QUICK.catalogo,
    };
  }

  if (text.includes('regalo') || text.includes('regalar')) {
    const p = productsRepo.byId('seleccion-finca');
    return {
      intent: 'recommend_gift',
      reply: `Para regalar, nuestro microlote **${p.name}** es la opción especial: ${p.description} Presentaciones desde ${money(p.presentations[0].price)} (ejemplo).`,
      quickReplies: QUICK.pedido,
    };
  }

  const product = findProduct(rawMessage);
  if (product && (text.includes('precio') || text.includes('cuesta') || text.includes('cuanto') || text.includes('valor') || bestScoreHint(text, product))) {
    const prices = product.presentations.map((p) => `${p.label}: ${money(p.price)}`).join(' · ');
    return {
      intent: 'product_price',
      reply: `**${product.name}** — ${product.description}\nNotas: ${product.notes.join(', ')}.\nPrecios de ejemplo: ${prices}.`,
      quickReplies: ['Recomiéndame un espresso', 'Envíos y costos'],
    };
  }
  if (product) {
    return {
      intent: 'product_info',
      reply: `**${product.name}**: ${product.description} Notas de cata: ${product.notes.join(', ')}. Métodos ideales: ${product.methods.join(', ')}. Desde ${money(product.presentations[0].price)} / 250 g (ejemplo).`,
      quickReplies: ['¿Cuánto cuesta el Origen Garzón?', 'Envíos y costos'],
    };
  }

  if (text.includes('precio') || text.includes('cuesta') || text.includes('catalogo') || text.includes('cafe') || text.includes('tienda') || text.includes('encargar') || text.includes('comprar')) {
    const top = products.slice(0, 4).map((p) => `• ${p.name} — desde ${money(p.presentations[0].price)}`).join('\n');
    return {
      intent: 'catalog',
      reply: `Nuestros cafés de Garzón, Huila (precios de ejemplo):\n${top}\n\nPuedes verlos todos en la sección Productos. ¿Buscas algo para espresso, filtrado o para regalar?`,
      quickReplies: QUICK.catalogo,
    };
  }

  if (text.includes('gracias')) {
    return {
      intent: 'thanks',
      reply: '¡Con gusto! Si necesitas algo más —un café para tu método favorito o el estado de tu pedido— aquí estoy.',
      quickReplies: QUICK.pedido,
    };
  }

  return {
    intent: 'fallback',
    reply: 'Puedo ayudarte con recomendaciones de café, precios, envíos, medios de pago y el estado de tu pedido (pásame tu número de orden, ej.: AMA-2026-1234). ¿Qué necesitas?',
    quickReplies: QUICK.catalogo,
  };
}

function bestScoreHint(text, product) {
  return text.includes(norm(product.name).replace('amasee', '').trim());
}

async function aiReply(rawMessage) {
  if (!config.openai.apiKey) return null;
  const catalog = productsRepo
    .list()
    .map((p) => `${p.name} (${p.presentations[0].price} COP/250g, notas: ${p.notes.join(', ')})`)
    .join('; ');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.openai.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content:
              'Eres Amaseo, asistente de la tienda Amasee, café de especialidad de Garzón Huila (Colombia). ' +
              'Responde en español colombiano, breve y amable. Catálogo (precios ejemplo COP): ' +
              catalog +
              '. Envío gratis desde ' +
              config.freeAbove +
              ' COP. No inventes datos de contacto reales.',
          },
          { role: 'user', content: String(rawMessage).slice(0, 500) },
        ],
        max_tokens: 220,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    return reply ? { intent: 'ai', reply, quickReplies: QUICK.catalogo } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function chatReply(rawMessage) {
  const message = String(rawMessage || '').trim();
  if (!message) {
    return { intent: 'empty', reply: 'Escríbeme tu consulta y te ayudo con gusto.', quickReplies: QUICK.catalogo };
  }
  // Las consultas de pedido/precio exacto las resuelve el motor de reglas (datos reales de BD)
  const rule = ruleReply(message);
  if (['order_not_found', 'order_status', 'product_price', 'product_info', 'catalog'].includes(rule.intent)) {
    return rule;
  }
  const ai = await aiReply(message);
  return ai || rule;
}
