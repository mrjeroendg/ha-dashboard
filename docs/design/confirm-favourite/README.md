# Confirm before running a favourite

Marielou's slaapritueel (`scene.pre_sleep`) must never run by accident. A tap
on its favourite asks first; only "Starten" runs it.

![Options](options.png) · [HTML](options.html)

- **K1 · Bottom sheet:** like every other sheet in the app. Icon in the
  tile's colour, serif question, one line on what it does, "Starten" in the
  tile's colour with "Annuleren" under it.
- **K2 · Pop-up in the middle:** a classic dialog with the buttons side by side.

In both, "Annuleren", a tap on the dimmed background (or, in K1, a swipe
down) closes it without running anything. After "Starten" it closes and the
tile shows its check, as after any run.

## Chosen: K3

K1's bottom sheet with K2's buttons: Annuleren and Starten side by side,
Starten on the right in the tile's colour.

![Chosen](chosen.png) · [HTML](chosen.html)

## Config

A favourite gets an optional `confirm` with the question and the line under it:

```ts
{
  entity: Entity.PRE_SLEEP_SCENE, name: 'Slaapritueel', icon: 'baby', color: '#8f76d6',
  confirm: { title: 'Slaapritueel starten?', text: "Dit zet Marielou's kamer klaar om te slapen." },
},
```

Only for favourites that run something (scene, script, button). Others ignore it.
