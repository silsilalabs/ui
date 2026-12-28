import { forwardRef, type KeyboardEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';

export interface SegmentedOption<T extends string = string> {
  readonly value: T;
  readonly label: ReactNode;
  readonly icon?: LucideIcon;
  readonly disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  /** Segments to show, in order. */
  readonly options: readonly SegmentedOption<T>[];
  /** Value of the selected segment. */
  readonly value: T;
  /** Called with the value of the segment picked by click or arrow key. */
  readonly onChange: (value: T) => void;
  /** Accessible name for the group, such as "Period". */
  readonly 'aria-label': string;
  /** Stretch to the container's width, with the segments sharing the space. */
  readonly fullWidth?: boolean;
  /** Extra class for the group element. */
  readonly className?: string;
}

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps<string>>(
  function SegmentedControl(
    { options, value, onChange, 'aria-label': ariaLabel, fullWidth = false, className },
    ref,
  ) {
    const { direction } = useTheme();
    const enabledOptions = options.filter((o) => !o.disabled);

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentVal: string) {
      const idx = enabledOptions.findIndex((o) => o.value === currentVal);
      if (idx === -1 || enabledOptions.length < 2) return;
      const forwardKey = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const backwardKey = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';

      let nextIdx: number | null = null;
      if (event.key === forwardKey) nextIdx = (idx + 1) % enabledOptions.length;
      else if (event.key === backwardKey)
        nextIdx = (idx - 1 + enabledOptions.length) % enabledOptions.length;

      if (nextIdx !== null) {
        event.preventDefault();
        const nextOpt = enabledOptions[nextIdx];
        if (nextOpt) onChange(nextOpt.value);
      }
    }

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={ariaLabel}
        className={cx('sl-segmented', fullWidth && 'sl-segmented--full', className)}
      >
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={opt.disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(opt.value)}
              onKeyDown={(e) => handleKeyDown(e, opt.value)}
              className="sl-segmented__btn"
            >
              {opt.icon && <Icon icon={opt.icon} size="xs" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  },
) as <T extends string = string>(
  props: SegmentedControlProps<T> & { ref?: React.Ref<HTMLDivElement> },
) => React.ReactElement;
