import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Text } from '../foundations/Text.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';

export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Current amount, from 0 to `max`. Values outside that range are clamped. */
  readonly value?: number;
  /** Amount that counts as full. */
  readonly max?: number;
  /** Text above the bar. A string label also names the bar for screen readers. */
  readonly label?: ReactNode;
  /** Replaces the percentage shown at the end of the header. */
  readonly valueLabel?: ReactNode;
  /** Shows the percentage at the end of the header. */
  readonly showValue?: boolean;
  /** Shows a moving stripe when the amount is not known. */
  readonly indeterminate?: boolean;
  /** Colour of the fill. */
  readonly tone?: ProgressTone;
  /** Name for the bar when `label` is not a string. */
  readonly 'aria-label'?: string;
}

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    value = 0,
    max = 100,
    label,
    valueLabel,
    showValue = false,
    indeterminate = false,
    tone = 'primary',
    'aria-label': ariaLabel,
    className,
    ...rest
  },
  ref,
) {
  const { locale } = useTheme();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(safeMax, Math.max(0, value));
  const pct = (clamped / safeMax) * 100;
  const formattedPct = new Intl.NumberFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(clamped / safeMax);

  return (
    <div ref={ref} className={cx('sl-progress', className)} {...rest}>
      {(label !== undefined || showValue || valueLabel !== undefined) && (
        <div className="sl-progress__header">
          {label !== undefined && (
            <Text as="span" variant="label" weight="medium">
              {label}
            </Text>
          )}
          {(valueLabel !== undefined || (showValue && !indeterminate)) && (
            <Text as="span" variant="caption" tone="muted" tabular>
              {valueLabel ?? formattedPct}
            </Text>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : clamped}
        className="sl-progress__track"
      >
        <div
          className={cx(
            'sl-progress__bar',
            tone !== 'primary' && `sl-progress__bar--${tone}`,
            indeterminate && 'sl-progress__bar--indeterminate',
          )}
          style={indeterminate ? undefined : { inlineSize: `${pct}%` }}
        />
      </div>
    </div>
  );
});

ProgressBar.displayName = 'ProgressBar';

export interface ProgressRingProps extends HTMLAttributes<HTMLDivElement> {
  /** Current amount, from 0 to `max`. Values outside that range are clamped. */
  readonly value: number;
  /** Amount that counts as full. */
  readonly max?: number;
  /** Diameter in pixels (default 72). */
  readonly size?: number;
  /** Stroke thickness in pixels (default 7). */
  readonly strokeWidth?: number;
  /** Colour of the fill. */
  readonly tone?: ProgressTone;
  /** Caption under the ring. A string label also names the ring for screen readers. */
  readonly label?: ReactNode;
  /** Replaces the percentage in the middle. */
  readonly valueLabel?: ReactNode;
  /** Name for the ring when `label` is not a string. */
  readonly 'aria-label'?: string;
}

export const ProgressRing = forwardRef<HTMLDivElement, ProgressRingProps>(function ProgressRing(
  {
    value,
    max = 100,
    size = 72,
    strokeWidth = 7,
    tone = 'primary',
    label,
    valueLabel,
    'aria-label': ariaLabel,
    className,
    ...rest
  },
  ref,
) {
  const { locale } = useTheme();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(safeMax, Math.max(0, value));
  const ratio = clamped / safeMax;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const formattedPct = new Intl.NumberFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(ratio);

  return (
    <div ref={ref} className={cx('sl-ring', className)} {...rest}>
      <div
        role="progressbar"
        aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className="sl-ring__wrap"
        style={{ inlineSize: size, blockSize: size }}
      >
        <svg className="sl-ring__svg" width={size} height={size} aria-hidden="true">
          <circle
            className="sl-ring__track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <circle
            className={cx('sl-ring__fill', tone !== 'primary' && `sl-ring__fill--${tone}`)}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="sl-ring__value">{valueLabel ?? formattedPct}</span>
      </div>
      {label !== undefined && (
        <Text as="span" variant="caption" tone="muted" weight="medium">
          {label}
        </Text>
      )}
    </div>
  );
});

ProgressRing.displayName = 'ProgressRing';
