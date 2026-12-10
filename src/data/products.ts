/**
 * Catálogo de Amasee — DATOS DE EJEMPLO.
 * Edita este archivo para cambiar nombres, precios, notas e imágenes.
 * Los precios están en COP y corresponden a la presentación de 250 g como base;
 * las demás presentaciones se calculan con multiplicadores definidos aquí.
 */

export interface Presentation {
  label: '250 g' | '500 g' | '1 kg';
  price: number; // COP, ejemplo
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string;
  notes: string[]; // notas de cata
  intensity: 1 | 2 | 3 | 4 | 5;
  intensityLabel: 'Suave' | 'Media' | 'Media-alta' | 'Alta' | 'Intensa';
  roast: string;
  methods: string[]; // método recomendado
  presentations: Presentation[];
  badge?: string;
  isNew?: boolean;
  sales: number; // para ordenar "Más vendidos" (demo)
  isFeatured?: boolean;
  images: { src: string; alt: string }[];
  // ↓ Datos de ejemplo, claramente etiquetados en la ficha del producto
  altitude: string;
  variety: string;
  process: string;
  origin: string;
}

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const GRINDS = [
  'Grano entero',
  'Molido para espresso',
  'Molido para filtrado',
  'Prensa francesa',
  'V60',
] as const;

export const products: Product[] = [
  {
    id: 'origen-garzon',
    name: 'Amasee Origen Garzón',
    tagline: 'Nuestro café insignia, nacido en las montañas de Garzón.',
    description:
      'Café de altura con final dulce a chocolate y panela. El equilibrio perfecto de la casa: cuerpo medio, acidez brillante y un aroma que llena la cocina apenas abres la bolsa.',
    longDescription:
      'La primera taza de Amasee. Seleccionamos cerezas maduras de pequeños caficultores de Garzón, en el corazón cafetero del Huila, y las tostamos en lotes pequeños para conservar sus notas a chocolate amargo, panela y frutos rojos. Es un café pensado para el día a día, para compartir en familia y para regalar con orgullo colombiano.',
    notes: ['Chocolate', 'Panela', 'Frutos rojos'],
    intensity: 3,
    intensityLabel: 'Media',
    roast: 'Tueste medio',
    methods: ['Filtrado', 'Espresso', 'Prensa francesa'],
    presentations: [
      { label: '250 g', price: 32000 },
      { label: '500 g', price: 58000 },
      { label: '1 kg', price: 109000 },
    ],
    badge: 'Más vendido',
    sales: 320,
    isFeatured: true,
    images: [
      { src: img('photo-1447933601403-0c6688de566e'), alt: 'Granos de café tostado junto a una taza de café de origen colombiano' },
      { src: img('photo-1495474472287-4d71bcdd2085'), alt: 'Taza de café con granos de café de Garzón, Huila' },
      { src: img('photo-1509042239860-f550ce710b93'), alt: 'Barista sosteniendo una taza de café Amasee recién preparado' },
    ],
    altitude: '1.600 – 1.800 m s. n. m. (ejemplo)',
    variety: 'Caturra y Castillo (ejemplo)',
    process: 'Lavado tradicional (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'reserva-especial',
    name: 'Amasee Reserva Especial',
    tagline: 'Cuerpo cremoso y dulzor caramelizado, en tueste medio.',
    description:
      'Un tueste medio de cuerpo cremoso, con notas caramelizadas y un final suave a vainilla. Ideal para quienes disfrutan un café redondo, sin amargor.',
    longDescription:
      'Reserva Especial es la selección de los mejores lotes de la cosecha, separados a mano por su densidad y maduración. Su perfil cremoso y su dulzor natural lo hacen perfecto con leche, en capuchinos caseros o en métodos de goteo lentos. Cada bolsa lleva el lote de tueste impreso: trazabilidad real, de la finca a tu taza.',
    notes: ['Caramelo', 'Vainilla', 'Cuerpo cremoso'],
    intensity: 3,
    intensityLabel: 'Media',
    roast: 'Tueste medio',
    methods: ['Prensa francesa', 'Filtrado', 'Espresso con leche'],
    presentations: [
      { label: '250 g', price: 38000 },
      { label: '500 g', price: 69000 },
      { label: '1 kg', price: 129000 },
    ],
    badge: 'Edición de la casa',
    sales: 210,
    isFeatured: true,
    images: [
      { src: img('photo-1514432324607-a09d9b4aefdd'), alt: 'Café oscuro servido en taza, perfil cremoso de Reserva Especial' },
      { src: img('photo-1541167760496-1628856ab772'), alt: 'Latte art cremoso preparado con Amasee Reserva Especial' },
      { src: img('photo-1522992319-0365e5f11656'), alt: 'Manos sosteniendo un capuchino con arte latte' },
    ],
    altitude: '1.700 – 1.900 m s. n. m. (ejemplo)',
    variety: 'Castillo (ejemplo)',
    process: 'Lavado con fermentación controlada (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'espresso-huila',
    name: 'Amasee Espresso Huila',
    tagline: 'Intenso y directo: pensado para tu máquina de espresso.',
    description:
      'Tueste pensado para espresso: cuerpo alto, crema espesa y notas a cacao con un golpe de carácter. Brilla solo o con leche vaporizada.',
    longDescription:
      'Si amas el espresso con personalidad, este es tu café. Espresso Huila combina lotes de altura en un tueste medio-oscuro que desarrolla una crema densa y sabores profundos a cacao y nuez tostada. Extrae en 25–30 segundos y descubre por qué el café del Huila es famoso en cafeterías de todo el mundo.',
    notes: ['Cacao', 'Nuez tostada', 'Crema densa'],
    intensity: 5,
    intensityLabel: 'Intensa',
    roast: 'Tueste medio-oscuro',
    methods: ['Espresso', 'Moka', 'Espresso con leche'],
    presentations: [
      { label: '250 g', price: 34000 },
      { label: '500 g', price: 62000 },
      { label: '1 kg', price: 116000 },
    ],
    badge: 'Para espresso',
    sales: 275,
    isFeatured: true,
    images: [
      { src: img('photo-1517701550927-30cf4ba1dba5'), alt: 'Extracción de espresso con Amasee Espresso Huila' },
      { src: img('photo-1498804103079-a6351b050096'), alt: 'Taza de espresso oscuro con granos de café' },
      { src: img('photo-1442512595331-e89e73853f31'), alt: 'Barista sirviendo leche vaporizada sobre espresso' },
    ],
    altitude: '1.500 – 1.800 m s. n. m. (ejemplo)',
    variety: 'Mezcla de fincas aliadas (ejemplo)',
    process: 'Lavado tradicional (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'filtrado-suave',
    name: 'Amasee Filtrado Suave',
    tagline: 'Afrutado y floral, para métodos lentos y mañanas tranquilas.',
    description:
      'Perfil ligero y luminoso para V60 o Chemex: flores blancas, frutas amarillas y una acidez delicada que invita a una segunda taza.',
    longDescription:
      'Filtrado Suave es nuestra declaración de amor por los métodos lentos. Un tueste más claro que realza lo mejor del café de altura del Huila: aroma floral, dulzor de fruta madura y una taza limpia, sin residuo amargo. Pruébalo en V60 con agua a 93 °C y molienda media; te va a encantar.',
    notes: ['Floral', 'Fruta amarilla', 'Miel'],
    intensity: 2,
    intensityLabel: 'Suave',
    roast: 'Tueste claro',
    methods: ['V60', 'Chemex', 'Filtrado'],
    presentations: [
      { label: '250 g', price: 36000 },
      { label: '500 g', price: 65000 },
      { label: '1 kg', price: 122000 },
    ],
    sales: 140,
    isFeatured: true,
    images: [
      { src: img('photo-1524350876685-274059332603'), alt: 'Preparación de café en método V60 con Amasee Filtrado Suave' },
      { src: img('photo-1495474472287-4d71bcdd2085'), alt: 'Taza de café filtrado servida junto a granos de café' },
      { src: img('photo-1445116572660-236099ec97a0'), alt: 'Mesa de cafetería con café filtrado servido' },
    ],
    altitude: '1.750 – 1.950 m s. n. m. (ejemplo)',
    variety: 'Caturra (ejemplo)',
    process: 'Lavado con secado lento (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'tueste-oscuro',
    name: 'Amasee Tueste Oscuro',
    tagline: 'Cacao, nueces y un final intenso que se queda contigo.',
    description:
      'Para amantes del café fuerte: cuerpo robusto, amargor noble y notas profundas a cacao oscuro. Perfecto para espresso, moka o café turco.',
    longDescription:
      'Tueste Oscuro no pide permiso: entra con cuerpo, se queda con su final a cacao y nuez, y deja la cocina oliendo a cafetería artesanal. Lo recomendamos en espresso corto, en moka italiana o con un chorro de leche si lo quieres más amable. Intenso, sí; agresivo, nunca.',
    notes: ['Cacao oscuro', 'Nueces', 'Final intenso'],
    intensity: 5,
    intensityLabel: 'Intensa',
    roast: 'Tueste oscuro',
    methods: ['Espresso', 'Moka', 'Prensa francesa'],
    presentations: [
      { label: '250 g', price: 30000 },
      { label: '500 g', price: 54000 },
      { label: '1 kg', price: 102000 },
    ],
    sales: 180,
    images: [
      { src: img('photo-1498804103079-a6351b050096'), alt: 'Café de tueste oscuro en taza negra, Amasee Tueste Oscuro' },
      { src: img('photo-1514432324607-a09d9b4aefdd'), alt: 'Café oscuro servido con granos tostados' },
      { src: img('photo-1461023058943-07fcbe16d735'), alt: 'Granos de café tostado oscuro junto a una libreta de cata' },
    ],
    altitude: '1.400 – 1.700 m s. n. m. (ejemplo)',
    variety: 'Castillo y Caturra (ejemplo)',
    process: 'Lavado tradicional (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'seleccion-finca',
    name: 'Amasee Selección de Finca',
    tagline: 'Edición limitada con trazabilidad de origen, lote a lote.',
    description:
      'Nuestro lote más cuidado: microlote de una sola finca aliada, tostado en cantidades mínimas. Cuando se acaba, se acaba.',
    longDescription:
      'Selección de Finca es la cumbre de Amasee: un microlote trazable de una única finca de Garzón, identificado por cosecha y fecha de tueste. Perfil complejo, dulzor concentrado y notas que cambian con cada cosecha. Una experiencia para cafeteros curiosos y para regalos que sí se notan.',
    notes: ['Panela', 'Frutos rojos', 'Especias dulces'],
    intensity: 4,
    intensityLabel: 'Media-alta',
    roast: 'Tueste medio-claro',
    methods: ['Filtrado', 'V60', 'Chemex'],
    presentations: [
      { label: '250 g', price: 52000 },
      { label: '500 g', price: 95000 },
      { label: '1 kg', price: 178000 },
    ],
    badge: 'Edición limitada',
    isNew: true,
    sales: 95,
    isFeatured: true,
    images: [
      { src: img('photo-1509042239860-f550ce710b93'), alt: 'Café de microlote servido por barista, Amasee Selección de Finca' },
      { src: img('photo-1447933601403-0c6688de566e'), alt: 'Granos de café de microlote tostado junto a una taza' },
      { src: img('photo-1469474968028-56623f02e42e'), alt: 'Paisaje verde de montañas cafeteras del Huila colombiano' },
    ],
    altitude: '1.850 m s. n. m. aprox. (ejemplo)',
    variety: 'Variedad de la finca aliada (ejemplo)',
    process: 'Lavado con fermentación de 36 h (ejemplo)',
    origin: 'Finca aliada, Garzón, Huila, Colombia',
  },
  {
    id: 'madrugada-andina',
    name: 'Amasee Madrugada Andina',
    tagline: 'Ligero y vibrante, como el primer café del día en la montaña.',
    description:
      'Notas cítricas y de miel en un tueste claro, ideal para empezar el día o para métodos fríos como el cold brew suave.',
    longDescription:
      'Madrugada Andina nació pensando en el amanecer huilense: aire frío, neblina sobre los cafetales y la primera taza servida a mano. Su perfil cítrico y dulce funciona de maravilla en filtrados claros y en cold brew de extracción lenta. Ligero en cuerpo, generoso en aroma.',
    notes: ['Cítricos', 'Miel', 'Jazmín'],
    intensity: 2,
    intensityLabel: 'Suave',
    roast: 'Tueste claro',
    methods: ['Filtrado', 'Cold brew', 'V60'],
    presentations: [
      { label: '250 g', price: 33000 },
      { label: '500 g', price: 60000 },
      { label: '1 kg', price: 112000 },
    ],
    isNew: true,
    sales: 70,
    images: [
      { src: img('photo-1524350876685-274059332603'), alt: 'Café filtrado claro preparado por goteo lento' },
      { src: img('photo-1541167760496-1628856ab772'), alt: 'Taza de café claro con arte latte suave' },
      { src: img('photo-1497935586351-b67a49e012bf'), alt: 'Taza de café junto a un cuaderno en la mañana' },
    ],
    altitude: '1.700 – 1.900 m s. n. m. (ejemplo)',
    variety: 'Caturra (ejemplo)',
    process: 'Lavado tradicional (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
  {
    id: 'herencia-huilense',
    name: 'Amasee Herencia Huilense',
    tagline: 'El sabor de siempre: tradición cafetera en cada sorbo.',
    description:
      'Un perfil clásico colombiano: dulce, redondo y familiar. Como el café que preparaba la abuela, pero con estándar de especialidad.',
    longDescription:
      'Herencia Huilense es un homenaje a las cocinas de Garzón donde el café se cuela en colador de tela y se comparte sin prisa. Dulce de panela, cuerpo amable y cero complicaciones: funciona en cualquier método y en cualquier casa. Nuestro café para «el de todos los días», elevado con selección de especialidad.',
    notes: ['Panela', 'Chocolate con leche', 'Toque especiado'],
    intensity: 3,
    intensityLabel: 'Media',
    roast: 'Tueste medio',
    methods: ['Filtrado', 'Prensa francesa', 'Espresso'],
    presentations: [
      { label: '250 g', price: 28000 },
      { label: '500 g', price: 51000 },
      { label: '1 kg', price: 96000 },
    ],
    badge: 'Clásico de la casa',
    sales: 240,
    images: [
      { src: img('photo-1447933601403-0c6688de566e'), alt: 'Café clásico colombiano junto a granos tostados' },
      { src: img('photo-1521017432531-fbd92d768814'), alt: 'Personas compartiendo café en una cafetería cálida' },
      { src: img('photo-1442512595331-e89e73853f31'), alt: 'Barista preparando café de especialidad' },
    ],
    altitude: '1.500 – 1.750 m s. n. m. (ejemplo)',
    variety: 'Castillo (ejemplo)',
    process: 'Lavado tradicional (ejemplo)',
    origin: 'Garzón, Huila, Colombia',
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);

/** Ratings y conteos de reseñas — de EJEMPLO (demo: sin reseñas verificadas reales). */
export const productRatings: Record<string, { rating: number; reviews: number }> = {
  'origen-garzon': { rating: 4.9, reviews: 312 },
  'reserva-especial': { rating: 4.8, reviews: 186 },
  'espresso-huila': { rating: 4.9, reviews: 274 },
  'filtrado-suave': { rating: 4.7, reviews: 143 },
  'tueste-oscuro': { rating: 4.8, reviews: 201 },
  'seleccion-finca': { rating: 5.0, reviews: 96 },
  'madrugada-andina': { rating: 4.7, reviews: 88 },
  'herencia-huilense': { rating: 4.8, reviews: 230 },
};

export const relatedProducts = (product: Product, count = 3): Product[] =>
  products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore = a.methods.some((m) => product.methods.includes(m)) ? 1 : 0;
      const bScore = b.methods.some((m) => product.methods.includes(m)) ? 1 : 0;
      return bScore - aScore || b.sales - a.sales;
    })
    .slice(0, count);
