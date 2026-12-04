import type { HassEntity } from 'home-assistant-js-websocket';
import type { ReactNode } from 'react';
import {
  aircoSettings,
  currentTemperatureDetail,
  setTargetTemperature,
  targetTemperature,
  temperatureRange,
} from '../lib/airco';
import type { HomeAssistant } from '../types/hass';
import { BottomSheet } from './BottomSheet';
import { ChoiceRow } from './ChoiceRow';
import { TemperatureStepper } from './TemperatureStepper';

interface Props {
  hass: HomeAssistant;
  airco: HassEntity;
  name: string;
  /** A favourite's switch (SheetPowerSwitch), top right. */
  powerSwitch?: ReactNode;
  onClose(): void;
}

/**
 * Airco sheet (docs/design/airco-sheet, option A): the target temperature, then
 * a row of icons per setting. Everything on one sheet, no swiping.
 */
export function AircoSheet({ hass, airco, name, powerSwitch, onClose }: Props) {
  return (
    <BottomSheet
      label={name}
      className="airco-sheet"
      besideHandle={<span className="airco-sheet__name">{name}</span>}
      onClose={onClose}
    >
      {powerSwitch}
      <TargetTemperature hass={hass} airco={airco} />
      {aircoSettings(airco).map((setting) => (
        <ChoiceRow
          key={setting.title}
          title={setting.title}
          options={setting.options}
          chosenValue={setting.chosenValue}
          onChoose={(chosenValue) => setting.choose(hass, chosenValue)}
          hasTallerButtons={setting.hasTallerButtons}
        />
      ))}
    </BottomSheet>
  );
}

function TargetTemperature({ hass, airco }: { hass: HomeAssistant; airco: HassEntity }) {
  const { step, min, max } = temperatureRange(airco);
  const targetFromEntity = targetTemperature(airco);

  // Modes without a target (e.g. drying): only the current temperature.
  if (targetFromEntity === undefined) {
    return <p className="airco-sheet__now airco-sheet__now--alone">{currentTemperatureDetail(airco)}</p>;
  }

  return (
    <div className="airco-sheet__target">
      <TemperatureStepper
        targetFromEntity={targetFromEntity}
        step={step}
        min={min}
        max={max}
        sendTarget={(target) => setTargetTemperature(hass, airco, target)}
      />
      <p className="airco-sheet__now">{currentTemperatureDetail(airco)}</p>
    </div>
  );
}
