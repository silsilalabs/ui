import { createContext, forwardRef, useContext, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Check } from 'lucide-react';
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';

type Mode = 'single' | 'multiple';
const ModeContext = createContext<Mode>('single');

interface ChoiceCardGroupBaseProps {
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. */
  readonly 'aria-label'?: string;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly name?: string;
  /** Narrowest card width before the grid wraps. Defaults to `14rem`. */
  readonly minCardWidth?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
}

export interface ChoiceCardSingleProps extends ChoiceCardGroupBaseProps {
  /** One card at a time (radio cards). The default. */
  readonly selectionMode?: 'single';
  readonly value?: string | null;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
}

export interface ChoiceCardMultipleProps extends ChoiceCardGroupBaseProps {
  /** Any number of cards (checkbox cards). */
  readonly selectionMode: 'multiple';
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onChange?: (value: string[]) => void;
}

export type ChoiceCardGroupProps = ChoiceCardSingleProps | ChoiceCardMultipleProps;

/**
 * Whole-card options: a radio group (`selectionMode="single"`, default) or a checkbox
 * group (`"multiple"`) whose items are cards with a title, description and icon.
 */
export const ChoiceCardGroup = forwardRef<HTMLDivElement, ChoiceCardGroupProps>(
  function ChoiceCardGroup(props, ref) {
    const { t } = useMessages();
    const {
      label,
      hint,
      error,
      required = false,
      disabled,
      name,
      minCardWidth = '14rem',
      className,
      style,
      children,
    } = props;
    const ariaLabel = props['aria-label'];

    const shared = {
      ref,
      isRequired: required,
      isInvalid: Boolean(error),
      className: cx('sl-field', 'sl-choice-card-group', className),
      ...(disabled !== undefined ? { isDisabled: disabled } : {}),
      ...(name !== undefined ? { name } : {}),
      ...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {}),
      ...(style !== undefined ? { style } : {}),
    };

    const body = (
      <>
        {label !== undefined && (
          <AriaLabel className="sl-field__label-row">
            <span>{label}</span>
            {required && (
              <>
                <span className="sl-field__required" aria-hidden="true">
                  *
                </span>
                <VisuallyHidden>{t('a11y.required')}</VisuallyHidden>
              </>
            )}
          </AriaLabel>
        )}
        <div
          className="sl-choice-card-grid"
          style={{ '--sl-choice-card-min': minCardWidth } as CSSProperties}
        >
          {children}
        </div>
        {error ? (
          <p role="alert" className="sl-field__error">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </p>
        ) : (
          hint && <p className="sl-field__hint">{hint}</p>
        )}
      </>
    );

    if (props.selectionMode === 'multiple') {
      const { value, defaultValue, onChange } = props;
      return (
        <ModeContext.Provider value="multiple">
          <AriaCheckboxGroup
            {...shared}
            {...(value !== undefined ? { value: [...value] } : {})}
            {...(defaultValue !== undefined ? { defaultValue: [...defaultValue] } : {})}
            {...(onChange !== undefined ? { onChange } : {})}
          >
            {body}
          </AriaCheckboxGroup>
        </ModeContext.Provider>
      );
    }

    const { value, defaultValue, onChange } = props;
    return (
      <ModeContext.Provider value="single">
        <AriaRadioGroup
          {...shared}
          {...(value !== undefined ? { value } : {})}
          {...(defaultValue !== undefined ? { defaultValue } : {})}
          {...(onChange !== undefined ? { onChange } : {})}
        >
          {body}
        </AriaRadioGroup>
      </ModeContext.Provider>
    );
  },
);

ChoiceCardGroup.displayName = 'ChoiceCardGroup';

export interface ChoiceCardProps {
  readonly value: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly icon?: LucideIcon;
  /** Extra content at the end of the card, such as a price or a badge. */
  readonly meta?: ReactNode;
  readonly disabled?: boolean;
  readonly className?: string;
}

/** One card in a `ChoiceCardGroup`. The whole card is the hit area. */
export const ChoiceCard = forwardRef<HTMLLabelElement, ChoiceCardProps>(function ChoiceCard(
  { value, title, description, icon, meta, disabled, className },
  ref,
) {
  const mode = useContext(ModeContext);
  const content = (
    <>
      {icon && (
        <span className="sl-choice-card__icon" aria-hidden="true">
          <Icon icon={icon} size="md" />
        </span>
      )}
      <span className="sl-choice-card__text">
        <span className="sl-choice-card__title">{title}</span>
        {description !== undefined && <span className="sl-choice-card__desc">{description}</span>}
      </span>
      {meta !== undefined && <span className="sl-choice-card__meta">{meta}</span>}
      <span
        className={cx(
          'sl-choice-card__indicator',
          mode === 'multiple' && 'sl-choice-card__indicator--box',
        )}
        aria-hidden="true"
      >
        <Icon icon={Check} size="xs" />
      </span>
    </>
  );
  const shared = {
    ref,
    value,
    className: cx('sl-choice-card', className),
    ...(disabled !== undefined ? { isDisabled: disabled } : {}),
  };
  return mode === 'multiple' ? (
    <AriaCheckbox {...shared}>{content}</AriaCheckbox>
  ) : (
    <AriaRadio {...shared}>{content}</AriaRadio>
  );
});

ChoiceCard.displayName = 'ChoiceCard';
