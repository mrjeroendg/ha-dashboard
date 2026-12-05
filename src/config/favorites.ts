import type { IconName } from '../components/Icon';
import { Entity } from './entities';
import type { RoomEntity } from './rooms';

/** A favourite that is one entity, configured like a control in a room. */
export interface FavoriteEntity extends RoomEntity {
  /** The tile's colour; a colour light that's on shows its own colour instead. */
  color: string;
  /** Another entity whose state replaces the tile's state line, e.g. the garage door for its script. */
  state?: Entity;
  /**
   * Ask first (docs/design/confirm-favourite): a tap opens a sheet with this
   * question and line, and only "Starten" runs it. For a scene, script or button.
   */
  confirm?: { title: string; text: string };
}

/** A favourite that opens a sheet with these entities, e.g. a group of screens and each screen. */
export interface FavoriteSheet {
  /** On the tile and as the sheet's title. */
  name: string;
  icon: IconName;
  color: string;
  /** Each one configured and shown exactly like a control in a room. */
  sheet: RoomEntity[];
}

export type Favorite = FavoriteEntity | FavoriteSheet;

/**
 * The favourites on Thuis (docs/design/favorieten), as many as you like, in
 * this order, two per row. What a tap does and the state line follow from the
 * entity's kind (the rules in the design's README):
 *
 * - scene, script, button: runs it, no state line; with `confirm`, only
 *   after "Starten" in a sheet that asks first;
 * - light with only on/off, switch, input boolean, fan: switches it;
 * - light with more (brightness, colour, white tone): opens the light sheet;
 * - cover: opens a sheet with its control;
 * - airco: opens the airco sheet;
 * - a sheet (`sheet`): opens a sheet with these entities, each as the same
 *   control as in a room;
 * - anything else: "Niet ondersteund", a tap does nothing.
 *
 * `name` and `icon` replace HA's name and the domain's icon. The config is
 * separate from the rooms: nothing is shared or looked up.
 *
 * Icons: sun coffee blinds leave thermometer car sofa tv moon lock power
 * window music sprout home bulb plug door monitor droplet gauge play radio
 * alert update garage garageCar bed shower up down left right stop star baby phone
 * tablet centris livingLights
 */
export const FAVORITES: Favorite[] = [
  // Only on and off (simple): a tap switches every light in the living, nothing opens.
  { entity: Entity.LIVING_ALL_LIGHTS, name: 'Living', icon: 'livingLights', color: '#d0698f', simple: true },
  { entity: Entity.CENTRIS_LIGHT, name: 'Overloop', icon: 'centris', color: '#e8a33a' },
  {
    entity: Entity.PRE_SLEEP_SCENE,
    name: 'Slaapritueel',
    icon: 'baby',
    color: '#8f76d6',
    confirm: {
      title: 'Slaapritueel starten?',
      text: "Dit zet Marielou's kamer klaar om te slapen. Start het enkel als ze echt gaat slapen.",
    },
  },
  {
    entity: Entity.GARAGE_DOOR_IMPULSE_SCRIPT,
    name: 'Garagedeur',
    icon: 'garage',
    color: '#4c9be8',
    state: Entity.GARAGE_DOOR_STATE,
  },
  {
    name: 'Covers',
    icon: 'blinds',
    color: '#3fae9c',
    sheet: [
      {
        entity: Entity.ALL_ROLLER_SHUTTERS,
        name: 'Alle',
        icon: 'home',
      },
      {
        entity: Entity.MASTER_BEDROOM_ROLLER_SHUTTER,
        name: 'Slaapkamer',
        icon: 'moon',
        myPosition: Entity.MASTER_BEDROOM_ROLLER_SHUTTER_MY_POSITION
      },
      {
        entity: Entity.BUREAU_ROLLER_SHUTTER,
        name: 'Bureau',
        icon: 'monitor',
        myPosition: Entity.BUREAU_ROLLER_SHUTTER_MY_POSITION
      },
      {
        entity: Entity.MARIELOU_ROLLER_SHUTTER,
        name: 'Marielou',
        icon: 'baby',
        myPosition: Entity.MARIELOU_ROLLER_SHUTTER_MY_POSITION
      },
      {
        entity: Entity.GUEST_ROOM_ROLLER_SHUTTER,
        name: 'Gasten',
        icon: 'bed',
        myPosition: Entity.GUEST_ROOM_ROLLER_SHUTTER_MY_POSITION
      },
      {
        entity: Entity.BATHROOM_VELUX,
        name: 'Badkamer',
        icon: 'shower',
        myPosition: Entity.BATHROOM_VELUX_MY_POSITION
      },
    ],
  },
  {
    name: 'Screens',
    icon: 'sun',
    color: '#d97757',
    sheet: [
      {
        entity: Entity.LIVING_SCREENS_ALL,
        name: 'Alle'
      },
      {
        entity: Entity.LIVING_SCREEN_LEFT_FRONT,
        name: 'Linksvoor',
        icon: 'left',
        myPosition: Entity.LIVING_SCREEN_LEFT_FRONT_MY_POSITION,
      },
      {
        entity: Entity.LIVING_SCREEN_RIGHT_FRONT,
        name: 'Rechtsvoor',
        icon: 'right',
        myPosition: Entity.LIVING_SCREEN_RIGHT_FRONT_MY_POSITION
      },
      {
        entity: Entity.LIVING_SCREEN_SIDE,
        name: 'Zijkant',
        myPosition: Entity.LIVING_SCREEN_SIDE_MY_POSITION
      }
    ],
  },
];
