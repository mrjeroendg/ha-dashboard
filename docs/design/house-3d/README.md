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

## Round 2: in real 3D, with an imaginary house

![Imaginary house](imaginary.png) · [video](imaginary.mp4) · [HTML](imaginary.html) (interactive; open it in a browser)

This is a made-up house of 10 × 8 m with two floors, used to see how the idea could look and work before your own house is modelled. It's a real 3D scene (three.js) instead of the drawn 2.5D from round 1.

- **The card on Thuis:** "Huis", under the status tiles.
  - The floor is shown from above at an angle, with its walls cut off low like a dollhouse, so you can see into every room.
  - Each room has a label with its name and what's on ("2 aan", "Poort open").
  - Bottom left is a summary: "3 lichten aan · 1 open".
- **Light on:** the room's floor glows warm and a soft light falls on its walls. In the evening this is stronger and the rest of the house goes darker.
- **Open door or gate:** the door sinks into the floor, leaving a gap in the wall. Its threshold pulses red, and its label turns red.
- **Turning:** drag sideways to turn the house, within limits. Pinching zooms a little. Moving it around is not possible.
- **Beneden / Boven:** the first floor drops into place on top of the ground floor and lifts away again.
- **Tapping a room:** the room gets an outline and its controls slide open in a sheet. Switching a light there lights up the room in the house straight away.
- **Furniture:** only a sketch (sofa, kitchen, car, stairs, beds), to make the rooms recognisable.
- **Around the house (made up):**
  - a lawn that fades into the card at the edges;
  - a terrace at the back, a driveway and a path at the front, then the pavement and the street;
  - hedges, a few low-poly trees, and Jaqueline on the lawn;
  - in the evening the garden lamps and the street light glow.
- **Labels:** they're placed after the camera has moved in each frame and sit low in the room, so they stay with their room while you turn the house instead of trailing behind.

### What it would take for real

- **Your house modelled:** both floor plans, one real measurement and which side faces the street, written down as room rectangles like in this example.
- **Rooms linked to `src/config/rooms.ts`:** the lights, doors and aircos each room already has.
- **three.js:** this adds about 150 KB gzipped to the bundle (it's 386 KB now). It could be loaded only when the card comes into view.
- **On an older phone:** the shadows and the lights per room would need a check. Without shadows it's light.
