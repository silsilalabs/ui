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

/** A labelled point on the track. A bare number is a tick with no label. */
export interface SliderMark {
  readonly value: number;
  readonly label?: ReactNode;
}

export type SliderMarks = boolean | readonly (number | SliderMark)[];

/** Ticks drawn when `marks` is `true` are capped so long ranges stay readable. */
const MAX_STEP_MARKS = 50;

function resolveMarks(
  marks: SliderMarks | undefined,
  min: number,
  max: number,
  step: number,
): SliderMark[] {
  if (!marks || max <= min) return [];
  if (marks === true) {
    if (step <= 0 || (max - min) / step > MAX_STEP_MARKS) return [];
    const out: SliderMark[] = [];
    for (let v = min; v <= max + step / 1e6; v += step) out.push({ value: Number(v.toFixed(10)) });
    return out;
  }
  return marks
    .map((mark) => (typeof mark === 'number' ? { value: mark } : mark))
    .filter((mark) => mark.value >= min && mark.value <= max);
}

function percentOf(value: number, min: number, max: number) {
  return ((value - min) / (max - min)) * 100;
}

function Marks({
  marks,
  min,
  max,
  isActive,
}: {
  marks: SliderMark[];
  min: number;
  max: number;
  isActive: (value: number) => boolean;
}) {
  if (marks.length === 0) return null;
  return (
    <div className="sl-slider__marks" aria-hidden="true">
      {marks.map((mark) => (
        <span
          key={mark.value}
          className={cx(
            'sl-slider__mark',
            isActive(mark.value) && 'sl-slider__mark--active',
            mark.value === min && 'sl-slider__mark--first',
            mark.value === max && 'sl-slider__mark--last',
          )}
          style={{ insetInlineStart: `${percentOf(mark.value, min, max)}%` }}
        >
          {mark.label !== undefined && <span className="sl-slider__mark-label">{mark.label}</span>}
        </span>
      ))}
    </div>
  );
}

interface SliderSharedProps {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Shows the current value next to the label. Defaults to true. */
  readonly showValue?: boolean;
  /**
   * Tick marks on the track. `true` draws one per `step` (skipped when that
   * would be more than 50). An array places marks at given values, with an
   * optional label under each.
   */
  readonly marks?: SliderMarks;
  /** Class for the slider root. */
  readonly className?: string;
}

export interface SliderProps
  extends Omit<AriaSliderProps<number>, 'children' | 'className'>, SliderSharedProps {
  /** Formats the visible value. Screen readers read the value formatted with `formatOptions`. */
  readonly formatValue?: (value: number) => string;
}

export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  { label, showValue = true, formatValue, marks, className, ...rest },
  ref,
) {
  const min = rest.minValue ?? 0;
  const max = rest.maxValue ?? 100;
  const resolved = resolveMarks(marks, min, max, rest.step ?? 1);
  const hasLabels = resolved.some((mark) => mark.label !== undefined);

  return (
    <AriaSlider
      ref={ref}
      className={cx('sl-slider', hasLabels && 'sl-slider--labelled-marks', className)}
      {...rest}
    >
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
          const current = state.values[0] ?? min;
          return (
            <>
              <div className="sl-slider__rail" />
              <div className="sl-slider__fill" style={{ inlineSize: `${percent}%` }} />
              <Marks marks={resolved} min={min} max={max} isActive={(v) => v <= current} />
              <AriaSliderThumb className="sl-slider__thumb" />
            </>
          );
        }}
      </AriaSliderTrack>
    </AriaSlider>
  );
});

Slider.displayName = 'Slider';

export interface RangeSliderProps
  extends
    Omit<
      AriaSliderProps<number[]>,
      'children' | 'className' | 'value' | 'defaultValue' | 'onChange' | 'onChangeEnd'
    >,
    SliderSharedProps {
  /** `[start, end]`. */
  readonly value?: readonly [number, number];
  /** Starting `[start, end]` when uncontrolled. Defaults to the whole range. */
  readonly defaultValue?: readonly [number, number];
  /** Called with `[start, end]` while a thumb moves. */
  readonly onChange?: (value: [number, number]) => void;
  /** Called with `[start, end]` when a thumb is released. */
  readonly onChangeEnd?: (value: [number, number]) => void;
  /** Formats the visible value. Screen readers read the values formatted with `formatOptions`. */
  readonly formatValue?: (value: readonly [number, number]) => string;
  /** Accessible names for the two thumbs. Defaults to the label plus "start"/"end" from React Aria. */
  readonly thumbLabels?: readonly [string, string];
}

/** Two-thumb slider for picking a span, such as a price or date range. */
export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(function RangeSlider(
  {
    label,
    showValue = true,
    formatValue,
    marks,
    className,
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    thumbLabels,
    ...rest
  },
  ref,
) {
  const min = rest.minValue ?? 0;
  const max = rest.maxValue ?? 100;
  const resolved = resolveMarks(marks, min, max, rest.step ?? 1);
  const hasLabels = resolved.some((mark) => mark.label !== undefined);
  const pair = (v: number[]): [number, number] => [v[0] ?? min, v[1] ?? max];

  return (
    <AriaSlider<number[]>
      ref={ref}
      className={cx('sl-slider', hasLabels && 'sl-slider--labelled-marks', className)}
      {...(value !== undefined ? { value: [...value] } : {})}
      defaultValue={defaultValue ? [...defaultValue] : [min, max]}
      {...(onChange ? { onChange: (v: number[]) => onChange(pair(v)) } : {})}
      {...(onChangeEnd ? { onChangeEnd: (v: number[]) => onChangeEnd(pair(v)) } : {})}
      {...rest}
    >
      {(label !== undefined || showValue) && (
        <div className="sl-slider__header">
          {label !== undefined && <AriaLabel className="sl-field__label-row">{label}</AriaLabel>}
          {showValue && (
            <AriaSliderOutput className="sl-text sl-text--label sl-tone-muted sl-tabular">
              {({ state }) =>
                formatValue
                  ? formatValue(pair(state.values))
                  : `${state.getThumbValueLabel(0)} – ${state.getThumbValueLabel(1)}`
              }
            </AriaSliderOutput>
          )}
        </div>
      )}
      <AriaSliderTrack className="sl-slider__track">
        {({ state }) => {
          const start = state.getThumbPercent(0) * 100;
          const end = state.getThumbPercent(1) * 100;
          const [lo, hi] = pair(state.values);
          return (
            <>
              <div className="sl-slider__rail" />
              <div
                className="sl-slider__fill"
                style={{ insetInlineStart: `${start}%`, inlineSize: `${end - start}%` }}
              />
              <Marks marks={resolved} min={min} max={max} isActive={(v) => v >= lo && v <= hi} />
              <AriaSliderThumb
                index={0}
                className="sl-slider__thumb"
                {...(thumbLabels ? { 'aria-label': thumbLabels[0] } : {})}
              />
              <AriaSliderThumb
                index={1}
                className="sl-slider__thumb"
                {...(thumbLabels ? { 'aria-label': thumbLabels[1] } : {})}
              />
            </>
          );
        }}
      </AriaSliderTrack>
    </AriaSlider>
  );
});

RangeSlider.displayName = 'RangeSlider';
