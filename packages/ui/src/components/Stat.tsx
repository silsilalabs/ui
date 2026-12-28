import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { Text } from '../foundations/Text.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  /** What the number is, such as "Net balance". */
  readonly label: ReactNode;
  /** Formatted string or element to display, or supply `numericValue` for animated count-up. */
  readonly value?: ReactNode;
  /** Optional numeric value to animate on mount/change when `animate` is true. */
  readonly numericValue?: number;
  /** Custom formatter for `numericValue` (defaults to Intl.NumberFormat for current locale). */
  readonly formatValue?: (value: number) => string;
  /** Animate `numericValue` from 0 to target (respects reduced motion). */
  readonly animate?: boolean;
  /** Optional trend badge or delta description rendered below the value. */
  readonly delta?: ReactNode;
  /** Muted note after the delta, such as "vs last month". */
  readonly helperText?: ReactNode;
  /** Icon at the end of the label row. */
  readonly icon?: LucideIcon;
  /** Tinted card with a larger value, for the main figure on a screen. */
  readonly hero?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat(
  {
    label,
    value,
    numericValue,
    formatValue,
    animate = false,
    delta,
    helperText,
    icon,
    hero = false,
    className,
    ...rest
  },
  ref,
) {
  const { locale, reducedMotion } = useTheme();
  const skipMotion = reducedMotion || prefersReducedMotion();
  const [displayNum, setDisplayNum] = useState<number>(numericValue ?? 0);
  const prevTargetRef = useRef<number>(animate && !skipMotion ? 0 : (numericValue ?? 0));

  useEffect(() => {
    if (numericValue === undefined) return;
    if (!animate || skipMotion || typeof requestAnimationFrame !== 'function') {
      setDisplayNum(numericValue);
      prevTargetRef.current = numericValue;
      return;
    }

    const startVal = prevTargetRef.current;
    const endVal = numericValue;
    const durationMs = 450;
    let startTime: number | null = null;
    let rafId = 0;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayNum(startVal + (endVal - startVal) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayNum(endVal);
        prevTargetRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [numericValue, animate, skipMotion]);

  const renderedValue =
    value !== undefined
      ? value
      : numericValue !== undefined
        ? formatValue
          ? formatValue(displayNum)
          : new Intl.NumberFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
              maximumFractionDigits: Number.isInteger(numericValue) ? 0 : 2,
            }).format(Number.isInteger(numericValue) ? Math.round(displayNum) : displayNum)
        : null;

  return (
    <div ref={ref} className={cx('sl-stat', hero && 'sl-stat--hero', className)} {...rest}>
      <div className="sl-stat__header">
        <Text as="span" variant="label" tone={hero ? 'inherit' : 'muted'} weight="medium">
          {label}
        </Text>
        {icon && <Icon icon={icon} size="sm" />}
      </div>
      <div className="sl-stat__value">{renderedValue}</div>
      {(delta !== undefined || helperText !== undefined) && (
        <div className="sl-inline sl-gap-2 sl-align-center sl-inline--wrap">
          {delta}
          {helperText !== undefined && (
            <Text as="span" variant="caption" tone={hero ? 'inherit' : 'muted'}>
              {helperText}
            </Text>
          )}
        </div>
      )}
    </div>
  );
});

Stat.displayName = 'Stat';
