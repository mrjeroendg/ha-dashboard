import type { HassEntities, HassEntity } from 'home-assistant-js-websocket';
import type { IconName } from '../components/Icon';
import { BIRTHDAYS, STATUS, type StatusEntity } from '../config/status';
import type { HomeAssistant } from '../types/hass';
import { isAircoOn } from './airco';
import { Entity } from '../config/entities';
import { WARNING_LEVEL_COLORS, type Warning } from './attention';
import { SOLAR_FORECAST } from '../config/energy';
import { hasSolarLeftToday, remainingTodayKilowattHours } from './solarForecast';
import { numberState } from './statistics';

const UNAVAILABLE = new Set(['unavailable', 'unknown']);
const OPEN = new Set(['on', 'open', 'opening']);

/** Jeroen's office days at Banqup (docs/design/commute). */
const COMMUTE = {
  travelTimeHome: Entity.JEROEN_TRAVEL_TIME_HOME,
  person: Entity.PERSON_JEROEN,
  userId: '948e49d9b8eb426aa1f994c353e0aad9',
  officeZone: 'Banqup',
  /** Tuesday and Wednesday (Sunday is 0). */
  officeDays: [2, 3],
  fromHour: 16,
  untilHour: 18,
};

export const WAZE_ROUTE_HOME = 'https://waze.com/ul?favorite=home&navigate=yes';
export const SEND_WHATSAPP_MESSAGE = 'whatsapp://';

/** The brand colours of the buttons that open those apps in "Nu". */
export const WAZE_COLOR = '#33ccff';
export const WHATSAPP_COLOR = '#25d366';


/** A status entry whose entity exists in HA and is available, with its name. */
export interface ListedEntity {
  entity: HassEntity;
  name: string;
}

/** The listed entries whose entities exist and are available. */
function listed(states: HassEntities, statusEntries: StatusEntity[]): ListedEntity[] {
  return statusEntries
    .filter((statusEntry) => {
      const entityFromHass = states[statusEntry.entity];
      return entityFromHass !== undefined && !UNAVAILABLE.has(entityFromHass.state);
    })
    .map((statusEntry) => {
      const entityFromHass = states[statusEntry.entity];
      const nameFromHass = String(entityFromHass.attributes.friendly_name ?? statusEntry.entity);
      return { entity: entityFromHass, name: statusEntry.name ?? nameFromHass };
    });
}

/** One person above the greeting on Thuis: their name, whether they're home, and how far away when not. */
export interface PersonPresence {
  name: string;
  isHome: boolean;
  distance?: string;
}

/** A proximity distance as "800 m", "12 km" or "4,5 km"; whole metres below a kilometre, rounded to 100. */
function readableDistance(distanceEntity: HassEntity | undefined): string | undefined {
  const distanceFromEntity = Number.parseFloat(distanceEntity?.state ?? '');
  if (Number.isNaN(distanceFromEntity)) return undefined;

  const isInKilometres = distanceEntity?.attributes.unit_of_measurement === 'km';
  const distanceInMetres = isInKilometres ? distanceFromEntity * 1000 : distanceFromEntity;
  if (distanceInMetres < 1000) return `${Math.max(100, Math.round(distanceInMetres / 100) * 100)} m`;

  const distanceInKilometres = distanceInMetres / 1000;
  const decimals = distanceInKilometres < 10 ? 1 : 0;
  return `${distanceInKilometres.toLocaleString('nl-BE', { maximumFractionDigits: decimals })} km`;
}

/**
 * Who's home, as pills above the greeting on Thuis (docs/design/thuis-top):
 * each listed person, whether they're home, and their distance when not.
 */
export function presence(states: HassEntities): PersonPresence[] {
  return STATUS.people.flatMap((personEntry) => {
    const personEntity = states[personEntry.entity];
    if (personEntity === undefined || UNAVAILABLE.has(personEntity.state)) return [];

    // Without a name in the config, the first word of HA's name ("Jeroen De Groote" → "Jeroen").
    const nameFromHass = String(personEntity.attributes.friendly_name ?? personEntry.entity);
    const firstName = (personEntry.name ?? nameFromHass).split(' ')[0];
    const isHome = personEntity.state === 'home';
    const distance = isHome || personEntry.distance === undefined ? undefined : readableDistance(states[personEntry.distance]);

    return [{ name: firstName, isHome, distance }];
  });
}

/**
 * The groups of "Nu" (docs/design/whats-on, now-ticker): exactly the switchable
 * things the status tiles count, grouped by their list in src/config/status.ts.
 * Doors and windows count too, but can't be switched off, so they're not here.
 */
export const WHAT_IS_ON_GROUPS = [
  { title: 'Lichten', statusEntries: STATUS.lights },
  { title: "Airco's", statusEntries: STATUS.aircos },
];

/** On, as the status tiles count it: an airco in any mode but `off`, anything else when it's `on`. */
function isSwitchedOn(entity: HassEntity): boolean {
  const isAirco = entity.entity_id.startsWith('climate.');

  return isAirco ? isAircoOn(entity) : entity.state === 'on';
}

/** The entries of a group whose entity is on right now. */
export function entriesThatAreOn(states: HassEntities, statusEntries: StatusEntity[]): StatusEntity[] {
  return listed(states, statusEntries)
    .filter((listedEntity) => isSwitchedOn(listedEntity.entity))
    .map((listedEntity) => statusEntries.find((statusEntry) => statusEntry.entity === listedEntity.entity.entity_id))
    .filter((statusEntry): statusEntry is StatusEntity => statusEntry !== undefined);
}

/** How many of the listed lights are on; undefined when none are listed. */
function lightsOnCount(states: HassEntities): number | undefined {
  const listedLights = listed(states, STATUS.lights);
  if (listedLights.length === 0) return undefined;

  return listedLights.filter((light) => light.entity.state === 'on').length;
}

/** How many of the listed aircos are on, in any mode but `off`; undefined when none are listed. */
function aircosOnCount(states: HassEntities): number | undefined {
  const listedAircos = listed(states, STATUS.aircos);
  if (listedAircos.length === 0) return undefined;

  return listedAircos.filter((airco) => isSwitchedOn(airco.entity)).length;
}

/** How many of the listed doors, windows and the garage are open; undefined when none are listed. */
function openingsOpenCount(states: HassEntities): number | undefined {
  const listedOpenings = listed(states, STATUS.openings);
  if (listedOpenings.length === 0) return undefined;

  return listedOpenings.filter((opening) => OPEN.has(opening.entity.state)).length;
}

/**
 * The travel time home in minutes, rounded. Only for Jeroen, on his office
 * days between 16:00 and 18:00, while he's at Banqup; otherwise nothing.
 */
function travelTimeHomeInMinutes(hass: HomeAssistant, now: Date): number | undefined {
  const isCommuterLoggedIn = hass.user?.id === COMMUTE.userId;
  const isOfficeDay = COMMUTE.officeDays.includes(now.getDay());
  const isTimeToHeadHome = now.getHours() >= COMMUTE.fromHour && now.getHours() < COMMUTE.untilHour;
  const isAtOffice = hass.states[COMMUTE.person]?.state === COMMUTE.officeZone;
  const travelTimeInMinutes = Number.parseFloat(hass.states[COMMUTE.travelTimeHome]?.state ?? '');
  const hasTravelTime = !Number.isNaN(travelTimeInMinutes);

  const isCommuting = isCommuterLoggedIn && isOfficeDay && isTimeToHeadHome && isAtOffice && hasTravelTime;

  return isCommuting ? Math.round(travelTimeInMinutes) : undefined;
}

/** "34 min naar huis" for "Nu" (docs/design/now-ticker); nothing outside the commute. */
export function commute(hass: HomeAssistant, now: Date): string | undefined {
  const travelTimeInMinutes = travelTimeHomeInMinutes(hass, now);

  return travelTimeInMinutes === undefined ? undefined : `${travelTimeInMinutes} min naar huis`;
}

/** The colours of the status tiles (docs/design/thuis-top). */
const STATUS_TILE_COLORS = {
  commute: '#4c9be8',
  lights: '#e8a33a',
  aircos: '#5aa9e6',
  openings: '#3fae9c',
};

/**
 * One status tile on Thuis (docs/design/thuis-top): a value with "›" and a
 * label below it, its icon large and faint in the background, in its colour.
 */
export interface StatusTile {
  key: 'commute' | 'birthdays' | 'warnings' | 'solar' | 'lights' | 'aircos' | 'openings';
  icon: IconName;
  color: string;
  value: string;
  label: string;
}

/** "Jan / is jarig" for one birthday, "2 / jarigen" for more; nothing without. */
function birthdaysTile(birthdayNames: string[]): StatusTile | undefined {
  if (birthdayNames.length === 0) return undefined;

  const isOneBirthday = birthdayNames.length === 1;
  const value = isOneBirthday ? birthdayNames[0] : String(birthdayNames.length);
  const label = isOneBirthday ? 'is jarig' : 'jarigen';

  return { key: 'birthdays', icon: BIRTHDAYS.icon, color: BIRTHDAYS.color, value, label };
}

/** "3 / meldingen" in the colour of the most urgent one (the first); nothing without warnings. */
function warningsTile(warnings: Warning[]): StatusTile | undefined {
  if (warnings.length === 0) return undefined;

  const mostUrgentWarning = warnings[0];
  const label = warnings.length === 1 ? 'melding' : 'meldingen';

  return { key: 'warnings', icon: 'alert', color: WARNING_LEVEL_COLORS[mostUrgentWarning.level], value: String(warnings.length), label };
}

/** "1,1 kWh" (no "~" on the tile). */
const readableKilowattHours = (kilowattHours: number) =>
  `${kilowattHours.toLocaleString('nl-BE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kWh`;

/**
 * The solar forecast (docs/design/zon-morgen): "1,1 kWh / nog vandaag" while
 * sun is still expected today, after that "4,8 kWh / zon morgen"; nothing
 * without Forecast.Solar.
 */
function solarForecastTile(states: HassEntities): StatusTile | undefined {
  const remainingKilowattHours = remainingTodayKilowattHours(states);
  const tomorrowKilowattHours = numberState(states, SOLAR_FORECAST.tomorrow);
  const tile = { key: 'solar', icon: 'sun', color: SOLAR_FORECAST.color } as const;

  if (hasSolarLeftToday(states) && remainingKilowattHours !== undefined) {
    return { ...tile, value: readableKilowattHours(remainingKilowattHours), label: 'nog vandaag' };
  }
  if (tomorrowKilowattHours !== undefined) {
    return { ...tile, value: readableKilowattHours(tomorrowKilowattHours), label: 'zon morgen' };
  }
  return undefined;
}

/**
 * The status tiles on Thuis (docs/design/thuis-top), in this order: first
 * the ones that come and go (the commute, today's birthdays, the warnings),
 * the solar forecast,
 * then the house (lights, aircos, open doors). Only the
 * entities in src/config/status.ts count.
 */
export function houseStatusTiles(hass: HomeAssistant, now: Date, birthdayNames: string[], warnings: Warning[]): StatusTile[] {
  const states = hass.states;
  const travelTimeInMinutes = travelTimeHomeInMinutes(hass, now);
  const lightsOn = lightsOnCount(states);
  const aircosOn = aircosOnCount(states);
  const openingsOpen = openingsOpenCount(states);

  const statusTiles: Array<StatusTile | undefined> = [
    travelTimeInMinutes !== undefined
      ? { key: 'commute', icon: 'car', color: STATUS_TILE_COLORS.commute, value: `${travelTimeInMinutes} min`, label: 'naar huis' }
      : undefined,
    birthdaysTile(birthdayNames),
    warningsTile(warnings),
    solarForecastTile(states),
    lightsOn !== undefined
      ? { key: 'lights', icon: 'bulb', color: STATUS_TILE_COLORS.lights, value: String(lightsOn), label: lightsOn === 1 ? 'licht aan' : 'lichten aan' }
      : undefined,
    aircosOn !== undefined
      ? { key: 'aircos', icon: 'snowflake', color: STATUS_TILE_COLORS.aircos, value: String(aircosOn), label: aircosOn === 1 ? 'airco aan' : "airco's aan" }
      : undefined,
    openingsOpen !== undefined
      ? { key: 'openings', icon: 'door', color: STATUS_TILE_COLORS.openings, value: String(openingsOpen), label: openingsOpen === 1 ? 'deur open' : 'deuren open' }
      : undefined,
  ];

  return statusTiles.filter((statusTile): statusTile is StatusTile => statusTile !== undefined);
}
