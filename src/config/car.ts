import enyaqPhoto from '../assets/enyaq.webp';
import { Entity } from './entities';

/**
 * The car on Thuis (docs/design/car, P3): read-only, so the card only shows.
 * The photo has a transparent background and is built into the bundle.
 */
export const CAR = {
  name: 'Enyaq RS',
  photo: enyaqPhoto,
  batteryPercentage: Entity.ENYAQ_BATTERY_STATE_OF_CHARGE,
  range: Entity.ENYAQ_ELECTRIC_RANGE,
  mileage: Entity.ENYAQ_MILEAGE,
  /** The car charges while this is "charging" (any letter case). */
  chargingState: Entity.ENYAQ_CHARGING_STATE,
  chargingPower: Entity.ENYAQ_CHARGING_POWER,
  /** Minutes (or another duration unit) until full, or the moment it's full. */
  timeToFullCharge: Entity.ENYAQ_TIME_TO_FULL_CHARGE,
};
