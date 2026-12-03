import type { SafetyItem, SafetyLevel } from '../lib/rooms';
import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';

interface Props {
  room: string;
  summary: string;
  level?: SafetyLevel;
  attention: SafetyItem[];
  ok: SafetyItem[];
  items: SafetyItem[];
  onClose(): void;
}

/**
 * "Veiligheid" sheet (docs/design/room-safety, G1): one row per device, with
 * a chip per signal on a line under its name. With problems, "Aandacht" first and then "In orde"; otherwise one
 * list in config order. Swipe the handle down or tap beside it to close.
 */
export function SafetySheet({ room, summary, level, attention, ok, items, onClose }: Props) {
  return (
    <BottomSheet label="Veiligheid" className="safety-sheet" onClose={onClose}>
      <h2 className="safety-sheet__title">Veiligheid</h2>
      <p className="safety-sheet__sub">
        <span className={`safety-dot${level ? ` is-${level}` : ''}`} aria-hidden />
        {room} · {summary}
      </p>
      {attention.length > 0 ? (
        <>
          <h3 className="safety-sheet__section">Aandacht</h3>
          <SafetyList items={attention} />
          {ok.length > 0 && (
            <>
              <h3 className="safety-sheet__section">In orde</h3>
              <SafetyList items={ok} />
            </>
          )}
        </>
      ) : (
        <SafetyList items={items} />
      )}
    </BottomSheet>
  );
}

/** Per device its icon and name, and its chips on a line under the name, always (G1). */
function SafetyList({ items }: { items: SafetyItem[] }) {
  return (
    <ul className="safety-list">
      {items.map((item) => (
        <li key={item.id} className="safety-list__row">
          <Icon name={item.icon} />
          <span className="safety-list__device">
            <span className="safety-list__name">{item.name}</span>
            <span className="safety-chips">
              {item.chips.map((chip) => (
                <span key={chip.text} className={`safety-chip${chip.level ? ` is-${chip.level}` : ''}`}>
                  <Icon name={chip.icon} />
                  {chip.text}
                </span>
              ))}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
