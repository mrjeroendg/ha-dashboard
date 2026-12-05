import type { Category } from '../config/categories';
import type { HomeAssistant } from '../types/hass';
import { EnergyPage } from './energy/EnergyPage';
import { HeatingPage, thermostatClimate } from './heating/HeatingPage';
import { Cameras } from './cameras/Cameras';

interface Props {
  category: Category;
  hass?: HomeAssistant;
}

/**
 * A category page (docs/design/nav-categories): its label ("Categorie" by default) above its name, like "Kamer" on a room page, then its content.
 * Warmte also shows the thermostat's temperature on the right, like a room's.
 */
export function CategoryPage({ category, hass }: Props) {
  const isHeatingPage = category.id === 'verwarming';
  const climate = hass && isHeatingPage ? thermostatClimate(hass.states) : undefined;

  return (
    <>
      <header className="header">
        <p className="header__date">{category.label ?? 'Categorie'}</p>
        <div className="room-header">
          <div className="room-header__main">
            <h1 className="header__greeting">{category.name}</h1>
          </div>
          {climate && (
            <div className="room-header__climate">
              <span className="room-header__value">{climate.value}</span>
              <span className="room-header__label">{climate.label}</span>
            </div>
          )}
        </div>
      </header>
      {hass && category.id === 'verwarming' && <HeatingPage hass={hass} />}
      {hass && category.id === 'energie' && <EnergyPage hass={hass} />}
      {hass && category.id === 'cameras' && <Cameras hass={hass} />}
    </>
  );
}
