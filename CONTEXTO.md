# Amasee — Documento de contexto completo del proyecto

> **Propósito:** ventana de contexto integral de la página web de **Amasee** (café de especialidad
> de Garzón, Huila, Colombia) para revisarla, presentarla en una hoja de vida o continuar su
> desarrollo sin perder detalle. Última actualización: versión con landing editorial premium,
> animación del ritual del café con GSAP y tienda funcional (demo).
>
> ⚠️ **Advertencia general:** es una **tienda demostrativa de portafolio**. Precios, testimonios,
> datos de contacto, cifras de altitud/variedad/proceso, números de orden y condiciones comerciales
> son **ficticios / de ejemplo** y están marcados como tales en la propia web. No hay pagos,
> envíos ni cobros reales.

---

## 🧭 HANDOFF — empieza aquí si vas a hacer cambios

> El `README.md` es la vitrina (portafolio). **Este documento es el traspaso técnico**: todo lo
> necesario para modificar el proyecto sin romper nada. Léelo antes de tocar código.

**Checklist rápido (5 minutos)**

1. Levanta todo: `npm run dev:full` (front :5173 + API :4000) o `docker compose up -d --build` (solo API).
2. Ubica tu cambio en la tabla de §9 (*“Quiero cambiar…”*): productos → `src/data/products.ts` **y su espejo**
   `server/data/products.json`; textos/animaciones → `src/pages/*` y `src/components/*`; pagos/cupón/DB → `server/*`.
3. Ritual del café: fotogramas en `public/ritual/frames/` + textos/secuencia en `src/components/RealisticRitual.tsx`
   (pasos de reemplazo por video real en `README.md` § Animaciones y §15 de este documento).
4. Variables: copia `.env.example` → `.env` (front `VITE_*` + backend `*_KEY/TOKEN/PROVIDER`). Sin `.env`, la demo corre con defaults (pago mock, admin `dev-admin-token`).
5. Verifica: `npm run build` + `npm run build:server`, prueba el flujo afectado en el navegador y, si sale bien, commitea por áreas y haz push (el push a `main` redespliega Pages solo).

**Advertencias que ahorran horas**

- El repo remoto es **SHA-256**: clonar/commitear aquí funciona normal, pero `actions/checkout` no soporta
  ese formato — el workflow de Pages clona manualmente (no lo reemplaces por checkout estándar).
- `vite.config.ts` usa `base: './'` a propósito: el mismo build sirve en `github.io/Amaseo`, en el dominio
  raíz y en localhost. No vuelvas a rutas absolutas `/…` en assets públicos.
- Los efectos van **siempre activos** (`data-motion="full"` en `main.tsx`): si “no se mueve nada”, primero
  mira la consola del navegador antes que el CSS.
- La BD `server/data/amasee.db` está gitignorado: en la nube vive en volumen/disco montado en `/app/server/data`.
- Precios en el front son espejo visual: **el servidor recalcula** desde su propia semilla; si cambias un precio, cambia ambos archivos y prueba una orden.

---

## 1. Resumen ejecutivo

| Ítem | Detalle |
|---|---|
| Marca | **Amasee** — café de origen / especialidad de **Garzón, Huila, Colombia** |
| Tipo de sitio | E-commerce / landing comercial (demo front-end, sin backend) |
| Objetivo | Vender café en línea (simulado), proyectar marca premium artesanal colombiana y servir como proyecto destacable de portafolio de Ingeniería de Sistemas |
| Experiencia central | Landing editorial con **ritual del café animado por scroll**: al bajar, una tetera vierte café, la taza se llena, cambia el fondo y los textos avanzan por etapas |
| Stack | Vite + React 18 + TypeScript + Tailwind CSS 3 + GSAP (ScrollTrigger/MotionPath) + Lenis + Lucide |
| Estado | Build de producción ✅ · Flujo completo probado en navegador ✅ · Sin errores de consola ✅ |
| Cómo verla | `npm.cmd run dev` (Windows) o `npm run dev` → http://localhost:5173 |

---

## 2. Rutas y mapa de navegación

Enrutamiento por **hash** (funciona en cualquier hosting estático sin rewrites):

| Ruta | Página | Descripción breve |
|---|---|---|
| `#/` | Inicio | Hero editorial, productos destacados, ritual del café, beneficios, proceso, historia con contadores, testimonios, FAQ, CTA |
| `#/tienda` | Catálogo | Buscador + filtros + ordenamiento de los 8 cafés |
| `#/producto/:id` | Ficha de producto | Galería, compra con presentación/molienda/cantidad, relacionados |
| `#/historia` | Nuestra historia | Narrativa, cita, valores, línea de tiempo animada, galería |
| `#/contacto` | Contacto | Formulario validado, datos de ejemplo, mapa de Garzón, redes |
| `#/checkout` | Carrito + pago | Resumen editable, formulario validado, pago simulado, confirmación |
| — | 404 integrada | “Ups, esta taza se derramó” |

Navegación global: navbar fija (logo, enlaces, CTA “Comprar café”, botón de carrito con contador,
línea de progreso de lectura) + menú móvil a pantalla completa + footer.

---

## 3. Dirección de diseño

**Estilo editorial premium** (inspirado en marcas de café de especialidad, perfumería y lujo
artesanal): composición asimétrica con mucho aire, fotografía protagonista en recortes de arco,
líneas divisorias finas, etiquetas pequeñas en mayúsculas, numeración de secciones (N.º 01–07),
sombras muy suaves y textura de grano apenas perceptible. Nada de componentes genéricos tipo plantilla.

### Paleta (tokens en `tailwind.config.js` y variables en `src/index.css`)

| Token | Hex | Uso |
|---|---|---|
| `forest-950 / 900 / 850` | `#0B2018 / #0E2A1F / #123527` | Verde profundo: fondos oscuros, titulares, botones principales |
| `cream` | `#F7F1E6` | Fondos claros cálidos, texto sobre oscuro |
| `bone` | `#FBF8F2` | Fondo base del sitio |
| `sand / sanddark` | `#EDE3D0 / #DCC9A8` | Superficies secundarias, bordes, detalles |
| `cocoa-900 / 700 / 500` | `#2E1D12 / #5C3A21 / #7A5133` | Marrón tostado: textos secundarios, café |
| `gold` | `#C08A3E` | Acento dorado: etiquetas, detalles, progreso |
| `terracotta` | `#C2622B` | Acento cálido: CTAs de compra, énfasis tipográfico |

### Tipografía

- **Display:** *Fraunces* (serif editorial, pesos 400–700, itálicas para énfasis) — titulares enormes con `clamp(3.1rem → 7.4rem)`.
- **Sans:** *Manrope* (400–800) — textos, botones, precios, etiquetas.
- Jerarquía: titular display grande vs. cuerpo pequeño y limpio vs. etiquetas `10–11px` en mayúsculas con tracking amplio.

### Reglas visuales aplicadas

- Imágenes con **máscara de arco** (`rounded-t-[999px]`) en hero e historia; tarjetas con arco superior.
- Grid de productos **asimétrico** (primer producto protagonista, offsets `lg:mt-16/32`).
- Líneas divisorias `border-forest-900/15`, números fantasma (`01`, `02`…) en sand.
- Botones con línea que se dibuja al hover (`.btn-line`) y flechas que se desplazan; enlaces con subrayado progresivo (`.u-line`).

---

## 4. Contenido página por página

### 4.1 Inicio (`src/pages/Home.tsx`)

En orden de aparición:

1. **Preloader** — “Amasee” letra a letra con máscara + línea dorada; se retira hacia arriba (~1,9 s).
2. **Hero editorial** — etiqueta “Garzón, Huila · Colombia”, titular gigante por líneas
   (*“El sabor auténtico del café de Garzón.”*), bajada, botones *Comprar café* / *Conocer nuestra historia*,
   fila de confianza y fotografía en arco a la derecha con **sello circular giratorio** y parallax leve.
3. **Marquesina** — cinta infinita lenta: *Garzón, Huila · Tueste fresco · Café de especialidad · Cosecha a mano · Lotes pequeños* (se pausa en hover).
4. **Productos destacados (N.º 01)** — 4 cafés con grid editorial asimétrico.
5. **El ritual del café** — sección anclada (*pinned*) con la animación de vertido (detalle en §6).
6. **Por qué elegir Amasee (N.º 02)** — 4 filas numeradas con icono: origen Garzón, tueste fresco,
   selección grano a grano, envío y atención cercana.
7. **Proceso (N.º 03)** — 6 pasos numerados (cultivo, recolección, beneficio, secado, tueste, empaque)
   con una línea dorada que **se dibuja al hacer scroll**.
8. **Historia y marca (N.º 04)** — cita grande de la marca, foto en arco con parallax y **contadores
   animados**: 1.750 m aprox.* · 8 orígenes · 100 % tueste en lotes pequeños (*dato de ejemplo).
9. **Testimonios (N.º 05)** — marquesina lenta pausable con botón *Pausar/Reanudar reseñas* (4 reseñas **de ejemplo**, nombre + ciudad).
10. **Preguntas frecuentes (N.º 06)** — acordeón editorial de 6 preguntas: origen, envíos, molienda,
    conservación, devoluciones y carácter simulado de los pagos.
11. **CTA final (N.º 07)** — panel verde con foto de fondo: *“Lleva a casa el café que cuenta la historia del Huila”* + botón de compra.

### 4.2 Tienda (`src/pages/Shop.tsx`)

- Encabezado oscuro con foto de cafetería y titular “Nuestros cafés”.
- **Buscador** por nombre, notas de cata o tueste.
- **Filtros:** método recomendado (Espresso, Filtrado, V60, Chemex, Prensa francesa, Moka, Cold brew),
  intensidad (Suave/Media/Alta) y precio máximo (slider $25.000–$60.000 COP según presentación elegida).
- **Presentación de referencia** para precios: 250 g / 500 g / 1 kg (afecta el filtro de precio).
- **Orden:** destacados, precio ↑, precio ↓, novedades, más vendidos.
- Contador de resultados, botón *Limpiar filtros* y **estado vacío** diseñado (“Sin resultados…”).
- Primera tarjeta protagonista grande (las demás en grid regular).

Tarjeta de producto (`ProductCard.tsx`): foto en arco con zoom suave al hover, insignia
(*Más vendido*, *Edición limitada*…), notas de cata que aparecen al hover/foco, puntos de intensidad
(1–5), precio “desde 250 g (ejemplo)” y botón **Agregar** que dispara el **vuelo al carrito**.

### 4.3 Ficha de producto (`src/pages/ProductDetail.tsx`)

- Galería de 3 fotos con miniaturas seleccionables (roles `tab`).
- Nombre, frase de venta, píldoras de notas de cata, intensidad, descripción larga y métodos ideales.
- Caja de origen con datos **etiquetados como ejemplo**: origen, altitud, variedad y proceso por lote.
- **Presentación:** 250 g / 500 g / 1 kg con **precio dinámico** por opción.
- **Molienda:** Grano entero, espresso, filtrado, prensa francesa, V60.
- Selector de cantidad (1–20) y total en vivo.
- Botón *Agregar al carrito* (abre el drawer lateral).
- Tarjetas de *Envío / Devoluciones / Conservación* (políticas de ejemplo).
- **Productos relacionados** (3, por coincidencia de método/ventas).

### 4.4 Nuestra historia (`src/pages/Story.tsx`)

- Portada oscura con paisaje de colinas y titular editorial.
- Narrativa de Garzón y las familias caficultoras + foto en arco.
- **Cita destacada** de la marca en tipografía grande.
- **Valores:** calidad sin atajos, origen con nombre propio, sostenibilidad práctica, cercanía real.
- **Línea de tiempo** vertical de 5 hitos con línea terracota que **se dibuja con el progreso del scroll**.
- **Galería** de 6 fotos de referencia (Unsplash) con pie de foto al hover.

### 4.5 Contacto (`src/pages/Contact.tsx`)

- Formulario con nombre, correo, teléfono (opcional) y mensaje; **validación completa** con mensajes en español y foco al primer error.
- Confirmación sin envío real (“En esta demo no se envía nada”).
- Tarjeta de datos **de ejemplo** (dirección de Garzón, teléfono, correo, horario) + botones
  **WhatsApp / Instagram / Facebook** configurables.
- Mapa embebido de referencia de Garzón, Huila (Google Maps sin API key).

### 4.6 Checkout (`src/pages/Checkout.tsx`)

- Lista editable (cantidades + eliminar) siempre visible como resumen lateral fijo.
- Formulario: nombre, teléfono, correo, ciudad, departamento, dirección y notas — con reglas de
  validación (nombre ≥3, teléfono válido, correo válido, dirección ≥8 caracteres…).
- Métodos de pago **simulados**: Nequi, Tarjeta, Contraentrega (preparado para conectar pasarela real).
- Subtotal, envío ($12.000; **gratis desde $120.000**, ejemplo), impuestos incluidos, total.
- Confirmación con número de orden de ejemplo (`AMA-2026-XXXX`), total y aviso de pago simulado; el carrito se limpia.
- Estado vacío (“Tu carrito está vacío”) si se entra sin productos.

### Componentes globales

- **Navbar** (`Navbar.tsx`): fija; transparente sobre portadas oscuras y sólida crema al hacer scroll
  (en Inicio/ficha nace sobre fondo claro); línea dorada de **progreso de lectura**; botón de carrito
  con contador que **rebota** al aterrizar un producto.
- **Menú móvil fullscreen**: panel verde a pantalla completa, enlaces Fraunces grandes con entrada
  escalonada, cita de marca y CTA; bloquea el scroll del fondo.
- **Footer** (`Footer.tsx`): cita de marca, columnas de enlaces/contacto/envíos, redes de ejemplo y
  **wordmark gigante “Amasee.”** al cierre; avisos de datos demostrativos.
- **Carrito lateral** (`CartDrawer.tsx`): se abre al agregar; barra de progreso hacia el envío gratis,
  cantidades, eliminar, subtotal/envío/total, *Ir a pagar*; cierra con `Esc`, botón X o fondo; foco visible.

---

## 5. Catálogo completo (datos de ejemplo en `src/data/products.ts`)

Precios en COP por presentación (ejemplo). Intensidad 1–5.

| # | Producto | Notas de cata | Tueste | Int. | Métodos ideales | 250 g | 500 g | 1 kg | Insignia |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Amasee Origen Garzón | Chocolate, panela, frutos rojos | Medio | 3 Media | Filtrado, Espresso, Prensa | $32.000 | $58.000 | $109.000 | Más vendido |
| 2 | Amasee Reserva Especial | Caramelo, vainilla, cuerpo cremoso | Medio | 3 Media | Prensa, Filtrado, Esp. leche | $38.000 | $69.000 | $129.000 | Edición de la casa |
| 3 | Amasee Espresso Huila | Cacao, nuez tostada, crema densa | Medio-oscuro | 5 Intensa | Espresso, Moka | $34.000 | $62.000 | $116.000 | Para espresso |
| 4 | Amasee Filtrado Suave | Floral, fruta amarilla, miel | Claro | 2 Suave | V60, Chemex, Filtrado | $36.000 | $65.000 | $122.000 | — |
| 5 | Amasee Tueste Oscuro | Cacao oscuro, nueces, final intenso | Oscuro | 5 Intensa | Espresso, Moka, Prensa | $30.000 | $54.000 | $102.000 | — |
| 6 | Amasee Selección de Finca | Panela, frutos rojos, especias dulces | Medio-claro | 4 Media-alta | Filtrado, V60, Chemex | $52.000 | $95.000 | $178.000 | Edición limitada · Nuevo |
| 7 | Amasee Madrugada Andina | Cítricos, miel, jazmín | Claro | 2 Suave | Filtrado, Cold brew, V60 | $33.000 | $60.000 | $112.000 | Nuevo |
| 8 | Amasee Herencia Huilense | Panela, chocolate con leche, especiado | Medio | 3 Media | Filtrado, Prensa, Espresso | $28.000 | $51.000 | $96.000 | Clásico de la casa |

Origen común: Garzón, Huila, Colombia. Altitud (1.400–1.950 m s. n. m.), variedad (Castillo,
Caturra…) y proceso (lavado…) son **ejemplos por lote**, etiquetados así en cada ficha.
Cada producto tiene 3 fotografías (Unsplash, con `alt` descriptivo) reutilizadas en tarjeta y galería.

---

## 6. Animaciones — inventario completo

Principio: cada movimiento guía la atención o cuenta la historia; se anima `transform/opacity`
y el progreso de fotogramas del ritual en canvas. Todo respeta `prefers-reduced-motion`.

| Animación | Dónde | Tecnología | Con movimiento reducido |
|---|---|---|---|
| Preloader con logo por letras + línea | Todos (carga inicial) | CSS keyframes + salida por transform | Se oculta al instante |
| Scroll suave inercial | Global | **Lenis** (raf propio) | No se inicializa |
| Velo de transición entre rutas | Al cambiar de página | CSS (`veil`) | Omitido |
| Titular del hero por líneas con máscara | Hero | GSAP timeline | Sin animar (visible) |
| Revelado de imagen hero por clip-path | Hero | GSAP | Visible de inmediato |
| Parallax leve hero e historia | Hero / Historia | GSAP scrub | Sin parallax |
| **Ritual del café (vertido)** | Inicio, sección anclada | Secuencia WebP en `<canvas>` + GSAP ScrollTrigger (scrub) | **Foto estática** (`poster-full.jpg`) con los 5 capítulos legibles |
| Marquesina de palabras | Tras el hero | CSS | Detenida |
| Marquesina de testimonios pausable | Testimonios | CSS + botón Pausar/Reanudar | Detenida |
| Revelado escalonado al entrar en viewport | Casi todas las secciones (`Reveal`) | IntersectionObserver + CSS | Visible sin transición |
| Contadores animados | Historia (1750 m, 8, 100 %) | rAF + easing | Valor final inmediato |
| Línea del proceso que se dibuja | Proceso (Inicio) | GSAP scrub `scaleY` | Línea completa visible |
| Línea de tiempo que se dibuja | Historia | GSAP scrub `scaleY` | Línea completa visible |
| Hover de tarjetas (zoom, notas, flecha) | Productos | CSS transitions | Transiciones anuladas |
| **Vuelo del producto al carrito** + rebote del contador | Quick-add | Web Animations API + evento `amasee:landed` | Aterriza al instante y abre el carrito |
| Cursor personalizado (anillo) | Solo escritorio, puntero fino | rAF con inercia, crece sobre interactivos | No se monta |
| Menú móvil fullscreen escalonado | Navbar móvil | CSS keyframes con delay por enlace | Sin escalonado |
| Línea de progreso de lectura | Navbar | rAF + `scaleX` directo al DOM | Funciona (sin animación de scroll) |
| Microinteracciones de botones/enlaces | Global | CSS (`.btn-line`, `.u-line`) | Sin efecto |

### El ritual del café en detalle (`src/components/RealisticRitual.tsx`)

Experiencia **fotorrealista** (sin SVG): secuencia de **63 fotogramas WebP** en
`public/ritual/frames/` (6 fps × 10,5 s, 960×540, ~28 kB c/u) extraída del clip
`public/ritual/vertido.mp4` — una prensa francesa vierte café en una taza de cerámica sobre
mesa de madera, con luz de ventana y vapor real. Los fotogramas se dibujan en `<canvas>`
con encuadre *cover*; precarga progresiva con `IntersectionObserver` (poster de respaldo;
en móvil/equipos modestos se usa 1 de cada 2 fotogramas). Fuente de stock libre:
Pexels 11412552 (Everett Bumstead), recortada a 0–10,5 s; reemplazar por el vertido real
de la marca siguiendo `README.md` § Animaciones.

Secuencia sincronizada con el scroll (sección fijada durante **2800 px**, `scrub` 0,6;
una sola línea de tiempo maestra; el progreso 0–1 mapea al fotograma actual):

1. **01 · El origen** (≈0.05): taza vacía, prensa en cuadro; texto “Garzón, Huila. 1.750 metros…”.
2. **02 · La cosecha** (≈0.22): la mano inclina la prensa; texto de recolección manual.
3. **03 · El tueste** (≈0.45): chorro en curso; etiquetas flotantes *Tueste medio · Lotes de 12 kg ·
   48 horas de reposo* (cifras de ejemplo, indicadas en la propia etapa).
4. **04 · El vertido** (≈0.68): el nivel sube en la secuencia; frases cortas que aparecen/desaparecen.
5. **05 · La taza** (≈0.88): chorro cortado, taza llena y humeante; “Así sabe el café de Garzón.” +
   botón *Comprar café* + nota *“Tueste fresco, origen trazable.”*

Continuo durante todo el recorrido: **zoom de cámara acumulativo** (×1.16 hacia la taza),
**riel vertical** con los 5 puntos e indicador dorado, **contador «01 / 05»**, viñeta y grano de
película muy sutiles sobre el marco, y fondo crema → arena → **verde profundo** (los textos del
capítulo 05 pasan a claro). Ayuda *“Desliza para servir”* que se desvanece al primer scroll.
Al subir, todo se revierte. Con `prefers-reduced-motion` (o si fallan los fotogramas): foto
estática `poster-full.jpg` + los 5 capítulos legibles en lista, sin pin ni canvas.
Se carga con `React.lazy` (solo en Inicio) y usa `gsap.context` con limpieza al desmontar.

---

## 7. Carrito y checkout — lógica

- **Estado global:** Context API (`src/context/CartContext.tsx`).
- **Clave de ítem:** `productoId + presentación + molienda` (la misma referencia en distinta
  presentación/molienda es una línea distinta).
- **Persistencia:** `localStorage` clave `amasee-cart-v1` (sobrevive recargas).
- **Agregar:** desde tarjeta (quick-add 250 g entero, con vuelo animado y apertura al aterrizar)
  o desde la ficha (presentación/molienda/cantidad elegidas, abre el drawer al instante).
- **Totales:** subtotal + envío ($12.000; gratis desde $120.000 de subtotal) + IVA incluido; todo en COP de ejemplo.
- **Validaciones de checkout:** nombre (≥3 letras), teléfono (patrón `^[+\d][\d\s()-]{6,}$`),
  correo (regex estándar), dirección (≥8 caracteres), ciudad y departamento (≥2). Errores con
  `role="alert"`, `aria-invalid` y foco al primer campo inválido; se limpian al corregir.
- **Pago:** simulado por diseño (Nequi/tarjeta/contraentrega). Al confirmar: estado de carga ~0,9 s,
  número de orden `AMA-<año>-<4 dígitos>`, carrito limpio. Preparado para conectar Wompi/Mercado Pago/Bold/Stripe.

---

## 8. Arquitectura técnica

```
amasee-cafe-garzon/
├─ index.html                  # SEO + Open Graph + fuentes (Fraunces/Manrope) + favicon
├─ public/                     # favicon.svg · robots.txt · sitemap.xml
│  └─ ritual/                  # vertido.mp4 · poster.jpg · poster-full.jpg · frames/*.webp
├─ CONTEXTO.md                 # ← este documento
├─ README.md                   # guía de ejecución, personalización y despliegue
├─ src/
│  ├─ config/site.ts           # contacto, redes, envío gratis, formato COP, WhatsApp
│  ├─ data/products.ts         # catálogo editable (8 productos + moliendas)
│  ├─ lib/router.ts            # router por hash (#/tienda, #/producto/:id…)
│  ├─ lib/motion.ts            # tokens de movimiento + usePrefersReducedMotion
│  ├─ lib/scroll.ts            # instancia Lenis + scrollToTarget/Top
│  ├─ context/CartContext.tsx  # carrito global + localStorage
│  ├─ components/
│  │  ├─ Navbar.tsx            # fija, progreso, menú fullscreen, rebote carrito
│  │  ├─ Footer.tsx            # cita + columnas + wordmark gigante
│  │  ├─ CartDrawer.tsx        # carrito lateral accesible (Esc, foco)
│  │  ├─ ProductCard.tsx       # tarjeta editorial + quick-add con vuelo
│  │  ├─ RealisticRitual.tsx   # ritual fotorrealista en canvas (GSAP, lazy)
│  │  ├─ Preloader.tsx · RouteVeil.tsx · CursorFollower.tsx · FlyLayer.tsx · CountUp.tsx · Reveal.tsx
│  ├─ pages/                   # Home · Shop · ProductDetail · Story · Contact · Checkout
│  └─ App.tsx                   # Lenis, lazy pages, preloader/velo/cursor/fly, SEO por ruta
├─ tailwind.config.js          # paleta, tipografías, sombras, keyframes
└─ vite.config.ts · tsconfig.json · .env.example
```

**Decisiones clave**

- **Router por hash:** sin servidor, funciona en Vercel/Netlify/GitHub Pages sin rewrites y la
  demo nunca devuelve 404 de hosting. Título SEO dinámico por ruta en `App.tsx`.
- **Lazy por ruta:** cada página es su propio chunk; GSAP solo se descarga en Inicio
  (aprox. JS principal 67 kB gzip · Home 8,5 · Ritual+GSAP ~50 kB gzip solo en Inicio; los
  fotogramas WebP —1,8 MB en total— se precargan solo al acercarse la sección).
- **Datos como código:** productos en un arreglo TypeScript tipado; cambiar el catálogo = editar `products.ts`.
- **Animación = transforms/opacity** (+ fotogramas en canvas en el ritual); `will-change` solo donde aporta.
- **Sin backend:** formularios y pago son simulados en el navegador (nada sale del dispositivo).

---

## 9. Cómo personalizar lo principal

| Quiero cambiar… | Archivo |
|---|---|
| Productos, precios, notas, fotos | `src/data/products.ts` |
| Teléfono, correo, dirección, WhatsApp, redes, envío gratis | `src/config/site.ts` o variables `VITE_*` (ver `.env.example`) |
| Colores, tipografías, sombras, animaciones CSS | `tailwind.config.js` + tokens en `src/index.css` |
| Textos del inicio, testimonios, FAQ | `src/pages/Home.tsx` |
| Ritmo del ritual (longitud del pin, textos) | `end: '+=2800'`, puntos de capítulo y arreglo `chapters` en `src/components/RealisticRitual.tsx` |
| Secuencia del ritual (fotogramas/posters) | `public/ritual/frames/*.webp`, `poster.jpg`, `poster-full.jpg` |
| SEO global | `index.html` (head) + títulos por ruta en `src/App.tsx` |
| Logo/favicon | `public/favicon.svg` + icono en `Navbar/Footer` |

**Reemplazar el ritual por material real:** grabar el vertido de Amasee (6–10 s, plano fijo),
extraer los fotogramas WebP con FFmpeg a `public/ritual/frames/` (mismo patrón de nombres) y
actualizar posters/`FRAME_COUNT`. Detalle paso a paso en `README.md` § Animaciones.

**Desactivar animaciones (equipos bajos):** automático con `prefers-reduced-motion`; manual quitando
el efecto Lenis / `CursorFollower` / `RouteVeil` en `App.tsx` o sustituyendo el lazy del ritual en `Home.tsx`.

---

## 10. SEO, accesibilidad y rendimiento

- **SEO:** `title`/description por ruta, Open Graph + Twitter Card, `lang="es-CO"`, robots.txt, sitemap.xml, favicon SVG, keywords de café colombiano.
- **Accesibilidad:** HTML semántico (`header/nav/main/section/footer`, listas reales), `alt` en todas
  las fotos, `aria-label/expanded/pressed/invalid`, foco visible dorado, enlace “Saltar al contenido”,
  navegación por teclado en menú/diálogos (Esc cierra menú y carrito), contraste revisado sobre crema/verde.
- **Rendimiento:** imágenes Unsplash con `w/q` ajustados y `loading="lazy"` (hero con prioridad visual),
  chunks por ruta, GSAP solo en Inicio, animaciones por GPU (`transform/opacity`), sin librerías de UI.
- **Responsive:** verificado en 360 px (móvil), 768 px (tablet), 1024 px y 1440 px (escritorio) durante el desarrollo.

---

## 11. Datos de ejemplo — inventario de lo ficticio

Para no confundir a ningún visitante, todo esto es **demostrativo** y la web lo indica:

- Precios en COP y reglas (envío $12.000, gratis desde $120.000, despacho 24–48 h, entrega 2–5 días).
- Teléfono `+57 300 123 4567`, correo `hola@amasee.example`, dirección en Garzón, redes
  `amasee.ejemplo`, horario y número de WhatsApp.
- Altitud, variedad y proceso por producto; contadores (1.750 m, 8 orígenes, 100 %).
- Testimonios (4) con nombre/ciudad inventados y etiqueta “ejemplo”.
- Lotes/ventas usados para ordenar (“Más vendidos”) y número de orden del checkout.
- Fotografías de Unsplash (referencia): deben reemplazarse por fotos reales de la finca/marca.

---

## 12. Ejecución y despliegue

```bash
npm install        # dependencias (gsap, lenis, react…)
npm run dev        # desarrollo → http://localhost:5173
npm run build      # verifica tipos (tsc) y genera dist/
npm run preview    # sirve la build → http://127.0.0.1:4173
```

> Windows: si PowerShell bloquea `npm.ps1`, usa `npm.cmd run dev`.

**Despliegue:** Vercel (framework Vite, build `npm run build`, salida `dist`) o Netlify
(mismo comando, publish `dist`). Sin variables obligatorias; las `VITE_*` son opcionales.
Las rutas por hash no necesitan rewrites.

---

## 13. Verificación realizada

- ✅ `npm run build` sin errores de TypeScript; Vite genera 13 chunks (páginas separadas).
- ✅ Flujo completo en navegador: agregar desde tarjeta (vuelo → badge → drawer → `localStorage`),
  editar cantidades, checkout vacío (6 errores de validación), checkout válido → confirmación con orden.
- ✅ Ritual probado en navegador: estados vacío → vertido (chorro, nivel, etapas) → lleno con vapor,
  en ambos sentidos del scroll; y **fallback estático** comprobado forzando
  `prefers-reduced-motion` (el navegador integrado lo emula).
- ✅ Menú móvil fullscreen, testimonios pausables, filtros/buscador de la tienda y ficha con precio dinámico.
- ✅ Las 18 imágenes únicas de Unsplash responden HTTP 200 (una URL inicial con 404 fue reemplazada).
- ✅ Consola sin errores durante las pruebas.

---

## 14. Notas para futuras sesiones y mejoras

- **Herramienta “browse” (Chrome real):** instalada (`browse 0.4.0` en `~/.local/bin`, agregada a
  OpenCode), pero **no emparejada**: `status` reporta `unpaired`. Falta agregar la extensión desde
  Chrome Web Store (`https://chromewebstore.google.com/detail/mfnicocicmmlkpjnaffgihfjhdgjkdjg`)
  y completar el pairing (`browse install` / `browse pair`). Hasta entonces se usa el navegador integrado.
- **Roadmap sugerido:** pasarela real (Wompi/Bold/Mercado Pago) · backend e inventario por lote ·
  panel administrativo · cuentas e historial · reseñas verificadas · blog de café · WhatsApp Business
  API · suscripciones de café · migración a Next.js (SSR) si se requiere SEO por producto a gran escala.
- **Prioridades si se lanza comercialmente:** reemplazar fotos/datos de ejemplo, grabar el ritual real
  en video para el scrub, conectar dominio y correo reales, y activar analítica/respeto de privacidad.

---

## 15. Backend, pagos, contacto y chatbot (implementado)

Todo dentro del mismo repo, sin servicios externos obligatorios:

| Pieza | Ruta | Detalle |
|---|---|---|
| API | `server/index.js` | Express + CORS (orígenes: env `FRONTEND_ORIGIN` + localhost/127.0.0.1 :5173/:4173), cabeceras de seguridad, rate-limit por IP en memoria, JSON ≤100 kB |
| Base de datos | `server/db.js` + `server/data/amasee.db` | SQLite vía `node:sqlite` (WAL). Tablas: `products`, `orders`, `payments`, `messages`, `chat_logs`. Archivo gitignorado; se crea al arrancar |
| Semilla | `server/data/products.json` | Espejo del catálogo del front (8 productos con presentaciones/precios); insertada solo si la tabla está vacía. **Mantener sincronía con `src/data/products.ts`** |
| Pagos | `server/services/payments.js` | `mock` aprobado al instante (default) · `wompi`: checkout con firma de integridad SHA-256 + webhook con checksum · `stripe`: PaymentIntent por REST + webhook HMAC. Selección: `PAYMENT_PROVIDER=auto` (según claves) |
| Órdenes | `POST /api/orders` | Valida cliente e ítems, **recalcula precios desde la BD** (ignora precios del cliente), envío gratis ≥ $120.000 (env), crea orden `AMA-<año>-XXXX` + pago. `GET /api/orders/:number?email=` consulta protegida por correo |
| Contacto | `POST /api/contact` | Valida y persiste; bandeja admin con `x-admin-token` (`GET /api/admin/messages`, `PATCH …/:id/read`). Token default `dev-admin-token` (solo desarrollo, cambiar en producción) |
| Chatbot | `server/services/chat.js` + `src/components/ChatWidget.tsx` | Widget flotante “Amaseo”. Reglas en español: saludos, catálogo/precios por producto o notas, recomendaciones por método/perfil/regalo, envíos, pagos, molienda, horario/contacto y **estado de pedido** (busca `AMA-…` en la BD). Si hay `OPENAI_API_KEY`, intenta IA primero (timeout 8 s) y cae a reglas. Cada conversación se registra en `chat_logs` |
| Frontend | `src/lib/api.ts`, Checkout, Contacto | `VITE_API_URL` (default `http://localhost:4000`). Checkout y contacto llaman al API y, si el servidor no responde, caen a un **respaldo local de demo** claramente indicado en pantalla. Con Wompi/Stripe pendiente, el checkout muestra el botón *Continuar al pago seguro* |

**Marketing (capa comercial sobre la tienda):** barra de anuncios rotativa multi-mensaje; prueba social
con ratings por producto (`productRatings`, de ejemplo) en tarjetas/ficha y hero; quiz interactivo en 3
preguntas (`FlavorQuiz.tsx`) con recomendación por puntaje; pack trilogía con cuenta regresiva al domingo
y agregado múltiple al carrito; sugerencia cruzada dentro del carrito lateral; cinta con el código en la
tienda; medios de pago de confianza en footer/club; y **Club Amasee** con captura de correo real
(`POST /api/newsletter`, tabla `subscribers` con deduplicación por correo único) que entrega el cupón
**HOLA10 (−10%)**, aplicado en el checkout del front y **validado/recalculado en el servidor** al crear
la orden (columna `orders.discount`; envío gratis según subtotal ya descontado). JSON-LD
Organization/WebSite en `index.html` para SEO. Todo lo promocional va etiquetado como ejemplo.
Efectos ambientales de café en toda la web (vapor ascendente en hero/tarjetas/pack/historia/footer y
granos flotantes en secciones, vía `src/components/CoffeeFx.tsx`). **Efectos siempre activos**
(decisión del proyecto): `main.tsx` fija `data-motion="full"` y `prefersReducedMotion()` devuelve
falso, así las animaciones corren también si el SO pide movimiento reducido. Integración Lenis↔GSAP oficial en `App.tsx` (ticker de GSAP impulsa a
Lenis + `ScrollTrigger.update` en scroll, carga dinámica) para que el pin del ritual no se desincronice
del scroll suave. En móvil el canvas del ritual usa **encuadre focal en la taza** (crop 4:3, zoom ×1.38)
y la ficha de producto tiene **barra fija de compra** con precio dinámico; las tarjetas usan imágenes
compactas 16:10/5:4 para que el botón Agregar quede siempre a la vista.

**Ejecución:** `npm run dev:full` (front+API con watch vía `scripts/dev-full.mjs`), `npm run dev:api`
(solo API), `npm run start:api` (API). Variables en `.env.example` (raíz): `PORT`, `FRONTEND_ORIGIN`,
`ADMIN_TOKEN`, `FREE_SHIPPING_ABOVE`, `SHIPPING_COST`, `PAYMENT_PROVIDER`, `WOMPI_*`, `STRIPE_*`,
`OPENAI_*`, `VITE_API_URL`. Sintaxis verificada con `npm run build:server` (`node --check`).

**Verificado:** health, catálogo (8), orden mock con precios recalculados ($126.000, envío gratis),
chat (precio $32.000–$109.000, estado de orden), contacto persistido + admin, y flujo E2E en navegador
(chat responde + checkout crea `AMA-2026-4589` por $76.000 = 64.000 + envío, carrito limpio, 0 errores).
Marketing verificado: quiz completo (recomendación con rating/precio), club con ticket HOLA10 y
deduplicación, cupón inválido rechazado (422), cupón válido aplicado en UI y servidor (orden
`AMA-2026-3678` $69.600 = $64.000 − $6.400 + $12.000 envío).
Nota: al probar desde `127.0.0.1:5173` el CORS debe incluir ese origen (ya incluido por defecto).

**Despliegue en internet (implementado):** front en **GitHub Pages** vía Actions
(`.github/workflows/pages.yml`, con clonación manual SHA-256 porque `actions/checkout` aún no soporta
ese formato) y dominio personalizado **`amasee.is-pro.dev`** ya fijado en Pages (el antiguo registro
`is-cool.me` migró a `is-pro.dev` vía dashboard https://dash.is-pro.dev: subdominio `amasee`, CNAME →
`gabrielcamacho19.github.io`, proxy off; pendiente de aprobación del mantenedor para que el DNS exista).
Backend **Dockerizado**: `Dockerfile` (node:24-alpine, volumen `/app/server/data`, healthcheck),
`docker-compose.yml` (servicio `api`, volumen `amasee-data`) y `render.yaml` (blueprint de Render).
Verificado localmente con Docker: imagen construida, contenedor sano, orden con cupón creada
(`AMA-2026-1921` $69.600) y **persistencia de datos tras `compose down/up`** (orden `AMA-2026-2821`
recuperada). Para conectar el sitio público con el backend en la nube: desplegar con el blueprint de
Render y fijar la variable de repo `VITE_API_URL` (el workflow de Pages la inyecta al compilar);
sin ella, el front público usa sus respaldos locales de demo.
