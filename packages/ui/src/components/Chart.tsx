import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type SVGAttributes,
} from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';

/* -------------------------------------------------------------------------- */
/* Shared types                                                               */
/* -------------------------------------------------------------------------- */

/** Number of categorical chart colours exposed as `--sl-chart-1` … `--sl-chart-8`. */
export const CHART_SERIES_LIMIT = 8;

/**
 * Colour for the categorical series at `index` (0-based), read from the `--sl-chart-*`
 * tokens. Indexes past the palette return the muted neutral: group extra categories into
 * an "Other" entry instead of inventing hues.
 */
export function chartColor(index: number): string {
  return index >= 0 && index < CHART_SERIES_LIMIT
    ? `var(--sl-chart-${index + 1})`
    : 'var(--sl-muted)';
}

export interface ChartDatum {
  /** Stable key. Defaults to `label`. */
  readonly id?: string;
  readonly label: string;
  readonly value: number;
  /** Any CSS colour, ideally a token such as `var(--sl-chart-3)`. */
  readonly color?: string;
}

export interface ChartSeries {
  readonly id: string;
  readonly label: string;
  /** One value per category; `null` leaves a gap. */
  readonly data: readonly (number | null)[];
  /** Any CSS colour, ideally a token. Defaults to the brand primary (one series) or `--sl-chart-n`. */
  readonly color?: string;
}

export interface ChartReferenceLine {
  readonly value: number;
  readonly label: string;
}

type FormatValue = (value: number) => string;

interface ChartBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** Accessible name of the chart. Also captions the screen-reader data table. */
  readonly label: string;
  /** Optional visible heading rendered above the plot. */
  readonly title?: ReactNode;
  /** Optional visible supporting text rendered under the title. */
  readonly description?: ReactNode;
  /** Formats values for axes, tooltips, legend and the data table. */
  readonly formatValue?: FormatValue;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function intlLocale(locale: string): string {
  return locale === 'ar' ? 'ar-AE' : 'en-AE';
}

function useFormatters(formatValue: FormatValue | undefined) {
  const { locale } = useTheme();
  return useMemo(() => {
    const full = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 2 });
    const compact = new Intl.NumberFormat(intlLocale(locale), {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    const percent = new Intl.NumberFormat(intlLocale(locale), {
      style: 'percent',
      maximumFractionDigits: 0,
    });
    const value: FormatValue = formatValue ?? ((v) => full.format(v));
    const axis: FormatValue =
      formatValue ?? ((v) => (Math.abs(v) >= 10_000 ? compact.format(v) : full.format(v)));
    return { value, axis, percent: (v: number) => percent.format(v) };
  }, [formatValue, locale]);
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Tracks an element's inline size; falls back to `fallback` where layout is unavailable. */
function useElementWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(fallback);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = el.getBoundingClientRect().width;
      if (next > 0) setWidth(Math.round(next));
    };
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

function niceStep(rawStep: number): number {
  if (rawStep <= 0 || !Number.isFinite(rawStep)) return 1;
  const exponent = Math.floor(Math.log10(rawStep));
  const fraction = rawStep / 10 ** exponent;
  const nice =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * 10 ** exponent;
}

/** Rounded axis ticks covering [min, max]. Exported for tests. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.1;
    min -= pad;
    max += pad;
  }
  const step = niceStep((max - min) / count);
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) {
    ticks.push(Number(v.toPrecision(12)) || 0);
  }
  return ticks;
}

function chartKeyStep(
  event: KeyboardEvent,
  isRtl: boolean,
): number | 'home' | 'end' | 'clear' | null {
  switch (event.key) {
    case 'ArrowRight':
      return isRtl ? -1 : 1;
    case 'ArrowLeft':
      return isRtl ? 1 : -1;
    case 'ArrowUp':
      return 1;
    case 'ArrowDown':
      return -1;
    case 'Home':
      return 'home';
    case 'End':
      return 'end';
    case 'Escape':
      return 'clear';
    default:
      return null;
  }
}

/** Shared roving "active index" for hover, touch and keyboard exploration. */
function useActiveIndex(count: number, isRtl: boolean) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active !== null && active >= count) setActive(count > 0 ? count - 1 : null);
  }, [active, count]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (count === 0) return;
      const step = chartKeyStep(event, isRtl);
      if (step === null) return;
      event.preventDefault();
      setActive((current) => {
        if (step === 'clear') return null;
        if (step === 'home') return 0;
        if (step === 'end') return count - 1;
        if (current === null) return step > 0 ? 0 : count - 1;
        return Math.min(count - 1, Math.max(0, current + step));
      });
    },
    [count, isRtl],
  );

  return { active, setActive, onKeyDown };
}

type AnchorSide = 'left' | 'right' | 'middle';

/**
 * SVG text-anchor that pins the text's physical left/right edge at x. SVG text inherits the
 * document direction, which swaps what `start` and `end` mean in RTL.
 */
function anchor(side: AnchorSide, isRtl: boolean): 'start' | 'end' | 'middle' {
  if (side === 'middle') return 'middle';
  return (side === 'left') !== isRtl ? 'start' : 'end';
}

/** Minimum spacing between category labels, from the longest label (about 7px per character). */
function labelGap(labels: readonly string[]): number {
  const longest = labels.reduce((max, l) => Math.max(max, l.length), 0);
  return Math.max(40, longest * 7 + 16);
}

/** Indexes of category labels that fit along an axis of `width` px; first and last always shown. */
function visibleLabelIndexes(count: number, width: number, minGap = 64): Set<number> {
  const result = new Set<number>();
  if (count === 0) return result;
  const capacity = Math.max(2, Math.floor(width / minGap));
  const every = Math.max(1, Math.ceil(count / capacity));
  for (let i = 0; i < count; i += every) result.add(i);
  result.add(count - 1);
  const lastRegular = count - 1 - ((count - 1) % every);
  // The last label is off the regular rhythm: drop the regular label just before it.
  if (lastRegular !== count - 1 && lastRegular !== 0) result.delete(lastRegular);
  return result;
}

/* -------------------------------------------------------------------------- */
/* Pieces                                                                     */
/* -------------------------------------------------------------------------- */

function ChartHeader({ title, description }: { title?: ReactNode; description?: ReactNode }) {
  if (title === undefined && description === undefined) return null;
  return (
    <figcaption className="sl-chart__header">
      {title !== undefined && <span className="sl-chart__title">{title}</span>}
      {description !== undefined && <span className="sl-chart__description">{description}</span>}
    </figcaption>
  );
}

interface LegendItem {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly value?: string;
  readonly shape: 'line' | 'square';
}

function ChartLegend({ items, label }: { items: readonly LegendItem[]; label: string }) {
  return (
    <ul className="sl-chart__legend" aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="sl-chart__legend-item">
          <span
            aria-hidden="true"
            className={cx('sl-chart__key', `sl-chart__key--${item.shape}`)}
            style={{ backgroundColor: item.color }}
          />
          <span className="sl-chart__legend-label">{item.label}</span>
          {item.value !== undefined && <span className="sl-chart__legend-value">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

function ChartTable({
  caption,
  rowHeader,
  columns,
  rows,
}: {
  caption: string;
  rowHeader: string;
  columns: readonly string[];
  rows: readonly { readonly label: string; readonly cells: readonly string[] }[];
}) {
  return (
    <table className="sl-visually-hidden">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {rowHeader ? <th scope="col">{rowHeader}</th> : <td />}
          {columns.map((column, i) => (
            <th key={`${column}-${i}`} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={`${row.label}-${r}`}>
            <th scope="row">{row.label}</th>
            {row.cells.map((cell, c) => (
              <td key={c}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ChartTooltip({
  x,
  width,
  heading,
  rows,
}: {
  x: number;
  width: number;
  heading: string;
  rows: readonly {
    readonly id: string;
    readonly label: string;
    readonly value: string;
    readonly color: string;
  }[];
}) {
  // Sit beside the crosshair, inside the plot, on whichever side has more room.
  const side = x < width / 2 ? 'after' : 'before';
  return (
    <div
      className={cx('sl-chart__tooltip', `sl-chart__tooltip--${side}`)}
      style={{ left: x }}
      aria-hidden="true"
    >
      <div className="sl-chart__tooltip-heading">{heading}</div>
      {rows.map((row) => (
        <div key={row.id} className="sl-chart__tooltip-row">
          <span
            className="sl-chart__key sl-chart__key--square"
            style={{ backgroundColor: row.color }}
          />
          <span className="sl-chart__tooltip-label">{row.label}</span>
          <span className="sl-chart__tooltip-value">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Polite live region announcing the active point for keyboard users. */
function ChartAnnouncer({ text }: { text: string }) {
  return (
    <div className="sl-visually-hidden" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}

const AXIS_FONT = 12;
const Y_AXIS_WIDTH = 48;
const X_AXIS_HEIGHT = 24;
const PLOT_TOP = 8;

function yAxisWidth(labels: readonly string[]): number {
  const longest = labels.reduce((max, l) => Math.max(max, l.length), 0);
  return Math.max(28, Math.min(Y_AXIS_WIDTH + 24, longest * 7 + 8));
}

/* -------------------------------------------------------------------------- */
/* LineChart                                                                  */
/* -------------------------------------------------------------------------- */

export interface LineChartProps extends ChartBaseProps {
  /** X-axis categories, e.g. month names. One per data point. */
  readonly categories: readonly string[];
  /** Lines to draw, each with one value per category. Keep to 8. */
  readonly series: readonly ChartSeries[];
  /** Plot height in px, excluding header and legend (default 220). */
  readonly height?: number;
  /** Fill a soft wash under each line (default: true for one series, false otherwise). */
  readonly area?: boolean;
  /** Force the y-axis to include zero (default false: lines fit their data). */
  readonly includeZero?: boolean;
  /** Show the legend (default: when there are 2+ series). */
  readonly showLegend?: boolean;
  /** Dashed target/average line drawn under the data. */
  readonly referenceLine?: ChartReferenceLine;
  /** Header of the first column of the screen-reader table (default: empty). */
  readonly categoryHeader?: string;
}

function seriesColor(series: ChartSeries, index: number, total: number): string {
  if (series.color) return series.color;
  return total === 1 ? 'var(--sl-primary)' : chartColor(index);
}

export const LineChart = forwardRef<HTMLElement, LineChartProps>(function LineChart(
  {
    label,
    title,
    description,
    categories,
    series,
    height = 220,
    area,
    includeZero = false,
    showLegend,
    referenceLine,
    categoryHeader = '',
    formatValue,
    className,
    ...rest
  },
  ref,
) {
  const { direction } = useTheme();
  const isRtl = direction === 'rtl';
  const fmt = useFormatters(formatValue);
  const { t } = useMessages();
  const [plotRef, width] = useElementWidth<HTMLDivElement>(320);
  const count = categories.length;
  const { active, setActive, onKeyDown } = useActiveIndex(count, isRtl);
  const showArea = area ?? series.length === 1;
  const legend = showLegend ?? series.length > 1;

  const values = series.flatMap((s) => s.data.filter((v): v is number => v !== null));
  if (referenceLine) values.push(referenceLine.value);
  if (includeZero) values.push(0);
  const ticks = niceTicks(
    Math.min(...(values.length ? values : [0])),
    Math.max(...(values.length ? values : [1])),
  );
  const yMin = ticks[0] ?? 0;
  const yMax = ticks[ticks.length - 1] ?? 1;
  const tickLabels = ticks.map(fmt.axis);
  const axisW = yAxisWidth(tickLabels);
  const plotH = Math.max(40, height - X_AXIS_HEIGHT - PLOT_TOP);
  const innerW = Math.max(40, width - axisW - 8);
  const inset = 6; // keep end markers inside the plot

  const xAt = (i: number) => {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const logical = axisW + inset + t * (innerW - inset * 2);
    return isRtl ? width - logical : logical;
  };
  const yAt = (v: number) => PLOT_TOP + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const baselineY = yAt(Math.max(yMin, Math.min(0, yMax)) === 0 ? 0 : yMin);
  const axisX = isRtl ? width - axisW + 4 : axisW - 8;
  const labelIdx = visibleLabelIndexes(count, innerW, labelGap(categories));

  const paths = series.map((s) => {
    let line = '';
    let fill = '';
    let segmentStart: number | null = null;
    let lastIdx = -1;
    s.data.forEach((v, i) => {
      if (v === null || v === undefined) {
        if (segmentStart !== null && showArea) {
          fill += `L${xAt(lastIdx)},${baselineY}L${xAt(segmentStart)},${baselineY}Z`;
        }
        segmentStart = null;
        return;
      }
      const cmd = segmentStart === null ? 'M' : 'L';
      line += `${cmd}${xAt(i)},${yAt(v)}`;
      fill += `${cmd}${xAt(i)},${yAt(v)}`;
      if (segmentStart === null) segmentStart = i;
      lastIdx = i;
    });
    if (segmentStart !== null && showArea) {
      fill += `L${xAt(lastIdx)},${baselineY}L${xAt(segmentStart)},${baselineY}Z`;
    }
    return { line, fill: showArea ? fill : '' };
  });

  const colors = series.map((s, i) => seriesColor(s, i, series.length));

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < count; i++) {
      const d = Math.abs(xAt(i) - px);
      if (d < best) {
        best = d;
        nearest = i;
      }
    }
    setActive(nearest);
  };

  const activeRows =
    active === null
      ? []
      : series.flatMap((s, i) => {
          const v = s.data[active];
          return v === null || v === undefined
            ? []
            : [
                {
                  id: s.id,
                  label: s.label,
                  value: fmt.value(v),
                  color: colors[i] ?? chartColor(i),
                },
              ];
        });
  const activeHeading = active === null ? '' : (categories[active] ?? '');
  const announcement =
    active === null
      ? ''
      : `${activeHeading}: ${activeRows.map((r) => `${r.label} ${r.value}`).join(', ')}`;

  return (
    <figure ref={ref} className={cx('sl-chart', 'sl-chart--line', className)} {...rest}>
      <ChartHeader title={title} description={description} />
      <div
        ref={plotRef}
        className="sl-chart__plot"
        role="group"
        aria-roledescription={t('chart.roleDescription')}
        aria-label={label}
        tabIndex={count > 0 ? 0 : -1}
        onKeyDown={onKeyDown}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setActive(null);
        }}
        onBlur={() => setActive(null)}
        style={{ blockSize: height }}
      >
        <svg
          className="sl-chart__svg"
          width={width}
          height={height}
          aria-hidden="true"
          focusable="false"
        >
          {ticks.map((t, i) => (
            <g key={t}>
              <line
                className="sl-chart__grid"
                x1={isRtl ? 0 : axisW}
                x2={isRtl ? width - axisW : width}
                y1={yAt(t)}
                y2={yAt(t)}
              />
              <text
                className="sl-chart__axis-label"
                x={axisX}
                y={yAt(t)}
                dy="0.32em"
                textAnchor={anchor(isRtl ? 'left' : 'right', isRtl)}
                fontSize={AXIS_FONT}
              >
                {tickLabels[i]}
              </text>
            </g>
          ))}
          {categories.map((c, i) =>
            labelIdx.has(i) ? (
              <text
                key={`${c}-${i}`}
                className="sl-chart__axis-label"
                x={xAt(i)}
                y={height - 6}
                textAnchor={anchor(
                  i === 0
                    ? isRtl
                      ? 'right'
                      : 'left'
                    : i === count - 1
                      ? isRtl
                        ? 'left'
                        : 'right'
                      : 'middle',
                  isRtl,
                )}
                fontSize={AXIS_FONT}
              >
                {c}
              </text>
            ) : null,
          )}
          {paths.map((p, i) =>
            p.fill ? (
              <path
                key={`area-${series[i]?.id}`}
                className="sl-chart__area"
                d={p.fill}
                style={{ fill: colors[i] }}
              />
            ) : null,
          )}
          {referenceLine && (
            <g className="sl-chart__reference">
              <line
                x1={isRtl ? 0 : axisW}
                x2={isRtl ? width - axisW : width}
                y1={yAt(referenceLine.value)}
                y2={yAt(referenceLine.value)}
              />
              <text
                x={isRtl ? 4 : width - 4}
                y={yAt(referenceLine.value) - 6}
                textAnchor="end"
                direction={isRtl ? 'rtl' : 'ltr'}
                fontSize={AXIS_FONT}
              >
                {`${referenceLine.label} ${fmt.value(referenceLine.value)}`}
              </text>
            </g>
          )}
          {active !== null && (
            <line
              className="sl-chart__crosshair"
              x1={xAt(active)}
              x2={xAt(active)}
              y1={PLOT_TOP}
              y2={PLOT_TOP + plotH}
            />
          )}
          {paths.map((p, i) => (
            <path
              key={`line-${series[i]?.id}`}
              className="sl-chart__line"
              d={p.line}
              style={{ stroke: colors[i] }}
            />
          ))}
          {series.map((s, i) => {
            const idx = active ?? lastIndexOf(s.data);
            const v = idx === -1 ? null : s.data[idx];
            if (v === null || v === undefined) return null;
            return (
              <circle
                key={`dot-${s.id}`}
                className="sl-chart__dot"
                cx={xAt(idx)}
                cy={yAt(v)}
                r={4}
                style={{ fill: colors[i] }}
              />
            );
          })}
        </svg>
        {active !== null && activeRows.length > 0 && (
          <ChartTooltip x={xAt(active)} width={width} heading={activeHeading} rows={activeRows} />
        )}
      </div>
      {legend && (
        <ChartLegend
          label={label}
          items={series.map((s, i) => ({
            id: s.id,
            label: s.label,
            color: colors[i] ?? chartColor(i),
            shape: 'line',
          }))}
        />
      )}
      <ChartAnnouncer text={announcement} />
      <ChartTable
        caption={label}
        rowHeader={categoryHeader}
        columns={series.map((s) => s.label)}
        rows={categories.map((c, i) => ({
          label: c,
          cells: series.map((s) => {
            const v = s.data[i];
            return v === null || v === undefined ? '' : fmt.value(v);
          }),
        }))}
      />
    </figure>
  );
});

LineChart.displayName = 'LineChart';

function lastIndexOf(data: readonly (number | null)[]): number {
  for (let i = data.length - 1; i >= 0; i--) {
    if (data[i] !== null && data[i] !== undefined) return i;
  }
  return -1;
}

/* -------------------------------------------------------------------------- */
/* BarChart                                                                   */
/* -------------------------------------------------------------------------- */

export interface BarChartProps extends ChartBaseProps {
  /** One bar per item, in order. Negative values grow down from zero. */
  readonly data: readonly ChartDatum[];
  /** Plot height in px (default 220). */
  readonly height?: number;
  /** Colour for every bar without its own `color` (default: brand primary). */
  readonly color?: string;
  /** Print each value at its bar's tip (default false; the axis and tooltip carry values). */
  readonly showValues?: boolean;
  /** Dashed target/average line drawn over the bars. */
  readonly referenceLine?: ChartReferenceLine;
  /** Header of the first column of the screen-reader table (default: empty). */
  readonly categoryHeader?: string;
  /** Header of the value column of the screen-reader table (default: `label`). */
  readonly valueHeader?: string;
}

const BAR_MAX = 24;
const BAR_RADIUS = 4;

/** Column path with a rounded data end and a square baseline end. */
function columnPath(x: number, w: number, yBase: number, yEnd: number): string {
  const h = Math.abs(yBase - yEnd);
  if (h < 0.5) return '';
  const r = Math.min(BAR_RADIUS, w / 2, h);
  if (yEnd <= yBase) {
    return `M${x},${yBase}V${yEnd + r}Q${x},${yEnd} ${x + r},${yEnd}H${x + w - r}Q${x + w},${yEnd} ${x + w},${yEnd + r}V${yBase}Z`;
  }
  return `M${x},${yBase}V${yEnd - r}Q${x},${yEnd} ${x + r},${yEnd}H${x + w - r}Q${x + w},${yEnd} ${x + w},${yEnd - r}V${yBase}Z`;
}

export const BarChart = forwardRef<HTMLElement, BarChartProps>(function BarChart(
  {
    label,
    title,
    description,
    data,
    height = 220,
    color,
    showValues = false,
    referenceLine,
    categoryHeader = '',
    valueHeader,
    formatValue,
    className,
    ...rest
  },
  ref,
) {
  const { direction } = useTheme();
  const isRtl = direction === 'rtl';
  const fmt = useFormatters(formatValue);
  const { t } = useMessages();
  const [plotRef, width] = useElementWidth<HTMLDivElement>(320);
  const count = data.length;
  const { active, setActive, onKeyDown } = useActiveIndex(count, isRtl);

  const values = data.map((d) => d.value);
  if (referenceLine) values.push(referenceLine.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  // Fall back to a 0–1 axis only when there is nothing to scale (empty or all zero).
  const ticks = niceTicks(lo, hi === lo ? lo + 1 : hi);
  const yMin = ticks[0] ?? 0;
  const yMax = ticks[ticks.length - 1] ?? 1;
  const tickLabels = ticks.map(fmt.axis);
  const axisW = yAxisWidth(tickLabels);
  const valueRoom = showValues ? 18 : 0;
  const plotTop = PLOT_TOP + valueRoom;
  const plotH = Math.max(40, height - X_AXIS_HEIGHT - plotTop - (showValues && yMin < 0 ? 18 : 0));
  const innerW = Math.max(40, width - axisW - 4);
  const band = count > 0 ? innerW / count : innerW;
  const barW = Math.max(2, Math.min(BAR_MAX, band * 0.6));
  const yAt = (v: number) => plotTop + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH;
  const y0 = yAt(0);
  const bandX = (i: number) => {
    const logical = axisW + i * band;
    return isRtl ? width - logical - band : logical;
  };
  const centerX = (i: number) => bandX(i) + band / 2;
  const axisX = isRtl ? width - axisW + 4 : axisW - 8;
  const labelIdx = visibleLabelIndexes(count, innerW, labelGap(data.map((d) => d.label)));
  const barColor = (d: ChartDatum) => d.color ?? color ?? 'var(--sl-primary)';

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const logical = isRtl ? width - px : px;
    const idx = Math.floor((logical - axisW) / band);
    setActive(idx >= 0 && idx < count ? idx : null);
  };

  const activeDatum = active === null ? undefined : data[active];

  return (
    <figure ref={ref} className={cx('sl-chart', 'sl-chart--bar', className)} {...rest}>
      <ChartHeader title={title} description={description} />
      <div
        ref={plotRef}
        className="sl-chart__plot"
        role="group"
        aria-roledescription={t('chart.roleDescription')}
        aria-label={label}
        tabIndex={count > 0 ? 0 : -1}
        onKeyDown={onKeyDown}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setActive(null);
        }}
        onBlur={() => setActive(null)}
        style={{ blockSize: height }}
      >
        <svg
          className="sl-chart__svg"
          width={width}
          height={height}
          aria-hidden="true"
          focusable="false"
        >
          {ticks.map((t, i) => (
            <g key={t}>
              <line
                className={cx('sl-chart__grid', t === 0 && 'sl-chart__grid--zero')}
                x1={isRtl ? 0 : axisW}
                x2={isRtl ? width - axisW : width}
                y1={yAt(t)}
                y2={yAt(t)}
              />
              <text
                className="sl-chart__axis-label"
                x={axisX}
                y={yAt(t)}
                dy="0.32em"
                textAnchor={anchor(isRtl ? 'left' : 'right', isRtl)}
                fontSize={AXIS_FONT}
              >
                {tickLabels[i]}
              </text>
            </g>
          ))}
          {active !== null && (
            <rect
              className="sl-chart__band"
              x={bandX(active)}
              y={plotTop}
              width={band}
              height={plotH}
              rx={BAR_RADIUS}
            />
          )}
          {data.map((d, i) => (
            <path
              key={d.id ?? d.label}
              className={cx(
                'sl-chart__bar',
                active !== null && active !== i && 'sl-chart__bar--dimmed',
              )}
              d={columnPath(centerX(i) - barW / 2, barW, y0, yAt(d.value))}
              style={{ fill: barColor(d) }}
            />
          ))}
          {showValues &&
            data.map((d, i) => (
              <text
                key={`v-${d.id ?? d.label}`}
                className="sl-chart__value-label"
                x={centerX(i)}
                y={d.value >= 0 ? yAt(d.value) - 6 : yAt(d.value) + 14}
                textAnchor="middle"
                fontSize={AXIS_FONT}
              >
                {fmt.axis(d.value)}
              </text>
            ))}
          {data.map((d, i) =>
            labelIdx.has(i) ? (
              <text
                key={`x-${d.id ?? d.label}`}
                className="sl-chart__axis-label"
                x={centerX(i)}
                y={height - 6}
                textAnchor="middle"
                fontSize={AXIS_FONT}
              >
                {d.label}
              </text>
            ) : null,
          )}
          {referenceLine && (
            <g className="sl-chart__reference">
              <line
                x1={isRtl ? 0 : axisW}
                x2={isRtl ? width - axisW : width}
                y1={yAt(referenceLine.value)}
                y2={yAt(referenceLine.value)}
              />
              <text
                x={isRtl ? 4 : width - 4}
                y={yAt(referenceLine.value) - 6}
                textAnchor="end"
                direction={isRtl ? 'rtl' : 'ltr'}
                fontSize={AXIS_FONT}
              >
                {`${referenceLine.label} ${fmt.value(referenceLine.value)}`}
              </text>
            </g>
          )}
        </svg>
        {activeDatum && active !== null && (
          <ChartTooltip
            x={centerX(active)}
            width={width}
            heading={activeDatum.label}
            rows={[
              {
                id: activeDatum.id ?? activeDatum.label,
                label: valueHeader ?? label,
                value: fmt.value(activeDatum.value),
                color: barColor(activeDatum),
              },
            ]}
          />
        )}
      </div>
      <ChartAnnouncer
        text={activeDatum ? `${activeDatum.label}: ${fmt.value(activeDatum.value)}` : ''}
      />
      <ChartTable
        caption={label}
        rowHeader={categoryHeader}
        columns={[valueHeader ?? label]}
        rows={data.map((d) => ({ label: d.label, cells: [fmt.value(d.value)] }))}
      />
    </figure>
  );
});

BarChart.displayName = 'BarChart';

/* -------------------------------------------------------------------------- */
/* DonutChart                                                                 */
/* -------------------------------------------------------------------------- */

export interface DonutChartProps extends ChartBaseProps {
  /** Slices in a fixed order. Negative values are treated as zero. Keep to 8; fold the rest into "Other". */
  readonly data: readonly ChartDatum[];
  /** Diameter in px (default 176). */
  readonly size?: number;
  /** Ring thickness in px (default 22). */
  readonly thickness?: number;
  /** Small text above the centre value, e.g. "Net worth". */
  readonly centerLabel?: ReactNode;
  /** Centre value (default: formatted total). */
  readonly centerValue?: ReactNode;
  /** Show the legend with values and shares (default true). */
  readonly showLegend?: boolean;
  /** Header of the first column of the screen-reader table (default: empty). */
  readonly categoryHeader?: string;
  /** Header of the value column of the screen-reader table (default: `label`). */
  readonly valueHeader?: string;
  /** Header of the share column of the screen-reader table (default: "%"). */
  readonly shareHeader?: string;
}

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  return [cx + r * Math.sin(angle), cy - r * Math.cos(angle)];
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  start: number,
  end: number,
): string {
  const sweep = end - start;
  if (sweep >= Math.PI * 2 - 1e-6) {
    // Full ring: two half arcs per circle.
    const [ox1, oy1] = polar(cx, cy, rOuter, 0);
    const [ox2, oy2] = polar(cx, cy, rOuter, Math.PI);
    const [ix1, iy1] = polar(cx, cy, rInner, 0);
    const [ix2, iy2] = polar(cx, cy, rInner, Math.PI);
    return `M${ox1},${oy1}A${rOuter},${rOuter} 0 1 1 ${ox2},${oy2}A${rOuter},${rOuter} 0 1 1 ${ox1},${oy1}ZM${ix1},${iy1}A${rInner},${rInner} 0 1 0 ${ix2},${iy2}A${rInner},${rInner} 0 1 0 ${ix1},${iy1}Z`;
  }
  const large = sweep > Math.PI ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  return `M${x1},${y1}A${rOuter},${rOuter} 0 ${large} 1 ${x2},${y2}L${x3},${y3}A${rInner},${rInner} 0 ${large} 0 ${x4},${y4}Z`;
}

export const DonutChart = forwardRef<HTMLElement, DonutChartProps>(function DonutChart(
  {
    label,
    title,
    description,
    data,
    size = 176,
    thickness = 22,
    centerLabel,
    centerValue,
    showLegend = true,
    categoryHeader = '',
    valueHeader,
    shareHeader = '%',
    formatValue,
    className,
    ...rest
  },
  ref,
) {
  const { direction } = useTheme();
  const isRtl = direction === 'rtl';
  const fmt = useFormatters(formatValue);
  const { t } = useMessages();
  const count = data.length;
  const { active, setActive, onKeyDown } = useActiveIndex(count, isRtl);
  const positives = data.map((d) => Math.max(0, d.value));
  const total = positives.reduce((a, b) => a + b, 0);
  const colorAt = (d: ChartDatum, i: number) => d.color ?? chartColor(i);
  const c = size / 2;
  const rOuter = c - 1;
  const rInner = Math.max(1, rOuter - thickness);
  const direction1 = isRtl ? -1 : 1;

  let cursor = 0;
  const arcs = positives.map((v, i) => {
    const sweep = total > 0 ? (v / total) * Math.PI * 2 : 0;
    const start = cursor;
    cursor += sweep;
    const a = direction1 * start;
    const b = direction1 * (start + sweep);
    return { i, start: Math.min(a, b), end: Math.max(a, b), sweep };
  });

  const activeDatum = active === null ? undefined : data[active];
  const share = (i: number) => (total > 0 ? (positives[i] ?? 0) / total : 0);

  return (
    <figure ref={ref} className={cx('sl-chart', 'sl-chart--donut', className)} {...rest}>
      <ChartHeader title={title} description={description} />
      <div className="sl-chart__donut-body">
        <div
          className="sl-chart__plot sl-chart__plot--donut"
          role="group"
          aria-roledescription={t('chart.roleDescription')}
          aria-label={label}
          tabIndex={count > 0 ? 0 : -1}
          onKeyDown={onKeyDown}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setActive(null);
          }}
          onBlur={() => setActive(null)}
          style={{ inlineSize: size, blockSize: size }}
        >
          <svg
            className="sl-chart__svg"
            width={size}
            height={size}
            aria-hidden="true"
            focusable="false"
          >
            {total === 0 && (
              <circle
                className="sl-chart__track"
                cx={c}
                cy={c}
                r={rOuter - thickness / 2}
                strokeWidth={thickness}
              />
            )}
            {arcs.map(({ i, start, end, sweep }) => {
              const d = data[i];
              if (!d || sweep <= 0) return null;
              return (
                <path
                  key={d.id ?? d.label}
                  className={cx(
                    'sl-chart__slice',
                    active !== null && active !== i && 'sl-chart__slice--dimmed',
                  )}
                  d={arcPath(c, c, rOuter, rInner, start, end)}
                  fillRule="evenodd"
                  style={{ fill: colorAt(d, i) }}
                  onPointerEnter={() => setActive(i)}
                  onPointerDown={() => setActive(i)}
                />
              );
            })}
          </svg>
          <div className="sl-chart__center" aria-hidden="true" style={{ padding: thickness + 6 }}>
            {activeDatum && active !== null ? (
              <>
                <span className="sl-chart__center-label">{activeDatum.label}</span>
                <span className="sl-chart__center-value">{fmt.value(activeDatum.value)}</span>
                <span className="sl-chart__center-label">{fmt.percent(share(active))}</span>
              </>
            ) : (
              <>
                {centerLabel !== undefined && (
                  <span className="sl-chart__center-label">{centerLabel}</span>
                )}
                <span className="sl-chart__center-value">{centerValue ?? fmt.value(total)}</span>
              </>
            )}
          </div>
        </div>
        {showLegend && (
          <ChartLegend
            label={label}
            items={data.map((d, i) => ({
              id: d.id ?? d.label,
              label: d.label,
              color: colorAt(d, i),
              value: `${fmt.value(d.value)} · ${fmt.percent(share(i))}`,
              shape: 'square',
            }))}
          />
        )}
      </div>
      <ChartAnnouncer
        text={
          activeDatum && active !== null
            ? `${activeDatum.label}: ${fmt.value(activeDatum.value)}, ${fmt.percent(share(active))}`
            : ''
        }
      />
      <ChartTable
        caption={label}
        rowHeader={categoryHeader}
        columns={[valueHeader ?? label, shareHeader]}
        rows={data.map((d, i) => ({
          label: d.label,
          cells: [fmt.value(d.value), fmt.percent(share(i))],
        }))}
      />
    </figure>
  );
});

DonutChart.displayName = 'DonutChart';

/* -------------------------------------------------------------------------- */
/* Sparkline                                                                  */
/* -------------------------------------------------------------------------- */

export interface SparklineProps extends Omit<
  SVGAttributes<SVGSVGElement>,
  'children' | 'width' | 'height'
> {
  /** Values in time order, oldest first. */
  readonly data: readonly number[];
  /** Accessible description, e.g. "Spending, last 30 days, up 12%". */
  readonly label: string;
  /** Width in px (default 96). */
  readonly width?: number;
  /** Height in px (default 32). */
  readonly height?: number;
  /** Any CSS colour (default: brand primary). */
  readonly color?: string;
  /** Soft wash under the line (default false). */
  readonly area?: boolean;
  /** Dot on the latest value (default true). */
  readonly showEndDot?: boolean;
}

export const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(
  {
    data,
    label,
    width = 96,
    height = 32,
    color = 'var(--sl-primary)',
    area = false,
    showEndDot = true,
    className,
    style,
    ...rest
  },
  ref,
) {
  const { direction } = useTheme();
  const isRtl = direction === 'rtl';
  const pad = showEndDot ? 4 : 1;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const xAt = (i: number) => {
    const t = data.length <= 1 ? 0.5 : i / (data.length - 1);
    const logical = pad + t * (width - pad * 2);
    return isRtl ? width - logical : logical;
  };
  const yAt = (v: number) =>
    max === min ? height / 2 : pad + (1 - (v - min) / span) * (height - pad * 2);
  const line = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)},${yAt(v)}`).join('');
  const last = data.length - 1;
  const fill = area && data.length > 1 ? `${line}L${xAt(last)},${height}L${xAt(0)},${height}Z` : '';
  const seriesStyle = { '--sl-series': color, ...style } as CSSProperties;

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cx('sl-sparkline', className)}
      style={seriesStyle}
      {...rest}
    >
      {fill && <path className="sl-sparkline__area" d={fill} />}
      {data.length > 0 && <path className="sl-sparkline__line" d={line} />}
      {showEndDot && data.length > 0 && (
        <circle className="sl-sparkline__dot" cx={xAt(last)} cy={yAt(data[last] ?? 0)} r={3} />
      )}
    </svg>
  );
});

Sparkline.displayName = 'Sparkline';
