import type { IconName } from '../components/Icon';
import { Entity } from './entities';

/** One control: in a room, and the same config for a favourite on Thuis (src/config/favorites.ts). */
export interface RoomEntity {
  entity: Entity;
  name?: string;
  /** Instead of the icon that goes with the entity's domain. */
  icon?: IconName;
  allowUnknownState?: boolean;
  myPosition?: Entity;
  simple?: boolean;
  members?: RoomLightMember[];
  /** A robot lawn mower's sheet (docs/design/lawn-mower). */
  mower?: MowerConfig;
  /**
   * A radiator thermostat (docs/design/bathroom-heating): a row that opens a
   * sheet with − and + around its setpoint, without modes, from `min` to `max`
   * in steps of `step` °C.
   */
  setpoint?: SetpointConfig;
}

export interface SetpointConfig {
  min: number;
  max: number;
  step: number;
  /** How far the valve is open (%), on the row's second line: "Verwarmt · 21° · pin 64%". */
  valveOpening?: Entity;
}

/** The mower's other entities, each optional: leave one out to hide its line in the sheet. */
export interface MowerConfig {
  /** The select entity with the active zone (only shown, not chosen). */
  zone?: Entity;
  /** The select's options and the name to show for each, e.g. { option: '1', name: 'Voortuin' }. */
  zones?: Array<{ option: string; name: string }>;
  battery?: Entity;
  charging?: Entity;
  rain?: Entity;
  /** The cloud connection, e.g. Landroid's MQTT sensor. */
  online?: Entity;
  error?: Entity;
  bladeHours?: Entity;
  distance?: Entity;
  batteryTemperature?: Entity;
}

export interface RoomLightMember {
  entity: Entity;
  name: string;
}

/**
 * One device in a room's "Veiligheid" (docs/design/room-safety): a door or
 * window contact, a smoke detector, or a battery on its own, with its other
 * entities as chips. Offline when `entity` is unavailable.
 */
export interface RoomSafety {
  entity: Entity;
  name?: string;
  /** The device's battery (%): orange under 20%, red under 10%. */
  battery?: Entity;
  /** The device's tamper sensor: "Gesaboteerd" while on. */
  tamper?: Entity;
}

/**
 * A small "Snel" card in a room tab (docs/design/screens-snel), e.g. "Alles
 * open": calls `<domain>.<service>` on the entity.
 *
 * - service: defaults to "turn_on"; e.g. "open_cover" for a group of screens.
 */
export interface Shortcut {
  label: string;
  icon: IconName;
  entity: Entity;
  service?: string;
}

export interface RoomSection {
  title: string;
  shortcuts?: Shortcut[];
  entities: Array<Entity | RoomEntity>;
}

interface RoomBase {
  id: string;
  name: string;
  icon: IconName;
  /** A temperature sensor, or a climate entity: then its `current_temperature`. */
  temperature?: Entity;
  humidity?: Entity;
  safety?: Array<Entity | RoomSafety>;
}

export type RoomConfig =
  | (RoomBase & { entities: Array<Entity | RoomEntity>; sections?: never })
  | (RoomBase & { sections: RoomSection[]; entities?: never });

export const ROOMS: RoomConfig[] = [
  {
    id: 'living',
    name: 'Living',
    icon: 'sofa',
    // The boiler's room thermostat (ViCare): its current_temperature.
    temperature: Entity.BOILER_HEATING,
    safety: [
      {
        entity: Entity.LIVING_FRONT_DOOR_CONTACT, name: 'Voordeur',
        battery: Entity.LIVING_FRONT_DOOR_BATTERY, tamper: Entity.LIVING_FRONT_DOOR_TAMPER
      },
      {
        entity: Entity.LIVING_SLIDING_WINDOW_CONTACT, name: 'Schuifraam',
        battery: Entity.LIVING_SLIDING_WINDOW_BATTERY, tamper: Entity.LIVING_SLIDING_WINDOW_TAMPER
      }
    ],
    sections: [
      {
        title: "Verlichting",
        entities: [
          { entity: Entity.LIVING_FLOOR_LAMP, name: 'Staanlamp' },
          {
            entity: Entity.LIVING_CUPBOARD_LIGHTS,
            name: 'CB3',
            members: [
              { entity: Entity.LIVING_CUPBOARD_LIGHT_LEFT, name: 'Links' },
              { entity: Entity.LIVING_CUPBOARD_LIGHT_RIGHT, name: 'Rechts' }
            ]
          },
        ],
      },
      {
        title: "Screens",
        shortcuts: [
          { label: 'Alles open', icon: 'up', entity: Entity.LIVING_SCREENS_ALL, service: 'open_cover' },
          { label: 'Alles dicht', icon: 'down', entity: Entity.LIVING_SCREENS_ALL, service: 'close_cover' }
        ],
        entities: [
          { entity: Entity.LIVING_SCREEN_LEFT_FRONT, name: 'Linksvoor', myPosition: Entity.LIVING_SCREEN_LEFT_FRONT_MY_POSITION },
          { entity: Entity.LIVING_SCREEN_RIGHT_FRONT, name: 'Rechtsvoor', myPosition: Entity.LIVING_SCREEN_RIGHT_FRONT_MY_POSITION },
          { entity: Entity.LIVING_SCREEN_SIDE, name: 'Zijkant', myPosition: Entity.LIVING_SCREEN_SIDE_MY_POSITION }
        ],
      }
    ],
  },
  {
    id: 'master-bedroom',
    name: "Slaapkamer",
    icon: 'moon',
    temperature: Entity.MASTER_BEDROOM_TEMPERATURE,
    safety: [
      {
        entity: Entity.MASTER_BEDROOM_SMOKE_DETECTOR,
        'name': 'Rookmelder',
        battery: Entity.MASTER_BEDROOM_SMOKE_DETECTOR_BATTERY
      },
    ],
    entities: [
      { entity: Entity.MASTER_BEDROOM_AIRCO, name: 'Airco' },
      { entity: Entity.MASTER_BEDROOM_ROLLER_SHUTTER, name: 'Rolluik', myPosition: Entity.MASTER_BEDROOM_ROLLER_SHUTTER_MY_POSITION }
    ],
  },
  {
    id: 'marielou',
    name: "Marielou",
    icon: 'baby',
    temperature: Entity.MARIELOU_TEMPERATURE,
    humidity: Entity.MARIELOU_HUMIDITY,
    safety: [
      { entity: Entity.MARIELOU_RADIATOR_THERMOSTAT_BATTERY, name: 'Radiator' }
    ],
    entities: [
      { entity: Entity.MARIELOU_HERSTAL_LIGHT, name: 'Herstal' },
      { entity: Entity.MARIELOU_AIRCO, name: 'Airco' },
      {
        entity: Entity.MARIELOU_RADIATOR_THERMOSTAT,
        name: 'Radiator',
        setpoint: { min: 15, max: 25, step: 0.5, valveOpening: Entity.MARIELOU_RADIATOR_VALVE_OPENING }
      },
      { entity: Entity.MARIELOU_ROLLER_SHUTTER, name: 'Rolluik', myPosition: Entity.MARIELOU_ROLLER_SHUTTER_MY_POSITION }
    ],
  },
  {
    id: 'garage',
    name: "Garage",
    icon: 'garageCar',
    safety: [
      { entity: Entity.GARAGE_SMOKE_DETECTOR, name: 'Rookmelder', battery: Entity.GARAGE_SMOKE_DETECTOR_BATTERY }
    ],
    entities: [
      { entity: Entity.GARAGE_STORAGE_LIGHT, name: 'Berging' },
      { entity: Entity.GARAGE_DOOR_IMPULSE_SCRIPT, name: 'Garagedeur' },
      { entity: Entity.GARAGE_DOOR_CAMERA, name: 'Camera' }
    ],
  },
  {
    id: 'bureau',
    name: "Bureau",
    icon: 'monitor',
    temperature: Entity.BUREAU_TEMPERATURE,
    humidity: Entity.BUREAU_HUMIDITY,
    safety: [
      { entity: Entity.BUREAU_SMOKE_DETECTOR, name: 'Rookmelder', battery: Entity.BUREAU_SMOKE_DETECTOR_BATTERY }
    ],
    entities: [
      {
        entity: Entity.BUREAU_CEILING_LIGHT,
        name: 'Plafondlamp',
        members: [
          { entity: Entity.BUREAU_CEILING_LIGHT_RING, name: 'Ring' },
          { entity: Entity.BUREAU_CEILING_LIGHT_LAMP, name: 'Lamp' }
        ]
      },
      { entity: Entity.BUREAU_ROLLER_SHUTTER, name: 'Rolluik', myPosition: Entity.BUREAU_ROLLER_SHUTTER_MY_POSITION }
    ],
  },
  {
    id: 'gasten',
    name: "Gasten",
    icon: 'bed',
    temperature: Entity.GUEST_ROOM_TEMPERATURE,
    safety: [
      {
        entity: Entity.GUEST_ROOM_SMOKE_DETECTOR, name: 'Rookmelder',
        battery: Entity.GUEST_ROOM_SMOKE_DETECTOR_BATTERY
      }
    ],
    entities: [
      { entity: Entity.GUEST_ROOM_AIRCO, name: 'Airco' },
      { entity: Entity.GUEST_ROOM_ROLLER_SHUTTER, name: 'Rolluik', myPosition: Entity.GUEST_ROOM_ROLLER_SHUTTER_MY_POSITION }
    ],
  },
  {
    id: 'badkamer',
    name: "Badkamer",
    icon: 'shower',
    temperature: Entity.BATHROOM_TEMPERATURE,
    humidity: Entity.BATHROOM_HUMIDITY,
    safety: [
      { entity: Entity.BATHROOM_THERMOMETER_BATTERY, name: 'Thermometer' },
      { entity: Entity.BATHROOM_RADIATOR_THERMOSTAT_BATTERY, name: 'Radiator' }
    ],
    entities: [
      {
        entity: Entity.BATHROOM_RADIATOR_THERMOSTAT,
        name: 'Radiator',
        setpoint: { min: 15, max: 25, step: 0.5, valveOpening: Entity.BATHROOM_RADIATOR_VALVE_OPENING }
      },
      { entity: Entity.BATHROOM_VELUX, name: 'Velux', myPosition: Entity.BATHROOM_VELUX_MY_POSITION }
    ],
  },
  {
    id: 'tuin',
    name: "Tuin",
    icon: 'sprout',
    entities: [
      {
        // docs/design/lawn-mower
        entity: Entity.GARDEN_LAWN_MOWER,
        name: 'Jaqueline',
        mower: {
          zone: Entity.GARDEN_LAWN_MOWER_ZONE,
          zones: [
            { option: '1', name: 'Achtertuin' },
            { option: '2', name: 'Voortuin' },
            { option: '3', name: 'Zijtuin' }
          ],
          battery: Entity.GARDEN_LAWN_MOWER_BATTERY,
          charging: Entity.GARDEN_LAWN_MOWER_CHARGING,
          rain: Entity.GARDEN_LAWN_MOWER_RAIN_SENSOR,
          online: Entity.GARDEN_LAWN_MOWER_CONNECTION,
          error: Entity.GARDEN_LAWN_MOWER_ERROR,
          bladeHours: Entity.GARDEN_LAWN_MOWER_BLADE_HOURS_SINCE_RESET,
          distance: Entity.GARDEN_LAWN_MOWER_DISTANCE_TOTAL,
          batteryTemperature: Entity.GARDEN_LAWN_MOWER_BATTERY_TEMPERATURE
        }
      },
      { entity: Entity.BACK_DOOR_CAMERA, name: 'Achterdeur' },
      { entity: Entity.PATHWAY_CAMERA, name: 'Zijpad' }
    ],
  }
];
