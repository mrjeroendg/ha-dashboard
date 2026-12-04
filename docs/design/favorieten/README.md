# Favorieten on Thuis

"Snel" becomes **Favorieten** (owner, 4 December): bigger tiles, more colour, and more favourites go **down**, not sideways in pages. Everything else of Snel stays: the same config (an entity like a room's control, or a sheet with several), a tap does the control's main thing (scene, script, light, switch), a sheet favourite opens its sheet with the room controls. Dark mode only. Replaces [snel-dock](../snel-dock/README.md).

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
