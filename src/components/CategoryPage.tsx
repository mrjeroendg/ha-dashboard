import type { Category } from '../config/categories';
import type { HomeAssistant } from '../types/hass';
import { EnergyPage } from './energy/EnergyPage';
import { HeatingPage } from './heating/HeatingPage';
import { Cameras } from './cameras/Cameras';

interface Props {
  category: Category;
  hass?: HomeAssistant;
}

/** A category page (docs/design/nav-categories): its label ("Categorie" by default) above its name, like "Kamer" on a room page, then its content. */
export function CategoryPage({ category, hass }: Props) {
  return (
    <>
      <header className="header">
        <p className="header__date">{category.label ?? 'Categorie'}</p>
        <h1 className="header__greeting">{category.name}</h1>
      </header>
      {hass && category.id === 'verwarming' && <HeatingPage hass={hass} />}
      {hass && category.id === 'energie' && <EnergyPage hass={hass} />}
      {hass && category.id === 'cameras' && <Cameras hass={hass} />}
    </>
  );
}
