# Room safety: "Veiligheid" line and sheet

One quiet line under the room name that sums up the room's doors and smoke detectors; tapping it opens a "Veiligheid" sheet with one row per device. Dark mode only. Replaces `docs/design/room-openings`.

> ✅ **Approved and built.** Don't change proportions or behaviour without asking first.
>
> Code: `safety` on a room in `src/config/rooms.ts`, `roomSafety` in `src/lib/rooms.ts`, the line in `RoomView.tsx`, the sheet in `SafetySheet.tsx`, styles under `room-safety` / `safety-*` in `src/styles.css`.

![Design](./mockup.png)

Source: [`mockup.html`](./mockup.html). As built (dev mode, mock data):

![Built](./built.png)

## Line under the room name

- Always a count, never a device name: **"Alles in orde"**, **"1 vraagt aandacht"**, **"3 vragen aandacht"**, followed by a small "›".
- A 6px dot in the worst colour: red (`#e5534b`) if anything is red, orange (`#e8913a`) if only orange, otherwise green (`#199e70`). Text is muted when all is fine, regular text colour otherwise.
- The same line for every room, also with only one device. Tapping it opens the sheet (selection haptic).

## Sheet

- Slides up from the bottom over a dimmed page. Title "Veiligheid", subtitle "• <Room> · <summary>".
- With problems: an **AANDACHT** group first (red before orange), then **IN ORDE** (left out when empty). All fine: one list in config order.
- Each row: icon, name, state on the right. No subtitles or explanations. Problem states get their colour and a dot.
- Close by swiping the handle down or tapping beside the sheet. Display only: nothing in the sheet is tappable.

## Devices

Told apart by the entity's `device_class` (Developer tools → States). Other device classes, missing and unavailable entities are left out; with none left, there is no line.

| `device_class` | In orde | Aandacht |
|---|---|---|
| `door` | Dicht | Open (red) |
| `smoke` | Ok | Rook (red) |
| `smoke` + `battery` under 15% | | Batterij 14% (orange) |
| `smoke` + `battery` under 10% | | Batterij 9% (red) |
| `battery` (a battery on its own, e.g. a thermometer's) | Ok | Batterij 17% (orange under 20%), Batterij 9% (red under 10%) |

Smoke beats the battery. `battery` is optional: a sensor with the percentage.

## Config

```ts
safety: [
  { entity: 'binary_sensor.0x001788011004451e_contact', name: 'Voordeur' },
  { entity: 'binary_sensor.0x0015bc003106406b_smoke', name: 'Rookmelder', battery: 'sensor.0x0015bc003106406b_battery' }
],
```

## Not chosen

- Naming the device in the line ("Achterdeur open"): always count instead.
- Grouping doors and windows into one row: a room usually has only 1–2.
- Subtitles in rows ("Open sinds 14:02", "Vervang de batterij", "Batterij 100%").
- Locks and windows: left out for now.

## Next: one row per device, with all its signals (options, not chosen)

A door or window sensor can be open, low on battery, offline and tampered with at once. Options for showing them together, per device (3 December): [`devices-options.png`](./devices-options.png) ([`devices-options.html`](./devices-options.html)).

- **G1 · Labels on the right:** a label per signal that needs attention ("Open", "18%" with a battery, "Offline", "Gesaboteerd"); a device in order shows one grey word.
- **G2 · A second line:** the worst in one word on the right; all signals under the name ("Open · batterij 18%"), what needs attention in colour.
- **G3 · Icons per signal:** a fixed row of icons per device (open, battery, tamper), grey when fine, red or orange when not; the worst in one word under the name.

The owner leans to **G1**. When a device's chips don't fit next to its name (W1–W3, [`devices-overflow.png`](./devices-overflow.png), [`devices-overflow.html`](./devices-overflow.html)):

- **W1 · A second line:** all chips move to a line under the name, lined up with it; that row gets taller.
- **W2 · The worst, then "+1":** as many as fit, red before orange, the rest as "+1".
- **W3 · Icons only:** the chips drop their word and keep their icon; numbers like 8% stay.

**Chosen (3 December): G1, with the chips always on a second line** under the name, lined up with it, also for a single chip. **Every device shows all its signals** (the owner's choice): what's fine as a grey chip ("Dicht", the battery "86%", "Niet gesaboteerd"; a smoke detector "Geen rook" and its battery), what needs attention in red or orange. An offline device shows only "Offline sinds 14:02", since its other signals are unknown then: [`devices-mockup.png`](./devices-mockup.png) ([`devices-mockup.html`](./devices-mockup.html)). **Built** (3 December), with an **"Online"** chip as the counterpart of "Offline" (the owner's question):

![Built: Living, Garage, Badkamer](./built-devices.png)

- **A device** is one entry in a room's `safety`: its `entity` (a door or window contact, a smoke detector, or a battery on its own), with optional `battery` and `tamper` entities.
- **Its chips, in this order:** open or closed ("Open" red, "Dicht" grey; a smoke detector "Rook" red or "Geen rook"), the battery ("74%", orange under 20%, red under 10%, for all devices now; smoke detectors were orange under 15% before), tampered with or not ("Gesaboteerd" red, "Niet gesaboteerd"), and "Online".
- **Offline:** when its `entity` is unavailable, only "Offline sinds 14:18" (red; with the day when it wasn't today), since the rest is unknown then. Before, an unavailable device was silently left out, so "Alles in orde" stayed green.
- **Counting:** a device that needs attention for any signal counts once in "2 vragen aandacht".
- **Not checked:** the Living contacts' battery and tamper entities follow Zigbee2MQTT's naming (`sensor.<ieee>_battery`, `binary_sensor.<ieee>_tamper`) and weren't checked against HA; a missing one simply has no chip.
