import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { sendChat } from '../lib/api';

interface ChatMessage {
  role: 'bot' | 'user';
  text: string;
}

const WELCOME =
  '¡Hola! Soy Amaseo, el asistente de Amasee. Te ayudo con recomendaciones de café, precios, envíos y el estado de tu pedido. ¿Qué necesitas?';

const INITIAL_QUICK = ['Recomiéndame un espresso', '¿Cuánto cuesta el Origen Garzón?', 'Envíos y costos', 'Hablar con un humano'];

/**
 * Chatbot flotante conectado al backend (/api/chat).
 * Responde con el motor de reglas del servidor (catálogo, precios,
 * envíos, estado de pedidos) y, si el servidor no está disponible,
 * muestra un aviso honesto sin bloquear la página.
 */
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'bot', text: WELCOME }]);
  const [quick, setQuick] = useState<string[]>(INITIAL_QUICK);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sessionRef = useRef<string>('');
  if (!sessionRef.current) {
    try {
      let id = sessionStorage.getItem('amasee-chat-session');
      if (!id) {
        id = `s-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem('amasee-chat-session', id);
      }
      sessionRef.current = id;
    } catch {
      sessionRef.current = 'anon';
    }
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    try {
      const res = await sendChat(sessionRef.current, text);
      setMessages((m) => [...m, { role: 'bot', text: res.reply }]);
      if (res.quickReplies?.length) setQuick(res.quickReplies);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: 'bot',
          text: 'No pude conectar con el servidor del chat (¿está corriendo la API en el puerto 4000?). Mientras tanto, puedes explorar la tienda o escribirnos por el formulario de contacto.',
        },
      ]);
      setQuick(['Envíos y costos', 'Hablar con un humano']);
    } finally {
      setTyping(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <>
      {open && (
        <section
          aria-label="Chat de ayuda Amasee"
          className="animate-fadeUp fixed bottom-24 right-4 z-[45] flex h-[min(72vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-[1.75rem] bg-bone shadow-lift ring-1 ring-forest-900/15 sm:right-6"
        >
          <header className="flex items-center gap-3 bg-forest-950 px-5 py-4 text-cream">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gold text-forest-950">
              <Bot size={22} aria-hidden />
            </span>
            <div className="leading-tight">
              <p className="font-display text-lg font-semibold">Amaseo</p>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-cream/70">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                Asistente de Amasee · en línea
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 active:scale-95"
              aria-label="Cerrar chat"
            >
              <X size={19} aria-hidden />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/60 px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  m.role === 'user'
                    ? 'ml-auto rounded-br-md bg-forest-900 text-cream'
                    : 'rounded-bl-md bg-white text-cocoa-700 ring-1 ring-forest-900/10'
                }`}
              >
                {m.text.replace(/\*\*/g, '')}
              </div>
            ))}
            {typing && (
              <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 ring-1 ring-forest-900/10" aria-label="Amaseo está escribiendo">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="h-2 w-2 animate-bounce rounded-full bg-gold"
                    style={{ animationDelay: `${d * 160}ms` }}
                    aria-hidden
                  />
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-forest-900/10 bg-bone px-4 pb-2 pt-3">
            <div className="flex flex-wrap gap-1.5 pb-3">
              {quick.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void send(q)}
                  className="min-h-9 rounded-full bg-sand px-3 text-xs font-bold text-forest-900 ring-1 ring-sanddark/50 transition hover:bg-gold/40 active:scale-95"
                >
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex items-center gap-2 pb-2">
              <label htmlFor="chat-input" className="sr-only">Escribe tu mensaje</label>
              <input
                id="chat-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pregunta por cafés, precios, envíos…"
                className="min-h-12 flex-1 rounded-full bg-white px-4 text-sm font-semibold ring-1 ring-sanddark/40 focus:ring-gold"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-terracotta text-white shadow-soft transition hover:bg-cocoa-700 active:scale-95 disabled:opacity-50"
                aria-label="Enviar mensaje"
              >
                <Send size={19} aria-hidden />
              </button>
            </form>
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Cerrar chat de ayuda' : 'Abrir chat de ayuda'}
        className="fixed bottom-5 right-5 z-[45] grid h-14 w-14 place-items-center rounded-full bg-forest-900 text-cream shadow-lift ring-1 ring-gold/50 transition hover:bg-terracotta active:scale-95"
      >
        {open ? <X size={24} aria-hidden /> : <MessageCircle size={24} aria-hidden />}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full bg-gold ring-2 ring-bone" aria-hidden />
        )}
      </button>
    </>
  );
}
