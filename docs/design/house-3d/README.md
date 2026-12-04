# Huis in 3D

A model of the house on Thuis that shows each room's state; tapping a room opens its controls. This is a first look, made from the ground-floor plan only (`plan-ground-floor.jpg`).

![options](options.png)

- **What it is:** a "dollhouse" seen at an angle from above, with the walls cut off low so you can look into every room. It's drawn as SVG (2.5D) in the tiles' dark material, so there's no 3D engine and it stays light on the phone.
- **State per room:**
  - lights on: a warm glow on the floor;
  - an open door or gate (here the garage door): the opening lights up red;
  - each room has a small label with what's on ("2 aan", "Poort open").
- **Tap a room:** it gets an outline and its controls slide open in a sheet, with the same rows as its room page.
- **Floors:** "Beneden" / "Boven" in the corner of the card.

## Ground floor as read from the plan

Living (top, full width), hall with stairs and WC, kitchen, garage (wide door in the front wall) and utility room. The plan has no measurements, so the proportions are estimated. The furniture is only a sketch, there to make the rooms recognisable.

## Still needed

- The first-floor plan.
- One real measurement, e.g. the house's width.
- Which side faces the street.
- Which entities belong to which room. The existing room config in `src/config/rooms.ts` can mostly be reused.
