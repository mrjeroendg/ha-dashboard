import type { HassEntity } from 'home-assistant-js-websocket';
import type { SetpointConfig } from '../config/rooms';
import type { HomeAssistant } from '../types/hass';
import { BottomSheet } from './BottomSheet';
import { TemperatureStepper } from './TemperatureStepper';

interface Props {
  hass: HomeAssistant;
  thermostat: HassEntity;
  name: string;
  setpoint: SetpointConfig;
  /** The row's second line, under the setpoint: "Verwarmt naar 21° · klep 64%". */
  heatingDetail: string;
  onClose(): void;
}

/**
 * A radiator thermostat's sheet (docs/design/bathroom-heating): its name next
 * to the handle, and the setpoint large with − and +, like the airco sheet
 * but without modes. Each tap moves it `setpoint.step` within `min` and
 * `max`, sent with `climate.set_temperature`; a change by an automation shows
 * up right away.
 */
export function RadiatorSheet({ hass, thermostat, name, setpoint, heatingDetail, onClose }: Props) {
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
    </BottomSheet>
  );
}
