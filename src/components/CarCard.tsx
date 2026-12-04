import type { CSSProperties } from 'react';
import { CAR } from '../config/car';
import { useNow } from '../hooks/useNow';
import { carStatus } from '../lib/car';
import type { HomeAssistant } from '../types/hass';

interface Props {
  hass: HomeAssistant;
}

/**
 * The car on Thuis, above Favorieten (docs/design/car, P3): the numbers on the
 * left, the photo on the right, cut off by the card's edge. Read-only. While
 * it charges, the photo shows the back, and the status line, the bar and a
 * glow under the car turn green.
 */
export function CarCard({ hass }: Props) {
  const now = useNow();
  const status = carStatus(hass.states, now);
  if (!status) return null;

  const cardClassName = `car-card${status.isCharging ? ' is-charging' : ''}`;
  const barFill = { '--car-battery': `${status.batteryPercentage}%` } as CSSProperties;

  return (
    <section>
      <h2 className="section-title">Auto</h2>
      <div className={cardClassName}>
        <div className="car-card__text">
          <span className="car-card__name">{CAR.name}</span>
          {status.statusLine && <span className="car-card__status">{status.statusLine}</span>}
          <span className="car-card__percentage">
            {status.batteryPercentage}
            <small>%</small>
          </span>
          {status.rangeLine && <span className="car-card__range">{status.rangeLine}</span>}
          <div
            className="car-card__bar"
            role="meter"
            aria-label="Batterij"
            aria-valuenow={status.batteryPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            style={barFill}
          />
        </div>
        <img className="car-card__photo" src={status.isCharging ? CAR.photoWhileCharging : CAR.photo} alt="" />
      </div>
    </section>
  );
}
