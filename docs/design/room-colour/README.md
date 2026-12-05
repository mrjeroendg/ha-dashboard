# Rooms in colour

The room pages and their controls in the material of Thuis (the Favorieten tiles, the status tiles): colour per kind, glow, grain, a slight lift. Shown with Marielou: light, airco, radiator and roller shutter.

![options](options.png)

The header is like Thuis in every option: the room's name in the sans-serif, then status tiles for temperature, humidity and safety. Safety reads "Oké", or "2 / vragen aandacht" in red, and opens the safety sheet as the line does now.

Each kind of control gets its own colour: light amber, airco blue, radiator warm orange, roller shutter teal. A colour light that's on would use its own colour, as in Favorieten.

- **C1 · Rows in colour:** the same rows as now, each its own small tile in its colour. When on, the colour is stronger with a glow, and the switch takes the colour too. Inline controls (cover buttons, Start, Stream) stay in the row.
- **C2 · Tiles like Favorieten:** every control is a Favorieten tile with the same behaviour (the icon switches, the tile opens the sheet). Thuis and the rooms speak one language.
- **C3 · Mixed:** lights and aircos as tiles. What you control straight away (radiator setpoint, roller shutter) is a wide tile with its buttons on it, so it needs no sheet.
- **Sheets:** they get their kind's colour. In the radiator sheet that's orange buttons, a warm glow on the setpoint, and the valve bar in the same colour.

## Recommendation

**C1.** It works for every kind of control the rooms have:
- Living's lights with tabs;
- the camera with its picture in Garage;
- the scripts with Start;
- the covers with their buttons.

It brings the colour without changing how anything works. C2 is the most consistent with Thuis, but a room with many lights becomes a long wall of tiles, and the camera and the cover buttons don't fit in a tile.

## Round 2 · C2, with the controls on the tile

Chosen: **C2**. Having to open a tile to control a cover is a step too many, so tiles you control straight away carry their buttons.

![tiles with controls](tiles-with-controls.png)

- **T1 · Buttons on the tile:** the tile keeps its size. Name and state sit next to the icon; the buttons go where the state line was: ↑ ■ ↓ for a cover, − 21° + for a radiator.
- **T2 · Wide with buttons:** covers and radiators span the full width, with the buttons on the right. The buttons are bigger, but these tiles take a row of their own.
- **T1 in Living:** a busier room, with four lights, two screens, a roller shutter and the TV, all in one grid.

When built: a cover tile that has nothing more to show doesn't open anything (no hidden tap). The radiator tile still opens its sheet for the valve opening, so it gets "›".

Recommendation: **T1**. Every tile stays the same size, the grid stays even, and the buttons are still big enough to tap (about 46 × 32).

## Rules per type (T1, proposed)

Chosen: **T1**, with the room header as it is now (serif name, temperature on the right, safety line). Controls appear in the order of `src/config/rooms.ts` and fill two columns. A `color` on an entity overrides its colour, as in Favorieten.

| Type | Colour | Tap the tile | Tap the icon | On the tile |
|---|---|---|---|---|
| Light, on/off only (or `simple`) | amber | switches it | (same) | "Aan" / "Uit" |
| Light with brightness, colour or members | amber; its own colour when on in a colour | opens the light sheet, "›" | switches it | "Aan · 40% · 2700 K" |
| Airco (climate without `setpoint`) | blue; orange while heating | opens the airco sheet, "›" | switches it | the target, "21°" ("Uit" when off) |
| Radiator (climate with `setpoint`) | warm orange, moving while heating | opens the radiator sheet, "›" | (opens the sheet) | the target, "21°" (no buttons on the tile) |
| Cover (roller shutter, screen, Velux) | teal; screens orange | nothing | nothing | ↑ ⏸ ↓ ★: open, pause, close, and the "my" position (`myPosition`, all covers have one); without one, only ↑ ⏸ ↓ |
| Scene, script, button | blue | runs it, the tile flashes | (same) | "Script" / "Scène" |
| Lawn mower | green | opens her sheet, "›" | (same) | her status line |
| Camera | none | opens the live sheet | — | spans two columns at double height, the still image as its background |
| Unavailable | dimmed | nothing | nothing | "Niet beschikbaar" |
| Any other kind (switch, media player, lock, sensor…) | dimmed | nothing | nothing | "Niet ondersteund", as in Favorieten |

No room has a switch, fan, media player, lock or read-only sensor, so those get no tile of their own for now.

![per type](per-type.png)

Living's tabs (Verlichting, Screens) stay. Its "Snel" cards ("Alles open") become run tiles.

## Round 3 · Polishing the buttons

![buttons](buttons.png)

- **P1 · Glass:** each button is a small glass tile. It has a light top edge and a soft shadow, and the tile's colour shows through. A pressed button sinks in, and the star takes the tile's colour.
- **P2 · One bar:** the buttons form one recessed bar with thin dividers, like an iOS segmented control. The pressed button lifts out of the bar.
- **P3 · Round:** round buttons. The pressed one turns white with a glow, and the star sits on the tile's colour.

Recommendation: **P2**. It's the calmest: one shape instead of four boxes, and it reads as a single control. It works for the radiator's − 21° + as well.

Chosen: **P2**.

## Round 4 · Movement while heating or cooling

`heating.html` shows the movement in a browser; `heating.mp4` is a recording of it.

![heating](heating.png)

The tile's background only moves while the climate entity's `hvac_action` says it's really working. Danfoss Ally and the aircos both report it.

- **`heating`** (radiator or airco): a warm glow rises slowly and breathes, with a faint shimmer moving up through the tile.
- **`cooling`** (airco): a cool glow sinks slowly, with the shimmer moving down.
- **On, but neither** (`fan`, `drying`, or idle at the setpoint while the airco is on): the glow drifts slowly from side to side.
- **`idle` radiator or airco off:** no movement.

The airco's colour follows what it does: blue for cooling, orange for heating. With "reduce motion" on the phone, nothing moves.

The text on climate tiles only gives the target temperature; colour and movement show what the device is doing.
- **Airco:** "21°", or "Uit" when off.
- **Radiator:** a normal tile with "›" and the target ("21°"); the − and + are in its sheet. No "Verwarmt" or "In rust".

## All rooms

Every room from `src/config/rooms.ts` with all its controls, with the header as it is now. `all-rooms.html` moves (Slaapkamer's airco cooling, Marielou's radiator heating).

![all rooms](all-rooms.png)

- **Living:** the Verlichting and Screens tabs stay. "Alles open" and "Alles dicht" become run tiles above the three screens.
- **Garage** and **Tuin:** the cameras are full width at double height, under the tiles.
- Everywhere else, two tiles per row in the config's order.

## Round 5: colour on the current rows (subtle)

The tiles (T1 and all-rooms) stay an idea for now. This round keeps the
room page exactly as built: the same row group, rows, switches, cover strip,
Start pill and camera rows. Only colour and motion are added, and kept quiet.

![Subtle rows](subtle-rows.png) · [HTML](subtle-rows.html) · [motion](subtle-rows.mp4)

| What | Off | On |
|---|---|---|
| Icon tile | 13% tint of the type colour, icon in the colour | the colour (soft gradient and shadow), white icon |
| Switch | unchanged | the type colour instead of the accent |
| Row | unchanged | a faint glow (20%) behind the icon |
| Cover strip | unchanged; the star in the type colour | a pressed button tints toward the type colour |
| Start pill | light tint of blue | |
| Camera row | unchanged (neutral icon) | |

Colours: lights amber `#e8a33a` (a colour light keeps its own colour),
roller shutters / Velux teal `#3fae9c`, screens the accent `#d97757`,
airco blue `#5aa9e6` (cooling, fan, dry) or orange `#e8763a` (heating),
radiator orange `#e8763a`, scripts blue `#4c9be8`, mower green `#6bab3e`.

Motion, by `hvac_action` (radiator) or the airco's mode, off with
`prefers-reduced-motion`:

- **Heating:** the glow behind the icon rises and breathes, and a shimmer
  runs up the icon tile.
- **Cooling:** the glow sinks, and the shimmer runs down.
- **Running** (airco fan or dry, mower mowing): the glow drifts side to side.
- **Idle or off:** still.

The Snel cards take the same faint tint for their icon.
