// DEV ONLY. A fake `hass` with sample entities, used by `npm run dev` when
// .env.local has no token. States start out matching the current moment of day. callService mutates the fake states so tapping a
// card visibly does something.
import type { Connection, HassEntities, HassEntity, HassServiceTarget } from 'home-assistant-js-websocket';
import { MEDIA } from '../config/media';

const SONOS = MEDIA.sonos.entity;
const CHROMECAST = MEDIA.chromecast.entity;
const STATIONS = MEDIA.sonos.stations;
import { isWeekend, momentOf, type Moment } from '../lib/moment';
import type { HomeAssistant } from '../types/hass';

type Attrs = Record<string, unknown>;

/** Tomorrow at this local hour. */
const tomorrowAt = (hour: number) => {
  const moment = new Date();
  moment.setDate(moment.getDate() + 1);
  moment.setHours(hour, 0, 0, 0);
  return moment;
};

const entity = (entity_id: string, state: string, attributes: Attrs = {}): HassEntity => ({
  entity_id,
  state,
  attributes,
  last_changed: new Date().toISOString(),
  last_updated: new Date().toISOString(),
  context: { id: 'mock', user_id: null, parent_id: null },
});

/** A fake camera image: a dark gradient, as a data URL. The trailing "#" keeps a cache-buster harmless. */
const cameraImage = (a: string, b: string, glow: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="r" cx=".35" cy=".75" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><rect width="640" height="360" fill="url(#g)"/><rect width="640" height="360" fill="url(#r)"/></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}#`;
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const DOWNSTAIRS = ['light.keuken', 'light.gang', 'light.woonkamer', 'light.eettafel'];

function baseStates(): HassEntities {
  const list = [
    entity('person.jeroen', 'home', { friendly_name: 'Jeroen' }),
    entity('person.an', 'home', { friendly_name: 'An' }),
    entity('person.eline', 'not_home', { friendly_name: 'Eline' }),
    entity('sensor.homeproximity_eline_distance', '12430', { unit_of_measurement: 'm', device_class: 'distance' }),
    // supported_color_modes like real lights: dimmable, colour, or on/off only.
    entity('light.keuken', 'off', { friendly_name: 'Keuken', supported_color_modes: ['brightness'] }),
    entity('light.gang', 'off', { friendly_name: 'Gang', supported_color_modes: ['onoff'] }),
    entity('light.woonkamer', 'off', {
      friendly_name: 'Woonkamer',
      supported_color_modes: ['color_temp', 'xy'],
      min_color_temp_kelvin: 2000,
      max_color_temp_kelvin: 6500,
      color_mode: 'color_temp',
      color_temp_kelvin: 2700,
      rgb_color: [255, 167, 87],
    }),
    entity('light.eettafel', 'off', { friendly_name: 'Eettafel', supported_color_modes: ['brightness'] }),
    entity('light.slaapkamer', 'off', { friendly_name: 'Slaapkamer', supported_color_modes: ['hs'], color_mode: 'hs', rgb_color: [255, 147, 41] }),
    entity('light.bureau', 'off', { friendly_name: 'Bureau', supported_color_modes: ['onoff'] }),
    entity('binary_sensor.raam_badkamer', 'off', { friendly_name: 'Raam badkamer', device_class: 'window' }),
    entity('camera.back_door_fluent_lens_0', 'idle', { friendly_name: 'Achterdeur', entity_picture: cameraImage('#2f3a33', '#1a201c', '#788c6e'), access_token: 'mock' }),
    entity('camera.right_pathway_fluent_lens_0', 'idle', { friendly_name: 'Zijpad', entity_picture: cameraImage('#3a3630', '#1f1c18', '#8c7f6e'), access_token: 'mock' }),
    entity('camera.living_clear', 'idle', { friendly_name: 'Garage', entity_picture: cameraImage('#2e3340', '#191c24', '#6e7a8c'), access_token: 'mock' }),
    entity('sensor.woonkamer_temperatuur', '19.5', { unit_of_measurement: '°C', device_class: 'temperature' }),
    entity('sensor.slaapkamer_temperatuur', '18.2', { unit_of_measurement: '°C', device_class: 'temperature', friendly_name: 'Temperatuur' }),
    entity('sensor.badkamer_temperatuur', '20.1', { unit_of_measurement: '°C', device_class: 'temperature' }),
    entity('sensor.badkamer_vochtigheid', '64', { unit_of_measurement: '%', device_class: 'humidity' }),
    entity('climate.woonkamer', 'heat', { current_temperature: 19.5, temperature: 19 }),
    // The status line's lights (src/config/status.ts), also listed in "Wat staat aan" (docs/design/whats-on).
    entity('light.hue_play_bars', 'on', { friendly_name: 'CB3', brightness: 153, supported_color_modes: ['brightness'], color_mode: 'brightness' }),
    entity('light.all_lights_living', 'on', { friendly_name: 'All lights living', brightness: 180, supported_color_modes: ['brightness'], color_mode: 'brightness' }),
    entity('light.centris', 'on', { friendly_name: 'Centris', brightness: 204, supported_color_modes: ['color_temp'], color_mode: 'color_temp', color_temp_kelvin: 2700, min_color_temp_kelvin: 2200, max_color_temp_kelvin: 6500 }),
    // Favorieten on Thuis (src/config/favorites.ts, docs/design/favorieten).
    // A scene's state is when it last ran; 'unknown' if it never has.
    entity('scene.pre_sleep', '2026-10-24T19:12:03+00:00', { friendly_name: 'Pré slaapje' }),
    entity('script.garage_door_impuls', 'off', { friendly_name: 'Garage door impuls' }),
    entity('scene.living_mood_lighting', 'unknown', { friendly_name: 'Sfeer' }),
    // Energy; the IDs are the real ones from src/config/entities.ts.
    entity('sensor.p1_meter_power', '196', { unit_of_measurement: 'W', device_class: 'power', state_class: 'measurement' }),
    entity('sensor.p1_meter_average_demand', '4600', { unit_of_measurement: 'W', device_class: 'power' }),
    entity('sensor.p1_meter_peak_demand_current_month', '3600', { unit_of_measurement: 'W', device_class: 'power' }),
    // The copy of the month's peak with a state class (docs/design/energie-capaciteit).
    entity('sensor.p1_monthly_peak', '3600', { unit_of_measurement: 'W', device_class: 'power', state_class: 'measurement' }),
    entity('sensor.p1_meter_energy_consumption_daily', '8.13', { unit_of_measurement: 'kWh', state_class: 'total_increasing' }),
    entity('sensor.garage_smappee_always_on_active_power', '138', { unit_of_measurement: 'W', device_class: 'power' }),
    entity('sensor.garage_smappee_always_on_today', '2166', { unit_of_measurement: 'Wh', device_class: 'energy' }),
    entity('sensor.garage_smappee_total_production_today', '3.86', { unit_of_measurement: 'kWh', state_class: 'total_increasing' }),
    entity('sensor.p1_meter_energy_production_daily', '1.24', { unit_of_measurement: 'kWh', state_class: 'total_increasing' }),
    // Forecast.Solar (docs/design/zon-morgen); its default entity IDs.
    entity('sensor.energy_production_today_remaining', '1.1', { unit_of_measurement: 'kWh', device_class: 'energy' }),
    entity('sensor.energy_production_today', '4.9', { unit_of_measurement: 'kWh', device_class: 'energy' }),
    entity('sensor.energy_production_tomorrow', '4.8', { unit_of_measurement: 'kWh', device_class: 'energy' }),
    entity('sensor.power_highest_peak_time_tomorrow', tomorrowAt(13).toISOString(), { device_class: 'timestamp' }),
    entity('sensor.gas_meter_consumption_daily', '2.78', { unit_of_measurement: 'm³', state_class: 'total_increasing' }),
    // Jaqueline, a Worx Landroid (docs/design/lawn-mower); the IDs are the real ones from src/config/rooms.ts.
    entity('lawn_mower.jeroen_dg2_gmail_com_jaqueline', 'docked', { friendly_name: 'Jaqueline 👸🏼', supported_features: 7 }),
    entity('sensor.jeroen_dg2_gmail_com_jaqueline_battery', '100', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('sensor.jeroen_dg2_gmail_com_jaqueline_battery_temperature', '16.5', { unit_of_measurement: '°C', device_class: 'temperature' }),
    entity('binary_sensor.jeroen_dg2_gmail_com_jaqueline_charging', 'off', { device_class: 'battery_charging' }),
    entity('binary_sensor.jeroen_dg2_gmail_com_jaqueline_rain_sensor', 'off', { device_class: 'moisture' }),
    entity('binary_sensor.jeroen_dg2_gmail_com_jaqueline_mqtt', 'on', { device_class: 'connectivity' }),
    entity('sensor.jeroen_dg2_gmail_com_jaqueline_error', 'no_error', { device_class: 'enum' }),
    entity('sensor.jeroen_dg2_gmail_com_jaqueline_blade_runtime_since_reset', '47.9166666666667', { unit_of_measurement: 'h' }),
    entity('sensor.jeroen_dg2_gmail_com_jaqueline_distance_driven_total', '49.345', { unit_of_measurement: 'km' }),
    entity('select.jeroen_dg2_gmail_com_jaqueline_zone', 'unknown', { options: ['1', '2', '3'] }),
    // The guest room's airco thermometer (MELCloud's room temperature sensor).
    entity('sensor.guest_room_airco_room_temperature', '17.5', { unit_of_measurement: '°C', device_class: 'temperature' }),
    // A MELCloud airco (docs/design/airco-sheet); the ID is the real one from src/config/rooms.ts.
    entity('climate.bedroom_marielou_airco', 'heat', {
      friendly_name: 'Airco',
      hvac_modes: ['off', 'heat', 'cool', 'auto', 'dry', 'fan_only'],
      current_temperature: 23,
      temperature: 23,
      min_temp: 10,
      max_temp: 31,
      fan_modes: ['auto', 'speed_1', 'speed_2', 'speed_3', 'speed_4', 'speed_5'],
      fan_mode: 'speed_1',
      swing_modes: ['auto', 'swing', 'position_1', 'position_2', 'position_3', 'position_4', 'position_5'],
      swing_mode: 'position_1',
      swing_horizontal_modes: ['auto', 'swing', 'left', 'left_centre', 'centre', 'right_centre', 'right'],
      swing_horizontal_mode: 'left',
      supported_features: 937,
    }),
    entity('switch.koffiemachine', 'off', { friendly_name: 'Koffiemachine' }),
    entity('cover.rolluiken', 'closed', { friendly_name: 'Rolluiken' }),
    // The car (src/config/car.ts): cable out; set the charging state to 'charging' to see it charge.
    entity('sensor.enyaq_battery_state_of_charge', '69', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('sensor.enyaq_electric_range', '293.0', { unit_of_measurement: 'km', device_class: 'distance' }),
    entity('sensor.enyaq_mileage', '1495.0', { unit_of_measurement: 'km', device_class: 'distance' }),
    entity('sensor.enyaq_charging_state', 'connect_cable', { friendly_name: 'Charging state' }),
    entity('sensor.enyaq_charging_power', '7.4', { unit_of_measurement: 'kW', device_class: 'power' }),
    entity('sensor.enyaq_time_to_full_charge', '130', { unit_of_measurement: 'min', device_class: 'duration' }),
    // The living's screens (the Screens favourite): RTS, so HA never knows their state.
    entity('cover.screens', 'unknown', { friendly_name: 'Screens', supported_features: 11 }),
    entity('cover.rts_16774497', 'unknown', { friendly_name: 'Screen links', supported_features: 11 }),
    entity('button.rts_16774497_my_position', 'unknown', { friendly_name: 'My position' }),
    entity('lock.voordeur', 'locked', { friendly_name: 'Voordeur' }),
    // Warnings (src/config/attention.ts): the garage has been open for 25 min.
    { ...entity('sensor.garage_door_state_classification', 'open', { friendly_name: 'Garage door' }), last_changed: minutesAgo(25) },
    { ...entity('update.irpi_admin_version', 'on', { friendly_name: 'Immich version', title: 'Immich', installed_version: 'v3.3.1', latest_version: 'v3.3.4' }), last_changed: minutesAgo(60 * 30) },
    entity('sensor.auto_batterij', '62', { unit_of_measurement: '%' }),
    entity('switch.auto_laden', 'off', { friendly_name: 'Auto laden' }),
    entity('media_player.woonkamer', 'idle', { friendly_name: 'Woonkamer' }),
    // Today's birthdays (src/config/status.ts BIRTHDAYS): the state is the number of open items.
    entity('todo.birthdays_today', '2', { friendly_name: 'Birthdays today' }),
    // Veiligheid (docs/design/room-safety, G1): the front door open, the sliding window's battery low, the garage's smoke detector offline.
    entity('binary_sensor.0x001788011004451e_contact', 'on', { device_class: 'door' }),
    entity('sensor.0x001788011004451e_battery', '74', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('binary_sensor.0x001788011004451e_tamper', 'off', { device_class: 'tamper' }),
    entity('binary_sensor.0x001788011004452e_contact', 'off', { device_class: 'window' }),
    entity('sensor.0x001788011004452e_battery', '12', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('binary_sensor.0x001788011004452e_tamper', 'off', { device_class: 'tamper' }),
    { ...entity('binary_sensor.0x0015bc003106405f_smoke', 'unavailable', { device_class: 'smoke' }), last_changed: minutesAgo(83) },
    entity('sensor.0x0015bc003106405f_battery', '91', { unit_of_measurement: '%', device_class: 'battery' }),
    // The boiler (src/config/heating.ts): its programme, burner and the temperature per programme.
    entity('binary_sensor.vscotho1_200_11_burner', 'on', { friendly_name: 'Brander' }),
    entity('sensor.vscotho1_200_11_burner_modulation', '42', { unit_of_measurement: '%' }),
    entity('number.vscotho1_200_11_normal_temperature', '20', { min: 3, max: 37, step: 1, unit_of_measurement: '°C' }),
    entity('number.vscotho1_200_11_reduced_temperature', '17', { min: 3, max: 37, step: 1, unit_of_measurement: '°C' }),
    entity('number.vscotho1_200_11_comfort_temperature', '22', { min: 3, max: 37, step: 1, unit_of_measurement: '°C' }),
    entity('climate.vscotho1_200_11_heating', 'heat', { friendly_name: 'Ketel', current_temperature: 20.5, preset_mode: 'home', preset_modes: ['home', 'eco', 'sleep', 'comfort'] }),
    // The bathroom (docs/design/bathroom-heating): 19,6° against a setpoint of 21°;
    // the radiator heats with its valve 64% open, and the thermostat's battery is low.
    entity('sensor.0xf044d3fffe4f87fe_temperature', '19.6', { unit_of_measurement: '°C', device_class: 'temperature' }),
    entity('sensor.0xf044d3fffe4f87fe_humidity', '62', { unit_of_measurement: '%', device_class: 'humidity' }),
    entity('sensor.0xf044d3fffe4f87fe_battery', '87', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('climate.0x881a14fffe672db5', 'heat', {
      friendly_name: 'Radiator badkamer', temperature: 21, current_temperature: 23.4, hvac_action: 'heating',
      min_temp: 5, max_temp: 35, target_temp_step: 0.5, hvac_modes: ['heat'],
    }),
    entity('sensor.0x881a14fffe672db5_pi_heating_demand', '64', { unit_of_measurement: '%' }),
    entity('sensor.0x881a14fffe672db5_battery', '17', { unit_of_measurement: '%', device_class: 'battery' }),
    entity('climate.0x0ceff6fffed6c71b', 'heat', {
      friendly_name: 'Radiator Marielou', temperature: 19, current_temperature: 19.2, hvac_action: 'idle',
      min_temp: 5, max_temp: 35, target_temp_step: 0.5, hvac_modes: ['heat'],
    }),
    entity('sensor.0x0ceff6fffed6c71b_pi_heating_demand', '0', { unit_of_measurement: '%' }),
    entity('sensor.0x0ceff6fffed6c71b_battery', '96', { unit_of_measurement: '%', device_class: 'battery' }),
    // The media card uses the IDs from src/config/media.ts, so mock those.
    entity(SONOS, 'idle', { friendly_name: 'Woonkamer', volume_level: 0.3, supported_features: 1 | 4 | 16 | 32 | 4096 }),
    entity(CHROMECAST, 'playing', {
      friendly_name: 'Tv woonkamer',
      app_name: 'Netflix',
      media_title: 'Planet Earth III',
      media_duration: 3110,
      media_position: 1928,
      media_position_updated_at: new Date().toISOString(),
      volume_level: 0.25,
      supported_features: 1 | 2 | 4 | 4096,
    }),
    entity('scene.ochtend', 'scening'),
    entity('scene.weekendochtend', 'scening'),
    entity('scene.gezellige_avond', 'scening'),
    entity('scene.film', 'scening'),
    ...STATIONS.map(({ script }) => entity(script, 'off')),
    entity('script.slaapwel', 'off'),
    entity('script.vertrekken', 'off'),
    entity('script.sproeier', 'off'),
    entity('script.wekker_licht', 'off'),
  ];
  return Object.fromEntries(list.map((e) => [e.entity_id, e]));
}

type Scenario = Moment | 'weekend';

/** Plausible fake states for the current moment of the day. */
const SCENARIOS: Record<Scenario, Record<string, string>> = {
  ochtend: { 'light.keuken': 'on', 'light.gang': 'on' },
  weekend: { 'light.keuken': 'on', 'cover.rolluiken': 'open', 'sensor.woonkamer_temperatuur': '20.5' },
  dag: { 'cover.rolluiken': 'open', 'light.bureau': 'on', 'sensor.woonkamer_temperatuur': '20.5' },
  avond: {
    'light.keuken': 'on',
    'light.woonkamer': 'on',
    'light.eettafel': 'on',
    'light.gang': 'on',
    'cover.rolluiken': 'open',
    'switch.auto_laden': 'on',
    'sensor.woonkamer_temperatuur': '21',
  },
  nacht: {
    'light.keuken': 'on',
    'light.woonkamer': 'on',
    'light.gang': 'on',
    'light.slaapkamer': 'on',
    'binary_sensor.raam_badkamer': 'on',
    'lock.voordeur': 'unlocked',
    'sensor.woonkamer_temperatuur': '20',
  },
};

function scenarioFor(date: Date): Scenario {
  const moment = momentOf(date);
  return isWeekend(date) && moment !== 'avond' && moment !== 'nacht' ? 'weekend' : moment;
}

export function createMockHass(onChange: (hass: HomeAssistant) => void) {
  let states = baseStates();

  // Last brightness per light, so turning it back on restores it (like HA).
  const lastBrightness: Record<string, number> = {};

  const set = (id: string, state: string, attrs: Attrs = {}) => {
    const prev = states[id];
    if (!prev) return;
    const next: Attrs = { ...prev.attributes, ...attrs };

    // Like HA: a dimmable light only reports brightness while it's on.
    const modes = prev.attributes.supported_color_modes as string[] | undefined;
    if (id.startsWith('light.') && modes && !modes.includes('onoff')) {
      if (state === 'on') next.brightness = attrs.brightness ?? lastBrightness[id] ?? 204;
      else next.brightness = null;
      if (typeof next.brightness === 'number') lastBrightness[id] = next.brightness;
    }

    states = {
      ...states,
      [id]: { ...prev, state, attributes: next, last_changed: new Date().toISOString() },
    };
  };

  const targets = (target?: HassServiceTarget, data?: Attrs): string[] => {
    const ids = target?.entity_id ?? data?.entity_id;
    return ids === undefined ? [] : Array.isArray(ids) ? ids : [String(ids)];
  };

  // Fake stream scripts: like the real ones, the Sonos starts a moment later,
  // playing the station's bare stream URL (no station name, like Icecast).
  const STREAMS: Record<string, string> = Object.fromEntries(STATIONS.map(({ script, stream }) => [script, stream]));
  const startStream = (id: string) =>
    setTimeout(() => {
      // A live stream: no duration, so no progress bar.
      set(SONOS, 'playing', {
        media_channel: null,
        media_artist: null,
        media_title: null,
        media_content_id: STREAMS[id],
        media_duration: null,
        media_position: null,
      });
      emit();
    }, 1500);

  /** Current position of a playing player, like HA would report it on pause. */
  const positionNow = (id: string) => {
    const a = states[id]?.attributes ?? {};
    const pos = Number(a.media_position) || 0;
    if (states[id]?.state !== 'playing' || !a.media_position_updated_at) return pos;
    return pos + (Date.now() - Date.parse(String(a.media_position_updated_at))) / 1000;
  };
  const stamp = () => new Date().toISOString();

  // What the fake scenes/scripts do.
  const ROUTINES: Record<string, () => void> = {
    ...Object.fromEntries(Object.keys(STREAMS).map((id) => [id, () => startStream(id)])),
    'scene.ochtend': () => {
      set('light.keuken', 'on');
      set('light.gang', 'on');
      set('cover.rolluiken', 'open');
    },
    'scene.weekendochtend': () => {
      set('light.keuken', 'on');
      set('media_player.woonkamer', 'playing');
    },
    'scene.gezellige_avond': () => {
      set('light.woonkamer', 'on');
      set('light.eettafel', 'on');
      set('light.keuken', 'off');
      set('cover.rolluiken', 'closed');
    },
    'scene.film': () => {
      DOWNSTAIRS.forEach((id) => set(id, 'off'));
      set('light.woonkamer', 'on');
      set('media_player.woonkamer', 'playing');
    },
    'script.slaapwel': () => {
      [...DOWNSTAIRS, 'light.slaapkamer'].forEach((id) => set(id, 'off'));
      set('lock.voordeur', 'locked');
      set('media_player.woonkamer', 'idle');
      set('climate.woonkamer', 'heat', { temperature: 17 });
    },
    'script.vertrekken': () => {
      [...DOWNSTAIRS, 'light.slaapkamer'].forEach((id) => set(id, 'off'));
      set('lock.voordeur', 'locked');
      set('person.jeroen', 'not_home');
      set('person.an', 'not_home');
    },
  };

  const callService: HomeAssistant['callService'] = async (domain, service, data, target) => {
    console.info(`[mock] ${domain}.${service}`, { ...data, ...target });
    await new Promise((r) => setTimeout(r, 450)); // feel like a network round trip

    for (const id of targets(target, data)) {
      const current = states[id]?.state;
      if (service === 'turn_on' && typeof data?.brightness_pct === 'number') {
        set(id, 'on', { brightness: Math.round((data.brightness_pct / 100) * 255) });
      } else if (service === 'turn_on' && Array.isArray(data?.rgb_color)) {
        const modes = states[id]?.attributes.supported_color_modes as string[];
        set(id, 'on', { color_mode: modes.find((m) => m !== 'color_temp'), rgb_color: data.rgb_color, color_temp_kelvin: null });
      } else if (service === 'turn_on' && typeof data?.color_temp_kelvin === 'number') {
        // Rough display color for the temperature, like HA reports rgb_color in color_temp mode.
        const k = data.color_temp_kelvin;
        const rgb = k < 3300 ? [255, 167, 87] : k < 5000 ? [255, 214, 170] : [235, 238, 255];
        set(id, 'on', { color_mode: 'color_temp', color_temp_kelvin: k, rgb_color: rgb });
      } else if (service === 'turn_on' && domain === 'climate') set(id, 'heat');
      else if (service === 'turn_on') ROUTINES[id] ? ROUTINES[id]() : set(id, 'on');
      else if (service === 'turn_off') set(id, 'off');
      else if (service === 'toggle') set(id, current === 'on' ? 'off' : 'on');
      else if (service === 'open_cover') set(id, 'open');
      else if (service === 'close_cover') set(id, 'closed');
      else if (service === 'lock') set(id, 'locked');
      else if (service === 'unlock') set(id, 'unlocked');
      else if (service === 'set_temperature') set(id, current === 'off' ? 'heat' : current, { temperature: data?.temperature });
      else if (service === 'set_hvac_mode') set(id, String(data?.hvac_mode));
      else if (service === 'set_preset_mode') set(id, current, { preset_mode: data?.preset_mode });
      else if (service === 'set_value') set(id, String(data?.value));
      else if (service === 'set_fan_mode') set(id, current, { fan_mode: data?.fan_mode });
      else if (service === 'set_swing_mode') set(id, current, { swing_mode: data?.swing_mode });
      else if (service === 'set_swing_horizontal_mode') set(id, current, { swing_horizontal_mode: data?.swing_horizontal_mode });
      else if (service === 'start_mowing') set(id, 'mowing');
      else if (service === 'pause') set(id, 'paused');
      else if (service === 'dock') set(id, 'returning');
      else if (service === 'select_option') set(id, String(data?.option));
      else if (service === 'media_play_pause')
        set(id, current === 'playing' ? 'paused' : 'playing', { media_position: positionNow(id), media_position_updated_at: stamp() });
      else if (service === 'media_seek') set(id, current, { media_position: data?.seek_position, media_position_updated_at: stamp() });
      else if (service === 'volume_set') set(id, current, { volume_level: data?.volume_level });
      else if (service === 'media_stop') set(id, 'idle', { media_title: null, media_duration: null, media_position: null });
    }
    emit();
  };

  // The 6 days before today per daily sensor (docs/design/verbruik), oldest first.
  const DAILY_TOTALS: Record<string, number[]> = {
    'sensor.p1_meter_energy_consumption_daily': [9.4, 8.8, 10.2, 7.9, 9.1, 11.3],
    'sensor.p1_meter_energy_production_daily': [3.1, 4.6, 1.2, 0.8, 2.9, 5.1],
    'sensor.garage_smappee_total_production_today': [6.1, 8.9, 3.4, 2.1, 5.6, 9.8],
    'sensor.gas_meter_consumption_daily': [2.41, 2.9, 3.1, 2.2, 2.6, 3.4],
  };

  const callWS = async <T,>(msg: { type: string; [key: string]: unknown }) => {
    console.info('[mock] callWS', msg);
    if (msg.type === 'camera/stream') throw new Error('No stream in mock mode');
    if (msg.type === 'camera/capabilities') return { frontend_stream_types: ['web_rtc', 'hls'] } as T;
    if (msg.type === 'camera/webrtc/get_client_config') return { configuration: { iceServers: [] } } as T;
    // The last hour per 5 minutes (docs/design/energie-nu): taking in the morning, then the sun takes over.
    if (msg.type === 'recorder/statistics_during_period' && msg.period === '5minute') {
      const fiveMinutes = 5 * 60_000;
      const firstStart = Date.parse(String(msg.start_time));
      // The last 2 hours: taking in the morning, then the sun takes over.
      const averages = [420, 380, 350, 400, 360, 330, 310, 280, 260, 220, 240, 200, 310, 280, 260, 180, 90, -40, -180, -320, -420, -610, -780, -850];
      return Object.fromEntries(
        (msg.statistic_ids as string[]).map((statisticId) => [
          statisticId,
          averages.map((mean, barNumber) => ({ start: firstStart + barNumber * fiveMinutes, mean })),
        ]),
      ) as T;
    }
    // The info sheets (docs/design/energie-sheets): today per hour, a share of the daily total in each hour so far.
    if (msg.type === 'recorder/statistics_during_period' && msg.period === 'hour' && (msg.types as string[]).includes('change')) {
      const oneHour = 3600_000;
      const startOfToday = Date.parse(String(msg.start_time));
      const hoursSoFar = new Date().getHours();
      const shareOfDayPerHour = [1, 1, 1, 1, 1, 2, 4, 6, 4, 3, 3, 4, 5, 4, 3, 3, 4, 6, 8, 9, 7, 5, 3, 2];
      return Object.fromEntries(
        (msg.statistic_ids as string[]).map((statisticId) => {
          // 90% of today so far in the hours before this one, so this hour gets the rest.
          const todaySoFar = Number(states[statisticId]?.state ?? 0) * 0.9;
          const isSolar = statisticId.includes('production');
          const hourShares = isSolar ? [0, 0, 0, 0, 0, 0, 0, 1, 3, 6, 9, 11, 12, 12, 11, 9, 6, 3, 1, 0, 0, 0, 0, 0] : shareOfDayPerHour;
          const sharesSoFar = hourShares.slice(0, hoursSoFar).reduce((sum, share) => sum + share, 0) || 1;
          return [
            statisticId,
            Array.from({ length: hoursSoFar }, (_unused, hour) => ({
              start: startOfToday + hour * oneHour,
              change: (todaySoFar * hourShares[hour]) / sharesSoFar,
            })),
          ];
        }),
      ) as T;
    }
    // The months before this one: about 30 days of each daily sensor's usual day, gas much higher in winter.
    if (msg.type === 'recorder/statistics_during_period' && msg.period === 'month') {
      const firstMonth = new Date(String(msg.start_time));
      const numberOfMonths = 12;
      return Object.fromEntries(
        (msg.statistic_ids as string[]).map((statisticId) => {
          const usualDay = (DAILY_TOTALS[statisticId] ?? []).reduce((sum, total) => sum + total, 0) / 6;
          return [
            statisticId,
            Array.from({ length: numberOfMonths }, (_unused, monthIndex) => {
              const month = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthIndex, 1);
              const winterness = Math.cos(((month.getMonth() + 0.5) / 12) * 2 * Math.PI);
              const isGas = statisticId.includes('gas');
              const isSolar = statisticId.includes('production');
              const seasonFactor = isGas ? 1 + winterness * 0.9 : isSolar ? 1 - winterness * 0.7 : 1 + winterness * 0.15;
              return { start: month.getTime(), change: usualDay * 30 * seasonFactor };
            }),
          ];
        }),
      ) as T;
    }
    // The copy of the month's peak per day (docs/design/energie-capaciteit): rising to each month's peak; the oldest 3 months are missing.
    if (msg.type === 'recorder/statistics_during_period' && msg.period === 'day' && (msg.types as string[]).includes('max')) {
      const monthlyPeaks = [undefined, undefined, undefined, 3100, 2100, 1900, 2600, 2900, 3300, 4400, 3400];
      const firstMonth = new Date(String(msg.start_time));
      const days = monthlyPeaks.flatMap((peakWatts, monthIndex) => {
        if (peakWatts === undefined) return [];
        const daysInMonth = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthIndex + 1, 0).getDate();
        return Array.from({ length: daysInMonth }, (_unused, dayIndex) => ({
          start: new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthIndex, dayIndex + 1).getTime(),
          max: Math.round((peakWatts * (dayIndex + 1)) / daysInMonth),
        }));
      });
      return Object.fromEntries((msg.statistic_ids as string[]).map((statisticId) => [statisticId, days])) as T;
    }
    // This month's peak was reached on the 2nd at 18:22.
    if (msg.type === 'history/history_during_period') {
      const peakReachedAt = new Date(Date.parse(String(msg.start_time)));
      peakReachedAt.setDate(2);
      peakReachedAt.setHours(18, 22, 0, 0);
      const monthStart = Date.parse(String(msg.start_time)) / 1000;
      return Object.fromEntries(
        (msg.entity_ids as string[]).map((entityId) => [
          entityId,
          [{ s: '2900', lu: monthStart }, { s: 'unavailable', lu: monthStart + 3600 }, { s: '3600', lu: peakReachedAt.getTime() / 1000 }],
        ]),
      ) as T;
    }
    if (msg.type === 'recorder/statistics_during_period') {
      const statisticIds = msg.statistic_ids as string[];
      const dayLength = 24 * 3600_000;
      const firstDayStart = Date.parse(String(msg.start_time));
      const numberOfDays = Math.round((Date.parse(String(msg.end_time)) - firstDayStart) / dayLength);
      // As many days as asked: the 6 totals repeat, the last one always being yesterday's.
      return Object.fromEntries(
        statisticIds.map((statisticId) => {
          const totals = DAILY_TOTALS[statisticId] ?? [];
          const days = totals.length === 0 ? [] : Array.from({ length: numberOfDays }, (_unused, dayIndex) => ({
            start: firstDayStart + dayIndex * dayLength,
            change: totals[totals.length - 1 - ((numberOfDays - 1 - dayIndex) % totals.length)],
          }));
          // Like HA: also a row for today so far, although end_time is this morning's midnight.
          if (days.length > 0) days.push({ start: Date.parse(String(msg.end_time)), change: totals[0] / 10 });
          return [statisticId, days];
        }),
      ) as T;
    }
    if (msg.type === 'energy/solar_forecast') {
      // A winter day: sun from 8 till 16, the most around noon, in Wh per hour.
      const wattHoursPerHour: Record<number, number> = { 8: 80, 9: 300, 10: 580, 11: 820, 12: 920, 13: 950, 14: 700, 15: 420, 16: 130 };
      const whHours = Object.fromEntries(
        Object.entries(wattHoursPerHour).map(([hour, wattHours]) => {
          const hourStart = new Date();
          hourStart.setHours(Number(hour), 0, 0, 0);
          return [hourStart.toISOString(), wattHours];
        }),
      );
      return { forecast_solar_mock: { wh_hours: whHours } } as T;
    }
    if (msg.type === 'recorder/statistic_during_period') return { max: 2400 } as T;
    if (msg.type === 'todo/item/list' && msg.entity_id === 'todo.birthdays_today') {
      return { items: [{ uid: 'birthday-1', summary: 'Jan', status: 'needs_action' }, { uid: 'birthday-2', summary: 'An', status: 'needs_action' }] } as T;
    }
    return undefined as T;
  };

  const emit = () =>
    onChange({
      states,
      user: { id: 'mock', name: 'Jeroen', is_admin: true },
      language: 'nl',
      // The MJPEG stream "plays" the camera's still image.
      hassUrl: (path = '') => {
        const mjpeg = path.match(/^\/api\/camera_proxy_stream\/([^?]+)/);
        return mjpeg ? String(states[mjpeg[1]]?.attributes.entity_picture ?? path) : path;
      },
      callService,
      callWS,
      // WebRTC offers go nowhere: no answer ever comes, so it times out like a blocked network.
      // A todo list answers once, with the same items as todo/item/list.
      connection: {
        subscribeMessage: async (onMessage: (message: unknown) => void, subscription: { type: string; entity_id?: string }) => {
          if (subscription.type === 'todo/item/subscribe') {
            const todoList = await callWS({ type: 'todo/item/list', entity_id: subscription.entity_id });
            if (todoList) onMessage(todoList);
          }
          return async () => undefined;
        },
      } as unknown as Connection,
    });

  for (const [id, value] of Object.entries(SCENARIOS[scenarioFor(new Date())])) {
    set(id, value);
    if (id === 'sensor.woonkamer_temperatuur') set('climate.woonkamer', 'heat', { current_temperature: Number(value) });
  }
  emit();

  // The P1 meter reports about every 3 s (docs/design/energie-nu): a wandering
  // value with the odd device switching on, sometimes feeding back.
  window.setInterval(() => {
    const currentWatts = Number(states['sensor.p1_meter_power'].state);
    const deviceSwitching = Math.random() < 0.1 ? (Math.random() - 0.4) * 1600 : 0;
    const nextWatts = Math.max(-1800, Math.min(3200, currentWatts + (Math.random() - 0.55) * 180 + deviceSwitching));
    set('sensor.p1_meter_power', String(Math.round(nextWatts)));
    emit();
  }, 3_000);
}
