# Thuis · top of the page

Everything above "Auto" on Thuis: the presence line, the greeting, the status band ("Nu") and the attention warnings. They're still in the first, flat style: a plain band and a brown slab. That doesn't match the Favorieten tiles or the car card below them, which have a colour glow, grain and a slight raised shadow.

![options](options.png)

## Options

- **Nu**: the current version, for comparison.
- **H1 · Same layout, new material**: presence and greeting stay as they are. The status band gets the tile surface (grain, raised edge) and a "›". The warning becomes a tile in its level's colour with a glow orb. With more than one warning, the next one peeks out underneath, and the "+N" stays.
- **H2 · Status as small tiles**:
  - a sans-serif greeting;
  - the two people as chips with an avatar (orange = home);
  - status as small tiles in their own colour (lights, doors, birthdays, commute) that you swipe sideways; every tile opens "Nu".
- **H3 · One greeting card**: presence, greeting and status together in a single card. Its glow follows the time of day: orange in the afternoon, purple in the evening, blue at night. Tapping the card opens "Nu", and the warning tile sits below it.
- **H4 · Calm**:
  - a smaller serif greeting;
  - presence as one plain line ("Jeroen thuis · Eline · 12 km");
  - status as coloured chips that wrap onto a second line, with "›" on the last chip.

The warning tile is the same in all four options, so it can be combined with any of them.

## Recommendation

**H1**, possibly with H4's chips. It's the smallest change: the same information in the same place, now in the material of the tiles below it. H3 is the most striking, but it's one big card on top of the car card and the tiles, which makes the page heavy. H2 brings in a fourth kind of tile.

## Round 2 · H2 with the warnings as the first tile

Chosen: **H2**. The warning banners go away and become the first status tile.

![warnings](warnings.png)

- **M1 · Three warnings**: the first tile shows how many warnings there are ("3 meldingen"). It takes the colour of the most urgent one: red for high, pink for babysit, purple for catsit, orange for low (updates). Tapping it opens the list.
- **M2 · One warning**: the same tile, still showing a number, so it keeps its size.
- **M3 · No warnings**: the tile disappears and the next tile moves up. There's no empty or "all OK" tile.
- **M4 · The list**: a bottom sheet "Meldingen", newest first, grouped by Vandaag / Gisteren / Eerder:
  - each row shows the time today, or the date for older days;
  - each row has its level's colour;
  - a warning with its own sheet (babysit, catsit) gets "›" after its title, and tapping it opens that sheet.

The people pills sit above the greeting, in a smaller size, each as wide as its content: only the name, with a small dot and the distance after it when away ("Eline · 12 km"). The orange initial means home.

Order: the three conditional tiles first, then the ones that always show:

1. Commute ("24 min / naar huis"): only for Jeroen, Tue/Wed 16:00–18:00 while at Banqup
2. Birthdays ("2 / jarigen", or "Jan / is jarig"): only on a birthday
3. Warnings ("3 / meldingen"): only when there's a warning; opens the warnings list
4. Lights ("1 / licht aan")
5. Aircos ("1 / airco aan"), "0 / airco's aan" included (since the build)
6. Open doors ("0 / deuren open")

Everything except the warnings tile opens "Nu".

The doors tile counts what's open ("0 deuren open"): every entry under `openings` in `src/config/status.ts`, so the sliding windows and the garage door too.

The status tiles are low: no icon row, just the value with "›" after it and the label. The icon sits large and faint in the background, cut off by the tile's right edge, in the tile's colour (white on the warnings tile).

The date is the entity's `last_changed`, which is already used as `since` for sorting. HA resets it on a restart, so after a restart every warning shows the restart time.

## Round 3 · Overflow

Many days have more status tiles than fit next to each other, so the swipe row from round 2 often hides tiles (the doors first, being last).

![overflow](overflow.png)

- **O1 · Grid of three**: wraps to a second row. Everything stays visible and every tile is the same size; with 4 or 5 tiles there's a gap, as in Favorieten.
- **O2 · Swipe with a half tile**: always 3.4 tiles wide, so the half tile shows there's more, with dots below. It stays one row, but on busy days the doors are off screen.
- **O3 · Compact grid**: like O1, with lower tiles (smaller text) so two rows take hardly more room than one normal row.
- **O4 · House folded**:
  - the tiles that come and go (commute, birthdays, warnings) stay tiles;
  - lights, aircos and open doors become one wide "house" strip under them ("1 licht aan · 1 airco aan · 0 deuren open ›", opening "Nu");
  - never more than two rows, and the doors are always in view;
  - on a quiet day, it's only the strip.

Recommendation: **O4**.

## Built

Round 2 as designed (the swipe row, not an option from round 3), with lights, aircos and open doors after the three conditional tiles.

![built](built.png) ![built: Meldingen](built-meldingen.png)

- `src/components/Header.tsx`: the people pills, the greeting and the status tiles; it holds the "Nu" and "Meldingen" sheets.
- `src/components/StatusTiles.tsx`: the swipe row.
- `src/lib/houseStatus.ts`: `houseStatusTiles` for the tiles' order and content.
- `src/components/WarningsSheet.tsx`: "Meldingen", grouped by day. A warning with its own sheet opens that sheet in place of the list.
- Removed: the status band (`StatusTicker`), the warning banners and stack (`Attention`, `useWarningStack`) and their CSS.
- A warning without a `detail` has no second line any more. "Sinds 14:02" only repeated the time on the right of the row.
