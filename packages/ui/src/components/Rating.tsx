import { forwardRef, type ReactNode } from 'react';
import { Star } from 'lucide-react';
import {
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  Text as AriaText,
  type RadioGroupProps as AriaRadioGroupProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { useFormatter } from '../lib/format.js';
import type { DataAttributes } from '../lib/props.js';
import { cx } from '../lib/variants.js';

/** Native and react-aria props passed to the group, such as `data-*` and events. */
type RatingPassThrough = Omit<
  AriaRadioGroupProps,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'isDisabled'
  | 'isReadOnly'
  | 'isRequired'
  | 'isInvalid'
  | 'orientation'
  | 'aria-label'
  | 'children'
  | 'className'
  | 'style'
  | 'render'
  | 'validate'
> &
  DataAttributes;

export interface RatingProps extends RatingPassThrough {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. Defaults to the "Rating" message. */
  readonly 'aria-label'?: string;
  /** Help text under the stars, linked to the group. */
  readonly hint?: ReactNode;
  /** Error message. Marks the group invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Whole stars from 1 to `max`, or 0 for none. */
  readonly value?: number;
  /** Starting stars when uncontrolled. */
  readonly defaultValue?: number;
  /** Called with the number of stars chosen. */
  readonly onChange?: (value: number) => void;
  /** Number of stars. Defaults to 5. */
  readonly max?: number;
  /** Star size. Defaults to `md`. */
  readonly size?: 'sm' | 'md';
  /** Turns off every star. */
  readonly disabled?: boolean;
  /** Marks the group required. */
  readonly required?: boolean;
  /** Class for the group element. */
  readonly className?: string;
}

/**
 * Star rating that people set with a tap or the arrow keys. For showing a rating
 * that cannot change, such as an average of 4.3, use `RatingDisplay`.
 */
export const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    label,
    'aria-label': ariaLabel,
    hint,
    error,
    value,
    defaultValue,
    onChange,
    max = 5,
    size = 'md',
    disabled,
    required,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  return (
    <AriaRadioGroup
      {...rest}
      ref={ref}
      orientation="horizontal"
      className={cx('sl-field', 'sl-rating', `sl-rating--${size}`, className)}
      isInvalid={Boolean(error)}
      {...(value !== undefined ? { value: value > 0 ? String(value) : null } : {})}
      {...(defaultValue !== undefined && defaultValue > 0
        ? { defaultValue: String(defaultValue) }
        : {})}
      {...(onChange !== undefined ? { onChange: (next: string) => onChange(Number(next)) } : {})}
      {...(disabled !== undefined ? { isDisabled: disabled } : {})}
      {...(required !== undefined ? { isRequired: required } : {})}
      {...(label === undefined ? { 'aria-label': ariaLabel ?? t('rating.label') } : {})}
    >
      {({ state }) => {
        const current = state.selectedValue ? Number(state.selectedValue) : 0;
        return (
          <>
            {label !== undefined && <AriaLabel className="sl-field__label-row">{label}</AriaLabel>}
            <div className="sl-rating__stars">
              {Array.from({ length: max }, (_, index) => {
                const stars = index + 1;
                return (
                  <AriaRadio
                    key={stars}
                    value={String(stars)}
                    aria-label={t('rating.stars', { count: stars, max })}
                    className={cx('sl-rating__star', stars <= current && 'sl-rating__star--on')}
                  >
                    <Icon icon={Star} size={size === 'sm' ? 'sm' : 'md'} />
                  </AriaRadio>
                );
              })}
            </div>
            {error ? (
              <AriaText slot="errorMessage" className="sl-field__error">
                {error}
              </AriaText>
            ) : (
              hint && (
                <AriaText slot="description" className="sl-field__hint">
                  {hint}
                </AriaText>
              )
            )}
          </>
        );
      }}
    </AriaRadioGroup>
  );
});

Rating.displayName = 'Rating';

export interface RatingDisplayProps {
  /** Rating to show, such as 4.3. Rounded to the nearest half star. */
  readonly value: number;
  /** Number of stars. Defaults to 5. */
  readonly max?: number;
  /** Number of ratings, shown after the stars when given. */
  readonly count?: number;
  /** Star size. Defaults to `sm`. */
  readonly size?: 'sm' | 'md';
  /** Class for the wrapper. */
  readonly className?: string;
}

/** Read-only stars for an average or a past rating, with an accessible summary. */
export const RatingDisplay = forwardRef<HTMLSpanElement, RatingDisplayProps>(function RatingDisplay(
  { value, max = 5, count, size = 'sm', className },
  ref,
) {
  const { t } = useMessages();
  const format = useFormatter();
  const rounded = Math.round(Math.min(Math.max(value, 0), max) * 2) / 2;
  const summary = t('rating.summary', {
    value: format.number(rounded, { maximumFractionDigits: 1 }),
    max,
  });
  return (
    <span
      ref={ref}
      role="img"
      aria-label={count !== undefined ? `${summary}, ${t('rating.count', { count })}` : summary}
      className={cx('sl-rating-display', `sl-rating--${size}`, className)}
    >
      {Array.from({ length: max }, (_, index) => {
        const fill = Math.min(Math.max(rounded - index, 0), 1);
        return (
          <span
            key={index}
            className={cx(
              'sl-rating-display__star',
              fill === 1 && 'sl-rating-display__star--on',
              fill === 0.5 && 'sl-rating-display__star--half',
            )}
            aria-hidden="true"
          >
            <Icon icon={Star} size={size === 'sm' ? 'xs' : 'sm'} />
            {fill === 0.5 && (
              <span className="sl-rating-display__half">
                <Icon icon={Star} size={size === 'sm' ? 'xs' : 'sm'} />
              </span>
            )}
          </span>
        );
      })}
      {count !== undefined && (
        <span className="sl-rating-display__count" aria-hidden="true">
          ({format.number(count)})
        </span>
      )}
    </span>
  );
});

RatingDisplay.displayName = 'RatingDisplay';
