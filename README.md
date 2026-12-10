# Amasee — Café de especialidad de Garzón, Huila

<div align="center">

[![Deploy](https://github.com/gabrielcamacho19/Amasee/actions/workflows/pages.yml/badge.svg)](https://github.com/gabrielcamacho19/Amasee/actions/workflows/pages.yml)
![React](https://img.shields.io/badge/React_18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-5FA04E?logo=nodedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

### [Ver el sitio en vivo → https://amasee.is-cool.dev](https://amasee.is-cool.dev)

*Una tienda de café premium con una experiencia cinematográfica del vertido, backend real,
pasarela de pagos y chatbot — construida de principio a fin, lista para producción.*

</div>

![Amasee en vivo](docs/assets/hero.jpg)

> **Demo guiada (2 minutos):** baja por “El ritual del café” y mira cómo la taza se llena cuadro a cuadro ·
> responde el quiz *“Encuentra tu café”* · únete al **Club Amasee** y recibe el código **HOLA10** ·
> pregúntale al chat *“¿Cuánto cuesta el Origen Garzón?”* · compra con el cupón aplicado en el checkout.

> **Nota:** proyecto demostrativo de portafolio. Precios, testimonios, datos de contacto y cifras
> comerciales son **ejemplos** marcados en la propia web. Los pagos y envíos son simulados.

---

## El proyecto en 30 segundos

**Amasee** es la tienda en línea de una marca de café de especialidad de **Garzón, Huila (Colombia)**,
pensada como un producto real y vendible:

- **Experiencia que enamora:** landing editorial premium con un corto del vertido controlado por el scroll, vapor y granos animados en cada sección.
- **Comercio completo:** catálogo con buscador/filtros, fichas con precio dinámico por presentación y molienda, carrito persistente y checkout con cupón promocional.
- **Backend propio:** API en Node/Express + SQLite con órdenes, pagos (mock/Wompi/Stripe), contacto persistente y newsletter.
- **Asistente integrado:** chatbot “Amaseo” que recomienda cafés, consulta precios/envíos y rastrea pedidos.
- **Pensado para vender:** pack promocional con cuenta regresiva, prueba social, quiz de descubrimiento y captura de correos del Club.

## Así se ve

**El ritual del café — 63 fotogramas reales sincronizados con el scroll:**

![Ritual del café](docs/assets/ritual.jpg)

**La tienda — filtros, cupón y precio dinámico:**

![Tienda Amasee](docs/assets/tienda.jpg)

## Características destacadas

**Experiencia e interfaz**
- Ritual fotorrealista en canvas (secuencia WebP + GSAP ScrollTrigger + Lenis integrado): 5 capítulos narrados mientras la taza se llena, con zoom de cámara, viñeta y grano de película.
- Dirección editorial premium: tipografía Fraunces + Manrope, paleta bosque/crema/dorado, arcos fotográficos, marquesinas, parallax y reveals por clip-path.
- Efectos de café en toda la página: vapor ascendente, granos flotantes, divisores de chorro, brillo al hover — siempre activos.
- Proceso “Así nace cada bolsa” como línea de tiempo oscura con fotos alternadas y riel dorado que se dibuja.

**Comercio y marketing**
- 8 orígenes con notas de cata, intensidad, ratings (ejemplo) y escasez en microlotes.
- Quiz de recomendación en 3 preguntas, pack trilogía con descuento y cuenta regresiva, Club con captura real de correos y código **HOLA10 (−10%)** validado en el servidor.
- Carrito lateral con progreso a envío gratis, vuelo animado del producto y sugerencia cruzada.

**Ingeniería**
- Front en Vite/React/TypeScript con rutas lazy por chunk; GSAP solo donde se usa.
- API REST con precios **recalculados en servidor** (nada de confiar en el cliente), rate-limit, CORS por lista blanca y webhooks verificados (Wompi checksum · Stripe HMAC).
- Despliegue real: front en GitHub Pages con dominio propio HTTPS; backend Dockerizado (1 comando) con blueprint de Render incluido.

## Arquitectura en una vista

```
Visitantes ──► https://amasee.is-cool.dev  (GitHub Pages · Vite build, base './')
                        │
                        ├── API  ──►  Node/Express + SQLite (Docker · volumen amasee-data)
                        │             ├─ Órdenes + precios del servidor + cupón HOLA10
                        │             ├─ Pagos: mock ✓ · Wompi (checkout+webhook) · Stripe (PaymentIntent)
                        │             ├─ Contacto + Newsletter (persistentes) · Admin por token
                        │             └─ Chatbot Amaseo (reglas + IA opcional)
                        └── Sin API: respaldos locales de demo claramente marcados
```

## Stack

| Capa | Tecnología |
|---|---|
| Front | React 18 · TypeScript · Vite 6 · Tailwind CSS 3 · GSAP + ScrollTrigger · Lenis · Lucide |
| Estado | Context API + `localStorage` (carrito persistente) |
| Backend | Node 24 · Express · CORS · SQLite (`node:sqlite`, sin dependencias nativas) |
| Pagos | Mock sandbox · Wompi (firma de integridad + webhook) · Stripe (REST + HMAC) |
| Chat | Motor de reglas en español + OpenAI opcional (`OPENAI_API_KEY`) |
| Despliegue | GitHub Pages (Actions) + dominio `amasee.is-cool.dev` · Backend Docker/Render (`render.yaml`) |

## Ejecutar localmente

Requisitos: Node.js 18+ (y Docker, solo si quieres probar el contenedor).

```bash
npm install

npm run dev:full        # front (:5173) + API (:4000) juntos — recomendado
# o por separado:
npm run dev             # solo front
npm run dev:api         # solo API (watch)

docker compose up -d --build   # API en Docker con SQLite persistente en volumen
```

En Windows/PowerShell usa `npm.cmd` si te bloquea `npm.ps1`. Sin servidor, la web entra en modo
respaldo local (checkout/contacto/chat lo indican en pantalla).

## Despliegue

- **Front (ya en vivo):** cada push a `main` compila y publica en GitHub Pages
  (`.github/workflows/pages.yml`, clonación manual en SHA-256) bajo el dominio
  **`amasee.is-cool.dev`** (CNAME → `gabrielcamacho19.github.io`, proxy desactivado, HTTPS forzado).
- **Backend en la nube:** render.com → *New → Blueprint* sobre este repo (`render.yaml`): servicio
  Docker `amasee-api` con `/api/health`. Al terminar, fija la URL pública como variable del repo y
  el sitio se reconstruye conectado:
  ```powershell
  gh variable set VITE_API_URL --repo gabrielcamacho19/Amasee --body "https://amasee-api-xxxx.onrender.com"
  ```
  *Nota:* el plan gratuito de Render usa disco efímero; la persistencia real se activa con disco
  montado en `/app/server/data` (bloque comentado en `render.yaml`) o migrando a Postgres.
- Variables completas (pagos, admin, IA, cupón): ver [`.env.example`](./.env.example).

## Créditos

Fotografías de Unsplash · Clip del vertido: Pexels 11412552 (Everett Bumstead, libre) ·
Tipografías Fraunces y Manrope (Google Fonts) · Iconos Lucide.

---

<div align="center">

**Hecho por [Gabriel Camacho](https://github.com/gabrielcamacho19)** — Ingeniería de Sistemas

¿Vas a hacer cambios? El documento de traspaso está en **[CONTEXTO.md](./CONTEXTO.md)** (mapa de archivos, dónde tocar cada cosa y advertencias importantes).

</div>
