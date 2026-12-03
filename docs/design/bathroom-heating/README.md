# Bathroom: heating

The bathroom heating on its room page, its batteries in "Alles in orde", and the boiler's programme in the status band on Thuis. Dark mode only.

> 🛠 **Built** (3 December) from the owner's spec, then adjusted: the radiator's − and + moved into a sheet, heating and the valve on the row's second line for now, and the boiler's flame coloured by its programme.
>
> Code: the badkamer in `src/config/rooms.ts`; `TemperatureStepper` (shared with the airco sheet), `RadiatorSheet.tsx` and `PinTile.tsx`, and `RadiatorRow` and `radiatorDetail` in `EntityControl.tsx`; `roomHeatingStatus` and `batteryItem` in `src/lib/rooms.ts`; the status line in `RoomView.tsx`; `BOILER` in `src/config/status.ts` and `boilerItem` in `src/lib/houseStatus.ts`.

As built (dev mode, mock values):

![The bathroom](./built.png) ![The radiator's sheet](./built-sheet.png) ![The status band](./built-band.png)

## Entities

| What | Entity | Verified against HA |
|---|---|---|
| Room temperature, humidity | `sensor.0xf044d3fffe4f87fe_temperature`, `…_humidity` | temperature given; humidity **not yet** |
| Thermometer battery | `sensor.0xf044d3fffe4f87fe_battery` | **not yet** |
| Radiator thermostat (Danfoss Ally) | `climate.0x881a14fffe672db5` | given |
| Valve opening (the pin) | `sensor.0x881a14fffe672db5_pi_heating_demand` | given (3 December) |
| Radiator thermostat battery | `sensor.0x881a14fffe672db5_battery` | **not yet** |
| Boiler (Viessmann) | `climate.vscotho1_200_11_heating` | given |

The build session had no access to the live entity list. An entity that doesn't exist simply isn't shown (no humidity, no battery row, …).

## 1. Temperature and humidity

The room header, like the other rooms: the wall thermometer's temperature large, "62% vochtigheid" under it. Not the thermostat's own `current_temperature`, which is measured next to the radiator.

## 2. The radiator: a row and a sheet

- **A row "Radiator"**, like the mower: the whole row opens its sheet (a chevron on the right; controls keep their own look, CLAUDE.md). A first version with − and + in the row itself was dropped: it looked weird (owner, 3 December).
- **The sheet:** "Radiator" next to the handle, the setpoint large with − and + (`TemperatureStepper`, the airco sheet's control, shared), and the row's second line under it. No modes.
- **0,5° per tap, 15–25°** (`setpoint` in the room config). Sent with `climate.set_temperature` 0,7 s after the last tap, so three quick taps make one call of +1,5°, like the airco.
- **Always the live setpoint:** when an automation changes it (21° in the morning, 17–18° later), the sheet and the row follow; only while you're tapping does the sheet show your own value.

### More body for the sheet (options, not chosen)

[`sheet-options.png`](./sheet-options.png) ([`sheet-options.html`](./sheet-options.html)):

- **R1 · Now and the boiler:** two tiles under the setpoint, the bathroom now (temperature, humidity) and the pin with a small bar, and an orange note while the boiler is on Eco or Nacht ("de badkamer warmt maar traag op").
- **R2 · Today as a line:** the bathroom's temperature today against the setpoint (dashed, with the automations' jumps), from HA's history; "nu 19,6°" on the line under the setpoint.
- **R3 · R2 with quick picks:** three fixed temperatures to pick in one tap (e.g. Nacht 17°, Dag 20°, Douche 22°).

The owner likes **R1, without the boiler note and without the temperature tile**: only how far the pin is open. Options for showing the pin itself, each at 0%, 34% and 100% (on a radiator valve the actuator pushes the pin in to close it: 0% is pushed in, 100% fully out): [`pin-options.png`](./pin-options.png) ([`pin-options.html`](./pin-options.html)).

- **P1 · The valve in cross-section:** upright, as the valve really sits; the pin comes down from the thermostat into the valve seat, and warm water (orange) flows through the gap, thicker the further it's open. At 0% the pin closes the seat (orange tip).
- **P2 · The pin sideways:** the pin slides out of its sleeve over a scale from dicht to open; the orange tip is the pin's end.
- **P3 · The opening from above:** the valve seat seen from above; the hole the water flows through grows with the pin.

**Chosen and built (3 December): P2**, the pin sideways, in a tile "Pin 64%" under the setpoint (R1 without the temperature and the boiler note); the line under the setpoint then says only "Verwarmt" or "In rust". The pin slides to each new value (600 ms; not with reduced motion). The sleeve became a pipe of flowing blue water, coming in from the left (owner, 3 December): closed, the rod fills the whole pipe; opening, it pulls out and the water takes its place, so 40% shows 40% water; fully open, the rod is just out of the pipe, its end touching the pipe's edge (the pipe is as long as the pin's travel). A drawing, not a chart (`PinTile.tsx`); no tile without the valve sensor.

## 3. Heating or idle, and the valve

**For now on the row's second line,** like a light's "Aan · 80%" (owner, 3 December): **"Verwarmt · 21° · pin 64%"** while `hvac_action` is `heating` (it was "Verwarmt naar 21°" until the owner dropped "verwarmt naar" everywhere), **"In rust · 21°"** otherwise ("pin", the valve's pin, was "klep" until the owner preferred "pin"); without the valve sensor (`setpoint.valveOpening`), without "pin". **In the sheet** only "Verwarmt" or "In rust": the setpoint is shown large there and the pin has its own tile. A final design comes later and should also cover the aircos, which can cool. The first options (A: a line with a flame, B: the icon lights up, C: a ring around the icon), none chosen: [`status-options.png`](./status-options.png) ([`status-options.html`](./status-options.html)).

## 4. No status line under the room name (removed, 3 December)

There is no heating line under the room name any more. "Aan het opwarmen" and "Op temperatuur" went first: the owner can see that for themselves. "Sensor offline" followed: it went off for a thermometer that worked fine, because HA only changes `last_updated` when a value changes, so a steady temperature and humidity looked silent. A thermometer that really drops out still shows "Offline sinds HH:MM" through its battery entry in Veiligheid.

## 5. Batteries in "Alles in orde"

The thermometer's and the radiator thermostat's batteries are in the bathroom's safety list, like the smoke detectors elsewhere: "Ok", or "Batterij 17%" in orange under 20% (red under 10%), which turns the line into "1 vraagt aandacht". A battery is recognised by its `device_class: battery`. Since 3 December every device in Veiligheid shows its signals as chips ([room-safety](../room-safety/README.md)): here the battery and "Online".

![The safety sheet](./built-safety.png)

## 6. The boiler instead of Cara

**Removed from the band again (3 December):** the programme is now on the Warmte page ([vicare](../vicare/README.md)). What follows is how it was. "Cara is aan het drinken" is gone. In its place, first in the band: a flame and **"Ketel Home / Eco / Sleep / Comfort"**, from `preset_mode` (home, eco, sleep, comfort). The flame's colour follows the programme (the owner's choice): Eco **green** `#6bab3e`, Comfort the **primary colour** (the accent), Sleep **dark purple** `#6b4fb8`, Home orange `#e8913a`. A programme that isn't listed shows as HA names it, with the orange flame. Without the boiler, nothing.
