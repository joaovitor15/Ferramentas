import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  id?: string;
  ariaControls?: string;
}

interface SegmentedTabsProps<T extends string> {
  options: readonly SegmentedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  roleMode?: 'tablist' | 'group';
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  roleMode = 'tablist',
  className = '',
}: SegmentedTabsProps<T>) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isTablist = roleMode === 'tablist';

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!isTablist || options.length < 2) {
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onChange(options[nextIndex].value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role={roleMode}
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full min-w-0 ${className}`.trim()}
    >
      {options.map((option, index) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            id={option.id}
            type="button"
            role={isTablist ? 'tab' : undefined}
            aria-selected={isTablist ? active : undefined}
            aria-pressed={!isTablist ? active : undefined}
            aria-controls={option.ariaControls}
            tabIndex={isTablist ? (active ? 0 : -1) : undefined}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`group cursor-pointer select-none min-h-[44px] sm:min-h-[40px] max-w-full px-3.5 sm:px-4.5 py-2 rounded-full text-xs sm:text-sm leading-tight text-center inline-flex items-center justify-center gap-1.5 sm:gap-2 border transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-1 ${
              active
                ? 'bg-blue-50/75 text-blue-700 font-semibold border-blue-200/90 shadow-2xs ring-1 ring-blue-600/10'
                : 'bg-transparent text-slate-600 font-medium border-transparent hover:text-slate-900 hover:bg-slate-100/90'
            }`}
          >
            {option.icon && (
              <span
                className={`shrink-0 transition-colors duration-200 ${
                  active
                    ? 'text-blue-600'
                    : 'text-slate-400 group-hover:text-slate-600'
                }`}
                aria-hidden="true"
              >
                {option.icon}
              </span>
            )}
            <span className="min-w-0 truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
