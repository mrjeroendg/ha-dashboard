import type { HassEntities, HassEntity } from 'home-assistant-js-websocket';
import { CAR } from '../config/car';

/** What the car card shows (docs/design/car, P3). */
export interface CarStatus {
  batteryPercentage: number;
  /** "293 km bereik", or nothing while HA doesn't know. */
  rangeLine?: string;
  isCharging: boolean;
  /** Under the name: "7,4 kW · vol om 06:40" while charging, otherwise "1.495 km gereden". */
  statusLine?: string;
}

const UNAVAILABLE_STATES = ['unavailable', 'unknown', ''];

function numberFrom(entity: HassEntity | undefined): number | undefined {
  const isKnown = entity !== undefined && !UNAVAILABLE_STATES.includes(entity.state);
  const value = isKnown ? Number.parseFloat(entity.state) : Number.NaN;

  return Number.isNaN(value) ? undefined : value;
}

const wholeKilometres = (kilometres: number) =>
  `${kilometres.toLocaleString('nl-BE', { maximumFractionDigits: 0 })} km`;

const MINUTES_PER_UNIT: Record<string, number> = { s: 1 / 60, min: 1, h: 60, d: 1440 };

/**
 * When the car is full: HA gives either the time left (in its unit, minutes
 * when there's none) or the moment itself.
 */
function fullAt(timeToFullEntity: HassEntity | undefined, now: Date): Date | undefined {
  if (!timeToFullEntity || UNAVAILABLE_STATES.includes(timeToFullEntity.state)) return undefined;
  const isMoment = timeToFullEntity.attributes.device_class === 'timestamp';
  if (isMoment) {
    const momentFull = new Date(timeToFullEntity.state);
    return Number.isNaN(momentFull.getTime()) ? undefined : momentFull;
  }
  const timeLeft = numberFrom(timeToFullEntity);
  const unit = String(timeToFullEntity.attributes.unit_of_measurement ?? 'min');
  const minutesPerUnit = MINUTES_PER_UNIT[unit] ?? 1;
  if (timeLeft === undefined || timeLeft <= 0) return undefined;

  return new Date(now.getTime() + timeLeft * minutesPerUnit * 60_000);
}

/** "vol om 06:40", or "vol morgen om 06:40" when it's after midnight. */
function readableFullAt(momentFull: Date, now: Date): string {
  const time = momentFull.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
  const isToday = momentFull.toDateString() === now.toDateString();

  return isToday ? `vol om ${time}` : `vol morgen om ${time}`;
}

/** The car's card, or nothing when HA doesn't know its battery. */
export function carStatus(states: HassEntities, now: Date): CarStatus | undefined {
  const batteryPercentage = numberFrom(states[CAR.batteryPercentage]);
  if (batteryPercentage === undefined) return undefined;

  const range = numberFrom(states[CAR.range]);
  const mileage = numberFrom(states[CAR.mileage]);
  const chargingState = states[CAR.chargingState]?.state.toLowerCase();
  const isCharging = chargingState === 'charging';

  const chargingPower = numberFrom(states[CAR.chargingPower]);
  const powerPart =
    chargingPower !== undefined && `${chargingPower.toLocaleString('nl-BE', { maximumFractionDigits: 1 })} kW`;
  const momentFull = fullAt(states[CAR.timeToFullCharge], now);
  const fullPart = momentFull && readableFullAt(momentFull, now);
  const chargingLine = [powerPart, fullPart].filter(Boolean).join(' · ') || 'Laadt';
  const mileageLine = mileage !== undefined ? `${wholeKilometres(mileage)} gereden` : undefined;

  return {
    batteryPercentage: Math.round(batteryPercentage),
    rangeLine: range !== undefined ? `${wholeKilometres(range)} bereik` : undefined,
    isCharging,
    statusLine: isCharging ? chargingLine : mileageLine,
  };
}
