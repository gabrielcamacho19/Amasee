import type { CSSProperties } from 'react';

/**
 * Efectos ambientales de café, reutilizables en toda la página:
 * vapor que sube suavemente y granos flotando. Todo decorativo
 * (aria-hidden, pointer-events-none) y desactivado en CSS si el
 * usuario prefiere movimiento reducido (salvo forzado con el toggle).
 */

/** Un grano de café estilizado (elipse con su surco central). */
export function CoffeeBean({
  size = 24,
  className = '',
  style,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size * 1.35}
      viewBox="0 0 20 28"
      className={className}
      style={style}
      aria-hidden
    >
      <ellipse cx="10" cy="14" rx="8.6" ry="12.6" fill="currentColor" />
      <path
        d="M10 3.5 C6.5 10 13.5 18 10 24.5"
        fill="none"
        stroke="rgba(251,248,242,0.65)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BeanSpot {
  left: string;
  top: string;
  size: number;
  rotate: number;
  delay: number;
  duration: number;
}

const DEFAULT_SPOTS: BeanSpot[] = [
  { left: '4%', top: '12%', size: 26, rotate: 24, delay: 0, duration: 7 },
  { left: '10%', top: '58%', size: 18, rotate: -30, delay: 1.2, duration: 8 },
  { left: '88%', top: '16%', size: 32, rotate: 55, delay: 0.6, duration: 9 },
  { left: '93%', top: '64%', size: 20, rotate: -12, delay: 2, duration: 7.5 },
  { left: '76%', top: '84%', size: 16, rotate: 40, delay: 1.6, duration: 8.5 },
  { left: '22%', top: '86%', size: 22, rotate: -48, delay: 0.3, duration: 7.2 },
];

/** Campo de granos flotando suavemente sobre el fondo de una sección. */
export function BeanField({
  className = 'text-cocoa-700/15',
  spots = DEFAULT_SPOTS,
}: {
  className?: string;
  spots?: BeanSpot[];
}) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {spots.map((s, i) => (
        <span
          key={i}
          className="absolute block"
          style={{ left: s.left, top: s.top, transform: `rotate(${s.rotate}deg)` }}
        >
          <span
            className="block animate-beanFloat"
            style={{ animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
          >
            <CoffeeBean size={s.size} />
          </span>
        </span>
      ))}
    </span>
  );
}

/** Divisor con un chorro ondulado que fluye (dash animado): separa secciones con un guiño al vertido. */
export function PourDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 24"
      preserveAspectRatio="none"
      aria-hidden
      className={`h-5 w-full ${className}`}
    >
      <path
        d="M0 12 C150 2 300 22 450 12 C600 2 750 22 900 12 C1050 2 1150 18 1200 12"
        fill="none"
        stroke="#C08A3E"
        strokeWidth="2"
        strokeDasharray="8 10"
        strokeLinecap="round"
        opacity="0.65"
        className="animate-dashFlow"
      />
      <circle cx="600" cy="12" r="3.5" fill="#C2622B" opacity="0.8" />
    </svg>
  );
}

/** Columnas de vapor ascendiendo (úsalo dentro de un contenedor `relative`). */
export function SteamRiser({
  count = 3,
  className = '',
}: {
  count?: number;
  className?: string;
}) {
  return (
    <span aria-hidden className={`pointer-events-none flex items-end gap-2.5 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="block h-16 w-2.5 animate-steamRise rounded-full bg-white/70 blur-[6px]"
          style={{ animationDelay: `${i * 0.8}s`, animationDuration: `${3 + i * 0.5}s` }}
        />
      ))}
    </span>
  );
}
