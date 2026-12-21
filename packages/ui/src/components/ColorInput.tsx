import { forwardRef, useId, useMemo, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  Button as AriaButton,
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorThumb,
  Dialog as AriaDialog,
  DialogTrigger,
  Input as AriaInput,
  Label as AriaLabel,
  SliderTrack,
  parseColor,
  type Color,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import { cx } from '../lib/variants.js';

export interface ColorInputProps {
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. */
  readonly 'aria-label'?: string;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly name?: string;
  /** Colour as hex (`#RRGGBB`). */
  readonly value?: string;
  readonly defaultValue?: string;
  /** Called with the new colour as uppercase `#RRGGBB`. */
  readonly onChange?: (hex: string) => void;
  readonly className?: string;
}

const toColor = (hex: string | undefined): Color | undefined => {
  if (!hex) return undefined;
  try {
    return parseColor(hex);
  } catch {
    return undefined;
  }
};

/**
 * Free colour choice: a hex field plus a swatch button that opens a saturation and
 * brightness area with a hue slider. Use beside `ColorSwatchPicker` when a preset
 * palette is not enough.
 */
export const ColorInput = forwardRef<HTMLDivElement, ColorInputProps>(function ColorInput(
  {
    label,
    hint,
    error,
    required = false,
    disabled = false,
    name,
    value,
    defaultValue = '#54245F',
    onChange,
    className,
    'aria-label': ariaLabel,
  },
  ref,
) {
  const { t } = useMessages();
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const controlled = useMemo(() => toColor(value), [value]);
  const initial = useMemo(() => toColor(defaultValue) ?? parseColor('#000000'), [defaultValue]);

  const report = (color: Color | null) => {
    if (color) onChange?.(color.toString('hex').toUpperCase());
  };

  return (
    <div ref={ref} className={cx('sl-field', 'sl-color-input', className)}>
      <ColorPicker
        {...(controlled !== undefined ? { value: controlled } : { defaultValue: initial })}
        onChange={report}
      >
        <ColorField
          className="sl-color-input__field"
          isRequired={required}
          isDisabled={disabled}
          isInvalid={Boolean(error)}
          {...(name !== undefined ? { name } : {})}
          {...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})}
          {...(error || hint ? { 'aria-describedby': error ? errorId : hintId } : {})}
        >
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
            className={cx(
              'sl-control',
              Boolean(error) && 'sl-control--invalid',
              disabled && 'sl-control--disabled',
            )}
          >
            <DialogTrigger>
              <AriaButton
                className="sl-color-input__swatch-button"
                aria-label={t('input.pickColor')}
                isDisabled={disabled}
              >
                <ColorSwatch className="sl-color-input__swatch" />
              </AriaButton>
              <TopLayerPopover placement="bottom start" offset={8} className="sl-popover">
                <AriaDialog
                  className="sl-dialog sl-color-input__panel"
                  aria-label={t('input.pickColor')}
                >
                  <ColorArea
                    className="sl-color-area"
                    colorSpace="hsb"
                    xChannel="saturation"
                    yChannel="brightness"
                  >
                    <ColorThumb className="sl-color-thumb" />
                  </ColorArea>
                  <ColorSlider className="sl-color-slider" colorSpace="hsb" channel="hue">
                    <SliderTrack className="sl-color-slider__track">
                      <ColorThumb className="sl-color-thumb" />
                    </SliderTrack>
                  </ColorSlider>
                </AriaDialog>
              </TopLayerPopover>
            </DialogTrigger>
            <AriaInput className="sl-control__input sl-color-input__hex" dir="ltr" />
          </div>
        </ColorField>
      </ColorPicker>
      {error ? (
        <p id={errorId} role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      ) : (
        hint && (
          <p id={hintId} className="sl-field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
});

ColorInput.displayName = 'ColorInput';
