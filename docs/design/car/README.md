# Enyaq (the car)

The Skoda Enyaq on the dashboard (owner, 4 December). Read-only: nothing can be started or set from here, so it only shows.

## What HA gives

| Sensor (HA's name) | Example | Used for |
|---|---|---|
| Battery state of charge | 69% | The large number and the bar |
| Electric range | 293 km | "293 km bereik" |
| Charging state | Cable not connected | The state line: "Kabel los", "Kabel in", "Aan het laden", … |
| Charge type | Not charging / AC / DC | After "Aan het laden": "· AC" |
| Charging power | 0,00 kW | While charging: "7,4 kW" |
| Time to full charge | Unknown | While charging: "vol om 06:40" (now + the time left) |
| Air conditioning remaining time | Unknown | While the climate runs: "nog 12 min" |
| Target cabin temperature | 21,0 °C | With the climate: "Klimaat 21°" |
| Mileage | 1.495 km | "1.495 km gereden" / Kilometerstand |

"Unknown" (time to full, climate) means it isn't happening: then it's not shown at all.

## Round 1

![Options](./options.png) ([`options.html`](./options.html))

Each in two states: idle (cable out) and while charging with the climate on.

- **C1 · A card of its own on Thuis:** under Favorieten, titled "Auto". The battery large, the bar, range and mileage; only what's happening gets a chip (charging, climate). While charging the bar turns green and glows.
- **C2 · One row, like a control:** as a row in a room, with a thin bar under it; the second line says what's going on. The mileage drops out.
- **C3 · In the status band:** "Enyaq 69%" (or "Enyaq laadt · 69%") as an item in the band; the band already opens "Wat staat aan", where the car would come first. Thuis doesn't get longer.

## Open

- The entity IDs (`sensor.…`), and the exact states of "Charging state" and "Charge type" (only "Cable not connected" and "Not charging" are known).
- Whether "Kabel in, laadt niet" (e.g. waiting for the cheap hours or the solar) should look different from "Kabel los".
- Low battery (e.g. under 20%): a warning on Thuis (`src/config/attention.ts`)?
