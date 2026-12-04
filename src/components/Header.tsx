import { useMemo, useState } from 'react';
import { ATTENTION } from '../config/attention';
import { BIRTHDAYS } from '../config/status';
import { useNow } from '../hooks/useNow';
import { useTodoItems } from '../hooks/useTodoItems';
import { activeWarnings } from '../lib/attention';
import { greeting } from '../lib/greeting';
import { commute, houseStatusTiles, presence, type PersonPresence, type StatusTile } from '../lib/houseStatus';
import { haptic } from '../lib/haptic';
import type { DashboardConfig, HomeAssistant } from '../types/hass';
import { StatusTiles } from './StatusTiles';
import { WarningsSheet } from './WarningsSheet';
import { WhatIsOnSheet } from './WhatIsOnSheet';

interface Props {
  hass?: HomeAssistant;
  config: DashboardConfig;
}

/** The top of Thuis (docs/design/thuis-top): who's home, the greeting and the status tiles. */
export function Header({ hass, config }: Props) {
  const now = useNow();
  const name = config.name ?? hass?.user?.name;
  const people = hass ? presence(hass.states) : [];

  return (
    <header className="header">
      {people.length > 0 && <PresencePills people={people} />}
      <h1 className="header__greeting header__greeting--thuis">{greeting(now, name)}</h1>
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

/** A pill per person: their initial (orange when home), their name, and the distance when away. */
function PresencePills({ people }: { people: PersonPresence[] }) {
  return (
    <div className="presence-pills">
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
    </div>
  );
}

/** The status tiles and the sheets they open: "Meldingen" from the warnings tile, "Nu" from the others. */
function HouseStatus({ hass, now }: { hass: HomeAssistant; now: Date }) {
  const [openSheet, setOpenSheet] = useState<'now' | 'warnings' | null>(null);
  const birthdayItems = useTodoItems(hass, BIRTHDAYS.todoList) ?? [];
  const birthdayNames = birthdayItems.filter((todoItem) => todoItem.status === 'needs_action').map((todoItem) => todoItem.summary);
  const warnings = useMemo(() => activeWarnings(hass.states, ATTENTION), [hass.states]);
  const statusTiles = houseStatusTiles(hass, now, birthdayNames, warnings);

  const openSheetFor = (statusTile: StatusTile) => {
    haptic('selection');
    setOpenSheet(statusTile.key === 'warnings' ? 'warnings' : 'now');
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
    </>
  );
}
