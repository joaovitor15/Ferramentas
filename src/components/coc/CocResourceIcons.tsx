import type { CocResourceKey } from '../../types/coc';

interface CocResourceIconProps {
  resource: CocResourceKey;
  className?: string;
}

export function CocResourceIcon({
  resource,
  className = 'w-4 h-4',
}: CocResourceIconProps) {
  switch (resource) {
    case 'gold':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="6.2" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
          <path d="M12 8.2v7.6M9.6 10.6c0-1 1.1-1.6 2.4-1.6s2.4.6 2.4 1.6-1.1 1.4-2.4 1.6-2.4.6-2.4 1.6 1.1 1.6 2.4 1.6 2.4-.6 2.4-1.6" stroke="#92400E" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'elixir':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.5C12 2.5 5.5 10.1 5.5 14.6C5.5 18.4 8.4 21.5 12 21.5C15.6 21.5 18.5 18.4 18.5 14.6C18.5 10.1 12 2.5 12 2.5Z"
            fill="#D946EF"
            stroke="#86198F"
            strokeWidth="1.5"
          />
          <path
            d="M9.5 15.2C9.5 16.9 10.6 18.1 12 18.1"
            stroke="#FAE8FF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dark_elixir':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.5C12 2.5 5.5 10.1 5.5 14.6C5.5 18.4 8.4 21.5 12 21.5C15.6 21.5 18.5 18.4 18.5 14.6C18.5 10.1 12 2.5 12 2.5Z"
            fill="#334155"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          <path
            d="M9.5 15.2C9.5 16.9 10.6 18.1 12 18.1"
            stroke="#94A3B8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'builder_gold':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 20.5,7.4 20.5,16.6 12,21.5 3.5,16.6 3.5,7.4"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="1.5"
          />
          <polygon
            points="12,6.2 17.2,9.2 17.2,14.8 12,17.8 6.8,14.8 6.8,9.2"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.1"
          />
        </svg>
      );
    case 'builder_elixir':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="5"
            y="4.5"
            width="14"
            height="15"
            rx="4"
            fill="#0EA5E9"
            stroke="#0369A1"
            strokeWidth="1.5"
          />
          <path
            d="M12 7.5C12 7.5 8.5 11.4 8.5 13.7C8.5 15.6 10.1 17.1 12 17.1C13.9 17.1 15.5 15.6 15.5 13.7C15.5 11.4 12 7.5 12 7.5Z"
            fill="#E0F2FE"
          />
        </svg>
      );
    case 'gems':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 20,9 17,20.5 7,20.5 4,9"
            fill="#10B981"
            stroke="#065F46"
            strokeWidth="1.5"
          />
          <polygon points="12,5.5 16.5,9.5 14.8,17.5 9.2,17.5 7.5,9.5" fill="#A7F3D0" />
        </svg>
      );
    case 'shiny_ore':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 19.5,8.5 16.5,20.5 7.5,20.5 4.5,8.5"
            fill="#38BDF8"
            stroke="#0369A1"
            strokeWidth="1.5"
          />
          <polygon points="12,6 15.5,9.5 14,17 10,17 8.5,9.5" fill="#E0F2FE" />
        </svg>
      );
    case 'glowy_ore':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 20,12 12,21.5 4,12"
            fill="#A855F7"
            stroke="#6B21A8"
            strokeWidth="1.5"
          />
          <polygon points="12,6.5 16,12 12,17.5 8,12" fill="#F3E8FF" />
        </svg>
      );
    case 'starry_ore':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2.5 14.9,8.7 21.5,9.5 16.6,14.1 17.9,20.7 12,17.4 6.1,20.7 7.4,14.1 2.5,9.5 9.1,8.7"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
