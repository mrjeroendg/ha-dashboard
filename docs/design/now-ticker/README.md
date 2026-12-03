# Now ticker: the status band and "Nu"

The status line on Thuis becomes a band you swipe sideways: who's home, the travel time home, what's on, and the boiler's programme ("Ketel Eco"; it was "Cara is aan het drinken" until 3 December). Tapping it opens "Nu", the sheet that was "Wat staat aan". Dark mode only. Changes [whats-on](../whats-on/README.md) and [commute](../commute/README.md).

> ✅ **Approved (option B2, swiped with track D3) and built.** Don't change proportions or behaviour without asking first.
>
> Code: `StatusTicker` in `src/components/`, shown by `Header`; the items from `houseStatusItems()` in `src/lib/houseStatus.ts`; the boiler in `BOILER` in `src/config/status.ts` (docs/design/bathroom-heating); the sheet in `WhatIsOnSheet`.

![Design](./mockup.png)

Source: [`options.html`](./options.html) (B1 and B2; B2 was chosen). The sheet:

![Nu](./sheet.png)

As built (dev mode, mock data):

![Built](./built.png)

## The band

- **The status pill's place and shape** (46px, the same surface, border and corners), without the dot and the chevron. The band has the whole width.
- **You swipe it yourself.** It doesn't move on its own (an earlier version scrolled automatically; swiping makes it easier to get to what you want to see). The browser does the moving, including iOS's coasting and bouncing; it stops where you let go, without snapping to an item.
- **A small track at the bottom centre** (D3) shows there's more and how far you've swiped:
  - 44px wide, 2px high, 5px from the bottom of the pill; a 16px light piece moves from its left end (the start) to its right end (the end), in proportion to how far you've swiped;
  - it follows the coasting; while iOS bounces past an end, the piece stays on that end;
  - always the same brightness; not draggable or tappable (a tap opens "Nu", like anywhere on the pill);
  - **only when there's more than fits:** when everything fits, there's no track.
- **New items** keep the band where it is; if it gets shorter than where you are, it ends up at the new end. Back on Thuis it starts at the beginning.

The four ways to show it scrolls, and D1–D3: [`swipe-options.html`](./swipe-options.html) / [`swipe-options.png`](./swipe-options.png). Built (start, after a swipe, the end):

![Swiping](./swipe-built.png)

- **Items, in this order:**
  1. ~~who's home~~ moved out of the band 3 December: "Iedereen thuis", "Jeroen thuis", "Niemand thuis" moved above the greeting, where the date was; the date is gone (owner). There it's an icon and a name per person, no sentence, nothing greyed out: both icons in the primary colour: home, a house; away, a map pin, followed by how far away they are from the proximity integration (`sensor.homeproximity_<name>_distance`): "12 km", "4,5 km" below 10 km, "800 m" below a kilometre (owner, 3 December). ![Who's home](./presence-built.png)
  2. today's birthdays, with a pink cake (`#ec8fb5`): "Jan is jarig", or "2 jarigen vandaag" for more (see [Birthdays](#birthdays));
  3. the travel time home on Jeroen's office days, with a car: "34 min naar huis" (same conditions as [commute](../commute/README.md));
  4. lights, aircos, doors and windows, as the status line had them;
  5. ~~what's happening now: "Cara is aan het drinken"~~ removed 3 December; the boiler's programme ("Ketel Eco", a flame in orange) now leads the band ([bathroom-heating](../bathroom-heating/README.md)).
- **Nothing bold.** Who's home, the travel time and the names are white, the rest grey. A small dot between the items; soft edges left and right, with room so the first and last item end up clear of them.
- **Tapping it** opens "Nu". The Waze link is no longer in the band itself.

## "Nu"

- **The title is "Nu"** (was "Wat staat aan"). **No count** under it any more ("3 dingen aan").
- **"Naar huis"** on top when the travel time applies: a car tile, "34 min naar huis", "Route in Waze" and a **"Start route"** button in Waze cyan. It opens `https://waze.com/ul?favorite=home&navigate=yes`, which starts the route to the "Home" favourite saved in Waze right away.
- **"Jarig"** next, when there are birthdays today: a row per person with a pink cake tile, the name, and a **"Stuur bericht"** button in WhatsApp green. It just opens WhatsApp (`whatsapp://`), to congratulate them.
- **The app buttons take the app's colour** (option A): text in the brand colour on a soft background of it, Waze `#33ccff` and WhatsApp `#25d366` (`WAZE_COLOR`, `WHATSAPP_COLOR` in `src/lib/houseStatus.ts`). A `.pill-button` takes a colour through `--pill-color`; without one it stays orange.
- **Then the sections as before:** "Lichten", "Airco's", each with only a switch. Nothing on: "Alles staat uit".

## Birthdays

- **From the todo list `todo.birthdays_today`** (`BIRTHDAYS` in `src/config/status.ts`), one open item per birthday, with the name as its title. The dashboard follows it live (`todo/item/subscribe`).
- **An HA automation fills it**, "Fill today's birthdays to-do list": just after midnight and when HA starts, it removes all items and adds today's events from `calendar.birthdays`, with the 🎂 stripped from their titles.
- **Only today.**

Built (dev mode, mock data: one birthday, two birthdays, "Nu"):

![Birthdays](./birthdays-built.png)

"Nu" with the brand colours (dev mode, mock data):

![Nu](./sheet-built.png)

## Adding something that's happening now

`NOW` is gone (3 December). The boiler is `BOILER` in `src/config/status.ts`: its entity, icon, colour, name ("Ketel") and the Dutch name per `preset_mode` (home → Home, eco → Eco, sleep → Sleep, comfort → Comfort: HA's own preset names, owner's choice). It's always in the band, first.
