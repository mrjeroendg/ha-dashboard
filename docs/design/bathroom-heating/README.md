# Bathroom: heating

The bathroom heating on its room page, its batteries in "Alles in orde", and the boiler's programme in the status band on Thuis. Dark mode only.

> 🛠 **Parts 1, 2, 4, 5 and 6 built** (3 December) from the owner's spec. **Part 3 (is it heating, how far is the valve open) is a design waiting for a choice:** [`status-options.png`](./status-options.png) ([`status-options.html`](./status-options.html)).
>
> Code: the badkamer in `src/config/rooms.ts`; `TemperatureStepper` (shared with the airco sheet) and `RadiatorRow` in `EntityControl.tsx`; `roomHeatingStatus` and `batteryItem` in `src/lib/rooms.ts`; the status line in `RoomView.tsx`; `BOILER` in `src/config/status.ts` and `boilerItem` in `src/lib/houseStatus.ts`.

As built (dev mode, mock values):

![The bathroom](./built.png) ![The status band](./built-band.png)

## Entities

| What | Entity | Verified against HA |
|---|---|---|
| Room temperature, humidity | `sensor.0xf044d3fffe4f87fe_temperature`, `…_humidity` | temperature given; humidity **not yet** |
| Thermometer battery | `sensor.0xf044d3fffe4f87fe_battery` | **not yet** |
| Radiator thermostat (Danfoss Ally) | `climate.0x881a14fffe672db5` | given |
| Valve opening (for part 3) | `sensor.0x881a14fffe672db5_pi_heating_demand` | **not yet** |
| Radiator thermostat battery | `sensor.0x881a14fffe672db5_battery` | **not yet** |
| Boiler (Viessmann) | `climate.vscotho1_200_11_heating` | given |

The build session had no access to the live entity list. An entity that doesn't exist simply isn't shown (no humidity, no battery row, …).

## 1. Temperature and humidity

The room header, like the other rooms: the wall thermometer's temperature large, "62% vochtigheid" under it. Not the thermostat's own `current_temperature`, which is measured next to the radiator.

## 2. The radiator's − and +

- **A row "Radiator"** with − setpoint + on its right, the airco sheet's control made compact (`TemperatureStepper`, shared). No modes, no sheet.
- **0,5° per tap, 15–25°** (`setpoint` in the room config). Sent with `climate.set_temperature` 0,7 s after the last tap, so three quick taps make one call of +1,5°, like the airco.
- **Always the live setpoint:** when an automation changes it (21° in the morning, 17–18° later), the row follows; only while you're tapping does it show your own value.
- No second line yet: that's part 3.

## 3. Heating or idle, and the valve (design, not built)

Three options, each heating and idle, in [`status-options.png`](./status-options.png):

- **A · A second line:** "Verwarmt · 64%" with a small flame, or "In rust".
- **B · The icon lights up:** like a light that's on, the tile turns orange (a flame) while heating, with "Klep 64% open"; idle: the normal tile and "In rust".
- **C · A ring around the icon:** a thin ring shows the valve opening, orange with a flame while heating, grey idle; "Verwarmt · 64%" under the name.

From `hvac_action` (`heating` / `idle`) and the valve sensor (%).

## 4. The status line

Under the room name, under "Alles in orde", the safety line's look (a dot and a word), but not a button:

1. **Sensor offline** (red dot): the thermometer is unavailable, or has sent nothing for over 30 minutes. "Sent nothing" is the newest `last_updated` of its temperature and humidity: HA only updates it when a value changes, so a temperature alone that stays the same could look offline; the humidity changes more often.
2. **Aan het opwarmen** (orange dot, the accent): more than 0,5° below the radiator's setpoint.
3. **Op temperatuur** (green dot): otherwise.

It's checked again every minute.

## 5. Batteries in "Alles in orde"

The thermometer's and the radiator thermostat's batteries are in the bathroom's safety list, like the smoke detectors elsewhere: "Ok", or "Batterij 17%" in orange under 20% (red under 10%), which turns the line into "1 vraagt aandacht". A battery is recognised by its `device_class: battery` ([room-safety](../room-safety/README.md)).

![The safety sheet](./built-safety.png)

## 6. The boiler instead of Cara

"Cara is aan het drinken" is gone. In its place, first in the band: a flame and **"Ketel Normaal / Eco / Nacht / Comfort"**, from `preset_mode` (home, eco, sleep, comfort). A programme that isn't listed shows as HA names it. Without the boiler, nothing.
