import { createContext, forwardRef, useContext, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Check } from 'lucide-react';
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps as AriaCheckboxProps,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
  Text as AriaText,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';

type Mode = 'single' | 'multiple';
const ModeContext = createContext<Mode>('single');

/** Props the group manages itself; everything else is passed to the group element. */
type ManagedGroupKeys =
  | keyof ChoiceCardGroupBaseProps
  | 'selectionMode'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'isRequired'
  | 'isDisabled'
  | 'isInvalid'
  | 'validationBehavior'
  | 'validate'
  | 'render';

/** Native and react-aria props shared by both group kinds, such as `id`, `data-*` and events. */
type ChoiceCardGroupPassThrough = Omit<
  Pick<AriaRadioGroupProps, Extract<keyof AriaRadioGroupProps, keyof AriaCheckboxGroupProps>>,
  ManagedGroupKeys
> & { readonly [dataAttribute: `data-${string}`]: string | number | boolean | undefined };

interface ChoiceCardGroupBaseProps {
  /** Visible group label. */
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. */
  readonly 'aria-label'?: string;
  /** Help text under the cards. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the group invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Marks the group required and shows a marker after the label. */
  readonly required?: boolean;
  /** Turns off every card. */
  readonly disabled?: boolean;
  /** Form field name. */
  readonly name?: string;
  /** Narrowest card width before the grid wraps. Defaults to `14rem`. */
  readonly minCardWidth?: string;
  /** Class for the group element. */
  readonly className?: string;
  /** Inline style for the group element. */
  readonly style?: CSSProperties;
  /** The `ChoiceCard` items. */
  readonly children: ReactNode;
}

export interface ChoiceCardSingleProps
  extends ChoiceCardGroupBaseProps, ChoiceCardGroupPassThrough {
  /** One card at a time (radio cards). The default. */
  readonly selectionMode?: 'single';
  /** Value of the chosen card, or null for none. */
  readonly value?: string | null;
  /** Starting value when uncontrolled. */
  readonly defaultValue?: string;
  /** Called with the value of the chosen card. */
  readonly onChange?: (value: string) => void;
}

export interface ChoiceCardMultipleProps
  extends ChoiceCardGroupBaseProps, ChoiceCardGroupPassThrough {
  /** Any number of cards (checkbox cards). */
  readonly selectionMode: 'multiple';
  /** Values of the chosen cards. */
  readonly value?: readonly string[];
  /** Starting values when uncontrolled. */
  readonly defaultValue?: readonly string[];
  /** Called with the values of all chosen cards. */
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
      selectionMode: _selectionMode,
      value: _value,
      defaultValue: _defaultValue,
      onChange: _onChange,
      'aria-label': ariaLabel,
      ...rest
    } = props;

    const shared = {
      ...rest,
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
          <AriaText slot="errorMessage" elementType="p" role="alert" className="sl-field__error">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </AriaText>
        ) : (
          hint && (
            <AriaText slot="description" elementType="p" className="sl-field__hint">
              {hint}
            </AriaText>
          )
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

/** Native and react-aria props shared by radio and checkbox cards, such as `id` and events. */
type ChoiceCardPassThrough = Omit<
  Pick<AriaRadioProps, Extract<keyof AriaRadioProps, keyof AriaCheckboxProps>>,
  'value' | 'children' | 'isDisabled' | 'className' | 'style' | 'render'
> & { readonly [dataAttribute: `data-${string}`]: string | number | boolean | undefined };

export interface ChoiceCardProps extends ChoiceCardPassThrough {
  /** Value the group reports when this card is chosen. */
  readonly value: string;
  /** Card title. It is the start of the card's accessible name. */
  readonly title: ReactNode;
  /** Smaller text under the title. */
  readonly description?: ReactNode;
  /** Lucide icon at the start of the card. */
  readonly icon?: LucideIcon;
  /** Extra content at the end of the card, such as a price or a badge. */
  readonly meta?: ReactNode;
  /** Makes this card unavailable. */
  readonly disabled?: boolean;
  /** Class for the card. */
  readonly className?: string;
  /** Inline style for the card. */
  readonly style?: CSSProperties;
}

/** One card in a `ChoiceCardGroup`. The whole card is the hit area. */
export const ChoiceCard = forwardRef<HTMLLabelElement, ChoiceCardProps>(function ChoiceCard(
  { value, title, description, icon, meta, disabled, className, style, ...rest },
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
    ...rest,
    ref,
    value,
    className: cx('sl-choice-card', className),
    ...(style !== undefined ? { style } : {}),
    ...(disabled !== undefined ? { isDisabled: disabled } : {}),
  };
  return mode === 'multiple' ? (
    <AriaCheckbox {...shared}>{content}</AriaCheckbox>
  ) : (
    <AriaRadio {...shared}>{content}</AriaRadio>
  );
});

ChoiceCard.displayName = 'ChoiceCard';
