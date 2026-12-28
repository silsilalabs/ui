import { forwardRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';
import { IconButton } from './IconButton.js';
import { Popover } from './Popover.js';
import { SegmentedControl } from './SegmentedControl.js';

export type PeriodGranularity = 'month' | 'quarter' | 'year';

export interface PeriodValue {
  readonly granularity: PeriodGranularity;
  readonly year: number;
  /** 1..12 when granularity is 'month'. */
  readonly month?: number;
  /** 1..4 when granularity is 'quarter'. */
  readonly quarter?: number;
}

export interface PeriodPickerProps {
  /** Period shown: a month, a quarter or a year. */
  readonly value: PeriodValue;
  /** Called with the new period after a step, a pick or a change of granularity. */
  readonly onChange: (value: PeriodValue) => void;
  /** Granularities offered in the popover. With only one, the switch is hidden. */
  readonly allowedGranularities?: readonly PeriodGranularity[];
  /** Extra class for the root element. */
  readonly className?: string;
}

function stepPeriod(current: PeriodValue, delta: -1 | 1): PeriodValue {
  if (current.granularity === 'year') {
    return { granularity: 'year', year: current.year + delta };
  }
  if (current.granularity === 'quarter') {
    const q = (current.quarter ?? 1) + delta;
    if (q < 1) return { granularity: 'quarter', year: current.year - 1, quarter: 4 };
    if (q > 4) return { granularity: 'quarter', year: current.year + 1, quarter: 1 };
    return { granularity: 'quarter', year: current.year, quarter: q };
  }
  const m = (current.month ?? 1) + delta;
  if (m < 1) return { granularity: 'month', year: current.year - 1, month: 12 };
  if (m > 12) return { granularity: 'month', year: current.year + 1, month: 1 };
  return { granularity: 'month', year: current.year, month: m };
}

function formatPeriodLabel(
  value: PeriodValue,
  locale: string,
  quarterLabel: (quarter: number) => string,
): string {
  const intlLocale = locale === 'ar' ? 'ar-AE' : 'en-AE';
  if (value.granularity === 'year') {
    return new Intl.NumberFormat(intlLocale, { useGrouping: false }).format(value.year);
  }
  if (value.granularity === 'quarter') {
    const q = value.quarter ?? 1;
    const yearStr = new Intl.NumberFormat(intlLocale, { useGrouping: false }).format(value.year);
    return `${quarterLabel(q)} ${yearStr}`;
  }
  const date = new Date(Date.UTC(value.year, (value.month ?? 1) - 1, 1));
  return new Intl.DateTimeFormat(intlLocale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export const PeriodPicker = forwardRef<HTMLDivElement, PeriodPickerProps>(function PeriodPicker(
  { value, onChange, allowedGranularities = ['month', 'quarter', 'year'], className },
  ref,
) {
  const { t } = useMessages();
  const { locale, direction } = useTheme();
  const [browseYear, setBrowseYear] = useState(value.year);
  const intlLocale = locale === 'ar' ? 'ar-AE' : 'en-AE';

  const PrevIcon = direction === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;

  const monthNames = Array.from({ length: 12 }, (_, idx) =>
    new Intl.DateTimeFormat(intlLocale, { month: 'short', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, idx, 1)),
    ),
  );

  function selectCurrent(close: () => void) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const quarter = Math.ceil(month / 3);
    setBrowseYear(year);
    if (value.granularity === 'year') {
      onChange({ granularity: 'year', year });
    } else if (value.granularity === 'quarter') {
      onChange({ granularity: 'quarter', year, quarter });
    } else {
      onChange({ granularity: 'month', year, month });
    }
    close();
  }

  function handleGranularityChange(granularity: PeriodGranularity) {
    const baseMonth = value.month ?? ((value.quarter ?? 1) - 1) * 3 + 1;
    if (granularity === 'year') {
      onChange({ granularity: 'year', year: value.year });
    } else if (granularity === 'quarter') {
      onChange({ granularity: 'quarter', year: value.year, quarter: Math.ceil(baseMonth / 3) });
    } else {
      onChange({ granularity: 'month', year: value.year, month: baseMonth });
    }
  }

  const label = formatPeriodLabel(value, locale, (quarter) =>
    t('period.quarterLabel', { quarter }),
  );

  return (
    <div ref={ref} className={cx('sl-period-picker', className)}>
      <IconButton
        icon={PrevIcon}
        label={t('date.previousPeriod')}
        variant="ghost"
        size="sm"
        onClick={() => {
          const next = stepPeriod(value, -1);
          setBrowseYear(next.year);
          onChange(next);
        }}
      />

      <Popover
        onOpenChange={(open) => {
          if (open) setBrowseYear(value.year);
        }}
        trigger={
          <Button variant="ghost" size="sm" leadingIcon={Calendar}>
            {label}
          </Button>
        }
      >
        {({ close }) => (
          <div className="sl-stack sl-gap-3" style={{ minInlineSize: '16.5rem' }}>
            {allowedGranularities.length > 1 && (
              <SegmentedControl
                aria-label={t('date.pickDate')}
                fullWidth
                value={value.granularity}
                onChange={(g) => handleGranularityChange(g as PeriodGranularity)}
                options={allowedGranularities.map((g) => ({
                  value: g,
                  label:
                    g === 'month'
                      ? t('period.month')
                      : g === 'quarter'
                        ? t('period.quarter')
                        : t('period.year'),
                }))}
              />
            )}

            {value.granularity !== 'year' && (
              <div className="sl-calendar__header">
                <IconButton
                  icon={PrevIcon}
                  label={t('date.previousPeriod')}
                  variant="ghost"
                  size="sm"
                  onClick={() => setBrowseYear((y) => y - 1)}
                />
                <Text as="span" variant="label" weight="semibold" tabular>
                  {browseYear}
                </Text>
                <IconButton
                  icon={NextIcon}
                  label={t('date.nextPeriod')}
                  variant="ghost"
                  size="sm"
                  onClick={() => setBrowseYear((y) => y + 1)}
                />
              </div>
            )}

            {value.granularity === 'month' && (
              <div className="sl-period-grid">
                {monthNames.map((name, idx) => {
                  const m = idx + 1;
                  const active = value.year === browseYear && value.month === m;
                  return (
                    <Button
                      key={m}
                      variant={active ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        onChange({ granularity: 'month', year: browseYear, month: m });
                        close();
                      }}
                    >
                      {name}
                    </Button>
                  );
                })}
              </div>
            )}

            {value.granularity === 'quarter' && (
              <div
                className="sl-period-grid"
                style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
              >
                {[1, 2, 3, 4].map((q) => {
                  const active = value.year === browseYear && value.quarter === q;
                  return (
                    <Button
                      key={q}
                      variant={active ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        onChange({ granularity: 'quarter', year: browseYear, quarter: q });
                        close();
                      }}
                    >
                      {t('period.quarterLabel', { quarter: q })}
                    </Button>
                  );
                })}
              </div>
            )}

            {value.granularity === 'year' && (
              <div className="sl-period-grid">
                {Array.from({ length: 9 }, (_, idx) => browseYear - 4 + idx).map((yr) => {
                  const active = value.year === yr;
                  return (
                    <Button
                      key={yr}
                      variant={active ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        onChange({ granularity: 'year', year: yr });
                        close();
                      }}
                    >
                      {yr}
                    </Button>
                  );
                })}
              </div>
            )}

            <div className="sl-inline sl-justify-end">
              <Button variant="text" size="sm" onClick={() => selectCurrent(close)}>
                {t('period.current')}
              </Button>
            </div>
          </div>
        )}
      </Popover>

      <IconButton
        icon={NextIcon}
        label={t('date.nextPeriod')}
        variant="ghost"
        size="sm"
        onClick={() => {
          const next = stepPeriod(value, 1);
          setBrowseYear(next.year);
          onChange(next);
        }}
      />
    </div>
  );
});

PeriodPicker.displayName = 'PeriodPicker';
