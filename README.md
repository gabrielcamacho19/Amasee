# Amasee — Café de especialidad de Garzón, Huila

> **Proyecto demostrativo de portafolio.** Todos los precios, testimonios, datos de contacto,
> certificaciones y cifras son **ficticios / de ejemplo** y están claramente marcados en la web.
> No se procesan pagos ni envíos reales.

Tienda en línea premium para una marca de café de Garzón, Huila (Colombia): catálogo con filtros,
ficha de producto con precio dinámico por presentación y molienda, carrito persistente en
`localStorage`, checkout con validación y pago simulado, historia de marca y página de contacto.

<div align="center">

[![Deploy](https://github.com/gabrielcamacho19/Amasee/actions/workflows/pages.yml/badge.svg)](https://github.com/gabrielcamacho19/Amasee/actions/workflows/pages.yml)
![React](https://img.shields.io/badge/React_18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-5FA04E?logo=nodedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

**🌐 Sitio en vivo: [https://amasee.is-cool.dev](https://amasee.is-cool.dev)** ·
Respaldo: [gabrielcamacho19.github.io/Amasee](https://gabrielcamacho19.github.io/Amasee/) ·
📄 Contexto completo del proyecto: [CONTEXTO.md](./CONTEXTO.md)

</div>

## ✨ Qué incluye

| Ruta (hash) | Sección |
|---|---|
| `#/` | Inicio editorial: hero con reveal por líneas, marquesina, destacados, quiz «Encuentra tu café», **ritual fotorrealista del vertido (canvas + GSAP)**, proceso N.º 03 con línea de tiempo oscura, historia con contadores, testimonios, pack + Club Amasee, FAQ y CTA final |
| `#/tienda` | Catálogo: buscador, filtros por método, intensidad, presentación y precio máximo, ordenamiento (destacados, precio, novedades, más vendidos) y estado vacío |
| `#/producto/:id` | Ficha: galería de 3 imágenes, notas de cata, origen/altitud/variedad/proceso (ejemplo), presentaciones 250 g / 500 g / 1 kg, molienda, cantidad, precio dinámico, relacionados, envío/devoluciones/conservación |
| `#/historia` | Nuestra historia: narrativa de Garzón, valores, línea de tiempo y galería con hover |
| `#/contacto` | Contacto validado, mapa de referencia de Garzón y botones WhatsApp / Instagram / Facebook (ejemplo) |
| `#/checkout` | Carrito editable conectado al backend: precio recalculado en servidor, cupón **HOLA10 (−10%)**, envío gratis desde $120.000 (ejemplo), pago mock/Wompi/Stripe y confirmación con orden real de la BD |

Funcionalidades transversales: carrito lateral con barra de progreso a envío gratis, persistencia
en `localStorage`, menú móvil a pantalla completa, animaciones de café en toda la página
(vapor, granos flotantes, divisores de chorro y efectos siempre activos), navegación por teclado, foco visible, HTML semántico, imágenes con
`alt` y `loading="lazy"`, diseño 100 % responsive mobile-first y SEO (meta tags, Open Graph,
favicon, `robots.txt`, `sitemap.xml` y título dinámico por ruta).

## 🧱 Stack técnico

- **React 18 + TypeScript + Vite 6** — SPA rápida. Las rutas son por *hash* (`#/tienda`…),
  así funciona en cualquier hosting estático sin rewrites y es ideal para una demo.
- **Tailwind CSS 3** — sistema de diseño con la paleta de la marca (verde bosque, crema, arena,
  cocoa, dorado y terracota) y tipografías **Fraunces** (display serif) + **Manrope** (sans).
- **Lucide React** — iconos.
- **Context API** (`src/context/CartContext.tsx`) para el estado global del carrito.
- **Backend Node + Express + SQLite** (`server/`, sin dependencias nativas): órdenes con precios
  recalculados, pagos mock/Wompi/Stripe, contacto persistente, newsletter y chatbot. Ver § Backend.
- **GSAP + ScrollTrigger + Lenis** — ritual fotorrealista por fotogramas en canvas, parallax y scroll suave.
- Fotografías de **Unsplash** (URLs directas con parámetros `?auto=format&fit=crop&w=…&q=80`) y
  secuencia de video real en `public/ritual/` (fuente: Pexels 11412552, libre).

> ¿Por qué Vite + API separada en vez de Next.js? El front demo se despliega gratis como estático
> (GitHub Pages con dominio propio) y el backend va en Docker a cualquier nube; la arquitectura por
> componentes/datos/contexto deja la migración a SSR directa si el proyecto crece.

## 🚀 Cómo ejecutar

Requisitos: **Node.js 18+** y npm.

```bash
# 1. Instalar dependencias
npm install

# 2. Desarrollo solo front (http://localhost:5173)
npm run dev

# 2b. Front + API a la vez — recomendado (front :5173 · API :4000)
npm run dev:full

# 2c. Solo el backend con Docker (SQLite en volumen persistente)
docker compose up -d --build

# 3. Compilación de producción (verifica tipos + genera dist/)
npm run build

# 4. Vista previa de la versión compilada
npm run preview
```

> En Windows, si PowerShell bloquea `npm.ps1`, usa `npm.cmd` (ej.: `npm.cmd run dev`).

## 🎨 Cómo personalizar (todo centralizado)

| Quiero cambiar… | Archivo |
|---|---|
| Productos, precios, notas, fotos, intensidad, métodos | `src/data/products.ts` — edita el arreglo `products` (8 cafés de ejemplo incluidos) |
| Nombre, teléfono, correo, dirección, WhatsApp, redes, umbral de envío gratis | `src/config/site.ts` (o variables de entorno, ver abajo) |
| Colores y tipografías | `tailwind.config.js` (sección `theme.extend.colors` / `fontFamily`) |
| Textos de la portada, beneficios, FAQ y testimonios | `src/pages/Home.tsx` |
| Historia, valores y línea de tiempo | `src/pages/Story.tsx` |
| Título y descripciones SEO | `index.html` (head) y `src/App.tsx` (título por ruta) |
| Logo / favicon | `public/favicon.svg` y el icono `Coffee` en `src/components/Navbar.tsx` / `Footer.tsx` |

### Variables de entorno (opcionales)

Copia `.env.example` a `.env` y ajusta si quieres sobreescribir los datos de ejemplo:

```bash
VITE_WHATSAPP_NUMBER=573001234567
VITE_CONTACT_EMAIL=hola@amasee.example
VITE_CONTACT_PHONE=+57 300 123 4567
VITE_INSTAGRAM_URL=https://instagram.com/amasee.ejemplo
VITE_FACEBOOK_URL=https://facebook.com/amasee.ejemplo
```

## 🖼️ Reemplazar las fotos de ejemplo por fotos reales de Amasee

Las imágenes actuales son de Unsplash y representan café colombiano (granos, barista, filtrado,
cafetería y paisajes de montaña). Para producción:

1. Sube las fotos reales a una carpeta `public/img/` del proyecto (o a un CDN) **optimizadas**
   (ideal: WebP/AVIF, máx. ~1600 px en el lado mayor, <200 KB por foto).
2. En `src/data/products.ts`, reemplaza cada `src` de `images[]` manteniendo el `alt` descriptivo.
3. Actualiza hero e historia en `src/pages/Home.tsx` y `src/pages/Story.tsx`.
4. Si una foto aún no existe, usa como marcador una imagen con el nombre «Amasee» y la nota
   «reemplazar por fotografía real de la marca» (nunca dejes un placeholder sin estilo).

## ☁️ Despliegue

### GitHub Pages + dominio propio (el despliegue actual)
El front se publica con GitHub Actions (`.github/workflows/pages.yml`: build de Vite al hacer push a
`main` y despliegue a Pages; el clonado es manual en SHA-256 porque `actions/checkout` aún no soporta
ese formato de hash). Dominio personalizado: **`amasee.is-cool.dev`** (CNAME → `gabrielcamacho19.github.io`,
registrado en https://dash.is-pro.dev con proxy desactivado; HTTPS forzado desde el certificado de GitHub).
La URL de respaldo sin dominio es https://gabrielcamacho19.github.io/Amasee/

### Vercel

1. Sube el repo a GitHub.
2. En [vercel.com](https://vercel.com) → *New Project* → importa el repo.
3. Framework: **Vite** · Build command: `npm run build` · Output: `dist`.
4. (Opcional) Agrega las variables `VITE_*` en *Settings → Environment Variables*.

### Netlify

1. Arrastra la carpeta o conecta el repo en [netlify.com](https://netlify.com).
2. Build command: `npm run build` · Publish directory: `dist`.
3. Sin rewrites extra: las rutas por hash funcionan tal cual.

## 📁 Estructura del proyecto

```
amasee-cafe-garzon/
├─ index.html                  # SEO, Open Graph + JSON-LD, fuentes (Fraunces + Manrope)
├─ CONTEXTO.md                 # documento integral del proyecto (contexto para revisión/continuar)
├─ Dockerfile · docker-compose.yml · render.yaml   # despliegue del backend (API + SQLite en volumen)
├─ .github/workflows/pages.yml # despliegue automático a GitHub Pages en cada push a main
├─ public/
│  ├─ favicon.svg · robots.txt · sitemap.xml
│  └─ ritual/                  # vertido.mp4 · poster.jpg · poster-full.jpg · frames/*.webp (63)
├─ server/                     # API Express + SQLite
│  ├─ index.js                # rutas: productos, órdenes, pagos/webhooks, contacto, newsletter, chat
│  ├─ db.js                   # esquema SQLite (node:sqlite) + semilla de productos
│  ├─ config.js               # entorno: puerto, CORS, pagos, IA, cupón HOLA10
│  ├─ services/payments.js    # mock / Wompi (checkout+webhook) / Stripe (REST+HMAC)
│  ├─ services/chat.js        # chatbot Amaseo (reglas + IA opcional)
│  └─ data/products.json      # espejo del catálogo para el servidor
├─ scripts/dev-full.mjs        # levanta front + API juntos sin dependencias extra
└─ src/
   ├─ config/site.ts           # ← configuración central (contacto, envíos, formato COP)
   ├─ data/products.ts         # ← catálogo editable (8 productos de ejemplo) + ratings
   ├─ context/CartContext.tsx  # carrito global + persistencia en localStorage
   ├─ lib/                     # router por hash · api.ts (cliente) · motion.ts · scroll.ts (Lenis)
   ├─ components/              # Navbar · Footer · CartDrawer · ChatWidget · ProductCard ·
   │                           # FlavorQuiz · RealisticRitual · CoffeeFx (vapor/granos) · Reveal …
   ├─ pages/                   # Home · Shop · ProductDetail · Story · Contact · Checkout
   └─ App.tsx / main.tsx / index.css
```

## 🎬 Animaciones premium (GSAP + Lenis)

### Librerías y por qué

| Librería | Uso | Por qué |
|---|---|---|
| **GSAP + ScrollTrigger** | Ritual del café anclado, parallax, línea del proceso, reveal de titulares e imagen del hero | Scrub preciso y suave vinculado al scroll con `pin` maduro; en el ritual dibuja fotogramas WebP en canvas según el progreso. |
| **Lenis** | Scroll suave con inercia en toda la web | Scroll nativo suavizado (no transforma el body), compatible con el pin de ScrollTrigger y con `prefers-reduced-motion` (se omite si el usuario lo pide). |

GSAP se carga **solo en las páginas que lo usan**: las rutas son `React.lazy` y el ritual usa
`React.lazy` dentro de Home, así que el chunk de GSAP (~46 kB gzip) no viaja a la tienda ni al checkout.

### El ritual del café (`src/components/RealisticRitual.tsx`)

Experiencia cinematográfica y **fotorrealista**: una secuencia de **63 fotogramas WebP**
(`public/ritual/frames/`, extraídos del clip `public/ritual/vertido.mp4`) se dibuja en un
`<canvas>` según el progreso del scroll (precarga progresiva al acercarse la sección; en móvil
se usa 1 de cada 2 fotogramas). Una sola línea de tiempo GSAP fija la sección **2800 px** y
sincroniza todo en 5 capítulos — *01 El origen → 02 La cosecha → 03 El tueste → 04 El vertido →
05 La taza* — con textos que entran/salen en los puntos de progreso ≈0.05 / 0.22 / 0.45 / 0.68 / 0.88,
riel vertical con indicador dorado, contador «01 / 05», etiquetas flotantes del tueste, zoom de
cámara acumulativo leve (×1.16 hacia la taza), viñeta y grano de película muy sutiles, y fondo que
transita crema → arena → **verde profundo** para el cierre con CTA. Al subir, todo se revierte.

Con `prefers-reduced-motion` (o si fallan los fotogramas) se muestra una **fotografía estática**
de la taza llena con los 5 capítulos legibles en lista, sin pin ni canvas.

### Archivos de animación

```
src/lib/motion.ts          # tokens de movimiento + hook usePrefersReducedMotion
src/lib/scroll.ts          # instancia única de Lenis + scrollToTarget/scrollToTopImmediate
src/components/RealisticRitual.tsx # ritual fotorrealista: canvas + GSAP (lazy)
public/ritual/            # vertido.mp4 (fuente) · poster.jpg · poster-full.jpg · frames/*.webp
src/components/Preloader.tsx    # carga inicial: logo por letras con máscara + línea dorada
src/components/RouteVeil.tsx    # velo de transición entre rutas
src/components/CursorFollower.tsx # anillo de cursor (solo escritorio, puntero fino)
src/components/FlyLayer.tsx     # el producto "vuela" al carrito (Web Animations API)
src/components/CountUp.tsx      # contadores animados (altitud, orígenes…)
```

Además: marquesina de testimonios pausable, parallax leve en hero/historia, línea del proceso e
historial que se dibujan con el scroll, menú móvil a pantalla completa con enlaces escalonados y
rebote del contador del carrito al aterrizar el producto.

### Reemplazar el ritual por foto/video real de Amasee

1. **Graba el vertido real de Amasee** (plano fijo, 6–10 s: taza vacía → vertido → taza llena con
   vapor; luz cálida y mesa de madera ayudan a la continuidad con la página).
2. **Extrae la secuencia** con FFmpeg (ajústalo a tu clip):
   ```bash
   ffmpeg -i tu-video.mp4 -t 10.5 -vf "fps=6,scale=960:540" -c:v libwebp -quality 80 public/ritual/frames/frame-%03d.webp
   ffmpeg -i tu-video.mp4 -frames:v 1 -vf "scale=1280:-1" -q:v 3 public/ritual/poster.jpg
   ```
   Reemplaza también `poster-full.jpg` (último fotograma) y, si cambia la duración, ajusta
   `FRAME_COUNT` en `RealisticRitual.tsx`.
3. **Ajusta la narración:** la duración del recorrido es `end: '+=2800'` y los puntos de aparición
   de los capítulos están en los tweens `.ritual-stage-*` de la línea de tiempo (~0.05/0.22/0.45/0.68/0.88);
   los textos viven en el arreglo `chapters` al inicio del componente.
4. **Foto estática:** `poster-full.jpg` es el fallback (movimiento reducido / error de carga);
   cámbiala por la mejor foto real de la taza servida.

### Desactivar o simplificar en dispositivos de bajos recursos

- **Automático:** con `prefers-reduced-motion` ya se desactivan Lenis, el pin del ritual, el preloader,
  el cursor y las marquesinas (CSS en `src/index.css`).
- **En la web:** el botón **«Efectos»** de la navbar fuerza el movimiento completo aunque el sistema pida reducido (y viceversa); se guarda en `localStorage` (`amasee-motion-pref`) y prevalece sobre `prefers-reduced-motion`.
- **Manual:** en `src/App.tsx` elimina el efecto de Lenis y/o los componentes `<CursorFollower />` y
  `<RouteVeil />`; en `src/pages/Home.tsx` sustituye el `lazy(() => import('../components/RealisticRitual'))`
  por el fallback estático. GSAP dejará de descargarse por completo en ese caso.
- **Intermedio:** reduce el recorrido del pin (`end: '+=2800'` en `RealisticRitual.tsx`) o quita el parallax
  del hero/historia (bloques `gsap.to('.hero-img'…)` y `'.story-parallax'` en `Home.tsx`).

## 🖥️ Backend (API + pagos + contacto + chatbot)

Backend en **Node + Express + SQLite** (sin dependencias nativas: usa `node:sqlite`), dentro del mismo repo:

```bash
npm run dev:full   # front (5173) + API (4000) juntos — recomendado
npm run dev:api    # solo la API, con watch
npm run start:api  # solo la API (producción local)
```

| Endpoint | Qué hace |
|---|---|
| `GET /api/health` | Estado, proveedor de pagos activo, IA del chat |
| `GET /api/products` · `/api/products/:id` | Catálogo servido desde la BD (semilla: `server/data/products.json`) |
| `POST /api/orders` | Crea la orden **recalculando precios en el servidor** + intento de pago |
| `GET /api/orders/:number?email=` | Consulta de orden (requiere el correo de la compra) |
| `POST /api/contact` | Guarda el mensaje del formulario en la BD |
| `GET /api/admin/messages` · `PATCH /api/admin/messages/:id/read` | Bandeja admin (header `x-admin-token: $ADMIN_TOKEN`) |
| `POST /api/payments/webhook/mock|wompi|stripe` | Confirmación de pagos (Stripe con verificación de firma HMAC) |
| `POST /api/chat` | Chatbot “Amaseo”: recomendaciones, precios, envíos, pagos y estado de pedidos |

**Pagos (`PAYMENT_PROVIDER=auto|mock|wompi|stripe`):** por defecto **mock** (simulado, sin cobros).
Con `WOMPI_PUBLIC_KEY` + `WOMPI_INTEGRITY_SECRET` genera la URL de checkout de Wompi con firma de
integridad y procesa su webhook; con `STRIPE_SECRET_KEY` crea un PaymentIntent por REST y devuelve
`clientSecret`. El frontend abre el `checkoutUrl` cuando la pasarela responde pendiente.

**Chatbot:** motor de reglas en español (determinista) sobre el catálogo y las órdenes reales de la BD;
si configuras `OPENAI_API_KEY` intenta primero una respuesta con IA (`OPENAI_MODEL`, timeout 8 s) y cae
a las reglas si falla. El widget vive en `src/components/ChatWidget.tsx` y conserva la sesión en `sessionStorage`.

**Marketing integrado:** barra de anuncios rotativa, quiz «Encuentra tu café», pack trilogía con
cuenta regresiva, Club Amasee con captura real de correos (`POST /api/newsletter`, deduplicada) y
cupón **HOLA10 = −10%** validado en el servidor al crear la orden (también en el checkout del front).
Ratings, reseñas, precios y descripciones de oferta son **ejemplos** etiquetados en la propia web.

Datos: SQLite en `server/data/amasee.db` (gitignorado; se crea solo al arrancar). Seguridad básica:
CORS por lista de orígenes, rate-limit por IP en endpoints sensibles, límite de JSON 100 kB y cabeceras
`nosniff`/frame-deny. Variables completas en `.env.example`. **Ojo:** `server/data/products.json` es un
espejo del catálogo del front (`src/data/products.ts`); si cambias precios/productos, actualiza ambos.

### Despliegue del backend en la nube (Docker)

El API está empaquetado para correr en cualquier nube con Docker (`Dockerfile` + volumen para la SQLite):

```bash
docker compose up -d --build   # API en http://localhost:4000, BD en el volumen amasee-data
docker compose down            # detiene (los datos quedan en el volumen)
docker compose down -v         # detiene y BORRA los datos
```

**En Render (recomendado para esta demo):** render.com → *New → Blueprint* → selecciona este repo;
Render lee `render.yaml` (servicio Docker `amasee-api`, healthcheck `/api/health`) y te pide el
`ADMIN_TOKEN`. Al terminar te dará una URL `https://amasee-api-xxxx.onrender.com`. Luego conecta el
front con esa URL como **variable del repo**:

```powershell
gh variable set VITE_API_URL --repo gabrielcamacho19/Amasee --body "https://amasee-api-xxxx.onrender.com"
```

El workflow de Pages ya lee esa variable al compilar: con ella, el chat, el checkout y el newsletter
del sitio público apuntan al backend real por HTTPS (CORS: el origen `https://amasee.is-pro.dev`
ya está en `render.yaml`). Sin la variable, el sitio público opera con el respaldo local de demo.

> Persistencia en la nube: el plan gratuito de Render usa disco efímero (la SQLite se reinicia al
> redesplegar). Para datos permanentes, agrega un disco montado en `/app/server/data` (ver comentario en `render.yaml`)
> o migra a Postgres/Turso. En local, el volumen `amasee-data` de Compose sí persiste entre reinicios.

**Dominio público:** el front vive en GitHub Pages con dominio personalizado **`amasee.is-pro.dev`**
(registro gratuito en https://dash.is-pro.dev — el antiguo `is-cool.me` migró a `is-pro.dev`):
subdominio `amasee`, tipo **CNAME** → `gabrielcamacho19.github.io`, proxy **desactivado**.
URL de respaldo del despliegue: https://gabrielcamacho19.github.io/Amasee/

## 🔮 Mejoras futuras (roadmap)

1. **Pasarela de pago real** — Wompi, Mercado Pago, Bold, PayU o Stripe (el checkout ya está
   preparado: `src/pages/Checkout.tsx`).
2. **Backend e inventario** — API + base de datos (Postgres), control de stock por lote y alertas.
3. **Panel administrativo** — CRUD de productos, precios, promociones y pedidos.
4. **Cuentas de usuario** — registro/login, historial de pedidos y direcciones guardadas.
5. **Reseñas verificadas** — solo compradores reales, con foto y calificación por método.
6. **Blog de café** — guías de preparación, origen Huila y recetas (SEO de contenido).
7. **WhatsApp Business API** — pedidos y notificaciones automáticas por WhatsApp.
8. **Migración a Next.js** — SSR/SSG para SEO por producto y mejor rendimiento en buscadores.
9. **Suscripciones** — envíos periódicos de café fresco con descuento.

## 📄 Licencia

Proyecto demostrativo con fines de portafolio. Las fotografías pertenecen a sus autores en
Unsplash. Reemplaza textos, precios e imágenes por los activos reales de la marca antes de un
lanzamiento comercial.
