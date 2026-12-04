# Favorieten on Thuis

"Snel" becomes **Favorieten** (owner, 4 December): bigger tiles, more colour, and more favourites go **down**, not sideways in pages. Everything else of Snel stays: the same config (an entity like a room's control, or a sheet with several), a tap does the control's main thing (scene, script, light, switch), a sheet favourite opens its sheet with the room controls. Dark mode only. Replaces [snel-dock](../snel-dock/README.md).

## Built (4 December)

G3 with D5. Code: `src/config/favorites.ts` (the favourites, each with its `color` and optional `state`), `src/components/Favorites.tsx`, `.favorite-*` in `src/styles.css`. Snel is gone: `QuickActions`, `src/config/shortcuts.ts` and the `.snel-*` styles were removed. (The small "Snel" cards in a room tab, e.g. Living's "Alles open", are a different feature and stay; their `Shortcut` type moved to `src/config/rooms.ts`.)

**A light with more and an airco (owner, 4 December):** the icon square switches it on and off, the rest of the tile opens its sheet (an off light is turned on first, as in a room). Without a sheet, the whole tile does one thing. (A switch top right in the sheet was tried and dropped: it looked odd.) A single light without `members` gets no pills in the light sheet: one pill with its own name has nothing to choose. **Later the same day (owner):** Slapen is "Marielou's slapengaan", Centris is "Overloop" with a Hue Centris icon (`centris`: a ceiling plate with three angled spots), and 14 px between the tiles. A long name without a state line wraps to two lines. As built (dev mode):

![Built](./built.png)

## Chosen: G3, the glow in the corner (owner, 4 December)

**A colour light sets the tile's colour:** while a favourite is a light that's on in a colour (`rgb_color`, e.g. an RGB led), the tile and its glow take that colour instead of the configured one. Only real colours (owner): a white light (warm to cool) keeps the configured colour, as does a light that's off.

### Rules per kind of entity (owner, 4 December)

| Kind | A tap | On (brighter, glow) | State line |
|---|---|---|---|
| Scene, script, button | Runs it: spinner, then a check | Never | Empty |
| Light, only on/off | Switches it | While on | As on its control in a room: "Aan" / "Uit" |
| Light with more (brightness, colour, white tone) | Opens the light sheet | While on | As on its control in a room: "Aan · 80% · 2700 K" / "Uit" |
| Switch, input boolean, fan | Switches it | While on | As on its control in a room: "Aan" / "Uit" |
| Cover | Opens a sheet with its control | Never | As on its control in a room: "Open · 60%" / "Dicht", and empty for a cover that doesn't report its state (RTS) |
| Airco, thermostat | Opens its sheet | While on | As on its control in a room |
| A sheet with several | Opens the sheet | While any of them is on | Empty |
| Unavailable | Nothing; dimmed | – | "Offline" |
| Any other kind (lock, media player, …) | Nothing | – | "Niet ondersteund", so it's clear something has to be built for it |

**The state line from another entity** (`state: Entity.…` in the config) replaces the line above, as that entity's state. Only where it helps: Garagedeur (a script) shows the garage door's state (`Entity.GARAGE_DOOR_STATE`), "Open" / "Dicht".

While on, the icon square is filled with the tile's colour and the icon is white (owner: the white square was too bright).

![G3 with the state line](./g3.png) ([`g3.html`](./g3.html)); Ledstrip and Voordeur are examples.

### The current favourites

- **Slapen:** a scene; no state line.
- **Garagedeur:** the script; the state line from the garage door, "Open" / "Dicht".
- **Centris:** a light; "Aan · 80% · 2700 K", like its control in a room.
- **Screens, Covers:** sheets; no state line (they don't report back anyway).

## Round 5 (owner, 4 December): D2 + a subtler D3

![Depth 2](./depth-2.png) ([`depth-2.html`](./depth-2.html))

**Chosen (owner, 4 December): D5.**

**D5 · Grain + subtly raised:** D2's grain, and D3 toned down so its shadow stays inside the 10 px gap and never reaches the tile below (`0 4px 6px -3px`, on: `0 5px 8px -4px` in the tile's colour, plus a 1 px dark line under the tile). The darker bottom inside is lighter too (16% instead of 22%). Last round's D3 is next to it for comparison.

## Round 4 (owner, 4 December): more depth

G3 looked good but missed something. Four ways to give the tiles more depth, on top of G3:

![Depth](./depth.png) ([`depth.html`](./depth.html))

- **D1 · Lit edge:** the border catches the glow's light: bright top-right, fading out bottom-left, with a thin highlight along the top. The icon square gets a light rim.
- **D2 · Grain:** a fine noise over the colour, like printed paper or a photo: less digital, more material (subtle; best seen up close on the phone).
- **D3 · Raised:** a shadow under the tile and a darker inside edge at the bottom: the tile sits on the page. On: the shadow takes the tile's colour, as if it glows on the page.
- **D4 · All together:** D1, D2 and D3.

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

In all of them a sheet favourite shows "›" (CLAUDE.md: what opens more shows "›"), instead of Snel's orange ring. **Everything a tap opens gets "›"** (owner, 4 December): a sheet favourite, a light with more than on/off, a cover, an airco.

## New in the config

- `color` per favourite (the palette in the mockups is an example: purple, blue, amber, orange, teal, rose, indigo).
- No pages or dots: they wrap into rows.

"Lichten uit" and "Film" in the mockups are examples, to show more than one row; the first five are the current Snel config.
