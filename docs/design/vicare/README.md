# ViCare page

A page for everything useful the ViCare integration gives for the boiler (`climate.vscotho1_200_11_heating`, a Vitodens 200). Design only; how to get there is still open.

## Built (3 December)

Named **Warmte** (owner, 3 December), shorter than Verwarming in the bar and also the page's title.

The Verwarming category page, left of Energie in the bottom bar, scrolled off to the left on Thuis (flame icon; "Viessmann" above the name). Code: `src/config/heating.ts` (thermostat, burner, programmes with their description and where their temperature comes from), `src/components/heating/HeatingPage.tsx`, `.heating-*` in `src/styles.css`. `TemperatureStepper` got `isDisabled`. Choosing a programme sends `climate.set_preset_mode`; − / + send `number.set_value` to the active programme's number entity. As built (dev mode, Home, then Eco after one + on Home):

![Built](./built.png)

![Built, Eco](./built-eco.png)

## Round 5 (owner, 3 December): V5, with the burner under the setpoint

![Round 5](./mockup-5.png) ([`mockup-5.html`](./mockup-5.html))

V5 chosen. Titled "Verwarming", with "Viessmann" small above it (owner). Under the setpoint no programme name any more, but the burner: a bright orange flame (`#ff8a1f`, a soft glow) and "Brandt · 42%" (its modulation) while it burns, a grey flame and "In rust" when it doesn't. Needs the burner's binary sensor and modulation sensor (names to check).

The hot water's one-time charge stays off (owner): pressing it only makes sense when you know the tank is low, which needs its temperature too. If it comes back, as a row that only shows when the tank is clearly below its target and not already heating.

**Navigation (owner, 3 December):** a category page "Verwarming" with a flame icon, to the left of Energie in the bottom bar; with two categories, option C of [nav-categories](../nav-categories/README.md) (the categories in their own outlined group).

**Entities:** `binary_sensor.vscotho1_200_11_burner` and `sensor.vscotho1_200_11_burner_modulation` (confirmed by the owner). Programme temperatures: Home `number.vscotho1_200_11_normal_temperature`, Sleep `number.vscotho1_200_11_reduced_temperature`, Comfort `number.vscotho1_200_11_comfort_temperature`; Eco has none, it's 3° below Home.

**The thermostat (owner):** − / + change the active programme's temperature, through its number entity (Home: normal, Sleep: reduced, Comfort: comfort). In Eco, which has no temperature of its own, − / + are disabled and the setpoint shows Home minus 3°.

## Round 4 (owner, 3 December): round 2's programmes, no water temperatures

![Round 4](./mockup-4.png) ([`mockup-4.html`](./mockup-4.html))

The thermostat stays `TemperatureStepper`, alone in its card. Below it the programmes as in round 2, with what each is for and its temperature, in the flame's colours from the status band (`BOILER.presets`): V4 as 2×2 cards, V5 as a list with a radio. The heating water and hot water temperatures are dropped.

## Round 3 (owner, 3 December): with what we already have

![Round 3](./mockup-3.png) ([`mockup-3.html`](./mockup-3.html), rendered from the real components)

No new controls: the thermostat is `TemperatureStepper` (the airco and radiator sheets), with what you're setting under it ("Eco-temperatuur"); the programmes are a `ChoiceRow` (the airco's modes), Home, Eco, Sleep and Comfort as icons with the chosen name on the right; the heating water and the hot water are two tiles in the pin tile's look. Round 2's dial and programme cards are dropped.

## Round 2 (owner, 3 December): only the first screen, with more body

![Round 2](./mockup-2.png) ([`mockup-2.html`](./mockup-2.html))

- **The thermostat leads:** a large dial with the setpoint, in the active programme's colour, − and + under it. The living's temperature and the burner's state and power are gone.
- **Two temperatures:** the heating water (supply) and the hot water in the tank (with its target), each a tile with a glow in its colour.
- **Programmes below, more polished:** V1 as 2×2 cards, V2 as a list with a radio; each with its icon, colour, temperature and what it's for.
- Warm water controls, readings, gas, heating curve and maintenance are left out for now.

## Round 1

![Mockup](./mockup.png) ([`mockup.html`](./mockup.html))

## From top to bottom

1. **Header:** "Ketel", the living's temperature large (the boiler's `current_temperature`, as on Living), and one line on what it's doing: "Brandt · 42% vermogen · aanvoer 46°", or "In rust". The flame is in the programme's colour, as in the status band.
2. **Programma:** Home, Eco, Sleep and Comfort as four buttons (`preset_mode`), each with its own temperature under it. Below them a stepper for the chosen programme's temperature. On the right, when it changes next, if the schedule is available ("tot 22:00, dan Sleep").
3. **Warm water:** what's in the boiler now and what's wanted, a stepper for the wanted temperature, and "Nu eenmalig opwarmen" (ViCare's one-time charge).
4. **Metingen:** outside, burner modulation, supply and return temperature, circulation pump, boiler temperature.
5. **Gas:** today's m³, and the last 7 days as bars split into heating and hot water. ApexCharts when built (CLAUDE.md); the energy page already has gas in total, this one shows the split.
6. **Stooklijn (advanced):** the heating curve, supply against outside temperature, with where it is now; slope and shift, each opening a stepper sheet.
7. **Onderhoud:** burner hours, starts, the next service.

## What it needs from ViCare (to check)

Typical entity names for this integration; the real ones are in HA under the ViCare device. Whatever's missing drops out of the page.

| What | Entity (likely) |
|---|---|
| Programme, living temperature | `climate.vscotho1_200_11_heating` (`preset_mode`, `current_temperature`) |
| Temperature per programme | `number.…_normal_temperature`, `…_reduced_temperature`, `…_comfort_temperature` (eco?) |
| Burner active, modulation | `binary_sensor.…_burner`, `sensor.…_burner_modulation` |
| Supply, return, outside, boiler temperature | `sensor.…_supply_temperature`, `…_return_temperature`, `…_outside_temperature`, `…_boiler_temperature` |
| Circulation pump | `binary_sensor.…_circulation_pump` |
| Hot water | `water_heater.…_domestic_hot_water` (current and target temperature), `button.…_activate_one_time_charge` |
| Gas, heating and hot water | `sensor.…_heating_gas_consumption_today`, `sensor.…_dhw_gas_consumption_today` (and per week, month) |
| Heating curve | `number.…_heating_curve_slope`, `number.…_heating_curve_shift` |
| Burner hours, starts | `sensor.…_burner_hours`, `sensor.…_burner_starts` |
| Next service | not always provided |

## Open

- How to navigate there (a tab in the bottom nav, a tap on "Ketel Eco" in the status band, or a tap on the boiler's temperature on Living).
- Whether the heating curve belongs here at all: rarely touched, and a wrong value is felt for days.
- The schedule ("tot 22:00, dan Sleep") only if HA has it.
