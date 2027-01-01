# Patterns

Paste under "Rules go here" in the template. Replace the example text.

## Keyword lore (prefer entries for plain facts)
```js
if (has('lighthouse', 'harbor')) character.scenario += ' The old lighthouse has been dark since the storm.';
```

## Stages from a bond score, with tracker
```js
if (isTurn && has('thanks', 'sorry', 'please')) state.bond = Math.min((state.bond || 0) + 1, 20);
const bond = state.bond || 0;
character.personality += bond >= 15 ? ' She trusts {{user}}.'
  : bond >= 6 ? ' She teases {{user}} and lingers.' : ' She is guarded with {{user}}.';
if (context.scene) {
  context.scene.set = { bond };
  context.scene.on = [{ place: 'tracker', name: 'bond', label: 'Bond', max: 20 }];
}
```
Build one `on` array when a script shows several things, and assign it once.

## One-time event, then its result
```js
if (!state.blackout && state.turns >= 12) {
  state.blackout = true;
  character.scenario += ' The power goes out right now.';
} else if (state.blackout) {
  character.scenario += ' The building has no power.';
}
```

## Random event that survives regenerate
```js
const events = ['A delivery arrives at the door.', 'Rain starts hard against the windows.'];
if (chat.luck && chat.luck[0] < 0.08) character.scenario += ' ' + events[Math.floor(chat.luck[1] * events.length)];
```

## Choice with a price
```js
if (chat.picked_choice === 'bribe') state.broke = true;
if (context.scene) context.scene.on = [
  { place: 'choice', name: 'bribe', text: 'I put my last coins on the table.',
    locked: state.broke ? 'You have nothing left' : null },
];
```

## Secret entry sent by code
Give the entry no keywords.
```js
if ((state.bond || 0) >= 15) context.entries.push('Her secret');
```

## Multiple characters
One entry per character, each wrapped in `<Name> ... </Name>` so traits don't bleed.
