import type { IconName } from '../components/Icon';
import { Entity } from './entities';

/**
 * The status band on Thuis (docs/design/now-ticker), e.g. "Ketel Eco ·
 * 3 lichten aan · alles gesloten", scrolling by.
 * Only the entities listed here count; nothing is found automatically. Each
 * entry is `{ entity, name? }`, like a control in a room: `name` replaces HA's
 * name where it's shown ("Jeroen thuis", the rows in "Nu").
 *
 * - people: person entities. A house and a name each, above the greeting
 *   (where the date was), in colour when home, grey when away, then with
 *   their distance (`distance`, a proximity sensor): "Eline 12 km". Not in the band.
 * - lights: everything that counts as a light that's on (`on`), so a switch
 *   that powers a lamp can be listed too. Also the "Lichten" in "Nu".
 * - aircos: climate entities, on in any mode but `off`. "2 airco's aan"; left
 *   out of the band when none are on. Also the "Airco's" in "Nu".
 * - openings: doors, windows, the garage… counted while `on`, `open` or `opening`.
 *   "1 deur of raam open", or "alles gesloten" when none are.
 *
 * Leave a list empty to hide that part.
 */
export interface StatusEntity {
  entity: Entity;
  name?: string;
}

/** A person, with their distance from home from the proximity integration, shown while they're away. */
export interface PersonStatusEntity extends StatusEntity {
  distance?: Entity;
}

export const STATUS: { people: PersonStatusEntity[]; lights: StatusEntity[]; aircos: StatusEntity[]; openings: StatusEntity[] } = {
  people: [
    { entity: Entity.PERSON_JEROEN, name: 'Jeroen', distance: Entity.PERSON_JEROEN_DISTANCE },
    { entity: Entity.PERSON_ELINE, name: 'Eline', distance: Entity.PERSON_ELINE_DISTANCE }
  ],
  lights: [
    { entity: Entity.LIVING_CUPBOARD_LIGHTS, name: 'CB3' },
    { entity: Entity.LIVING_FLOOR_LAMP, name: 'Staanlamp' },
    { entity: Entity.CENTRIS_LIGHT, name: 'Centris' },
    { entity: Entity.MARIELOU_HERSTAL_LIGHT, name: 'Herstal' },
    { entity: Entity.GARAGE_STORAGE_LIGHT, name: 'Berging' },
    { entity: Entity.BUREAU_CEILING_LIGHT, name: 'Plafondlamp' }
  ],
  aircos: [
    { entity: Entity.MASTER_BEDROOM_AIRCO, name: 'Slaapkamer' },
    { entity: Entity.MARIELOU_AIRCO, name: 'Marielou' },
    { entity: Entity.GUEST_ROOM_AIRCO, name: 'Gasten' }
  ],
  openings: [
    { entity: Entity.BACK_DOOR_CONTACT, name: 'Achterdeur' },
    { entity: Entity.LIVING_FRONT_DOOR_CONTACT, name: 'Voordeur' },
    { entity: Entity.LIVING_SLIDING_WINDOW_CONTACT, name: 'Schuifraam living' },
    { entity: Entity.KITCHEN_SLIDING_WINDOW_CONTACT, name: 'Schuifraam keuken' },
    { entity: Entity.GARAGE_DOOR_STATE, name: 'Garagepoort' }
  ],
};

/**
 * The boiler's programme, at the start of the status band
 * (docs/design/bathroom-heating): "Ketel Eco". It matters because in Eco or
 * Sleep, the bathroom can't warm up whatever its setpoint is. `presets` names
 * each `preset_mode` and gives the flame its colour (the owner's choice: Eco
 * green, Comfort the primary colour, Sleep dark purple); one that isn't
 * listed shows as HA reports it, with the Home flame.
 */
export const BOILER = {
  entity: Entity.BOILER_HEATING,
  icon: 'flame' as IconName,
  name: 'Ketel',
  presets: {
    home: { name: 'Home', color: '#e8913a' },
    eco: { name: 'Eco', color: '#6bab3e' },
    sleep: { name: 'Sleep', color: '#6b4fb8' },
    comfort: { name: 'Comfort', color: 'var(--accent)' },
  } as Record<string, { name: string; color: string }>,
};

/**
 * Today's birthdays (docs/design/now-ticker), right after who's home in the
 * band: "Jan is jarig", or "2 jarigen vandaag". An HA automation fills the
 * todo list each night with one item per birthday, the name as its title.
 */
export const BIRTHDAYS = {
  todoList: Entity.BIRTHDAYS_TODAY_LIST,
  icon: 'cake' as IconName,
  color: '#ec8fb5',
};
