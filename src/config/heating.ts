import type { IconName } from '../components/Icon';
import { Entity } from './entities';

/** Where a programme's temperature comes from: its own number entity, or another programme's plus an offset. */
export type ProgrammeTemperature = { entity: Entity } | { sameAs: string; offset: number };

export interface HeatingProgramme {
  /** The boiler's `preset_mode`; its name and colour come from BOILER.presets (src/config/status.ts). */
  preset: string;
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
    { preset: 'home', icon: 'home', description: 'Overdag, normaal', temperature: { entity: Entity.BOILER_NORMAL_TEMPERATURE } },
    { preset: 'eco', icon: 'sprout', description: 'Zuinig, iets koeler', temperature: { sameAs: 'home', offset: -3 } },
    { preset: 'sleep', icon: 'moon', description: "'s Nachts", temperature: { entity: Entity.BOILER_REDUCED_TEMPERATURE } },
    { preset: 'comfort', icon: 'sun', description: 'Extra warm, tijdelijk', temperature: { entity: Entity.BOILER_COMFORT_TEMPERATURE } },
  ] as HeatingProgramme[],
};
