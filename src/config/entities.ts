/**
 * Every Home Assistant entity the dashboard uses, by what it is, grouped per
 * room. The config and the code refer to these instead of the raw IDs.
 */
export enum Entity {
  // People
  PERSON_JEROEN = 'person.jeroen',
  PERSON_ELINE = 'person.eline',
  PERSON_JEROEN_DISTANCE = 'sensor.homeproximity_jeroen_distance',
  PERSON_ELINE_DISTANCE = 'sensor.homeproximity_eline_distance',

  // Living
  LIVING_FLOOR_LAMP = 'light.living_switch_dining_table',
  // A light group with every light in the living
  LIVING_ALL_LIGHTS = 'light.all_lights_living',
  LIVING_CUPBOARD_LIGHTS = 'light.hue_play_bars',
  LIVING_CUPBOARD_LIGHT_LEFT = 'light.0x001788010efb449a',
  LIVING_CUPBOARD_LIGHT_RIGHT = 'light.0x001788010efb4490',
  LIVING_FRONT_DOOR_CONTACT = 'binary_sensor.0x001788011004451e_contact',
  // The contacts' battery and tamper sensors, named the way Zigbee2MQTT names them (not checked against HA yet).
  LIVING_FRONT_DOOR_BATTERY = 'sensor.0x001788011004451e_battery',
  LIVING_FRONT_DOOR_TAMPER = 'binary_sensor.0x001788011004451e_tamper',
  LIVING_SLIDING_WINDOW_CONTACT = 'binary_sensor.0x001788011004452e_contact',
  LIVING_SLIDING_WINDOW_BATTERY = 'sensor.0x001788011004452e_battery',
  LIVING_SLIDING_WINDOW_TAMPER = 'binary_sensor.0x001788011004452e_tamper',
  LIVING_SCREENS_ALL = 'cover.screens',
  LIVING_SCREEN_LEFT_FRONT = 'cover.rts_16774497',
  LIVING_SCREEN_LEFT_FRONT_MY_POSITION = 'button.rts_16774497_my_position',
  LIVING_SCREEN_RIGHT_FRONT = 'cover.rts_16740619',
  LIVING_SCREEN_RIGHT_FRONT_MY_POSITION = 'button.rts_16740619_my_position',
  LIVING_SCREEN_SIDE = 'cover.rts_16750040',
  LIVING_SCREEN_SIDE_MY_POSITION = 'button.rts_16750040_my_position',
  LIVING_SONOS = 'media_player.living_room',
  LIVING_CHROMECAST = 'media_player.living_living',
  LIVING_MOOD_LIGHTING_SCENE = 'scene.living_mood_lighting',

  // Kitchen, back door, lights without a room
  KITCHEN_SLIDING_WINDOW_CONTACT = 'binary_sensor.0x00178801100445ff_contact',
  BACK_DOOR_CONTACT = 'binary_sensor.0x0017880110044edb_contact',
  BACK_DOOR_CAMERA = 'camera.back_door_fluent_lens_0',
  PATHWAY_CAMERA = 'camera.right_pathway_fluent_lens_0',
  CENTRIS_LIGHT = 'light.centris',

  // Master bedroom
  MASTER_BEDROOM_AIRCO = 'climate.master_bedroom_airco',
  MASTER_BEDROOM_TEMPERATURE = 'sensor.master_bedroom_airco_room_temperature',
  MASTER_BEDROOM_ROLLER_SHUTTER = 'cover.rts_16727506',
  MASTER_BEDROOM_ROLLER_SHUTTER_MY_POSITION = 'button.rts_16727506_my_position',
  MASTER_BEDROOM_SMOKE_DETECTOR = 'binary_sensor.0x0015bc003106379c_smoke',
  MASTER_BEDROOM_SMOKE_DETECTOR_BATTERY = 'sensor.0x0015bc003106379c_battery',

  // Marielou
  MARIELOU_HERSTAL_LIGHT = 'light.bedroom_marielou_herstal_light_switch',
  MARIELOU_AIRCO = 'climate.bedroom_marielou_airco',
  MARIELOU_TEMPERATURE = 'sensor.0xf044d3fffecd20d8_temperature',
  MARIELOU_HUMIDITY = 'sensor.0xf044d3fffecd20d8_humidity',
  MARIELOU_ROLLER_SHUTTER = 'cover.rts_16767817',
  MARIELOU_ROLLER_SHUTTER_MY_POSITION = 'button.rts_16767817_my_position',
  // The radiator thermostat (Danfoss Ally), like the bathroom's.
  MARIELOU_RADIATOR_THERMOSTAT = 'climate.0x0ceff6fffed6c71b',
  MARIELOU_RADIATOR_VALVE_OPENING = 'sensor.0x0ceff6fffed6c71b_pi_heating_demand',
  MARIELOU_RADIATOR_THERMOSTAT_BATTERY = 'sensor.0x0ceff6fffed6c71b_battery',
  PRE_SLEEP_SCENE = 'scene.pre_sleep',

  // Garage
  GARAGE_DOOR_STATE = 'sensor.garage_door_state_classification',
  GARAGE_DOOR_IMPULSE_SCRIPT = 'script.garage_door_impuls',
  GARAGE_DOOR_CAMERA = 'camera.living_clear',
  GARAGE_STORAGE_LIGHT = 'light.storage_switch',
  GARAGE_SMOKE_DETECTOR = 'binary_sensor.0x0015bc003106405f_smoke',
  GARAGE_SMOKE_DETECTOR_BATTERY = 'sensor.0x0015bc003106405f_battery',

  // Bureau
  BUREAU_CEILING_LIGHT = 'light.ceiling_light',
  BUREAU_CEILING_LIGHT_RING = 'light.0x54ef4410012089f2_rgb',
  BUREAU_CEILING_LIGHT_LAMP = 'light.0x54ef4410012089f2_white',
  BUREAU_TEMPERATURE = 'sensor.0x7c3e822f69dd0000_temperature',
  BUREAU_HUMIDITY = 'sensor.0x7c3e822f69dd0000_humidity',
  BUREAU_ROLLER_SHUTTER = 'cover.rts_16765494',
  BUREAU_ROLLER_SHUTTER_MY_POSITION = 'button.rts_16765494_my_position',
  BUREAU_SMOKE_DETECTOR = 'binary_sensor.0x0015bc003106406b_smoke',
  BUREAU_SMOKE_DETECTOR_BATTERY = 'sensor.0x0015bc003106406b_battery',

  // Guest room
  GUEST_ROOM_AIRCO = 'climate.guest_room_airco',
  GUEST_ROOM_TEMPERATURE = 'sensor.guest_room_airco_room_temperature',
  GUEST_ROOM_ROLLER_SHUTTER = 'cover.rts_16722417',
  GUEST_ROOM_ROLLER_SHUTTER_MY_POSITION = 'button.rts_16722417_my_position',
  GUEST_ROOM_SMOKE_DETECTOR = 'binary_sensor.0x0015bc003106405c_smoke',
  GUEST_ROOM_SMOKE_DETECTOR_BATTERY = 'sensor.0x0015bc003106405c_battery',

  // Bathroom
  BATHROOM_VELUX = 'cover.velux',
  BATHROOM_VELUX_MY_POSITION = 'button.velux_my_position',
  // The thermometer on the wall: the room's temperature (the radiator thermostat measures right next to the radiator).
  BATHROOM_TEMPERATURE = 'sensor.0xf044d3fffe4f87fe_temperature',
  BATHROOM_HUMIDITY = 'sensor.0xf044d3fffe4f87fe_humidity',
  BATHROOM_THERMOMETER_BATTERY = 'sensor.0xf044d3fffe4f87fe_battery',
  // The radiator thermostat (Danfoss Ally): setpoint in `temperature`, heating or idle in `hvac_action`.
  BATHROOM_RADIATOR_THERMOSTAT = 'climate.0x881a14fffe672db5',
  BATHROOM_RADIATOR_VALVE_OPENING = 'sensor.0x881a14fffe672db5_pi_heating_demand',
  BATHROOM_RADIATOR_THERMOSTAT_BATTERY = 'sensor.0x881a14fffe672db5_battery',

  // Garden: Jaqueline, the lawn mower (Worx Landroid)
  GARDEN_LAWN_MOWER = 'lawn_mower.jeroen_dg2_gmail_com_jaqueline',
  GARDEN_LAWN_MOWER_ZONE = 'select.jeroen_dg2_gmail_com_jaqueline_zone',
  GARDEN_LAWN_MOWER_BATTERY = 'sensor.jeroen_dg2_gmail_com_jaqueline_battery',
  GARDEN_LAWN_MOWER_BATTERY_TEMPERATURE = 'sensor.jeroen_dg2_gmail_com_jaqueline_battery_temperature',
  GARDEN_LAWN_MOWER_CHARGING = 'binary_sensor.jeroen_dg2_gmail_com_jaqueline_charging',
  GARDEN_LAWN_MOWER_RAIN_SENSOR = 'binary_sensor.jeroen_dg2_gmail_com_jaqueline_rain_sensor',
  GARDEN_LAWN_MOWER_CONNECTION = 'binary_sensor.jeroen_dg2_gmail_com_jaqueline_mqtt',
  GARDEN_LAWN_MOWER_ERROR = 'sensor.jeroen_dg2_gmail_com_jaqueline_error',
  GARDEN_LAWN_MOWER_BLADE_HOURS_SINCE_RESET = 'sensor.jeroen_dg2_gmail_com_jaqueline_blade_runtime_since_reset',
  GARDEN_LAWN_MOWER_DISTANCE_TOTAL = 'sensor.jeroen_dg2_gmail_com_jaqueline_distance_driven_total',

  // Energy
  ELECTRICITY_POWER = 'sensor.p1_meter_power',
  ELECTRICITY_AVERAGE_DEMAND_THIS_QUARTER = 'sensor.p1_meter_average_demand',
  ELECTRICITY_PEAK_DEMAND_THIS_MONTH = 'sensor.p1_meter_peak_demand_current_month',
  ELECTRICITY_PEAK_DEMAND_THIS_MONTH_WITH_STATISTICS = 'sensor.p1_monthly_peak',
  ELECTRICITY_CONSUMPTION_TODAY = 'sensor.p1_meter_energy_consumption_daily',
  ELECTRICITY_PRODUCTION_TODAY = 'sensor.p1_meter_energy_production_daily',
  SOLAR_PRODUCTION_TODAY = 'sensor.garage_smappee_total_production_today',
  ELECTRICITY_ALWAYS_ON_POWER = 'sensor.garage_smappee_always_on_active_power',
  ELECTRICITY_ALWAYS_ON_TODAY = 'sensor.garage_smappee_always_on_today',
  GAS_CONSUMPTION_TODAY = 'sensor.gas_meter_consumption_daily',
  // Solar forecast (Forecast.Solar). The integration's default IDs; to confirm in HA.
  SOLAR_FORECAST_REMAINING_TODAY = 'sensor.energy_production_today_remaining',
  SOLAR_FORECAST_TODAY = 'sensor.energy_production_today',
  SOLAR_FORECAST_TOMORROW = 'sensor.energy_production_tomorrow',
  SOLAR_FORECAST_PEAK_TIME_TOMORROW = 'sensor.power_highest_peak_time_tomorrow',

  // Radio stations
  PLAY_RADIO_1_ON_CHROMECAST_SCRIPT = 'script.speel_radio1_op_chromecast',
  PLAY_STUDIO_BRUSSEL_ON_CHROMECAST_SCRIPT = 'script.speel_studiobrussel_op_chromecast',
  PLAY_TIJDLOZE_ON_SONOS_SCRIPT = 'script.speel_tijdloze_op_sonos',

  // Devices and updates
  JEROENS_IPAD_BATTERY_LEVEL = 'sensor.jeroens_ipad_battery_level',
  JEROENS_IPAD_BATTERY_STATE = 'sensor.jeroens_ipad_battery_state',
  JEROENS_IPHONE_BATTERY_LEVEL = 'sensor.iphone_16_pro_battery_level',
  JEROENS_IPHONE_BATTERY_STATE = 'sensor.iphone_16_pro_battery_state',
  IMMICH_UPDATE = 'update.irpi_admin_version',
  PAPERLESS_UPDATE = 'update.garage_paperless_software',

  // Babysitter, catsitter and commute
  BABYSITTER_NEEDED_LIST = 'todo.babysitter_needed',
  SCAN_CALENDAR_FOR_BABYSITTER_AUTOMATION = 'automation.scan_google_calendar_for_babysit_requirements',
  CARA_CATSITTER_NEEDED_LIST = 'todo.catsitter_needed',
  SCAN_CALENDAR_FOR_CATSITTER_AUTOMATION = 'automation.scan_google_calendar_for_catsit_requirements',
  JEROEN_TRAVEL_TIME_HOME = 'sensor.commuting_home_travel_time_jeroen',

  // Today's birthdays, filled each night by an HA automation from calendar.birthdays
  BIRTHDAYS_TODAY_LIST = 'todo.birthdays_today',

  // The boiler (Viessmann): its programme in `preset_mode` (home, eco, sleep, comfort)
  BOILER_HEATING = 'climate.vscotho1_200_11_heating',
  BOILER_BURNER = 'binary_sensor.vscotho1_200_11_burner',
  BOILER_BURNER_MODULATION = 'sensor.vscotho1_200_11_burner_modulation',
  // The temperature per programme: Home is "normal", Sleep "reduced"; Eco has none of its own.
  BOILER_NORMAL_TEMPERATURE = 'number.vscotho1_200_11_normal_temperature',
  BOILER_REDUCED_TEMPERATURE = 'number.vscotho1_200_11_reduced_temperature',
  BOILER_COMFORT_TEMPERATURE = 'number.vscotho1_200_11_comfort_temperature',

  // The car (Skoda Enyaq RS, read-only)
  ENYAQ_BATTERY_STATE_OF_CHARGE = 'sensor.enyaq_battery_state_of_charge',
  ENYAQ_ELECTRIC_RANGE = 'sensor.enyaq_electric_range',
  ENYAQ_MILEAGE = 'sensor.enyaq_mileage',
  ENYAQ_CHARGING_STATE = 'sensor.enyaq_charging_state',
  ENYAQ_CHARGING_POWER = 'sensor.enyaq_charging_power',
  ENYAQ_TIME_TO_FULL_CHARGE = 'sensor.enyaq_time_to_full_charge',

  // General groups
  ALL_ROLLER_SHUTTERS = 'cover.roller_shutters',
}
