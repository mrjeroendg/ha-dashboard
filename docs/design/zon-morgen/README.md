# Zon morgen

The solar forecast (Forecast.Solar in HA) on the dashboard: what's still
expected today and tomorrow's production.

![Options](options.png) · [HTML](options.html)

Mocked in the real app (dev preview), with example values.

## Energie page (agreed)

Under "Zon vandaag", after a thin divider:
"Nog ~1,1 kWh verwacht vandaag" and "Morgen ~4,8 kWh · piek rond 13:00".

## Thuis: one status tile, always shown

Right after the warnings, in the solar colour (`UTILITY_COLORS.zon`) with a
sun in the background; a tap opens Energie.

- **Z1 · Two columns:** a wider tile, "1,1 kWh / nog vandaag" and "4,8 kWh › / morgen".
- **Z2 · One line:** "1,1 · 4,8 kWh ›" with "nog · morgen".
- **Z3 · Two rows:** "1,1 kWh nog" above "4,8 kWh morgen ›".

## Sources (Forecast.Solar, entity IDs to confirm)

- Estimated energy production - remaining today
- Estimated energy production - tomorrow
- Highest power peak time - tomorrow (Energie page only)
