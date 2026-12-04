import type { IconName } from '../components/Icon';
import { Entity } from './entities';

/**
 * The status tiles on Thuis (docs/design/thuis-top), e.g. "3 / lichten aan"
 * and "0 / deuren open", in a row you swipe.
 * Only the entities listed here count; nothing is found automatically. Each
 * entry is `{ entity, name? }`, like a control in a room: `name` replaces HA's
 * name where it's shown ("Jeroen thuis", the rows in "Nu").
 *
 * - people: person entities. A pill each above the greeting: their initial
 *   (orange when home) and name, and while away their distance (`distance`,
 *   a proximity sensor): "Eline · 12 km". Not a tile.
 * - lights: everything that counts as a light that's on (`on`), so a switch
 *   that powers a lamp can be listed too. Also the "Lichten" in "Nu".
 * - aircos: climate entities, on in any mode but `off`. "2 / airco's aan"; no
 *   tile when none are on. Also the "Airco's" in "Nu".
 * - openings: doors, windows, the garage… counted while `on`, `open` or `opening`.
 *   "0 / deuren open".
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
 * Today's birthdays (docs/design/thuis-top), a tile right after the commute:
 * "Jan / is jarig", or "2 / jarigen". An HA automation fills the
 * todo list each night with one item per birthday, the name as its title.
 */
export const BIRTHDAYS = {
  todoList: Entity.BIRTHDAYS_TODAY_LIST,
  icon: 'cake' as IconName,
  color: '#ec8fb5',
};
