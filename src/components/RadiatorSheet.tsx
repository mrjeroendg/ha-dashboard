import type { HassEntity } from 'home-assistant-js-websocket';
import type { SetpointConfig } from '../config/rooms';
import type { HomeAssistant } from '../types/hass';
import { BottomSheet } from './BottomSheet';
import { PinTile } from './PinTile';
import { TemperatureStepper } from './TemperatureStepper';

interface Props {
  hass: HomeAssistant;
  thermostat: HassEntity;
  name: string;
  setpoint: SetpointConfig;
  /** Under the setpoint: "Verwarmt" or "In rust". */
  heatingDetail: string;
  /** How far the valve is open (%), in the pin tile; no tile without it. */
  valveOpeningPercentage?: number;
  onClose(): void;
}

/**
 * A radiator thermostat's sheet (docs/design/bathroom-heating): its name next
 * to the handle, the setpoint large with − and +, like the airco sheet but
 * without modes, and how far the valve's pin is open (P2). Each tap moves it `setpoint.step` within `min` and
 * `max`, sent with `climate.set_temperature`; a change by an automation shows
 * up right away.
 */
export function RadiatorSheet({ hass, thermostat, name, setpoint, heatingDetail, valveOpeningPercentage, onClose }: Props) {
  const setpointFromEntity = Number.parseFloat(String(thermostat.attributes.temperature ?? ''));
  const hasSetpoint = !Number.isNaN(setpointFromEntity);

  const sendSetpoint = (target: number) =>
    hass.callService('climate', 'set_temperature', { temperature: target }, { entity_id: thermostat.entity_id });

  return (
    <BottomSheet label={name} className="airco-sheet" besideHandle={<span className="airco-sheet__name">{name}</span>} onClose={onClose}>
      {hasSetpoint && (
        <div className="airco-sheet__target">
          <TemperatureStepper
            targetFromEntity={setpointFromEntity}
            step={setpoint.step}
            min={setpoint.min}
            max={setpoint.max}
            sendTarget={sendSetpoint}
          />
          <p className="airco-sheet__now">{heatingDetail}</p>
        </div>
      )}
      {valveOpeningPercentage !== undefined && <PinTile openingPercentage={valveOpeningPercentage} />}
    </BottomSheet>
  );
}
