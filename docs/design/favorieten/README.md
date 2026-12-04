# Favorieten on Thuis

"Snel" becomes **Favorieten** (owner, 4 December): bigger tiles, more colour, and more favourites go **down**, not sideways in pages. Everything else of Snel stays: the same config (an entity like a room's control, or a sheet with several), a tap does the control's main thing (scene, script, light, switch), a sheet favourite opens its sheet with the room controls. Dark mode only. Replaces [snel-dock](../snel-dock/README.md).

## Chosen: G3, the glow in the corner (owner, 4 December)

**A colour light sets the tile's colour:** while a favourite is a light that's on in a colour (`rgb_color`, e.g. an RGB led), the tile and its glow take that colour instead of the configured one. Only real colours (owner): a white light (warm to cool) keeps the configured colour, as does a light that's off.

### Rules per kind of entity (proposal, 4 December)

| Kind | A tap | On (brighter, glow) | State line (proposal) |
|---|---|---|---|
| Scene, script, button | Runs it: spinner, then a check | Never | When it last ran: "Om 21:12", "Gisteren" |
| Light, only on/off | Switches it | While on | "Aan" / "Uit" |
| Light with more (brightness, colour, white tone) | Opens the light sheet | While on | "Aan · 80%" / "Uit" |
| Switch, input boolean, fan | Switches it | While on | "Aan" / "Uit" |
| Cover | Opens a sheet with its control | Never | "Open" / "Dicht" / "60% open" |
| Airco, thermostat | Opens its sheet | While on | "Verwarmen · 21°" / "Uit" |
| Lock | Opens a sheet with its control | Never | "Op slot" / "Open" |
| Media player | Opens a sheet with its control | While playing | What's playing, or "Uit" |
| Anything else | Opens a sheet with its control | Never | HA's state |
| A sheet with several | Opens the sheet | While any of them is on | A count: "2 van 4 open", "Alles dicht", "1 aan" |
| Unavailable | Nothing; dimmed | – | "Offline" |

**The state line can come from another entity** (`state: Entity.…` in the config), shown as that entity's state: e.g. Garagedeur (a script) shows the garage door's "Open" / "Dicht", a favourite can show a temperature.

## Round 2 (owner): F3, without "Aan", with more depth

F3 chosen, without the "Aan" label (on = brighter, the icon filled white). Six ways to make the tiles less flat:

![Tiles](./tiles.png) ([`tiles.html`](./tiles.html))

- **G1 · Sheen and a coloured shadow:** a soft light along the top, a thin light/dark edge, and a shadow in the tile's own colour: it seems to float. On: the shadow glows.
- **G2 · Large icon as a watermark:** the icon again, very large and faint, tilted in the bottom-right corner.
- **G3 · Glow in the corner:** a darker tile with a coloured light top-right, like a lamp. On: bigger and brighter.
- **G4 · Two tones, raised:** light top-left and shadow bottom-right in its colour, with an edge below: it reads as a button. On: fully coloured.
- **G5 · Glass over colour:** a frosted tile with a blurred coloured light behind it, bottom-left. On: the light gets stronger.
- **G6 · G1 + G2.**

## Round 1

![Options](./options.png) ([`options.html`](./options.html))

- **F1 · Two columns, tinted:** each favourite its own colour; the tile lightly tinted, the icon in a coloured square, the name and what it is below it ("Scène", "Aan", "4 screens"). On: the icon square fully coloured.
- **F2 · Three columns, square:** a large icon in a coloured square, the name under it. On: the whole tile tinted and outlined in its colour.
- **F3 · Two columns, full colour:** cards in their colour (a gradient), white icon and name, like Shortcuts on iOS. On: brighter, with "Aan".
- **F4 · Four columns, app icons:** coloured icons like a home screen, names under them, together in one card. Off: softly tinted; on: fully coloured.

In all of them a sheet favourite shows "›" (CLAUDE.md: what opens more shows "›"), instead of Snel's orange ring.

## New in the config

- `color` per favourite (the palette in the mockups is an example: purple, blue, amber, orange, teal, rose, indigo).
- No pages or dots: they wrap into rows.

"Lichten uit" and "Film" in the mockups are examples, to show more than one row; the first five are the current Snel config.
