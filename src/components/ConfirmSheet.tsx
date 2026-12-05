import type { CSSProperties } from 'react';
import { BottomSheet } from './BottomSheet';
import { Icon, type IconName } from './Icon';

interface Props {
  /** The question, e.g. "Slaapritueel starten?". */
  title: string;
  /** One line on what it does. */
  text: string;
  icon: IconName;
  /** The favourite's colour, for the icon and "Starten". */
  color: string;
  onConfirm(): void;
  onClose(): void;
}

/**
 * Asks before a favourite runs (docs/design/confirm-favourite, K1): the icon,
 * the question, a line on what it does, "Starten" and "Annuleren" under it.
 * Annuleren, a tap beside the sheet or a swipe down closes it without running.
 */
export function ConfirmSheet({ title, text, icon, color, onConfirm, onClose }: Props) {
  return (
    <BottomSheet label={title} className="confirm-sheet" onClose={onClose}>
      <div className="confirm-sheet__body" style={{ '--confirm-color': color } as CSSProperties}>
        <span className="confirm-sheet__icon" aria-hidden>
          <Icon name={icon} />
        </span>
        <h2 className="confirm-sheet__title">{title}</h2>
        <p className="confirm-sheet__text">{text}</p>
        <button type="button" className="confirm-sheet__button confirm-sheet__button--primary" onClick={onConfirm}>
          Starten
        </button>
        <button type="button" className="confirm-sheet__button" onClick={onClose}>
          Annuleren
        </button>
      </div>
    </BottomSheet>
  );
}
