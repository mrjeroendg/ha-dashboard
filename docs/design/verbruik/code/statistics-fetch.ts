// Archived from src/lib/statistics.ts when Verbruik was removed (3 December).
/** The line in each tile: the days before today; today comes from the state. */
export const PREVIOUS_DAYS_IN_LINE = 6;

// Uses midnight(), isBeforeToday(), isNumber() and StatisticsRow from that file.

/**
 * How much each daily sensor counted per day, for the `numberOfDays` days
 * before today, oldest first. HA's `change` handles the reset at midnight. A
 * day without statistics is simply missing.
 */
export async function fetchDailyTotals(
  hass: HomeAssistant,
  entityIds: string[],
  numberOfDays = PREVIOUS_DAYS_IN_LINE,
): Promise<Record<string, number[]>> {
  const statisticsPerEntity = await hass.callWS<Record<string, StatisticsRow[]> | undefined>({
    type: 'recorder/statistics_during_period',
    start_time: midnight(numberOfDays).toISOString(),
    end_time: midnight(0).toISOString(),
    statistic_ids: entityIds,
    period: 'day',
    types: ['change'],
  });

  return Object.fromEntries(
    entityIds.map((entityId) => {
      const dailyRows = (statisticsPerEntity?.[entityId] ?? []).filter(isBeforeToday);
      return [entityId, dailyRows.map((dailyRow) => dailyRow.change).filter(isNumber)];
    }),
  );
}

/** The highest power since midnight, from HA's statistics; undefined when HA has none yet. */
export async function fetchPeakToday(hass: HomeAssistant, powerEntityId: string): Promise<number | undefined> {
  const statisticToday = await hass.callWS<{ max?: number | null } | undefined>({
    type: 'recorder/statistic_during_period',
    statistic_id: powerEntityId,
    calendar: { period: 'day' },
    types: ['max'],
  });

  return isNumber(statisticToday?.max) ? statisticToday.max : undefined;
}

