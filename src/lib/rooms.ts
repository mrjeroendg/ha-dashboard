import type { HassEntities, HassEntity } from 'home-assistant-js-websocket';
import type { IconName } from '../components/Icon';
import type { Entity } from '../config/entities';
import type { MowerConfig, RoomConfig, RoomEntity, RoomHeating, RoomSafety, SetpointConfig } from '../config/rooms';
import type { Shortcut } from '../config/shortcuts';
import type { HomeAssistant } from '../types/hass';
import { aircoDetail, isAircoOn, toggleAirco } from './airco';

export type Row = {
  entity: HassEntity;
  name: string;
  /** Instead of the icon that goes with the entity's domain. */
  icon?: IconName;
  allowUnknownState?: boolean;
  simple?: boolean;
  /** Cover: the "My position" button entity, if it exists in HA. */
  myPosition?: string;
  /** Light: the pills of its sheet (docs/design/light-sheet), those that exist in HA. */
  members?: LightMember[];
  /** Lawn mower: its other entities (docs/design/lawn-mower). */
  mower?: MowerConfig;
  /** Radiator thermostat: − and + around its setpoint (docs/design/bathroom-heating). */
  setpoint?: SetpointConfig;
};

export interface LightMember {
  entity: HassEntity;
  name: string;
}

export interface ResolvedSection {
  /** Undefined for a room configured with a plain `entities` list. */
  title?: string;
  shortcuts: Shortcut[];
  rows: Row[];
}

export interface ResolvedRoom {
  id: string;
  name: string;
  icon: IconName;
  temperature?: string;
  humidity?: string;
  safety?: Array<Entity | RoomSafety>;
  heating?: RoomHeating;
  sections: ResolvedSection[];
}

/** The configured controls whose entities exist in HA, for a room or for Snel on Thuis. */
export function resolveRows(entities: Array<Entity | RoomEntity>, states: HassEntities): Row[] {
  return entities
    .map((entityConfig) => (typeof entityConfig === 'string' ? { entity: entityConfig } : entityConfig))
    .filter((entityConfig) => entityConfig.entity in states)
    .map((entityConfig) => ({
      entity: states[entityConfig.entity],
      name: entityConfig.name ?? String(states[entityConfig.entity].attributes.friendly_name ?? entityConfig.entity),
      icon: entityConfig.icon,
      allowUnknownState: entityConfig.allowUnknownState,
      simple: entityConfig.simple,
      myPosition: entityConfig.myPosition && entityConfig.myPosition in states ? entityConfig.myPosition : undefined,
      members: entityConfig.members
        ?.filter((member) => member.entity in states)
        .map((member) => ({ entity: states[member.entity], name: member.name })),
      mower: entityConfig.mower,
      setpoint: entityConfig.setpoint,
    }));
}

/**
 * Rooms from the config whose entities exist in HA. Sections without any are
 * dropped, and so are rooms with no sections left.
 */
export function resolveRooms(rooms: RoomConfig[], states: HassEntities): ResolvedRoom[] {
  return rooms
    .map(({ id, name, icon, temperature, humidity, safety, heating, ...list }) => ({
      id,
      name,
      icon,
      temperature,
      humidity,
      safety,
      heating,
      sections: (list.sections ?? [{ title: undefined, shortcuts: [], entities: list.entities ?? [] }])
        .map((s) => ({ title: s.title, shortcuts: s.shortcuts ?? [], rows: resolveRows(s.entities, states) }))
        .filter((s) => s.rows.length > 0 || s.shortcuts.length > 0),
    }))
    .filter((room) => room.sections.length > 0);
}

const domainOf = (e: HassEntity) => e.entity_id.split('.')[0];
const number = (value: unknown, digits = 1) =>
  Number(value).toLocaleString('nl-BE', { maximumFractionDigits: digits });

// ---------------------------------------------------------------- rows

export type RowKind = 'toggle' | 'action' | 'climate' | 'cover' | 'mower' | 'camera' | 'readonly';

export interface RowModel {
  kind: RowKind;
  icon: IconName;
  /** Second line, e.g. "Aan · 80%" or "Dicht". */
  detail: string;
  /** Toggle position / highlighted icon. */
  on: boolean;
  /** Label of the action button for kind 'action'. */
  actionLabel?: string;
  /** Brightness 1–100 when the light is on and dimmable; shows a slider. */
  brightness?: number;
  /** White temperature, while the light is in white mode. */
  kelvin?: number;
  /** Present when the light is on and supports color or color temperature. */
  color?: LightColor;
  run?(hass: HomeAssistant): Promise<unknown>;
  /** Cover buttons, from its supported_features. */
  cover?: { open: boolean; stop: boolean; close: boolean };
}

const COLOR_MODES = ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'];

/** What a light can do, from its `supported_color_modes` (present even when off). */
export function lightFeatures(entity: HassEntity) {
  const modes = (entity.attributes.supported_color_modes as string[] | undefined) ?? [];
  return {
    brightness: modes.some((m) => m !== 'onoff'),
    color: modes.some((m) => COLOR_MODES.includes(m)),
    colorTemp: modes.includes('color_temp'),
  };
}

export type RGB = [number, number, number];

/** The light's current color, in the form the picker needs. */
export interface LightColor {
  supportsColor: boolean;
  supportsTemp: boolean;
  minKelvin: number;
  maxKelvin: number;
  /** What the light is showing now; HA also reports rgb_color in color_temp mode. */
  rgb?: RGB;
  kelvin?: number;
}

function lightColor(entity: HassEntity): LightColor | undefined {
  const f = lightFeatures(entity);
  if (entity.state !== 'on' || (!f.color && !f.colorTemp)) return undefined;
  const a = entity.attributes;
  const inTempMode = a.color_mode === 'color_temp';
  return {
    supportsColor: f.color,
    supportsTemp: f.colorTemp,
    minKelvin: Number(a.min_color_temp_kelvin ?? 2000),
    maxKelvin: Number(a.max_color_temp_kelvin ?? 6500),
    rgb: Array.isArray(a.rgb_color) ? (a.rgb_color as RGB) : undefined,
    kelvin: inTempMode && typeof a.color_temp_kelvin === 'number' ? a.color_temp_kelvin : undefined,
  };
}

// ---------------------------------------------------------------- light sheet

/** Whether a pill's light can be dimmed (docs/design/light-sheet). */
export function canSetBrightness(light: HassEntity): boolean {
  return lightFeatures(light).brightness;
}

/** The light's brightness as 1–100%, only while it's on (HA reports none when off). */
export function currentBrightnessPercentage(light: HassEntity): number | undefined {
  const brightnessFromEntity = light.attributes.brightness;
  const isOnWithBrightness = light.state === 'on' && typeof brightnessFromEntity === 'number';

  return isOnWithBrightness ? Math.max(1, Math.round((brightnessFromEntity / 255) * 100)) : undefined;
}

/** A colour as HA's `hs_color`: hue 0–360°, saturation 0–100%. */
export interface HueSaturation {
  hue: number;
  saturation: number;
}

/** Whether a pill's light can show colours (docs/design/light-sheet). */
export function canSetColor(light: HassEntity): boolean {
  return lightFeatures(light).color;
}

/** The colour HA reports for the light, only while it's on. */
export function currentHueSaturation(light: HassEntity): HueSaturation | undefined {
  const hueSaturationFromEntity = light.attributes.hs_color;
  const isOnWithColor = light.state === 'on' && Array.isArray(hueSaturationFromEntity);

  return isOnWithColor
    ? { hue: Number(hueSaturationFromEntity[0]), saturation: Number(hueSaturationFromEntity[1]) }
    : undefined;
}

/** Set the light's colour; turns it on if needed. */
export function setHueSaturation(hass: HomeAssistant, light: HassEntity, color: HueSaturation) {
  return hass.callService('light', 'turn_on', { hs_color: [color.hue, color.saturation] }, { entity_id: light.entity_id });
}

/** Whether a pill's light can set the warmth (docs/design/light-sheet). */
export function canSetWarmth(entity: HassEntity): boolean {
  return lightFeatures(entity).colorTemp;
}

/** The light's kelvin range. */
export function warmthRange(entity: HassEntity) {
  const min = Number(entity.attributes.min_color_temp_kelvin ?? 2000);
  const max = Number(entity.attributes.max_color_temp_kelvin ?? 6500);
  return { min, max: Math.max(min, max) };
}

/** The light's current white temperature, only while it's in white mode. */
export function currentKelvin(entity: HassEntity): number | undefined {
  const a = entity.attributes;
  return a.color_mode === 'color_temp' && typeof a.color_temp_kelvin === 'number' ? a.color_temp_kelvin : undefined;
}

/** "Warm wit", "Neutraal wit" or "Koel wit", like the white swatches. */
export function warmthName(kelvin: number): string {
  if (kelvin < 3300) return 'Warm wit';
  if (kelvin < 4500) return 'Neutraal wit';
  return 'Koel wit';
}

/** Set the white temperature; turns the light on if needed. */
export function setWarmth(hass: HomeAssistant, entity: HassEntity, kelvin: number) {
  return hass.callService('light', 'turn_on', { color_temp_kelvin: kelvin }, { entity_id: entity.entity_id });
}

/** Turn a light on, keeping its last brightness and colour. */
export function turnOnLight(hass: HomeAssistant, light: HassEntity) {
  return hass.callService('light', 'turn_on', {}, { entity_id: light.entity_id });
}

/** Set a light's brightness (1–100%); turns it on if needed. */
export function setBrightness(hass: HomeAssistant, entity: HassEntity, pct: number) {
  return hass.callService('light', 'turn_on', { brightness_pct: pct }, { entity_id: entity.entity_id });
}

const UNAVAILABLE = new Set(['unavailable', 'unknown']);

export interface RowOptions {
  /** Give a switch even while the state is 'unknown'. */
  allowUnknownState?: boolean;
  /** Light: only the switch, no brightness or colours. */
  simple?: boolean;
}

export function rowModel(entity: HassEntity, { allowUnknownState, simple }: RowOptions = {}): RowModel {
  // E.g. an RTS screen set up as a light never reports its state, so HA keeps
  // it 'unknown'. Still give it a switch, shown as off until HA assumes a state.
  // (Covers don't need this: their buttons work in any state.)
  if (allowUnknownState && entity.state === 'unknown' && domainOf(entity) !== 'cover') {
    return { ...rowModel({ ...entity, state: 'off' }, { simple }), detail: 'Onbekend' };
  }

  const domain = domainOf(entity);
  const id = entity.entity_id;
  const a = entity.attributes;
  const target = { entity_id: id };

  // A cover's buttons don't depend on its state, so an RTS screen stuck on 'unknown' still works.
  const coverUnknown = domain === 'cover' && entity.state === 'unknown';
  // A scene's state is when it last ran, or 'unknown' if it never has: it can still be started.
  const isSceneNeverRun = domain === 'scene' && entity.state === 'unknown';
  if (UNAVAILABLE.has(entity.state) && !coverUnknown && !isSceneNeverRun) {
    return { kind: 'readonly', icon: iconFor(entity), detail: 'Niet beschikbaar', on: false };
  }

  switch (domain) {
    case 'light': {
      const on = entity.state === 'on';
      const pct =
        typeof a.brightness === 'number' && !simple ? Math.max(1, Math.round((a.brightness / 255) * 100)) : undefined;
      // Only in white mode: in colour mode HA reports no meaningful kelvin.
      const kelvin =
        a.color_mode === 'color_temp' && typeof a.color_temp_kelvin === 'number' && !simple
          ? Math.round(a.color_temp_kelvin)
          : undefined;
      const parts = ['Aan', pct !== undefined && `${pct}%`, kelvin !== undefined && `${kelvin} K`].filter(Boolean);
      return {
        kind: 'toggle',
        icon: 'bulb',
        on,
        detail: on ? parts.join(' · ') : 'Uit',
        kelvin: on ? kelvin : undefined,
        brightness: on && !simple && lightFeatures(entity).brightness ? (pct ?? 100) : undefined,
        color: simple ? undefined : lightColor(entity),
        run: (h) => h.callService('light', 'toggle', {}, target),
      };
    }
    case 'switch':
    case 'fan':
    case 'input_boolean': {
      const on = entity.state === 'on';
      return {
        kind: 'toggle',
        icon: 'plug',
        on,
        detail: on ? 'Aan' : 'Uit',
        run: (h) => h.callService(domain, 'toggle', {}, target),
      };
    }
    case 'cover': {
      const open = entity.state === 'open' || entity.state === 'opening';
      const pos = typeof a.current_position === 'number' ? ` · ${a.current_position}%` : '';
      // OPEN 1, CLOSE 2, STOP 8; without supported_features, assume all three.
      const f = typeof a.supported_features === 'number' ? a.supported_features : 1 | 2 | 8;
      return {
        kind: 'cover',
        icon: 'blinds',
        on: open,
        // Unknown (RTS): only the name, no second line.
        detail: coverUnknown ? '' : (open ? 'Open' : 'Dicht') + (open ? pos : ''),
        cover: { open: Boolean(f & 1), stop: Boolean(f & 8), close: Boolean(f & 2) },
      };
    }
    case 'lock': {
      // Only locking from the dashboard; unlocking the front door with one tap is too easy.
      const locked = entity.state === 'locked';
      return locked
        ? { kind: 'readonly', icon: 'lock', on: false, detail: 'Op slot' }
        : {
            kind: 'action',
            icon: 'lock',
            on: true,
            detail: 'Niet op slot',
            actionLabel: 'Op slot',
            run: (h) => h.callService('lock', 'lock', {}, target),
          };
    }
    case 'media_player': {
      const playing = entity.state === 'playing';
      return {
        kind: 'toggle',
        icon: 'music',
        on: playing,
        detail: playing ? String(a.media_title ?? 'Speelt') : entity.state === 'off' ? 'Uit' : 'Gepauzeerd',
        run: (h) => h.callService('media_player', 'media_play_pause', {}, target),
      };
    }
    // docs/design/lawn-mower: the whole row opens her sheet; the row's second line comes from lib/mower.
    case 'lawn_mower':
      return { kind: 'mower', icon: 'mower', on: entity.state === 'mowing', detail: readableState(entity) };
    // docs/design/room-camera: the still image under the name; a tap opens the live sheet.
    case 'camera':
      return { kind: 'camera', icon: 'camera', on: false, detail: '' };
    // docs/design/airco-sheet: the switch toggles, the rest of the row opens the sheet.
    case 'climate':
      return {
        kind: 'climate',
        icon: 'thermometer',
        on: isAircoOn(entity),
        detail: aircoDetail(entity),
        run: (h) => toggleAirco(h, entity),
      };
    case 'scene':
    case 'script':
      return {
        kind: 'action',
        icon: 'play',
        on: false,
        detail: domain === 'scene' ? 'Scène' : 'Script',
        actionLabel: 'Start',
        run: (h) => h.callService(domain, 'turn_on', {}, target),
      };
    default:
      return { kind: 'readonly', icon: iconFor(entity), on: false, detail: readableState(entity) };
  }
}

function iconFor(entity: HassEntity): IconName {
  const dc = String(entity.attributes.device_class ?? '');
  if (dc === 'temperature') return 'thermometer';
  if (dc === 'humidity' || dc === 'moisture') return 'droplet';
  if (dc === 'window') return 'window';
  if (dc === 'door' || dc === 'garage_door') return 'door';
  return 'gauge';
}

function readableState(entity: HassEntity): string {
  const domain = domainOf(entity);
  const dc = String(entity.attributes.device_class ?? '');

  if (domain === 'binary_sensor') {
    const on = entity.state === 'on';
    if (['window', 'door', 'garage_door', 'opening'].includes(dc)) return on ? 'Open' : 'Dicht';
    if (dc === 'motion' || dc === 'occupancy') return on ? 'Beweging' : 'Geen beweging';
    if (dc === 'moisture') return on ? 'Nat' : 'Droog';
    return on ? 'Aan' : 'Uit';
  }

  const value = Number.parseFloat(entity.state);
  const unit = entity.attributes.unit_of_measurement ? String(entity.attributes.unit_of_measurement) : '';
  if (!Number.isNaN(value)) return `${number(value)}${unit === '°C' ? '°' : unit === '%' ? '%' : unit ? ` ${unit}` : ''}`;
  return entity.state;
}

// ---------------------------------------------------------------- header

/** A sensor's value as a number, or undefined when missing or unavailable. */
function sensorValue(states: HassEntities, id?: string): number | undefined {
  const value = id ? Number.parseFloat(states[id]?.state ?? '') : Number.NaN;
  return Number.isNaN(value) ? undefined : value;
}

/** The room header's climate: "20,4°" large, "56% vochtigheid" below (docs/design/room-header). */
export function roomClimate(room: ResolvedRoom, states: HassEntities) {
  const temperature = sensorValue(states, room.temperature);
  const humidity = sensorValue(states, room.humidity);
  if (temperature === undefined && humidity === undefined) return undefined;
  const pct = humidity === undefined ? undefined : `${number(humidity, 0)}%`;
  // Without a temperature, the humidity takes the large spot.
  return temperature !== undefined
    ? { value: `${number(temperature)}°`, label: pct && `${pct} vochtigheid` }
    : { value: pct!, label: 'vochtigheid' };
}

/** 'high' is red, 'medium' orange; undefined means in orde. */
export type SafetyLevel = 'high' | 'medium';

/** One signal of a device: "Open" in red, "86%" with a battery in grey, "Online". */
export interface SafetyChip {
  icon: IconName;
  text: string;
  level?: SafetyLevel;
}

/** One device in "Veiligheid": its icon and name, and a chip per signal. */
export interface SafetyItem {
  id: string;
  name: string;
  icon: IconName;
  chips: SafetyChip[];
  /** The worst of its chips. */
  level?: SafetyLevel;
}

/** The worst of some levels: red beats orange; undefined when all are in orde. */
function worstLevel(levels: Array<SafetyLevel | undefined>): SafetyLevel | undefined {
  if (levels.includes('high')) return 'high';
  if (levels.includes('medium')) return 'medium';
  return undefined;
}

/** A battery: orange under 20%, red under 10%, otherwise grey. */
function batteryChip(batteryPercentage: number): SafetyChip {
  const isEmpty = batteryPercentage < 10;
  const isLow = batteryPercentage < 20;
  const level = worstLevel([isEmpty ? 'high' : undefined, isLow ? 'medium' : undefined]);

  return { icon: 'battery', text: `${number(batteryPercentage, 0)}%`, level };
}

/** "Offline sinds 14:02", or with the day when it wasn't today: "Offline sinds 2 dec". */
function offlineSince(entity: HassEntity, now: Date): string {
  const wentOffline = new Date(entity.last_changed);
  const isToday = wentOffline.toDateString() === now.toDateString();
  const moment = isToday
    ? wentOffline.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })
    : wentOffline.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }).replace('.', '');

  return `Offline sinds ${moment}`;
}

/** The device's own signal, from its device class: open or closed, smoke or none; nothing for a battery on its own. */
function mainChip(entity: HassEntity): SafetyChip | undefined {
  const deviceClass = entity.attributes.device_class;
  const isOn = entity.state === 'on';

  if (deviceClass === 'smoke') return isOn ? { icon: 'smoke', text: 'Rook', level: 'high' } : { icon: 'smoke', text: 'Geen rook' };
  if (deviceClass === 'battery') return undefined;

  const icon = deviceClass === 'window' ? 'window' : 'door';
  return isOn ? { icon, text: 'Open', level: 'high' } : { icon, text: 'Dicht' };
}

const deviceIcon = (entity: HassEntity): IconName => {
  const deviceClass = entity.attributes.device_class;
  if (deviceClass === 'smoke') return 'smoke';
  if (deviceClass === 'battery') return 'battery';
  return deviceClass === 'window' ? 'window' : 'door';
};

/**
 * One device (docs/design/room-safety, G1): "Offline sinds 14:02" alone when
 * its entity is unavailable (the rest is unknown then); otherwise a chip per
 * signal, in this order: open or closed (or smoke), the battery, tampered
 * with or not, and "Online". What needs attention is red or orange, the rest
 * grey.
 */
function safetyDevice(safetyConfig: RoomSafety, states: HassEntities, now: Date): SafetyItem {
  const entity = states[safetyConfig.entity];
  const name = safetyConfig.name ?? String(entity.attributes.friendly_name ?? safetyConfig.entity);
  const icon = deviceIcon(entity);

  if (UNAVAILABLE.has(entity.state)) {
    return { id: safetyConfig.entity, name, icon, chips: [{ icon: 'offline', text: offlineSince(entity, now), level: 'high' }], level: 'high' };
  }

  const isBatteryOnItsOwn = entity.attributes.device_class === 'battery';
  const batteryPercentage = sensorValue(states, isBatteryOnItsOwn ? safetyConfig.entity : safetyConfig.battery);
  const tamperEntity = safetyConfig.tamper ? states[safetyConfig.tamper] : undefined;
  const isTamperKnown = tamperEntity !== undefined && !UNAVAILABLE.has(tamperEntity.state);
  const isTampered = tamperEntity?.state === 'on';
  const tamperChip: SafetyChip | undefined = isTampered
    ? { icon: 'shieldAlert', text: 'Gesaboteerd', level: 'high' }
    : { icon: 'shieldCheck', text: 'Niet gesaboteerd' };

  const chips = [
    mainChip(entity),
    batteryPercentage === undefined ? undefined : batteryChip(batteryPercentage),
    isTamperKnown ? tamperChip : undefined,
    { icon: 'online', text: 'Online' } as SafetyChip,
  ].filter((chip): chip is SafetyChip => chip !== undefined);

  return { id: safetyConfig.entity, name, icon, chips, level: worstLevel(chips.map((chip) => chip.level)) };
}

/**
 * The devices of a room's "Veiligheid" (docs/design/room-safety): doors and
 * windows, smoke detectors, batteries on their own, each with its signals as
 * chips. A device that needs attention for any signal (open, smoke, a low
 * battery, tampered with, offline) counts once. Entities missing from HA are
 * left out; unavailable ones show as offline.
 */
export function roomSafety(room: ResolvedRoom, states: HassEntities, now: Date) {
  const items: SafetyItem[] = (room.safety ?? [])
    .map((safetyConfig) => (typeof safetyConfig === 'string' ? { entity: safetyConfig } : safetyConfig))
    .filter((safetyConfig) => safetyConfig.entity in states)
    .map((safetyConfig) => safetyDevice(safetyConfig, states, now));
  if (items.length === 0) return undefined;

  const red = items.filter((item) => item.level === 'high');
  const orange = items.filter((item) => item.level === 'medium');
  const attention = [...red, ...orange];
  const ok = items.filter((item) => !item.level);
  const level = worstLevel(items.map((item) => item.level));
  const summary =
    attention.length === 0
      ? 'Alles in orde'
      : `${attention.length} ${attention.length === 1 ? 'vraagt' : 'vragen'} aandacht`;

  return { items, attention, ok, level, summary };
}

/** How long the room's thermometer may stay silent before it counts as offline. */
const THERMOMETER_OFFLINE_AFTER_MILLISECONDS = 30 * 60_000;
/** Further below the setpoint than this, the room is still warming up. */
const WARMING_UP_MARGIN_DEGREES = 0.5;

export interface HeatingStatus {
  text: 'Sensor offline' | 'Aan het opwarmen' | 'Op temperatuur';
  /** The dot: red for offline, the accent while warming up, green at temperature. */
  level: 'offline' | 'warming-up' | 'at-temperature';
}

/**
 * The status line of a heated room (docs/design/bathroom-heating), in this
 * order: "Sensor offline" when the room's thermometer is unavailable or
 * silent for over 30 minutes, "Aan het opwarmen" when the room is more than
 * 0,5° below the radiator thermostat's setpoint, otherwise "Op temperatuur".
 */
export function roomHeatingStatus(room: ResolvedRoom, states: HassEntities, now: Date): HeatingStatus | undefined {
  const thermostat = room.heating && states[room.heating.thermostat];
  if (!thermostat || !room.temperature) return undefined;

  const roomTemperature = sensorValue(states, room.temperature);
  // The thermometer's newest report: also its humidity, which changes more often than the temperature.
  const lastReports = [room.temperature, room.humidity]
    .map((entityId) => (entityId ? states[entityId]?.last_updated : undefined))
    .filter((lastUpdated): lastUpdated is string => lastUpdated !== undefined)
    .map((lastUpdated) => Date.parse(lastUpdated));
  const millisecondsSinceLastReport = now.getTime() - Math.max(0, ...lastReports);
  const isThermometerOffline = roomTemperature === undefined || millisecondsSinceLastReport > THERMOMETER_OFFLINE_AFTER_MILLISECONDS;
  if (isThermometerOffline) return { text: 'Sensor offline', level: 'offline' };

  const setpoint = Number.parseFloat(String(thermostat.attributes.temperature ?? ''));
  const isWarmingUp = !Number.isNaN(setpoint) && roomTemperature < setpoint - WARMING_UP_MARGIN_DEGREES;

  return isWarmingUp ? { text: 'Aan het opwarmen', level: 'warming-up' } : { text: 'Op temperatuur', level: 'at-temperature' };
}
