import type { ApexOptions } from 'apexcharts';
import type { CSSProperties } from 'react';
import Chart from 'react-apexcharts/core';
// Only the bar chart: the full ApexCharts would add ~0.5 MB to the bundle.
import 'apexcharts/bar';
import { ENERGY_TODAY, SOLAR_FORECAST } from '../../config/energy';
import { usePeriodicFetch } from '../../hooks/usePeriodicFetch';
import {
  type ExpectedHour,
  fetchExpectedHoursToday,
  hasSolarLeftToday,
  peakTimeTomorrow,
  readableForecast,
  remainingTodayKilowattHours,
} from '../../lib/solarForecast';
import { numberState } from '../../lib/statistics';
import type { HomeAssistant } from '../../types/hass';
import { Icon } from '../Icon';
import { SplitBar } from '../SplitBar';
import { InfoFigure, InfoFigures, InfoSection, InfoSheet, readableAmount } from './InfoSheet';
import { kilowattHoursPerSolarUnit } from './solarUnits';

interface Props {
  hass: HomeAssistant;
  onClose(): void;
}

/** The forecast per hour changes little; Forecast.Solar itself updates about every hour. */
const REFRESH_HOURS_EVERY_MILLISECONDS = 15 * 60_000;

/**
 * "Voorspelling zon" (docs/design/zon-morgen, round 12), behind the solar
 * tile on Thuis. Always the same order: today on top (what's still expected,
 * or after sunset what the panels made), then the hours still to come (only
 * from three bars), and tomorrow at the bottom.
 */
export function SolarForecastSheet({ hass, onClose }: Props) {
  const states = hass.states;
  const expectedHours = usePeriodicFetch(() => fetchExpectedHoursToday(hass), 'solar-forecast-hours', REFRESH_HOURS_EVERY_MILLISECONDS);
  const tomorrowKilowattHours = numberState(states, SOLAR_FORECAST.tomorrow);
  const peakTime = peakTimeTomorrow(states);

  const isSolarLeftToday = hasSolarLeftToday(states);
  const numberOfExpectedHours = expectedHours?.length ?? 0;
  const hasEnoughHoursForChart = numberOfExpectedHours >= SOLAR_FORECAST.minimumHoursInChart;
  const hasTomorrow = tomorrowKilowattHours !== undefined || peakTime !== undefined;

  return (
    <InfoSheet title="Voorspelling zon" className="solar-forecast-sheet" onClose={onClose}>
      <TodayCard hass={hass} />
      {isSolarLeftToday && hasEnoughHoursForChart && expectedHours && (
        <InfoSection heading="Nog te komen, per uur">
          <ExpectedHoursChart expectedHours={expectedHours} />
        </InfoSection>
      )}
      {hasTomorrow && (
        <InfoSection heading="Morgen">
          <InfoFigures>
            {tomorrowKilowattHours !== undefined && (
              <InfoFigure label="Verwacht" icon="sun" value={readableForecast(tomorrowKilowattHours)} unit="kWh" />
            )}
            {peakTime !== undefined && <InfoFigure label="Piek" icon="clock" value={peakTime} />}
          </InfoFigures>
        </InfoSection>
      )}
    </InfoSheet>
  );
}

/**
 * Today, in the status tiles' material: while sun is still expected, "Nog
 * verwacht vandaag ~1,1 kWh" with a bar of what's made (a light sweeps over
 * it) and what's still to come (stripes slide over it). After sunset,
 * "Opgebracht vandaag" with the bar full.
 */
function TodayCard({ hass }: { hass: HomeAssistant }) {
  const states = hass.states;
  const producedInItsUnit = numberState(states, ENERGY_TODAY.solarToday);
  // Smappee can report a hair below zero at night (e.g. −0,01 kWh); no solar is 0.
  const producedKilowattHours = Math.max(0, (producedInItsUnit ?? 0) * kilowattHoursPerSolarUnit(hass));
  const remainingKilowattHours = remainingTodayKilowattHours(states) ?? 0;
  const forecastTodayKilowattHours = numberState(states, SOLAR_FORECAST.today);
  const isSolarLeftToday = hasSolarLeftToday(states);

  const wholeDayKilowattHours = producedKilowattHours + remainingKilowattHours;
  const producedShareOfDay = wholeDayKilowattHours > 0 ? producedKilowattHours / wholeDayKilowattHours : 1;
  const style = { '--solar-forecast-produced-share': `${producedShareOfDay * 100}%` } as CSSProperties;

  return (
    <div className="solar-forecast-card" style={style}>
      <span className="solar-forecast-card__icon" aria-hidden>
        <Icon name="sun" />
      </span>
      {isSolarLeftToday ? (
        <>
          <p className="solar-forecast-card__label">Nog verwacht vandaag</p>
          <p className="solar-forecast-card__value">
            {readableForecast(remainingKilowattHours)}
            <small>kWh</small>
          </p>
          <div className={`solar-forecast-card__bar is-in-progress${producedKilowattHours > 0 ? ' has-produced' : ''}`}>
            <SplitBar
              gapColor={CARD_COLOR_BEHIND_BAR}
              parts={[
                { value: producedKilowattHours, color: SOLAR_FORECAST.color },
                { value: remainingKilowattHours, color: SOLAR_FORECAST.laterColor },
              ]}
            />
          </div>
          <p className="solar-forecast-card__legend">
            <span>
              Al opgebracht <strong>{readableAmount(producedKilowattHours, 2)}</strong>
            </span>
            <span>
              Hele dag <strong>{readableForecast(wholeDayKilowattHours)} kWh</strong>
            </span>
          </p>
        </>
      ) : (
        <>
          <p className="solar-forecast-card__label">Opgebracht vandaag</p>
          <p className="solar-forecast-card__value">
            {readableAmount(producedKilowattHours, 2)}
            <small>kWh</small>
          </p>
          <div className="solar-forecast-card__bar">
            <SplitBar gapColor={CARD_COLOR_BEHIND_BAR} parts={[{ value: producedKilowattHours, color: SOLAR_FORECAST.color }]} />
          </div>
          <p className="solar-forecast-card__legend">
            <span>Niets meer verwacht</span>
            {forecastTodayKilowattHours !== undefined && (
              <span>
                Voorspeld <strong>{readableForecast(forecastTodayKilowattHours)} kWh</strong>
              </span>
            )}
          </p>
        </>
      )}
    </div>
  );
}

/** The card's colour around its bar (its solar tint over the sheet), for the gap between the bar's parts. */
const CARD_COLOR_BEHIND_BAR = '#4a3f26';
const CHART_HEIGHT = 150;
const TEXT_COLOR = '#f5f4ef';
const MUTED_TEXT_COLOR = '#a6a39b';

/**
 * "Nog te komen, per uur": a bar per hour from this one until the sun is
 * gone, its kWh above it. This hour ("nu") in the solar colour with a glow
 * that breathes, the hours after it in a darker greyish yellow. No axis, no
 * grid. Two series stacked, so "nu" can have its own colour and glow.
 */
function ExpectedHoursChart({ expectedHours }: { expectedHours: ExpectedHour[] }) {
  const labels = expectedHours.map((expectedHour) => (expectedHour.isCurrentHour ? 'nu' : `${expectedHour.hour}u`));
  const currentHourSeries = expectedHours.map((expectedHour) => (expectedHour.isCurrentHour ? expectedHour.kilowattHours : null));
  const laterHoursSeries = expectedHours.map((expectedHour) => (expectedHour.isCurrentHour ? null : expectedHour.kilowattHours));
  const labelColors = expectedHours.map((expectedHour) => (expectedHour.isCurrentHour ? TEXT_COLOR : MUTED_TEXT_COLOR));
  const highestHour = Math.max(...expectedHours.map((expectedHour) => expectedHour.kilowattHours));
  const hasCurrentHour = expectedHours.some((expectedHour) => expectedHour.isCurrentHour);
  const hasManyHours = expectedHours.length > 4;

  const options: ApexOptions = {
    chart: { stacked: true, toolbar: { show: false }, zoom: { enabled: false }, animations: { enabled: false }, parentHeightOffset: 0, fontFamily: 'inherit' },
    colors: [SOLAR_FORECAST.color, SOLAR_FORECAST.laterColor],
    fill: { type: 'solid', opacity: 1 },
    stroke: { show: false },
    plotOptions: {
      bar: { columnWidth: hasManyHours ? '72%' : '58%', borderRadius: 4, borderRadiusApplication: 'end', dataLabels: { position: 'top' } },
    },
    dataLabels: {
      enabled: true,
      offsetY: -18,
      formatter: (value) => (typeof value === 'number' ? readableForecast(value) : ''),
      style: { fontSize: '11px', fontWeight: 600, colors: [TEXT_COLOR, MUTED_TEXT_COLOR] },
    },
    legend: { show: false },
    grid: { show: false, padding: { top: -10, right: 0, bottom: 0, left: 0 } },
    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: labelColors, fontSize: '11px', fontWeight: 500 } },
    },
    // Room above the highest bar for its label.
    yaxis: { show: false, min: 0, max: highestHour * 1.3 },
    tooltip: { enabled: false },
    states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } },
  };
  const series = [
    { name: 'Nu', data: currentHourSeries },
    { name: 'Verwacht', data: laterHoursSeries },
  ];

  return (
    <div className={`solar-forecast-hours${hasCurrentHour ? ' has-current-hour' : ''}`} aria-hidden>
      <Chart type="bar" height={CHART_HEIGHT} width="100%" series={series} options={options} />
    </div>
  );
}
