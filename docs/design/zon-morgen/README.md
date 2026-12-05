# Zon morgen

The solar forecast (Forecast.Solar in HA) on the dashboard: what's still
expected today and tomorrow's production.

![Options](options.png) · [HTML](options.html)

Mocked in the real app (dev preview), with example values.

## Energie page (agreed)

Under "Zon vandaag", after a thin divider:
"Nog ~1,1 kWh verwacht vandaag" and "Morgen ~4,8 kWh · piek rond 13:00".

## Thuis: one status tile, always shown

Right after the warnings, in the solar colour (`UTILITY_COLORS.zon`) with a
sun in the background; a tap opens Energie.

- **Z1 · Two columns:** a wider tile, "1,1 kWh / nog vandaag" and "4,8 kWh › / morgen".
- **Z2 · One line:** "1,1 · 4,8 kWh ›" with "nog · morgen".
- **Z3 · Two rows:** "1,1 kWh nog" above "4,8 kWh morgen ›".

## Sources (Forecast.Solar, entity IDs to confirm)

- Estimated energy production - remaining today
- Estimated energy production - tomorrow
- Highest power peak time - tomorrow (Energie page only)

## Round 2: "nog vandaag" with a sheet

![Round 2](round2.png) · [HTML](round2.html)

The tile on Thuis shows only today's remaining forecast, "1,1 kWh ›" with
"nog vandaag". A tap opens a **Zon** sheet built from the Energie sheets'
parts (`InfoSheet`, `InfoSection`, `InfoFigures`, `InfoText`):

- **Vandaag:** Nog verwacht (of the day's total forecast), Al opgebracht
  (Smappee), Dit uur, Volgend uur.
- **Morgen:** Verwacht (compared with today), Piek (time).
- A line saying it's Forecast.Solar's prediction.

Open question: after sunset "nog vandaag" is 0 kWh. Proposal: from then on
the tile shows tomorrow, "4,8 kWh ›" with "zon morgen".

## Round 3: less flat, the intro in the title

![Round 3](r3-sheet.png)

- **Title:** "Zon, volgens de voorspelling", no line under it.
- **Hero card** in the status tiles' material (solar tint, glow top right,
  grain, slight lift, a large faint sun): "Nog verwacht vandaag ~1,1 kWh",
  then a bar of what's produced (solid) and what's still expected (hatched),
  "Al opgebracht 3,86" and "Hele dag ~4,9 kWh". In the build the bar is
  the shared `SplitBar` (ApexCharts, CLAUDE.md); the mockup draws it by hand.
- **Figures** slightly raised (gradient, top highlight, shadow), each label
  with a small icon in the solar colour. Tomorrow's two figures carry a faint
  solar tint.
- The Forecast.Solar line smaller and muted at the bottom.

## Round 4

- **Title:** "Voorspelling zon".
- **Card:** no sun icon. The bar moves: a soft light sweeps over the part
  already produced, and the hatched part still to come slides slowly
  ([r4-bar.mp4](r4-bar.mp4)). Still with `prefers-reduced-motion`.
- **Dit uur / Volgend uur:** no background, icons grey.
- **Morgen**, two ways:
  - [as one quiet line](r4-sheet-line.png) under a divider:
    "Morgen ~4,8 kWh · piek rond 13:00";
  - [left out](r4-sheet-none.png): tomorrow only on the Energie page.

## Round 5: the hours as a chart, with "nu"

![Round 5](r5-sheet-line.png)

"Dit uur" and "Volgend uur" become **Per uur**: a bar per hour of daylight.

- **Hours that are over:** what the panels really produced (Smappee's hourly
  statistics), solar colour at 55%.
- **This hour:** full colour with a soft glow and a light rising through it,
  "nu" under it in bold, as on the Energie page's charts.
- **Hours to come:** the forecast, hatched like the card's bar.
- A legend: Opgebracht · Dit uur ~0,7 kWh · Verwacht.

In the build it's an ApexCharts bar chart (CLAUDE.md), like `InfoBarChart`;
the mockup draws it by hand.

**Source for the hours:** the HA sensors only give this hour and the next.
The whole day per hour comes from HA's `energy/solar_forecast` (what the
Energy dashboard uses), which needs Forecast.Solar chosen as the solar
forecast in Settings → Dashboards → Energy → the solar panels.

## Round 6: only what's still to come

![Afternoon](r6-sheet-afternoon.png) ![Morning](r6-sheet-morning.png)

The chart is now **Nog te komen, per uur**: only this hour ("nu", full
colour, a light rising through it) and the hours after it until the sun is
gone (hatched), each with its expected kWh above the bar. No hours that are
over, no legend. The bars get fewer through the day: seven at 10:00 in
December, three at 14:00.

## Round 7: ApexCharts, solid bars

![Morning](r7-sheet-morning.png) ![Afternoon](r7-sheet-afternoon.png)

Rendered with ApexCharts (7.9, the version in the project), as it will be
built: a stacked bar chart with two series, "Nu" (only the first bar, solar
`#c98500`, a soft glow that breathes) and "Verwacht" (the rest, a darker
greyish yellow `#6b5a35`, no hatching). The kWh above each bar is
ApexCharts' data label; "nu" is bold under its bar. No y-axis, no grid.

## Round 8: "Morgen", three ways

![Morgen options](round8.png) · [HTML](round8.html)

- **M1 · Compact with a mini chart:** "Morgen ~4,8 kWh", "piek rond 13:00 ·
  iets minder dan vandaag", and tomorrow per hour as a small chart (no labels)
  on the right, the peak hour in the solar colour.
- **M2 · Tomorrow's own chart:** a section "Morgen" with "~4,8 kWh" on the
  right of the heading, the whole day per hour, every other hour labelled,
  "piek" above the highest bar.
- **M3 · Two figures:** Verwacht (with "iets minder/meer dan vandaag") and
  Piek (the time).

Tomorrow per hour comes from the same `energy/solar_forecast` as today's hours.

## Round 9: "Morgen" as two cards (chosen)

![Morgen as two cards](r9-morgen-cards.png)

Under the heading "Morgen", two raised cards (a faint gradient, a top
highlight, a soft shadow; no solar tint), each label with a grey icon:

- **Verwacht** ~4,8 kWh, "iets minder dan vandaag" (or "meer", "evenveel");
- **Piek** 13:00, "het beste moment om te wassen".

## Round 10: in the evening, when today has nothing left

![Evening](r10-evening.png)

From the moment the rest of today's forecast is 0 until the first hour of
sun the next morning, everything is about tomorrow:

- **Thuis tile:** "4,8 kWh ›" with "zon morgen".
- **Top card:** "Verwacht morgen ~4,8 kWh", and under it "iets minder dan
  vandaag · piek rond 13:00" instead of the progress bar.
- **Chart:** "Morgen, per uur": the whole day in the greyish yellow, the peak
  hour in the solar colour with "piek" above it and its hour in bold. No "nu".
- **Closing line:** "Vandaag opgebracht 4,86 kWh · voorspeld ~4,9" (Smappee
  against the forecast).
- The two "Morgen" cards are left out: the sheet is about tomorrow already.

## Round 11: the evening, simpler

No chart for tomorrow any more: only the card "Verwacht morgen ~4,8 kWh"
with "iets minder dan vandaag · piek rond 13:00", and the closing line
"Vandaag opgebracht … · voorspeld …". Two versions of the card:

- [in the solar colour](r11-evening.png), like the day's card;
- [neutral](r11-evening-neutral.png): no tint and no glow, so yellow only
  ever means today's sun.

## Round 12 — fixed structure: today on top, tomorrow below

The sheet no longer changes shape through the day. It has three parts, always in this order:

- **Top: today.** The hero card is always about today.
  - **During the day:** "Nog verwacht vandaag ~1,1 kWh", with the animated bar and the legend "Al opgebracht · Hele dag".
  - **After sunset:** "Opgebracht vandaag 4,86 kWh", with a full solid bar (no sweep) and the legend "Niets meer verwacht · Voorspeld ~4,9 kWh".
- **Middle: per hour.** The "Nog te komen, per uur" bars show only while at least three bars are left ("nu" plus two more hours). From two bars down the section is hidden: the number left is small and can be read from the card's bar. See `r12-late.png`.
- **Bottom: tomorrow.** The two "Morgen" cards (Verwacht, Piek) are always there and are always about tomorrow. They show only the label and the value, with no detail line. The sheet has no footnote.
- **Hero sun icon:** back as a large, faint watermark on the right of the hero card, cropped at the edge like on the status tiles.

The Thuis status tile follows the same rule:

- it shows "x kWh nog vandaag" while something is left today;
- in the evening it switches to "4,8 kWh zon morgen". This tile change is proposed and still open.

![Day](r12-day.png) ![Late afternoon](r12-late.png) ![Evening](r12-evening.png)

## Built

![Day](built-day.png) ![Evening](built-evening.png) ![Energie](built-energie.png)

- **Thuis tile:** `solarForecastTile` in `src/lib/houseStatus.ts`, right after the warnings. It shows "1,1 kWh / nog vandaag" while sun is still expected, then "4,8 kWh / zon morgen".
- **Sheet:** `src/components/energy/SolarForecastSheet.tsx`.
  - The card's bar is the shared `SplitBar`. The sweep and the sliding stripes are CSS effects over it.
  - The hours are an ApexCharts stacked bar, with data from `energy/solar_forecast`. They show from three bars on.
- **Energie:** the lines under Zon vandaag go in `DayTile`'s new `footer`.
- **Config:** `SOLAR_FORECAST` in `src/config/energy.ts`. The entities use Forecast.Solar's default IDs, which still need to be confirmed against HA.
