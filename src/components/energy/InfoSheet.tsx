import type { ApexOptions } from 'apexcharts';
import type { ReactNode } from 'react';
import Chart from 'react-apexcharts/core';
// Only the bar chart and annotations (the average): the full ApexCharts would
// add ~0.5 MB to the bundle.
import 'apexcharts/bar';
import 'apexcharts/features/annotations';
import { BottomSheet } from '../BottomSheet';
import { Icon, type IconName } from '../Icon';

/**
 * The shared parts of the sheets behind Energie's tiles
 * (docs/design/energie-sheets): a sheet with a title and a line under it,
 * sections with a small heading, figures two by two, a bar chart and a
 * paragraph. Styles under "Info sheets" in styles.css.
 */
interface InfoSheetProps {
  title: string;
  /** The line under the title; some sheets say it all in the title. */
  subtitle?: string;
  /** Extra class for a sheet's own parts, e.g. "solar-forecast-sheet". */
  className?: string;
  onClose(): void;
  children: ReactNode;
}

export function InfoSheet({ title, subtitle, className, onClose, children }: InfoSheetProps) {
  const sheetClassName = className ? `info-sheet ${className}` : 'info-sheet';

  return (
    <BottomSheet label={title} className={sheetClassName} onClose={onClose}>
      <h2 className="info-sheet__title">{title}</h2>
      {subtitle && <p className="info-sheet__subtitle">{subtitle}</p>}
      {children}
    </BottomSheet>
  );
}

export function InfoSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="info-sheet__heading">{heading}</h3>
      {children}
    </section>
  );
}

export function InfoFigures({ children }: { children: ReactNode }) {
  return <div className="info-sheet__figures">{children}</div>;
}

interface InfoFigureProps {
  label: string;
  /** A small grey icon before the label. */
  icon?: IconName;
  value: string;
  unit?: string;
  detail?: string;
}

export function InfoFigure({ label, icon, value, unit, detail }: InfoFigureProps) {
  return (
    <div className="info-figure">
      <p className="info-figure__label">
        {icon && <Icon name={icon} />}
        {label}
      </p>
      <p className="info-figure__value">
        {value}
        {unit && <small>{unit}</small>}
      </p>
      {detail && <p className="info-figure__detail">{detail}</p>}
    </div>
  );
}

export function InfoText({ children }: { children: ReactNode }) {
  return <p className="info-sheet__text">{children}</p>;
}

interface InfoBarChartProps {
  /** One per bar; an empty one shows no label (e.g. only every 6 hours). */
  labels: string[];
  /** `null` is a bar without a value yet (e.g. an hour still to come). */
  values: Array<number | null>;
  /** The bar for now; the others are this colour at 45%. */
  color: string;
  /** Which bar is now; by default the last. */
  nowIndex?: number;
  /** A dashed line with its label, e.g. "gem. 9,59". */
  average?: { value: number; label: string };
}

const CHART_HEIGHT = 150;
const AXIS_LINE_COLOR = 'rgba(245, 244, 239, 0.08)';
/** About this many steps on the y-axis, each a round number. */
const AXIS_STEPS = 4;
const EARLIER_BAR_OPACITY_HEX = '73';
const TEXT_COLOR = '#f5f4ef';
const MUTED_TEXT_COLOR = '#a6a39b';
const SHEET_COLOR = '#2b2b29';

/** A bar per hour, day or month, the one for now in the full colour and its label white. */
export function InfoBarChart({ labels, values, color, nowIndex = values.length - 1, average }: InfoBarChartProps) {
  const barColors = values.map((_value, barIndex) => (barIndex === nowIndex ? color : `${color}${EARLIER_BAR_OPACITY_HEX}`));
  const labelColors = labels.map((_label, barIndex) => (barIndex === nowIndex ? TEXT_COLOR : MUTED_TEXT_COLOR));
  const knownValues = values.filter((value) => value !== null);
  const highestValue = Math.max(0, ...knownValues, average?.value ?? 0);
  const axis = roundAxis(highestValue);

  const options: ApexOptions = {
    chart: { toolbar: { show: false }, zoom: { enabled: false }, animations: { enabled: false }, parentHeightOffset: 0 },
    // One colour per bar (distributed), so the last can be brighter than the rest.
    plotOptions: { bar: { columnWidth: '62%', borderRadius: 2, distributed: true } },
    colors: barColors,
    dataLabels: { enabled: false },
    legend: { show: false },
    // Faint lines at each step of the y-axis, nothing upright. ApexCharts keeps
    // 30px free above the plot; part of it goes, the top label still fits.
    grid: {
      show: true,
      borderColor: AXIS_LINE_COLOR,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      // Room between the y-axis's numbers and the first bar, so they don't stick to the chart.
      padding: { top: -14, right: 0, bottom: 0, left: 20 },
    },
    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { rotate: 0, hideOverlappingLabels: false, style: { colors: labelColors, fontSize: '10px' } },
    },
    yaxis: axisOptions(axis),
    annotations: {
      yaxis: average
        ? [
            {
              y: average.value,
              borderColor: 'rgba(245, 244, 239, 0.7)',
              strokeDashArray: 3,
              label: {
                text: average.label,
                position: 'left',
                textAnchor: 'start',
                borderWidth: 0,
                style: { background: SHEET_COLOR, color: TEXT_COLOR, fontSize: '10px' },
              },
            },
          ]
        : [],
    },
    tooltip: { enabled: false },
    states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } },
  };

  return (
    <div className="info-sheet__chart" aria-hidden>
      <Chart type="bar" height={CHART_HEIGHT} width="100%" series={[{ name: 'Per periode', data: values }]} options={options} />
    </div>
  );
}

export interface RoundAxis {
  max: number;
  steps: number;
  /** As few as the step needs: none for whole steps, one for 0,2 or 0,5. */
  decimals: number;
}

/**
 * A y-axis from 0 to just above `highestValue`, in about 4 round steps (1, 2
 * or 5 times a power of ten). Whole numbers when the values are big enough;
 * below that, steps like 0,2 with the one decimal they need (the owner's
 * choice: no decimals, except where whole numbers would only give "0 1").
 */
export function roundAxis(highestValue: number): RoundAxis {
  const roughStep = (highestValue || 1) / AXIS_STEPS;
  const powerOfTen = 10 ** Math.floor(Math.log10(roughStep));
  const roundStep = [1, 2, 5, 10].map((factor) => factor * powerOfTen).find((step) => step >= roughStep) ?? 10 * powerOfTen;
  const steps = Math.max(1, Math.ceil(highestValue / roundStep));
  const decimals = Math.max(0, -Math.floor(Math.log10(roundStep) + 1e-9));

  return { max: steps * roundStep, steps, decimals };
}

/** ApexCharts' y-axis for a round axis: muted numbers on the left, without the unit (the sheet says it). */
export function axisOptions(axis: RoundAxis): ApexOptions['yaxis'] {
  return {
    show: true,
    min: 0,
    max: axis.max,
    tickAmount: axis.steps,
    labels: {
      style: { colors: MUTED_TEXT_COLOR, fontSize: '10px' },
      formatter: (value: number) => readableAmount(value, axis.decimals),
    },
  };
}

/** "nov": a month's short name in Dutch, without the full stop. */
export const monthName = (moment: number) => new Date(moment).toLocaleDateString('nl-BE', { month: 'short' }).replace('.', '');

/** "0u", "6u", "12u", "18u" under every 6th hour, nothing under the others. */
export const hourLabels = () => Array.from({ length: 24 }, (_unused, hour) => (hour % 6 === 0 ? `${hour}u` : ''));

export const readableAmount = (value: number, decimals: number) =>
  value.toLocaleString('nl-BE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const readableEuros = (value: number) => value.toLocaleString('nl-BE', { style: 'currency', currency: 'EUR' });

/** "di 28 okt": a day, short. */
export const readableDay = (moment: number) => {
  const day = new Date(moment);
  const weekday = day.toLocaleDateString('nl-BE', { weekday: 'short' }).replace('.', '');
  return `${weekday} ${day.getDate()} ${monthName(moment)}`;
};
