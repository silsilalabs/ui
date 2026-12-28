import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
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
import { mergeRefs, readColorToken } from '../lib/cssTokens.js';
import { cx } from '../lib/variants.js';

export interface ColorInputProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'color' | 'defaultValue' | 'onChange' | 'aria-label'
> {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. */
  readonly 'aria-label'?: string;
  /** Help text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the field invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Marks the field required and shows a marker after the label. */
  readonly required?: boolean;
  /** Turns off the hex field and the swatch button. */
  readonly disabled?: boolean;
  /** Form field name for the hex value. */
  readonly name?: string;
  /** Colour as hex (`#RRGGBB`). */
  readonly value?: string;
  /** Starting colour when uncontrolled. Defaults to the theme's `--sl-primary`. */
  readonly defaultValue?: string;
  /** Called with the new colour as uppercase `#RRGGBB`. */
  readonly onChange?: (hex: string) => void;
  /** Class for the outer wrapper. */
  readonly className?: string;
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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
    defaultValue,
    onChange,
    className,
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const controlled = useMemo(() => toColor(value), [value]);
  const own = useRef<HTMLDivElement | null>(null);
  const setRef = useMemo(() => mergeRefs(ref, own), [ref]);
  // With no value or defaultValue, start from the theme's primary colour, read from
  // the rendered tokens so it follows the brand and theme around the field.
  const [themeColor, setThemeColor] = useState<Color | undefined>(undefined);
  useIsomorphicLayoutEffect(() => {
    if (value !== undefined || defaultValue !== undefined) return;
    const primary = toColor(readColorToken(own.current, '--sl-primary'));
    if (primary) setThemeColor(primary);
  }, [value, defaultValue]);
  const initial = useMemo(() => toColor(defaultValue) ?? themeColor, [defaultValue, themeColor]);

  const report = (color: Color | null) => {
    if (color) onChange?.(color.toString('hex').toUpperCase());
  };

  return (
    <div {...rest} ref={setRef} className={cx('sl-field', 'sl-color-input', className)}>
      <ColorPicker
        // Remount once the theme colour is known, so the uncontrolled picker starts there.
        key={initial === undefined ? 'unset' : 'initial'}
        {...(controlled !== undefined
          ? { value: controlled }
          : initial !== undefined
            ? { defaultValue: initial }
            : {})}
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
