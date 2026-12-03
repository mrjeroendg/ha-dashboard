import type { CSSProperties } from 'react';
import type { HassEntities } from 'home-assistant-js-websocket';
import { HEATING, type HeatingProgramme } from '../../config/heating';
import { BOILER } from '../../config/status';
import { useControlValue } from '../../hooks/useControlValue';
import { readableTemperature } from '../../lib/airco';
import { haptic } from '../../lib/haptic';
import { numberState } from '../../lib/statistics';
import type { HomeAssistant } from '../../types/hass';
import { Icon } from '../Icon';
import { TemperatureStepper } from '../TemperatureStepper';

interface Props {
  hass: HomeAssistant;
}

/** A programme's temperature: from its own number entity, or another programme's plus its offset (Eco: Home − 3°). */
function programmeTemperature(states: HassEntities, programme: HeatingProgramme): number | undefined {
  if ('entity' in programme.temperature) return numberState(states, programme.temperature.entity);

  const { sameAs, offset } = programme.temperature;
  const baseProgramme = HEATING.programmes.find((otherProgramme) => otherProgramme.preset === sameAs);
  const baseTemperature = baseProgramme ? programmeTemperature(states, baseProgramme) : undefined;

  return baseTemperature === undefined ? undefined : baseTemperature + offset;
}

/**
 * The Verwarming page (docs/design/vicare, V5): the active programme's
 * temperature with − and +, the burner under it, and the programmes as a list
 * to choose from.
 */
export function HeatingPage({ hass }: Props) {
  const thermostat = hass.states[HEATING.thermostat];
  const presetFromEntity = typeof thermostat?.attributes.preset_mode === 'string' ? thermostat.attributes.preset_mode : undefined;
  const presetControl = useControlValue(presetFromEntity, (presetFromHass, presetInApp) => presetFromHass === presetInApp);
  const activePreset = presetControl.currentValueInApp;

  if (!thermostat) return null;

  const choosePreset = (preset: string) => {
    if (preset === activePreset) return;

    haptic('selection');
    presetControl.keepAfterRelease(preset);
    hass.callService('climate', 'set_preset_mode', { preset_mode: preset }, { entity_id: HEATING.thermostat }).catch((error) => {
      console.error(error);
      presetControl.showValueFromEntity();
    });
  };

  const activeProgramme = HEATING.programmes.find((programme) => programme.preset === activePreset);

  return (
    <div className="heating-page">
      <div className="heating-page__card">
        {activeProgramme && <ProgrammeTemperatureStepper hass={hass} programme={activeProgramme} />}
        <BurnerLine states={hass.states} />
      </div>
      <p className="heating-page__section">Programma</p>
      <div className="heating-programmes" role="radiogroup" aria-label="Programma">
        {HEATING.programmes.map((programme) => {
          const preset = BOILER.presets[programme.preset] ?? { name: programme.preset, color: BOILER.presets.home.color };
          const temperature = programmeTemperature(hass.states, programme);
          const isActive = programme.preset === activePreset;

          return (
            <button
              key={programme.preset}
              type="button"
              role="radio"
              aria-checked={isActive}
              className="heating-programme"
              style={{ '--programme-color': preset.color } as CSSProperties}
              onClick={() => choosePreset(programme.preset)}
            >
              <span className="heating-programme__icon">
                <Icon name={programme.icon} />
              </span>
              <span className="heating-programme__text">
                <span className="heating-programme__name">{preset.name}</span>
                <span className="heating-programme__description">{programme.description}</span>
              </span>
              {temperature !== undefined && <span className="heating-programme__temperature">{readableTemperature(temperature)}°</span>}
              <span className="heating-programme__radio" aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The active programme's temperature with − and +, sent to its number entity.
 * A programme without its own (Eco) shows its temperature with the buttons disabled.
 */
function ProgrammeTemperatureStepper({ hass, programme }: { hass: HomeAssistant; programme: HeatingProgramme }) {
  const temperature = programmeTemperature(hass.states, programme);
  if (temperature === undefined) return null;

  const hasOwnEntity = 'entity' in programme.temperature;
  const numberEntity = 'entity' in programme.temperature ? hass.states[programme.temperature.entity] : undefined;
  const step = Number(numberEntity?.attributes.step ?? 0.5);
  const min = Number(numberEntity?.attributes.min ?? 10);
  const max = Number(numberEntity?.attributes.max ?? 30);

  const sendTemperature = (target: number) =>
    hass.callService('number', 'set_value', { value: target }, { entity_id: numberEntity?.entity_id });

  return (
    <TemperatureStepper
      // A new stepper per programme, so a value waiting to be sent never goes to another programme.
      key={programme.preset}
      targetFromEntity={temperature}
      step={step}
      min={min}
      max={max}
      isDisabled={!hasOwnEntity}
      sendTarget={sendTemperature}
    />
  );
}

/** "Brandt · 42%" with a bright orange flame, or "In rust" with a grey one. */
function BurnerLine({ states }: { states: HassEntities }) {
  const burner = states[HEATING.burner];
  if (!burner) return null;

  const isBurning = burner.state === 'on';
  const modulation = numberState(states, HEATING.burnerModulation);
  const burningText = modulation === undefined ? 'Brandt' : `Brandt · ${Math.round(modulation)}%`;

  return (
    <p className={isBurning ? 'heating-page__burner is-burning' : 'heating-page__burner'}>
      <Icon name="flame" />
      {isBurning ? burningText : 'In rust'}
    </p>
  );
}
