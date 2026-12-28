import { forwardRef, type HTMLAttributes } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { variants, type VariantProps } from '../lib/variants.js';

const spinnerVariants = variants({
  base: 'sl-spinner',
  variants: {
    size: {
      xs: 'sl-spinner--xs',
      sm: 'sl-spinner--sm',
      md: 'sl-spinner--md',
      lg: 'sl-spinner--lg',
    },
    tone: {
      inherit: 'sl-tone-inherit',
      primary: 'sl-tone-primary',
      muted: 'sl-tone-muted',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'inherit',
  },
});

export interface SpinnerProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, VariantProps<typeof spinnerVariants> {
  /** Text for screen readers. Defaults to "Loading…". */
  readonly label?: string;
  /** Hides the spinner from screen readers, when nearby text already says it is loading. */
  readonly decorative?: boolean;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size, tone, label, decorative = false, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const accessibleLabel = label ?? t('loading.default');

  return (
    <span
      ref={ref}
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : accessibleLabel}
      aria-hidden={decorative ? true : undefined}
      className={spinnerVariants({
        ...(size !== undefined ? { size } : {}),
        ...(tone !== undefined ? { tone } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Spinner.displayName = 'Spinner';
