import type { CSSProperties } from 'react';
import type { StatusTile } from '../lib/houseStatus';
import { Icon } from './Icon';
import { LinkChevron } from './LinkChevron';

interface Props {
  statusTiles: StatusTile[];
  onOpen(statusTile: StatusTile): void;
}

/**
 * The status tiles on Thuis (docs/design/thuis-top): one row you swipe
 * sideways, running to the edges of the screen. The warnings tile opens
 * "Meldingen", the solar tile "Voorspelling zon", the others open "Nu".
 */
export function StatusTiles({ statusTiles, onOpen }: Props) {
  return (
    <div className="status-tiles">
      {statusTiles.map((statusTile) => (
        <button
          key={statusTile.key}
          type="button"
          className={`status-tile${statusTile.key === 'warnings' ? ' is-warnings' : ''}`}
          style={{ '--status-color': statusTile.color } as CSSProperties}
          onClick={() => onOpen(statusTile)}
        >
          <span className="status-tile__icon" aria-hidden>
            <Icon name={statusTile.icon} />
          </span>
          <span className="status-tile__value">
            {statusTile.value}
            <LinkChevron />
          </span>
          <span className="status-tile__label">{statusTile.label}</span>
        </button>
      ))}
    </div>
  );
}
