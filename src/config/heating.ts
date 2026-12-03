import type { IconName } from '../components/Icon';
import { Entity } from './entities';

/** Where a programme's temperature comes from: its own number entity, or another programme's plus an offset. */
export type ProgrammeTemperature = { entity: Entity } | { sameAs: string; offset: number };

export interface HeatingProgramme {
  /** The boiler's `preset_mode`. */
  preset: string;
  /** HA's own preset name (owner's choice). */
  name: string;
  /** The icon's colour, and the fill when chosen (owner's choice: Eco green, Comfort the primary colour, Sleep dark purple). */
  color: string;
  icon: IconName;
  /** What it's for, under its name: "Overdag, normaal". */
  description: string;
  temperature: ProgrammeTemperature;
}

/**
 * The Verwarming page (docs/design/vicare): the boiler's thermostat, its
 * burner, and its programmes in this order. − and + change the active
 * programme's temperature through its number entity; a programme without one
 * (Eco, 3° below Home) can't be changed there.
 */
export const HEATING = {
  thermostat: Entity.BOILER_HEATING,
  burner: Entity.BOILER_BURNER,
  burnerModulation: Entity.BOILER_BURNER_MODULATION,
  programmes: [
    { preset: 'home', name: 'Home', color: '#e8913a', icon: 'home', description: 'Overdag, normaal', temperature: { entity: Entity.BOILER_NORMAL_TEMPERATURE } },
    { preset: 'eco', name: 'Eco', color: '#6bab3e', icon: 'sprout', description: 'Zuinig, iets koeler', temperature: { sameAs: 'home', offset: -3 } },
    { preset: 'sleep', name: 'Sleep', color: '#6b4fb8', icon: 'moon', description: "'s Nachts", temperature: { entity: Entity.BOILER_REDUCED_TEMPERATURE } },
    { preset: 'comfort', name: 'Comfort', color: 'var(--accent)', icon: 'sun', description: 'Extra warm, tijdelijk', temperature: { entity: Entity.BOILER_COMFORT_TEMPERATURE } },
  ] as HeatingProgramme[],
};
