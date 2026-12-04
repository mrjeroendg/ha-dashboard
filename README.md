# ha-dashboard

A fully custom Home Assistant dashboard in React. It builds into one ES module, `ha-dashboard.js`, which defines the custom element `<ha-dashboard>`. HA loads it as a card inside a **Panel view**, so it fills the whole screen in the Companion app on the iPhone.

**POC scope:** the header only. It shows a greeting, the date and a short status line for the house.

```
src/
├── index.ts            Library entry: registers <ha-dashboard> (+ HA card picker entry)
├── element.tsx         Custom element: receives `hass` + config from HA, renders React in shadow DOM
├── App.tsx             Dashboard layout
├── components/Header.tsx
├── lib/greeting.ts     Time-of-day greeting + Dutch date (all logic in React, not HA templates)
├── lib/houseStatus.ts  Who's home and the status tiles on Thuis (docs/design/thuis-top)
├── config/favorites.ts YOUR favourites on Thuis ("Favorieten"), in order (edit this)
├── config/attention.ts YOUR warnings on Thuis, in the warnings tile (edit this)
├── components/StatusTiles.tsx   Status tiles under the greeting (docs/design/thuis-top)
├── components/WarningsSheet.tsx "Meldingen": the warnings, newest first per day
├── components/media/            Media card (docs/design/media-card)
│   ├── MiniPlayer.tsx           Small: Chromecast + Sonos pages, swipe, opens the large one
│   ├── CastPage.tsx / SonosPage.tsx           Small pages
│   ├── ExpandedPlayer.tsx       Large: handle, dots, swipe down to close
│   ├── CastExpanded.tsx / SonosExpanded.tsx   Large pages
│   └── parts/                   Shared: progress bar, LIVE pill, volume slider, rows of the large card
├── hooks/useMediaPlayer.ts      Shared data + actions for one media_player (small and large use it)
├── components/Favorites.tsx     "Favorieten" tiles with your favourites
├── components/BottomNav.tsx     Floating room navigation ("Thuis" + your rooms)
├── components/RoomView.tsx      Room page: rows with switches, buttons, read-only sensors
├── components/BrightnessSlider.tsx  Slider for dimmable lights
├── components/ColorPicker.tsx       Swatches + custom color for color lights
├── lib/moreInfo.ts     Opens HA's own more-info dialog for an entity
├── config/rooms.ts     YOUR rooms: name, icon, which entities (edit this)
├── config/media.ts     Sonos entity + stream scripts for the mini player (edit this)
├── config/status.ts    YOUR entities for the status tiles on Thuis (edit this)
├── lib/rooms.ts        How each entity type is shown and what tapping it does
├── hooks/useNow.ts     Ticks every minute, refreshes when the app returns to foreground
├── styles.css          Warm neutrals, dark mode only
└── dev/                DEV ONLY — never imported by the library build
    ├── main.ts         Dev entry used by index.html
    ├── haAdapter.ts    home-assistant-js-websocket → `hass`-shaped object
    └── mockHass.ts     Fake `hass` with sample entities when there's no token
scripts/
├── check-bundle.mjs    Fails the build if token/dev code ends up in dist/
└── deploy.mjs          Copies the bundle to /config/www and bumps ?v=N
```

## How dev and production stay separate

| | Dev (`npm run dev`) | Production (`ha-dashboard.js`) |
|---|---|---|
| Entry | `index.html` → `src/dev/main.ts` | `src/index.ts` |
| `hass` comes from | `haAdapter.ts` over a websocket with your long-lived token | HA itself, which sets `element.hass` |
| Token | `.env.local` (gitignored) | not present |

The library build only follows imports from `src/index.ts`, and nothing there imports `src/dev/`. The dev code is also wrapped in `if (import.meta.env.DEV)`. After every build, `scripts/check-bundle.mjs` searches the bundle for the token value and for the websocket-auth code. If it finds either, the build fails.

---

## Setup on Windows

You need **Node.js 22 or newer** from https://nodejs.org (the LTS installer). Run the commands below in **PowerShell**, inside the project folder.

```powershell
node -v
```
Prints your Node version. It should be `v22.x` or higher.

```powershell
git clone https://github.com/mrjeroendg/ha-dashboard.git
cd ha-dashboard
```
Downloads the repo and moves into its folder.

```powershell
npm install
```
Installs React, Vite, TypeScript and the HA websocket library into `node_modules\`. You only do this once, or again after `package.json` changes.

```powershell
copy .env.example .env.local
notepad .env.local
```
Creates your private settings file from the template and opens it. Fill in:

- `VITE_HA_URL=http://192.168.1.100:8123`
- `VITE_HA_TOKEN=…` In HA, open your **profile → Security → Long-lived access tokens → Create token**. Use an **admin** user's token, because the deploy script edits dashboard resources.
- `HA_WWW_PATH=\\192.168.1.100\config\www` This is the **Samba share** add-on path (see below).

`.env.local` is gitignored, so it never gets committed.

## Dev mode (hot reload)

```powershell
npm run dev
```
Starts the Vite dev server at http://localhost:5173. The page connects to your HA with the token and shows live states. When you save a `.tsx` or `.css` file, the browser updates straight away. Stop the server with `Ctrl+C`.

**Without a token** (empty or missing `VITE_HA_TOKEN`), dev mode uses **mock data** from `src/dev/mockHass.ts`. The fake states start out matching the current moment of the day; reload the page to reset them. Tapping a card changes the fake states, and the console logs the service call it would make. The mock code is dev-only and never ends up in the bundle.

```powershell
npm run dev:lan
```
Does the same, but also makes the server reachable on your network. Open `http://<your-PC-IP>:5173` in Safari on the iPhone to see the real device while you code. If the iPhone can't reach it, allow Node.js through the Windows Firewall when Windows asks.

## Build and deploy to HA

### One-time HA preparation

1. **Samba share add-on:** In HA, go to **Settings → Add-ons → Add-on store → Samba share**. Install it, set a username and password, and start it. In Windows Explorer, open `\\192.168.1.100\config` and sign in once. Create a folder named `www` if it doesn't exist yet. If you just created `www`, restart HA once so `/local/` is served.
2. **Advanced mode:** Open your HA profile and turn on **Advanced mode**. Without it, the Resources page from step 5 doesn't show up.

### Every deploy

```powershell
npm run deploy
```
This does three things:
1. `tsc -b` typechecks the code.
2. `vite build` creates `dist\ha-dashboard.js` and checks it for leaked secrets.
3. `scripts/deploy.mjs` copies the file to `\\192.168.1.100\config\www\` and updates the dashboard resource in HA to `/local/ha-dashboard.js?v=N+1`. On the first run it creates that resource. The `?v=` number changes on every deploy, so the iPhone downloads the new file instead of reusing a cached one.

```powershell
npm run build
```
Only builds into `dist\`, without copying anything. Use this if you'd rather copy the file yourself.

<details>
<summary>Deploying without the script</summary>

Copy `dist\ha-dashboard.js` to `\\192.168.1.100\config\www\`. Then go to **Settings → Dashboards → ⋮ → Resources → Add resource**, enter URL `/local/ha-dashboard.js?v=1` and choose type **JavaScript module**. Increase `v` on every deploy.
</details>

### Create the dashboard (once)

1. Go to **Settings → Dashboards → Add dashboard → New dashboard from scratch**. Name it "Thuis" and open it.
2. Click **✏️ (edit) → ⋮ → Raw configuration editor** and paste:

   ```yaml
   views:
     - title: Thuis
       path: thuis
       type: panel
       cards:
         - type: custom:ha-dashboard
           # optional:
           # name: Jeroen                                   # otherwise: your HA user name
   ```
3. Save.

### Show it on the iPhone

1. In the Companion app, open the sidebar and tap the new **Thuis** dashboard. You should see the header.
2. To make it the default **on this device**, tap your **profile** (bottom of the sidebar) and set **Dashboard** to "Thuis". This setting is stored per device, so other devices keep their own default.
3. If you still see an old version after a deploy, pull down to refresh. If that doesn't help, go to **Companion App settings → Debugging → Reset frontend cache**.

## Favourites (Favorieten)

`src/config/favorites.ts` lists the favourites on Thuis, two per row in that order; more go down. Each has its own `color`. A favourite is one entity, configured like a control in a room, or a `sheet` with several:

```ts
{ entity: Entity.PRE_SLEEP_SCENE, name: 'Slapen', icon: 'baby', color: '#8f76d6' },
{ entity: Entity.GARAGE_DOOR_IMPULSE_SCRIPT, name: 'Garagedeur', icon: 'garage', color: '#4c9be8', state: Entity.GARAGE_DOOR_STATE },
{ name: 'Screens', icon: 'sun', color: '#d97757', sheet: [{ entity: Entity.LIVING_SCREENS_ALL, name: 'Alle' }] },
```

A scene, script or button runs; a light with only on/off, a switch, input boolean or fan switches; a light with more opens the light sheet; a cover opens a sheet with its control; an airco opens the airco sheet; a sheet favourite opens its sheet. Everything that opens a sheet shows "›". The state line is the one from its room control, or another entity's state with `state`. A colour light that's on in a colour gives the tile its colour. Any other kind shows "Niet ondersteund". See docs/design/favorieten for the rules. An empty list shows no "Favorieten" section.

## Warnings

`src/config/attention.ts` lists what deserves a warning on Thuis. They're counted in the warnings tile ("3 / meldingen", in the colour of the most urgent one); tapping it opens "Meldingen", every warning newest first under Vandaag, Gisteren and Eerder. You can't close a warning: it disappears once the cause is gone.

```ts
{ entity: 'cover.garagepoort', level: 'high', title: 'Garagepoort staat open', icon: 'garage' },
{ entity: 'update.immich', level: 'low' },
```

- **level:** `high` (red: safety or damage), `medium` (red: needs attention today), `babysit` (pink), `catsit` (violet), `low` (orange: maintenance, such as updates). The tile takes the colour of the highest level; in "Meldingen" each row has its own.
- **when:** the states that trigger it. Default: `open`/`opening` for a cover, `unlocked`/`open` for a lock, otherwise `on` (an `update` entity is `on` when there's a new version).
- **when as a function:** for anything a list of states can't express, give a function that gets the entity (and, as a second argument, all states, to look at other entities) and returns `true` to show the warning. A low battery: `{ entity: 'sensor.iphone_16_pro_battery_level', level: 'low', title: 'iPhone bijna leeg', when: (e, states) => Number(e.state) <= 20 && states['sensor.iphone_16_pro_battery_state']?.state !== 'Charging' }` (not while charging).
- **detail:** an optional function for the second line in "Meldingen", e.g. ``detail: (e) => `${e.state}%` `` for a battery's percentage. An update shows its versions; anything else has no second line.
- A warning shows as soon as the state matches. Its row shows when it started (the entity's `last_changed`): the time today and yesterday, the date before that. A restart of HA resets that time.
- **sheet:** a warning with a sheet (babysit, catsit) gets "›" in "Meldingen" and opens it; the others only tell you something needs attention.
- `entity` is always an exact entity ID, one rule per entity.

## Sonos mini player

On Thuis, docked above the room navigation (built from the approved design in `docs/design/media-card/`):

- Everything is configured in one `MEDIA` object in `src/config/media.ts`: the Sonos and Chromecast entities, the Sonos stations and the Chromecast apps.
- **Stations** (`MEDIA.sonos.stations`): one entry per stream button, e.g. `{ name: 'Studio Brussel', label: 'StuBru', script: 'script.speel_studiobrussel', stream: 'http://icecast.vrtcdn.be/stubru-high.mp3', color: [...] }`. A tap runs the `script`. While the Sonos plays `stream` (its `media_content_id`, exact match), the card shows `name` as the title, because a bare stream gives the Sonos no station name. `label` is an optional shorter text for the button. `color` is the circle's colour (one hex, or a list for a gradient); without it the circles go by position. Stations whose script doesn't exist are hidden.
- **Nothing playing:** "Muziek op Sonos" plus the stream buttons. **Playing or paused:** cover, station or title, current track, and a play/pause button.
- **Tapping a stream button** runs `script.turn_on`. The button shows a spinner until the Sonos plays something new, and "Dat lukte niet" if that doesn't happen within 10 s.
- The active stream is not highlighted, on purpose.
- **Chromecast** (`MEDIA.chromecast.entity`): a second page next to Sonos, always present. You swipe between the pages, and a swipe always lands on a whole page. It shows the thumbnail (or a colour fade), the title, play/pause and a progress bar that moves smoothly by itself, or "LIVE" for live TV. When the TV is idle it says "Niets aan het casten". The order is fixed: Chromecast first, then Sonos.
- **App buttons** (`MEDIA.chromecast.apps`): while nothing is casting, the Chromecast page shows up to 3 buttons, e.g. `{ name: 'Netflix', url: 'nflx://' }`. A tap opens that app **on the iPhone** through its URL scheme; you cast to the TV from there. Add `color: '#e50914'` for the app's house colour, or a list (`color: ['#e555d9', '#fa077e', '#ff8518']`) for an icon with a gradient; the colour circle is built from it in the same 3D style as the stream buttons (without a colour: red, teal, gold by position). While something is casting, the page shows the progress as before.
- **Tapping the top row** of a page opens the **expanded player** on that device (483 px). It has a large image, title, progress bar or LIVE pill, previous/play/next (Sonos) or −10/play/+30 s (Chromecast), a volume slider, and Stop for the Chromecast. Swipe sideways to switch device. Swipe the handle down, or tap the dimmed page, to close.

## Rooms

The bottom navigation shows **Thuis** plus the rooms in `src/config/rooms.ts`, in that order. You define them yourself; HA areas aren't used. Each room lists its entities:

- **Controllable** (light, switch, fan, input_boolean, media_player): a row with a switch.
- **Covers** (`cover.*`, e.g. RTS screens): the name with a strip of buttons under it: ↑ up, ■ stop, ↓ down (only the ones the cover supports). Add `myPosition: 'button.…'` to add a ★ for the screen's "My position" button. Works while the state is `unknown`; then the row shows only the name. A tapped button lights up briefly; nothing stays selected.
- **Dimmable lights** (`supported_color_modes` contains anything other than `onoff`): also a brightness slider while the light is on. The value is sent to HA 300 ms after you stop dragging (one `light.turn_on` with `brightness_pct`), not on every movement.
- **Color lights** (`hs`, `xy`, `rgb`, `rgbw`, `rgbww` in `supported_color_modes`): color swatches under the slider, plus a rainbow swatch that opens **HA's own light dialog** (color wheel, temperature, brightness) via the `hass-more-info` event. In `npm run dev` there is no HA frontend to open that dialog, so there the rainbow swatch uses the browser's native color picker instead. Lights with `color_temp` also get warm, neutral and cool white. The light's icon takes its current color.
- **Climate:** −/+ buttons that change the target temperature by 0.5°.
- **Scene/script:** a "Start" button.
- **Lock:** shows "Op slot", or a button to lock it. Unlocking from the dashboard is intentionally not possible.
- **Everything else** (sensor, binary_sensor, …): read-only. A room with only sensors is fine.

Entities that don't exist in HA are skipped, and a room with none left is hidden. Use `{ entity, name }` for a shorter row name. Add `simple: true` to a light you only switch on and off: it then gets just the switch ("Aan" / "Uit"), without brightness slider, colours or coloured icon. Add `allowUnknownState: true` to e.g. an RTS screen: those always report `unknown`, and with the flag they still get a switch (starting as off/closed, second line "Onbekend"); without it, `unknown` shows as "Niet beschikbaar".

### Temperature and humidity in the header

Add `temperature: 'sensor.…'` and/or `humidity: 'sensor.…'` to a room. The temperature shows large on the right of the room name ("20,4°"), with "56% vochtigheid" below it. With only humidity, that takes the large spot. A sensor that doesn't exist or is unavailable is left out. See `docs/design/room-header`.

### Doors, windows and locks under the name

Add `openings: [...]` to a room (entity IDs, or `{ entity, name }`). Under the room name you then see a green dot with "Alles gesloten", or a red dot with what's open: "Achterdeur, garagepoort". Open means `on`, `open`, `opening` or `unlocked`. Display only. See `docs/design/room-openings`.

### Sections (tabs)

Instead of `entities`, a room can have `sections`. Each section becomes a tab under the room name:

```ts
{
  id: 'living', name: 'Living', icon: 'sofa',
  sections: [
    { title: 'Verlichting', entities: ['switch.0x94a081fffe4fce2f', 'light.hue_play_bars'] },
    { title: 'Klimaat', entities: ['climate.airco_living', 'sensor.living_vochtigheid'] },
  ],
},
```

- Only the active tab's rows are shown. A room always opens on its first tab.
- A section can have `shortcuts` (`Shortcut` in `src/config/rooms.ts`: label, icon, entity, optional service): small "Snel" cards at the top of its tab, e.g. `{ label: 'Alles dicht', icon: 'down', entity: 'script.screens_dicht' }`.
- A section whose entities don't exist (and without shortcuts) is hidden. With only one section left, there are no tabs.
- Cover buttons, "Snel" cards and favourites give haptic feedback in the Companion app: a light tick on tap, a failure pattern if the call fails.

## Status tiles

`src/config/status.ts` lists exactly which entities the top of Thuis uses (docs/design/thuis-top). Nothing is found automatically.

- **People** (`people`): a pill each above the greeting, with the initial in orange when home and "· 12 km" (the `distance` proximity sensor) when away.
- **Tiles** under the greeting, one row you swipe: first the ones that come and go, then the house.
  1. Commute: "24 min / naar huis", for Jeroen on his office days 16:00–18:00 at the office.
  2. Birthdays (`BIRTHDAYS`): "Jan / is jarig" or "2 / jarigen".
  3. Warnings (`src/config/attention.ts`): "3 / meldingen", opens "Meldingen".
  4. Lights (`lights`): how many are `on`, "0 / lichten aan" included.
  5. Aircos (`aircos`): how many are on, "0 / airco's aan" included.
  6. Open doors (`openings`): how many are `on`, `open` or `opening`, "0 / deuren open" included.

Every tile but the warnings opens "Nu". Entities that don't exist or are unavailable are skipped; an empty list hides its tile.
