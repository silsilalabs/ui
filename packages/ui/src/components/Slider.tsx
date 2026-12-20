import { forwardRef, type ReactNode } from 'react';
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderOutput as AriaSliderOutput,
  SliderThumb as AriaSliderThumb,
  SliderTrack as AriaSliderTrack,
  type SliderProps as AriaSliderProps,
} from 'react-aria-components';
import { cx } from '../lib/variants.js';

export interface SliderProps extends Omit<AriaSliderProps<number>, 'children'> {
  readonly label?: ReactNode;
  readonly showValue?: boolean;
  readonly formatValue?: (value: number) => string;
  readonly className?: string;
}

export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  { label, showValue = true, formatValue, className, ...rest },
  ref,
) {
  return (
    <AriaSlider ref={ref} className={cx('sl-slider', className)} {...rest}>
      {(label !== undefined || showValue) && (
        <div className="sl-slider__header">
          {label !== undefined && <AriaLabel className="sl-field__label-row">{label}</AriaLabel>}
          {showValue && (
            <AriaSliderOutput className="sl-text sl-text--label sl-tone-muted sl-tabular">
              {({ state }) => {
                const v = state.values[0] ?? 0;
                return formatValue ? formatValue(v) : state.getThumbValueLabel(0);
              }}
            </AriaSliderOutput>
          )}
        </div>
      )}
      <AriaSliderTrack className="sl-slider__track">
        {({ state }) => {
          const percent = state.getThumbPercent(0) * 100;
          return (
            <>
              <div className="sl-slider__rail" />
              <div className="sl-slider__fill" style={{ inlineSize: `${percent}%` }} />
              <AriaSliderThumb className="sl-slider__thumb" />
            </>
          );
        }}
      </AriaSliderTrack>
    </AriaSlider>
  );
});

Slider.displayName = 'Slider';
