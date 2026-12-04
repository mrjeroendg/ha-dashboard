import { haptic } from '../lib/haptic';

interface Props {
  isOn: boolean;
  /** Read out, e.g. "Centris aan of uit". */
  label: string;
  onToggle(): void;
}

/**
 * The room row's switch, top right in a sheet opened from a favourite
 * (docs/design/favorieten): there's no row with a switch around it, so the
 * light or airco is switched off here.
 */
export function SheetPowerSwitch({ isOn, label, onToggle }: Props) {
  const toggle = () => {
    haptic('light');
    onToggle();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      className={`switch sheet-power-switch${isOn ? ' is-on' : ''}`}
      onClick={toggle}
    />
  );
}
