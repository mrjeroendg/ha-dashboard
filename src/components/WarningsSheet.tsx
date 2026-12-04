import { useRef, useState, type CSSProperties } from 'react';
import { WARNING_LEVEL_COLORS, type Warning } from '../lib/attention';
import { haptic } from '../lib/haptic';
import type { HomeAssistant } from '../types/hass';
import { BottomSheet } from './BottomSheet';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { LinkChevron } from './LinkChevron';

interface Props {
  hass: HomeAssistant;
  warnings: Warning[];
  onClose(): void;
}

/**
 * "Meldingen" (docs/design/thuis-top), opened from the warnings tile: every
 * warning, newest first, under Vandaag, Gisteren and Eerder. A warning with
 * its own sheet (babysit, catsit) gets "›" and opens that sheet instead.
 */
export function WarningsSheet({ hass, warnings, onClose }: Props) {
  const [openWarningKey, setOpenWarningKey] = useState<string | null>(null);
  // Looked up by key, so the open sheet always gets the warning's latest state.
  const openWarningNow = warnings.find((warning) => warning.key === openWarningKey);
  // A warning can go away while its sheet is open (e.g. "Bijwerken" finds no more
  // appointments): the sheet stays until you close it, and shows that it's empty.
  const lastSeenOpenWarning = useRef<Warning | undefined>(undefined);
  if (openWarningNow) lastSeenOpenWarning.current = openWarningNow;
  const openWarning = openWarningKey ? (openWarningNow ?? lastSeenOpenWarning.current) : undefined;

  if (openWarning?.sheet) {
    return (
      <BottomSheet label={openWarning.title} onClose={onClose}>
        <openWarning.sheet hass={hass} entity={openWarning.entity} close={onClose} />
      </BottomSheet>
    );
  }

  const openWarningSheet = (warning: Warning) => {
    haptic('selection');
    setOpenWarningKey(warning.key);
  };

  const dayGroups = warningsPerDay(warnings, new Date());

  return (
    <BottomSheet label="Meldingen" className="warnings-sheet" onClose={onClose}>
      <h2 className="warnings-sheet__title">Meldingen</h2>
      {dayGroups.length === 0 ? (
        <EmptyState icon="check" text="Geen meldingen meer" />
      ) : (
        dayGroups.map((dayGroup) => (
          <section key={dayGroup.title}>
            <h3 className="safety-sheet__section">{dayGroup.title}</h3>
            <div className="warnings-sheet__list">
              {dayGroup.warnings.map((warning) => (
                <WarningRow key={warning.key} warning={warning} onOpen={warning.sheet ? () => openWarningSheet(warning) : undefined} />
              ))}
            </div>
          </section>
        ))
      )}
    </BottomSheet>
  );
}

function WarningRow({ warning, onOpen }: { warning: DatedWarning; onOpen?: () => void }) {
  const levelColor = { '--warning-color': WARNING_LEVEL_COLORS[warning.level] } as CSSProperties;
  const content = (
    <>
      <span className="warning-row__icon">
        <Icon name={warning.icon} />
      </span>
      <span className="warning-row__text">
        <span className="warning-row__title">
          {warning.title}
          {onOpen && <LinkChevron />}
        </span>
        {warning.detail && <span className="warning-row__detail">{warning.detail}</span>}
      </span>
      <span className="warning-row__time">{warning.timeLabel}</span>
    </>
  );

  return onOpen ? (
    <button type="button" className="warning-row" style={levelColor} onClick={onOpen}>
      {content}
    </button>
  ) : (
    <div className="warning-row" style={levelColor}>
      {content}
    </div>
  );
}

interface DatedWarning extends Warning {
  /** "14:32" today and yesterday, "ma 1 dec" before that. */
  timeLabel: string;
}

interface DayGroup {
  title: 'Vandaag' | 'Gisteren' | 'Eerder';
  warnings: DatedWarning[];
}

/** The warnings newest first, grouped by Vandaag, Gisteren and Eerder; empty groups are left out. */
function warningsPerDay(warnings: Warning[], now: Date): DayGroup[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
  const newestFirst = [...warnings].sort((warning, otherWarning) => otherWarning.since - warning.since);

  const dayGroups: DayGroup[] = [
    { title: 'Vandaag', warnings: [] },
    { title: 'Gisteren', warnings: [] },
    { title: 'Eerder', warnings: [] },
  ];

  for (const warning of newestFirst) {
    const isToday = warning.since >= startOfToday;
    const isYesterday = !isToday && warning.since >= startOfYesterday;
    const sinceDate = new Date(warning.since);
    const clockTime = sinceDate.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
    const shortDate = sinceDate.toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
    const timeLabel = isToday || isYesterday ? clockTime : shortDate;
    const dayGroup = isToday ? dayGroups[0] : isYesterday ? dayGroups[1] : dayGroups[2];

    dayGroup.warnings.push({ ...warning, timeLabel });
  }

  return dayGroups.filter((dayGroup) => dayGroup.warnings.length > 0);
}
