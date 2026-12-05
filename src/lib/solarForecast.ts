import type { HassEntities } from 'home-assistant-js-websocket';
import { SOLAR_FORECAST } from '../config/energy';
import type { HomeAssistant } from '../types/hass';
import { numberState } from './statistics';

/**
 * The solar forecast (docs/design/zon-morgen), from Forecast.Solar's sensors
 * and HA's `energy/solar_forecast`, in kWh.
 */

/** Below this, a forecast reads as "~0,0": nothing left. */
const SMALLEST_READABLE_KILOWATT_HOURS = 0.05;

/** "~1,1": a forecast, with one decimal and "~" (it's an estimate). */
export const readableForecast = (kilowattHours: number) =>
  `~${kilowattHours.toLocaleString('nl-BE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;

/** What's still expected today; undefined without the sensor. */
export const remainingTodayKilowattHours = (states: HassEntities) => numberState(states, SOLAR_FORECAST.remainingToday);

/** Whether some solar is still expected today: more than "~0,0". After sunset, there's none. */
export function hasSolarLeftToday(states: HassEntities): boolean {
  const remainingKilowattHours = remainingTodayKilowattHours(states);

  return remainingKilowattHours !== undefined && remainingKilowattHours >= SMALLEST_READABLE_KILOWATT_HOURS;
}

/** "13:00": tomorrow's highest peak, local time; undefined without the sensor. */
export function peakTimeTomorrow(states: HassEntities): string | undefined {
  const peakMoment = Date.parse(states[SOLAR_FORECAST.peakTimeTomorrow]?.state ?? '');
  if (Number.isNaN(peakMoment)) return undefined;

  return new Date(peakMoment).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
}

/** One hour still to come today. */
export interface ExpectedHour {
  /** Its local hour, 0–23. */
  hour: number;
  isCurrentHour: boolean;
  kilowattHours: number;
}

/** HA's `energy/solar_forecast`: per forecast config entry, Wh per hour, keyed by the hour's start. */
type SolarForecastResponse = Record<string, { wh_hours: Record<string, number> }>;

/**
 * This hour and each hour after it today with sun expected ("~0,1" or more),
 * from HA's `energy/solar_forecast` (the Energy dashboard's forecast), the
 * forecasts added up when there's more than one. Empty when Forecast.Solar
 * isn't chosen in the Energy dashboard.
 */
export async function fetchExpectedHoursToday(hass: HomeAssistant): Promise<ExpectedHour[]> {
  const forecastPerConfigEntry = await hass.callWS<SolarForecastResponse | undefined>({ type: 'energy/solar_forecast' });

  const startOfCurrentHour = new Date();
  startOfCurrentHour.setMinutes(0, 0, 0);
  const startOfTomorrow = new Date(startOfCurrentHour);
  startOfTomorrow.setHours(24, 0, 0, 0);

  const wattHoursPerHourStart = new Map<number, number>();
  for (const forecast of Object.values(forecastPerConfigEntry ?? {})) {
    for (const [hourStartText, wattHours] of Object.entries(forecast.wh_hours ?? {})) {
      const hourStart = Date.parse(hourStartText);
      const isStillToComeToday = hourStart >= startOfCurrentHour.getTime() && hourStart < startOfTomorrow.getTime();
      if (!isStillToComeToday) continue;
      wattHoursPerHourStart.set(hourStart, (wattHoursPerHourStart.get(hourStart) ?? 0) + wattHours);
    }
  }

  return [...wattHoursPerHourStart]
    .sort(([earlierHourStart], [laterHourStart]) => earlierHourStart - laterHourStart)
    .map(([hourStart, wattHours]) => ({
      hour: new Date(hourStart).getHours(),
      isCurrentHour: hourStart === startOfCurrentHour.getTime(),
      kilowattHours: wattHours / 1000,
    }))
    .filter((expectedHour) => expectedHour.kilowattHours >= SMALLEST_READABLE_KILOWATT_HOURS);
}
