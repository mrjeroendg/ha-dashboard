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

## Chosen: K1

The bottom sheet with the buttons stacked: Starten full width in the tile's
colour, Annuleren under it. (K3, the buttons side by side, was tried and
dropped: [k3-side-by-side.png](k3-side-by-side.png).)

## Config

A favourite gets an optional `confirm` with the question and the line under it:

```ts
{
  entity: Entity.PRE_SLEEP_SCENE, name: 'Slaapritueel', icon: 'baby', color: '#8f76d6',
  confirm: { title: 'Slaapritueel starten?', text: "Dit zet Marielou's kamer klaar om te slapen." },
},
```

Only for favourites that run something (scene, script, button). Others ignore it.

## Built

`src/components/ConfirmSheet.tsx`, used by `Favorites.tsx` for a favourite
with `confirm` in `src/config/favorites.ts` (only the Slaapritueel). The
tile has no "›": it asks a question, it doesn't open more detail.

![Built](built.png)
