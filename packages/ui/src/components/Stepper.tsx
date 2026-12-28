import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';

export interface StepperStep {
  readonly id: string;
  readonly label: ReactNode;
  readonly description?: ReactNode;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onChange'> {
  /** Steps in order, each with a short label and an optional description. */
  readonly steps: readonly StepperStep[];
  /** Index of the current step, from 0. Steps before it show as completed. */
  readonly current: number;
  /** `horizontal` (default) on wide screens; it stacks on phones. */
  readonly orientation?: 'horizontal' | 'vertical';
  /** Let people go back to a completed step. */
  readonly onStepSelect?: (index: number) => void;
  /** Accessible name for the list, such as "Set up your budget". */
  readonly 'aria-label'?: string;
}

/**
 * Progress through a multi-step form or onboarding. Completed steps can be made
 * clickable with `onStepSelect`; later steps never are.
 */
export const Stepper = forwardRef<HTMLElement, StepperProps>(function Stepper(
  { steps, current, orientation = 'horizontal', onStepSelect, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  return (
    <nav ref={ref} className={cx('sl-stepper', `sl-stepper--${orientation}`, className)} {...rest}>
      <p className="sl-visually-hidden" aria-live="polite">
        {t('step.progress', { current: Math.min(current + 1, steps.length), total: steps.length })}
      </p>
      <ol className="sl-stepper__list">
        {steps.map((step, index) => {
          const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming';
          const marker = (
            <span className="sl-stepper__marker" aria-hidden="true">
              {state === 'complete' ? <Icon icon={Check} size="xs" /> : index + 1}
            </span>
          );
          const text = (
            <span className="sl-stepper__text">
              <span className="sl-stepper__label">{step.label}</span>
              {step.description !== undefined && (
                <span className="sl-stepper__desc">{step.description}</span>
              )}
              {state === 'complete' && (
                <span className="sl-visually-hidden">, {t('step.completed')}</span>
              )}
            </span>
          );
          return (
            <li
              key={step.id}
              className={cx('sl-stepper__step', `sl-stepper__step--${state}`)}
              {...(state === 'current' ? { 'aria-current': 'step' as const } : {})}
            >
              {state === 'complete' && onStepSelect ? (
                <button
                  type="button"
                  className="sl-stepper__button"
                  onClick={() => onStepSelect(index)}
                >
                  {marker}
                  {text}
                </button>
              ) : (
                <span className="sl-stepper__button">
                  {marker}
                  {text}
                </span>
              )}
              {index < steps.length - 1 && (
                <span className="sl-stepper__connector" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

Stepper.displayName = 'Stepper';
