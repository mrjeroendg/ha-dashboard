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

## Built (4 December)

P3 as in round 3, right under the warnings and above Favorieten. Code: `src/config/car.ts` (name, photo, entities), `src/lib/car.ts` (what the card says), `src/components/CarCard.tsx`, `.car-card*` in `src/styles.css`. The photos are 760 px wide (about 35 kB each), built into the bundle.

- **Charging:** while `sensor.enyaq_charging_state` is "charging" (assumed; HA showed "Cable not connected" when it wasn't). Then "7,4 kW · vol om 06:40"; "vol morgen om …" after midnight; only the power when the time to full is unknown.
- **Time to full:** read as a duration in its unit (minutes when it has none), or as the moment itself when it's a timestamp.
- **No card** while HA doesn't know the battery.
- **Two photos** (owner): from the front while it isn't charging (`src/assets/enyaq.webp`), from the back while it charges (`src/assets/enyaq-rear.webp`, [`enyaq-rear.webp`](./enyaq-rear.webp) here). Same size and place.

As built (dev mode, charging):

![Built](./built.png)

## Round 3 (owner, 4 December): P3, above Favorieten

P3 chosen ("incredibly nice"), with three changes (owner):

- **The bar stays clear of the car:** short (108 px), on the left under the numbers.
- **No climate on the card, and no chip:** while charging, the status line itself says "7,4 kW · vol om 06:40", in green (owner: instead of "Aan het laden"). When the time to full is unknown, only the power.
- **Not charging: the mileage** (owner), "1.495 km gereden", instead of the cable's state ("Kabel los" read oddly). The range under the percentage says "293 km bereik", so the two kilometres aren't confused.
- **The glow under the car only while charging** (green). A blue one when it isn't charging was tried and dropped (owner: weird). The photo sits 16 px further right.
- **Above Favorieten:** right under the status band (and the warnings, when there are any), titled "Auto".

![P3](./p3.png) ([`p3.html`](./p3.html))

## Round 2 (owner, 4 December): with the car

The owner's photo of the Enyaq RS (grey, black wheels) has to be visible somewhere. It already has a transparent background and a soft shadow, so it sits on the dark cards as is: [`enyaq.webp`](./enyaq.webp) (cropped to the car, 1000 px wide, 56 kB).

![With the car](./photo.png) ([`photo.html`](./photo.html))

- **P1 · C1 with the car in it:** C1's card, the photo between the head and the bar, on a soft floor of light. While charging the floor and the bar turn green.
- **P2 · The car as the eye-catcher:** the car large, over the full width, on a lit floor; battery and range top left, name and status top right. While charging the floor glows green.
- **P3 · Compact, the car on the right:** the numbers left, the car right, cut off by the card's edge; a thin bar along the bottom. The chips go under the card.

The name becomes "Enyaq RS".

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
