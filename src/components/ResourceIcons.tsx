import type { ResourceKey } from '../types/resources';

interface IconProps {
  className?: string;
}

/**
 * Ícone simples de tora de madeira.
 */
export function MadeiraIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 8.5C5 6.84 6.12 5.5 7.5 5.5H17.5C18.88 5.5 20 6.84 20 8.5V15.5C20 17.16 18.88 18.5 17.5 18.5H7.5C6.12 18.5 5 17.16 5 15.5V8.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <ellipse
        cx="7.5"
        cy="12"
        rx="2.5"
        ry="6.5"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="7.5" cy="12" r="0.9" fill="currentColor" />
      <path
        d="M12.5 9.5H16.5M13.5 14.5H17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Ícone simples de bloco de pedra facetado.
 */
export function PedraIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 15.5L6.5 8.5L12.5 5.5L18.5 9L19.5 16L14 19H7.5L4.5 15.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 8.5L12 11.5L18.5 9M12 11.5V19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Ícone simples de lingote de ferro.
 */
export function FerroIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.5 16.5L6.5 8.5H17.5L20.5 16.5H3.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 11.5H16.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.5 8.5L8.2 16.5M17.5 8.5L15.8 16.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * Ícone simples de moeda de ouro.
 */
export function OuroIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="8.25"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle
        cx="12"
        cy="12"
        r="5.25"
        stroke="currentColor"
        strokeWidth="1.35"
        opacity="0.75"
      />
      <path
        d="M12 9.2L13 11L14.8 12L13 13L12 14.8L11 13L9.2 12L11 11L12 9.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export const RESOURCE_STYLES: Record<
  ResourceKey,
  {
    iconColor: string;
    iconBg: string;
    focusRing: string;
  }
> = {
  madeira: {
    iconColor: 'text-orange-800',
    iconBg: 'bg-orange-50 border-orange-200/90',
    focusRing: 'focus-within:border-orange-600 focus-within:ring-orange-500/20',
  },
  pedra: {
    iconColor: 'text-slate-600',
    iconBg: 'bg-slate-100 border-slate-300/80',
    focusRing: 'focus-within:border-slate-500 focus-within:ring-slate-400/25',
  },
  ferro: {
    iconColor: 'text-sky-700',
    iconBg: 'bg-sky-50 border-sky-200/90',
    focusRing: 'focus-within:border-sky-600 focus-within:ring-sky-500/20',
  },
  ouro: {
    iconColor: 'text-yellow-700',
    iconBg: 'bg-yellow-50 border-yellow-300/90',
    focusRing: 'focus-within:border-yellow-600 focus-within:ring-yellow-500/20',
  },
};

export function ResourceIcon({
  resource,
  className = 'w-5 h-5',
}: {
  resource: ResourceKey;
  className?: string;
}) {
  switch (resource) {
    case 'madeira':
      return <MadeiraIcon className={className} />;
    case 'pedra':
      return <PedraIcon className={className} />;
    case 'ferro':
      return <FerroIcon className={className} />;
    case 'ouro':
      return <OuroIcon className={className} />;
  }
}
