import type { CSSProperties } from 'react';

interface Props {
  /** How far the valve is open: 0 (the pin pushed in) to 100 (fully out). */
  openingPercentage: number;
}

/** How far the pin's tip travels from "dicht" to "open", in the drawing's units. */
const PIN_TRAVEL = 150;
/**
 * The pipe is as long as the pin's travel, so the water shows exactly as far
 * as the valve is open; the rod reaches from the pipe's far end to the tip, so
 * fully open its end just touches the pipe's edge.
 */
const PIPE_END = PIN_TRAVEL;
const ROD_LENGTH = PIPE_END + 20;
const SCALE_MARKS = [0, 25, 50, 75, 100];

/**
 * "Pin 34%" in the radiator's sheet (docs/design/bathroom-heating, P2): the
 * valve's pin seen from the side, sliding out of a pipe of flowing water over a scale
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
        {/* The pipe, running in from the left edge, with water flowing through it. */}
        <rect className="pin-tile__pipe" x="-10" y="10" width={PIPE_END + 10} height="34" rx="8" />
        <rect className="pin-tile__water" x="0" y="20" width={PIPE_END} height="14" />
        <line className="pin-tile__flow" x1="0" x2={PIPE_END} y1="27" y2="27" />
        {/* The pin: closed, its rod fills the pipe; opening, it pulls out and the water takes its place. */}
        <g className="pin-tile__pin" style={pinShift}>
          <rect className="pin-tile__rod" x="0" y="20" width={ROD_LENGTH} height="14" rx="3" />
          <rect className="pin-tile__tip" x={ROD_LENGTH - 1} y="16" width="8" height="22" rx="3" />
        </g>
        {SCALE_MARKS.map((mark) => {
          const markX = ROD_LENGTH + 3 + (mark / 100) * PIN_TRAVEL;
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
