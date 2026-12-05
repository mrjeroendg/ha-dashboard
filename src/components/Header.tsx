import { useMemo, useState, type CSSProperties } from 'react';
import { ATTENTION } from '../config/attention';
import { ENERGY_NOW } from '../config/energy';
import { BIRTHDAYS } from '../config/status';
import { useNow } from '../hooks/useNow';
import { useTodoItems } from '../hooks/useTodoItems';
import { activeWarnings } from '../lib/attention';
import { greeting } from '../lib/greeting';
import { commute, houseStatusTiles, presence, type PersonPresence, type StatusTile } from '../lib/houseStatus';
import { haptic } from '../lib/haptic';
import type { DashboardConfig, HomeAssistant } from '../types/hass';
import { Icon } from './Icon';
import { LinkChevron } from './LinkChevron';
import { StatusTiles } from './StatusTiles';
import { SolarForecastSheet } from './energy/SolarForecastSheet';
import { WarningsSheet } from './WarningsSheet';
import { WhatIsOnSheet } from './WhatIsOnSheet';

interface Props {
  hass?: HomeAssistant;
  config: DashboardConfig;
  /** Opens a page of the bottom bar, e.g. "energie" from the energy pill. */
  onOpenPage(pageId: string): void;
}

/**
 * The top of Thuis (docs/design/thuis-top): the energy pill and who's home,
 * the greeting and the status tiles.
 */
export function Header({ hass, config, onOpenPage }: Props) {
  const now = useNow();
  const name = config.name ?? hass?.user?.name;
  const people = hass ? presence(hass.states) : [];
  const gridPowerInWatts = hass ? Number.parseFloat(hass.states[ENERGY_NOW.gridPower]?.state ?? '') : Number.NaN;
  const hasGridPower = !Number.isNaN(gridPowerInWatts);
  const hasPillsRow = hasGridPower || people.length > 0;

  return (
    <header className="header">
      {hasPillsRow && (
        <div className="presence-pills">
          {hasGridPower && <EnergyPill gridPowerInWatts={gridPowerInWatts} onOpen={() => onOpenPage('energie')} />}
          {hasGridPower && people.length > 0 && <span className="presence-pills__divider" aria-hidden />}
          <PresencePills people={people} />
        </div>
      )}
      <h1 className="header__greeting">{greeting(now, name)}</h1>
      {hass ? (
        <HouseStatus hass={hass} now={now} />
      ) : (
        <p className="header__status">
          <span className="header__dot header__dot--idle" aria-hidden />
          Verbinden met Home Assistant…
        </p>
      )}
    </header>
  );
}

/**
 * What the P1 meter takes or feeds back right now (docs/design/thuis-energy):
 * a red bolt while taking from the grid, a green sun while feeding back, and
 * the kW. A tap opens the Energie page.
 */
function EnergyPill({ gridPowerInWatts, onOpen }: { gridPowerInWatts: number; onOpen(): void }) {
  const isFeedingBack = gridPowerInWatts < 0;
  const kilowatts = Math.abs(gridPowerInWatts) / 1000;
  const readableKilowatts = `${kilowatts.toLocaleString('nl-BE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kW`;
  const energyColor = isFeedingBack ? ENERGY_NOW.backToGridColor : ENERGY_NOW.fromGridColor;
  const spokenLabel = `${isFeedingBack ? 'Injectie' : 'Verbruik'} ${readableKilowatts}, open Energie`;

  return (
    <button
      type="button"
      className="presence-pill energy-pill"
      style={{ '--energy-color': energyColor } as CSSProperties}
      aria-label={spokenLabel}
      onClick={() => {
        haptic('selection');
        onOpen();
      }}
    >
      <span className="energy-pill__icon" aria-hidden>
        <Icon name={isFeedingBack ? 'sun' : 'bolt'} />
      </span>
      <span className="energy-pill__value" aria-hidden>
        {readableKilowatts}
        <LinkChevron />
      </span>
    </button>
  );
}

/** A pill per person: their initial (orange when home), their name, and the distance when away. */
function PresencePills({ people }: { people: PersonPresence[] }) {
  return (
    <>
      {people.map((person) => (
        <span
          key={person.name}
          className={person.isHome ? 'presence-pill is-home' : 'presence-pill'}
          role="img"
          aria-label={person.isHome ? `${person.name} thuis` : [person.name, person.distance].filter(Boolean).join(' ')}
        >
          <span className="presence-pill__initial" aria-hidden>
            {person.name.charAt(0)}
          </span>
          <span className="presence-pill__name">{person.name}</span>
          {person.distance && (
            <>
              <span className="presence-pill__dot" aria-hidden />
              <span className="presence-pill__distance">{person.distance}</span>
            </>
          )}
        </span>
      ))}
    </>
  );
}

/** The status tiles and the sheets they open: "Meldingen" from the warnings tile, "Voorspelling zon" from the solar tile, "Nu" from the others. */
function HouseStatus({ hass, now }: { hass: HomeAssistant; now: Date }) {
  const [openSheet, setOpenSheet] = useState<'now' | 'warnings' | 'solar' | null>(null);
  const birthdayItems = useTodoItems(hass, BIRTHDAYS.todoList) ?? [];
  const birthdayNames = birthdayItems.filter((todoItem) => todoItem.status === 'needs_action').map((todoItem) => todoItem.summary);
  const warnings = useMemo(() => activeWarnings(hass.states, ATTENTION), [hass.states]);
  const statusTiles = houseStatusTiles(hass, now, birthdayNames, warnings);

  const openSheetFor = (statusTile: StatusTile) => {
    haptic('selection');
    // The warnings and the solar tile have a sheet of their own.
    setOpenSheet(statusTile.key === 'warnings' || statusTile.key === 'solar' ? statusTile.key : 'now');
  };
  const closeSheet = () => setOpenSheet(null);

  return (
    <>
      {/* Nothing listed in src/config/status.ts and no warnings: no tiles. */}
      {statusTiles.length > 0 && <StatusTiles statusTiles={statusTiles} onOpen={openSheetFor} />}
      {openSheet === 'now' && (
        <WhatIsOnSheet hass={hass} travelTimeHome={commute(hass, now)} birthdayNames={birthdayNames} onClose={closeSheet} />
      )}
      {openSheet === 'warnings' && <WarningsSheet hass={hass} warnings={warnings} onClose={closeSheet} />}
      {openSheet === 'solar' && <SolarForecastSheet hass={hass} onClose={closeSheet} />}
    </>
  );
}
