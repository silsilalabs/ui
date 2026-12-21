import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Amount,
  BarChart,
  Card,
  DonutChart,
  Grid,
  Inline,
  LineChart,
  Sparkline,
  Stack,
  Stat,
  Text,
  chartColor,
  useTheme,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Charts',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Themed SVG charts for Sifr insights and Zewar net worth: `LineChart`, `BarChart`, `DonutChart` and `Sparkline`. One series uses the brand `--sl-primary`; several series take `--sl-chart-1` … `--sl-chart-8` in fixed order, so colours follow the entity, never its rank. Every chart has a legend for 2+ series, a hover/touch tooltip, arrow-key exploration with a live announcement, and a screen-reader data table. Time axes mirror in Arabic RTL. Switch Brand, Theme and Locale in the toolbar.',
      },
    },
  },
};

export default meta;

const MONTHS_EN = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_AR = ['يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function useCopy() {
  const { locale } = useTheme();
  const ar = locale === 'ar';
  const aed = new Intl.NumberFormat(ar ? 'ar-AE' : 'en-AE', {
    style: 'currency',
    currency: 'AED',
    maximumFractionDigits: 0,
  });
  return {
    ar,
    months: ar ? MONTHS_AR : MONTHS_EN,
    money: (v: number) => aed.format(v),
    t: (en: string, arText: string) => (ar ? arText : en),
  };
}

function NetWorthLine() {
  const { months, money, t } = useCopy();
  return (
    <Card>
      <LineChart
        title={t('Net worth', 'صافي الثروة')}
        description={t('Last 6 months', 'آخر ٦ أشهر')}
        label={t('Net worth, last 6 months', 'صافي الثروة، آخر ٦ أشهر')}
        categoryHeader={t('Month', 'الشهر')}
        categories={months}
        series={[
          {
            id: 'net',
            label: t('Net worth', 'صافي الثروة'),
            data: [182400, 186900, 185200, 191300, 198750, 204100],
          },
        ]}
        formatValue={money}
      />
    </Card>
  );
}

function AssetsVsDebts() {
  const { months, money, t } = useCopy();
  return (
    <Card>
      <LineChart
        title={t('Assets and debts', 'الأصول والديون')}
        label={t('Assets and debts, last 6 months', 'الأصول والديون، آخر ٦ أشهر')}
        categoryHeader={t('Month', 'الشهر')}
        categories={months}
        series={[
          {
            id: 'assets',
            label: t('Assets', 'الأصول'),
            data: [240000, 243500, 241800, 246000, 251200, 255900],
          },
          {
            id: 'debts',
            label: t('Debts', 'الديون'),
            data: [57600, 56600, 56600, null, 52450, 51800],
          },
        ]}
        includeZero
        referenceLine={{ value: 250000, label: t('Goal', 'الهدف') }}
        formatValue={money}
      />
    </Card>
  );
}

function SpendingBars() {
  const { money, t } = useCopy();
  return (
    <Card>
      <BarChart
        title={t('Spending by category', 'الإنفاق حسب الفئة')}
        description={t('December', 'ديسمبر')}
        label={t('Spending by category, December', 'الإنفاق حسب الفئة، ديسمبر')}
        categoryHeader={t('Category', 'الفئة')}
        valueHeader={t('Spent', 'المصروف')}
        data={[
          { label: t('Groceries', 'البقالة'), value: 1450 },
          { label: t('Bills', 'الفواتير'), value: 980 },
          { label: t('Dining', 'المطاعم'), value: 610 },
          { label: t('Transport', 'المواصلات'), value: 420 },
          { label: t('Coffee', 'القهوة'), value: 185 },
        ]}
        referenceLine={{ value: 900, label: t('Average', 'المتوسط') }}
        showValues
        formatValue={money}
      />
    </Card>
  );
}

function CashFlowBars() {
  const { months, money, t } = useCopy();
  const values = [1200, -350, 800, 1500, -120, 950];
  return (
    <Card>
      <BarChart
        title={t('Monthly cash flow', 'التدفق النقدي الشهري')}
        label={t('Monthly cash flow, last 6 months', 'التدفق النقدي الشهري، آخر ٦ أشهر')}
        categoryHeader={t('Month', 'الشهر')}
        valueHeader={t('Net', 'الصافي')}
        data={months.map((m, i) => {
          const value = values[i] ?? 0;
          return {
            label: m,
            value,
            ...(value < 0 ? { color: 'var(--sl-danger-solid)' } : {}),
          };
        })}
        formatValue={money}
      />
    </Card>
  );
}

function AllocationDonut() {
  const { money, t } = useCopy();
  return (
    <Card>
      <DonutChart
        title={t('Portfolio allocation', 'توزيع المحفظة')}
        label={t('Portfolio allocation', 'توزيع المحفظة')}
        centerLabel={t('Net worth', 'صافي الثروة')}
        categoryHeader={t('Holding', 'الأصل')}
        valueHeader={t('Value', 'القيمة')}
        data={[
          { label: t('Gold', 'الذهب'), value: 96400 },
          { label: t('Silver', 'الفضة'), value: 18300 },
          { label: t('Diamonds', 'الألماس'), value: 41200 },
          { label: t('Cash', 'النقد'), value: 48200 },
        ]}
        formatValue={money}
      />
    </Card>
  );
}

function SparklineStats() {
  const { money, t } = useCopy();
  return (
    <Grid columns="auto-fit" minItemWidth="14rem" gap="4">
      <Stat
        label={t('Spent this week', 'المصروف هذا الأسبوع')}
        value={<Amount value={128400} currency="AED" size="lg" />}
        delta={
          <Sparkline
            label={t('Spending, last 7 days, rising', 'الإنفاق، آخر ٧ أيام، في ارتفاع')}
            data={[120, 180, 90, 210, 160, 240, 230]}
            area
          />
        }
      />
      <Stat
        label={t('Gold holdings', 'حيازات الذهب')}
        value={money(96400)}
        delta={
          <Sparkline
            label={t('Gold value, last 12 weeks, rising', 'قيمة الذهب، آخر ١٢ أسبوعًا، في ارتفاع')}
            data={[88, 89, 91, 90, 92, 93, 92, 94, 95, 94, 96, 96.4]}
            color={chartColor(4)}
          />
        }
      />
      <Stat
        label={t('Balance', 'الرصيد')}
        value={money(4825)}
        delta={
          <Sparkline
            label={t('Balance, last 30 days, flat', 'الرصيد، آخر ٣٠ يومًا، ثابت')}
            data={[48, 48, 48, 48, 48]}
            showEndDot={false}
          />
        }
      />
    </Grid>
  );
}

export const Line: StoryObj = {
  render: () => (
    <Stack gap="4">
      <NetWorthLine />
      <AssetsVsDebts />
    </Stack>
  ),
};

export const Bar: StoryObj = {
  render: () => (
    <Stack gap="4">
      <SpendingBars />
      <CashFlowBars />
    </Stack>
  ),
};

export const Donut: StoryObj = {
  render: () => <AllocationDonut />,
};

export const Sparklines: StoryObj = {
  render: () => <SparklineStats />,
};

function SeriesPalette() {
  const { t } = useCopy();
  return (
    <Card>
      <Stack gap="3">
        <Text weight="semibold">{t('Series colours', 'ألوان السلاسل')}</Text>
        <Inline gap="3" wrap>
          {Array.from({ length: 8 }, (_, i) => (
            <Inline key={i} gap="2" align="center">
              <span
                aria-hidden="true"
                style={{
                  inlineSize: 16,
                  blockSize: 16,
                  borderRadius: 4,
                  backgroundColor: chartColor(i),
                }}
              />
              <Text as="span" variant="caption" tone="muted">
                {`--sl-chart-${i + 1}`}
              </Text>
            </Inline>
          ))}
        </Inline>
      </Stack>
    </Card>
  );
}

export const InsightsDashboard: StoryObj = {
  name: 'Insights dashboard',
  render: () => (
    <Stack gap="4">
      <SparklineStats />
      <Grid columns="auto-fit" minItemWidth="20rem" gap="4">
        <NetWorthLine />
        <AllocationDonut />
      </Grid>
      <SpendingBars />
      <SeriesPalette />
    </Stack>
  ),
};
