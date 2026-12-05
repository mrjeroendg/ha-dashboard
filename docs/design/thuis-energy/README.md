# Thuis: energy right now

The power the house takes from the grid (or feeds back), on Thuis, so you
see at a glance whether now is a good moment to start the washing machine.
Subtle, in the existing top of Thuis ([thuis-top](../thuis-top/README.md)).

![Options](options.png) · [HTML](options.html)

Mocked in the real app (dev preview) by adding the element to the page.

## Sources (already used on the Energie page)

- `sensor.p1_meter_power` (`ENERGY_NOW.gridPower`): W now, negative while feeding back.
- `sensor.p1_meter_average_demand` (`ENERGY_QUARTER.averageDemand`): the
  current quarter-hour's average, what the capaciteitstarief counts. Its
  colour comes from `ENERGY_QUARTER.colorStops` (green, orange from about
  4 kW, red from 6), as on the Energie page.

## E1 · A status tile

One more tile in the status row, right after the warnings (the first of the
tiles that are always there). Value: kW now. Label and colour:

| State | Label | Colour | Background icon |
|---|---|---|---|
| Taking, quarter-hour fine | van het net | green (quarter band) | bolt |
| Feeding back | terug naar net | green | sun |
| Taking, quarter-hour orange or red | kwartier hoog | the quarter band | bolt |

A tap opens the Energie page (with "›", as the other tiles).

## E2 · A pill beside the people

A small pill after Jeroen and Eline: bolt plus kW now. Grey normally, a
green sun while feeding back, an orange or red bolt when the quarter-hour
is high. A tap opens Energie.

## Round 2: only consumption or injection

No quarter-hour, no "kwartier hoog": just what goes through the meter now.

![Round 2](round2.png) · [HTML](round2.html)

| State | E1 tile | E2 pill |
|---|---|---|
| Taking from the grid | "1,2 kW" · "verbruik", red `#e5484d`, bolt | red bolt, "1,2 kW" |
| Feeding back | "2,4 kW" · "injectie", green `#6bab3e`, sun | green sun, "2,4 kW" |

The colours are the Energie page's (`UTILITY_COLORS.stroom` and `feedingBack`).

## Round 3: chosen, E2 first with a divider

The energy pill comes first in the row, then a thin divider (1 × 16 px,
the bottom bar's divider colour), then Jeroen and Eline.

![Chosen](chosen.png) · [HTML](chosen.html)

## Built

`EnergyPill` in `src/components/Header.tsx`, from `ENERGY_NOW.gridPower`. A
tap opens the Energie page (like its button in the bottom bar); it has the
"›" after the number (CLAUDE.md: what opens more shows "›"). Without the P1
sensor there's no pill and no divider.

![Built](built.png)
