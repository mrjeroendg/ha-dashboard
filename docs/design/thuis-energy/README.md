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
