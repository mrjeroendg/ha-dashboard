import { useEffect, useRef } from 'react';
import { useControlValue } from '../hooks/useControlValue';
import { readableTemperature } from '../lib/airco';
import { haptic } from '../lib/haptic';
import { Icon } from './Icon';

interface Props {
  /** The setpoint as HA reports it now: the control follows it, also when an automation changes it. */
  targetFromEntity: number;
  step: number;
  min: number;
  max: number;
  /** Sends a new setpoint to HA. */
  sendTarget(target: number): Promise<unknown>;
  /** Large in the airco sheet, compact at the end of a row. */
  size?: 'large' | 'compact';
}

/** How long after the last − / + tap the target is sent, so a few quick taps make one call. */
const SEND_TARGET_AFTER_MILLISECONDS = 700;

/**
 * A setpoint with − and + (docs/design/airco-sheet, docs/design/bathroom-heating):
 * each tap moves it one `step` within `min` and `max`, and shows it right
 * away; the last one is sent shortly after. Otherwise it shows what HA
 * reports, so a change from elsewhere shows up too.
 */
export function TemperatureStepper({ targetFromEntity, step, min, max, sendTarget, size = 'large' }: Props) {
  const targetControl = useControlValue(targetFromEntity, (targetFromHass, targetInApp) => targetFromHass === targetInApp);
  const targetInApp = targetControl.currentValueInApp ?? targetFromEntity;
  const sendTimer = useRef<number | undefined>(undefined);
  const targetWaitingToBeSent = useRef<number | undefined>(undefined);

  const sendWaitingTarget = () => {
    const target = targetWaitingToBeSent.current;
    targetWaitingToBeSent.current = undefined;
    if (target === undefined) return;

    targetControl.keepAfterRelease(target);
    sendTarget(target).catch((error) => {
      console.error(error);
      targetControl.showValueFromEntity();
    });
  };

  // Leaving (e.g. closing the sheet) right after a tap still sends it.
  useEffect(
    () => () => {
      window.clearTimeout(sendTimer.current);
      sendWaitingTarget();
    },
    [],
  );

  const changeTargetBy = (direction: 1 | -1) => {
    const targetOnStep = Math.round((targetInApp + direction * step) / step) * step;
    const newTarget = Math.min(max, Math.max(min, targetOnStep));
    if (newTarget === targetInApp) return;

    haptic('light');
    targetControl.showWhileDragging(newTarget);
    targetWaitingToBeSent.current = newTarget;
    window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(sendWaitingTarget, SEND_TARGET_AFTER_MILLISECONDS);
  };

  return (
    <div className={`airco-target${size === 'compact' ? ' airco-target--compact' : ''}`}>
      <button type="button" className="airco-target__step" aria-label="Kouder" disabled={targetInApp <= min} onClick={() => changeTargetBy(-1)}>
        <Icon name="minus" />
      </button>
      <span className="airco-target__value" aria-live="polite">
        {readableTemperature(targetInApp)}°
      </span>
      <button type="button" className="airco-target__step" aria-label="Warmer" disabled={targetInApp >= max} onClick={() => changeTargetBy(1)}>
        <Icon name="plus" />
      </button>
    </div>
  );
}
