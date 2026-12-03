import type { CSSProperties } from 'react';

interface Props {
  /** How far the valve is open: 0 (the pin pushed in) to 100 (fully out). */
  openingPercentage: number;
}

/** How far the pin's tip travels from "dicht" to "open", in the drawing's units. */
const PIN_TRAVEL = 160;
const SCALE_MARKS = [0, 25, 50, 75, 100];

/**
 * "Pin 34%" in the radiator's sheet (docs/design/bathroom-heating, P2): the
 * valve's pin seen from the side, sliding out of its sleeve over a scale
 * from "dicht" (pushed in) to "open". It slides smoothly to each new value.
 * A drawing, not a chart: it shows one value, like a gauge.
 */
export function PinTile({ openingPercentage }: Props) {
  const openingWithinRange = Math.min(100, Math.max(0, openingPercentage));
  const pinShift = { '--pin-shift': `${(openingWithinRange / 100) * PIN_TRAVEL}px` } as CSSProperties;

  return (
    <div className="pin-tile">
      <p className="pin-tile__head">
        Pin
        <strong>
          {Math.round(openingWithinRange)}
          <small>%</small>
        </strong>
      </p>
      <svg className="pin-tile__drawing" viewBox="0 0 330 64" aria-hidden>
        <defs>
          {/* The rod is long enough to always run back into the sleeve; this keeps it from poking out behind it. */}
          <clipPath id="pin-tile-rod-area">
            <rect x="40" y="0" width="290" height="64" />
          </clipPath>
        </defs>
        <g clipPath="url(#pin-tile-rod-area)">
          <g className="pin-tile__pin" style={pinShift}>
            <rect className="pin-tile__rod" x={138 - PIN_TRAVEL - 60} y="21" width={PIN_TRAVEL + 60} height="12" rx="3" />
            <rect className="pin-tile__tip" x="137" y="16" width="8" height="22" rx="3" />
          </g>
        </g>
        {/* The sleeve over the rod's inner end, drawn after it. */}
        <rect className="pin-tile__sleeve" x="8" y="10" width="110" height="34" rx="8" />
        {SCALE_MARKS.map((mark) => {
          const markX = 141 + (mark / 100) * PIN_TRAVEL;
          const isLongMark = mark % 50 === 0;
          return <line key={mark} className="pin-tile__mark" x1={markX} x2={markX} y1="50" y2={isLongMark ? 57 : 54} />;
        })}
      </svg>
      <p className="pin-tile__scale">
        <span>dicht</span>
        <span>open</span>
      </p>
    </div>
  );
}
