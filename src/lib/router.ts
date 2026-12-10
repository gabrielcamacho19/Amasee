/**
 * Router mínimo por hash (#/tienda, #/producto/:id …).
 * Ventaja: la web funciona en cualquier hosting estático (Vercel,
 * Netlify, GitHub Pages) sin configuración de rewrites y sin
 * recargar la página al navegar.
 */
export type Route =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'product'; id: string }
  | { name: 'story' }
  | { name: 'contact' }
  | { name: 'checkout' }
  | { name: 'notfound' };

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/' || path === '') return { name: 'home' };
  if (path === '/tienda') return { name: 'shop' };
  if (path === '/historia') return { name: 'story' };
  if (path === '/contacto') return { name: 'contact' };
  if (path === '/checkout') return { name: 'checkout' };
  const productMatch = path.match(/^\/producto\/([\w-]+)$/);
  if (productMatch) return { name: 'product', id: productMatch[1] };
  return { name: 'notfound' };
}

export function navigate(to: string) {
  window.location.hash = to.startsWith('/') ? to : `/${to}`;
}

export const routes = {
  home: '/',
  shop: '/tienda',
  story: '/historia',
  contact: '/contacto',
  checkout: '/checkout',
  product: (id: string) => `/producto/${id}`,
};
