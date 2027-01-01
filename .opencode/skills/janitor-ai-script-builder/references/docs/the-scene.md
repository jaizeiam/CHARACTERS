# The scene

> Converted from the Janitor AI Scripts documentation archive.

# The scene

The chat itself can change with the story: the light goes grey, a chapter card appears, dice roll, the user gets something to press. Your script says what is on, and the chat draws it.

She pours a rum and looks past you at the window. “They’ll have the bridge closed by midnight. You’re staying, then.”

Pick a mood

## Turn something on[#](https://janitorai.com/docs/scripts/scene#first)

Put a list in `context.scene.on`. Each item has a `place`, which says what kind of thing it is, and a `name`.

Rain, and a chapter[Start a script with this](https://janitorai.com/scripts/new?example=scene)

```javascript
if (context.scene) {
  context.scene.on = [
    { place: 'mood', name: 'rain' },
    {
      place: 'title',
      name: 'arrival',
      title: 'The Drowned Rat',
      subtitle: 'Half past eleven, no boats out',
    },
  ];
}
```

Keep the `if`. The scene isn’t there in every chat, for example in our phone apps, and your script should still work without it.

There’s no switch to turn on. An item stays as long as your script keeps listing it. The chapter card shows once, and comes back when you give it a new `name`.

## What the chat can draw[#](https://janitorai.com/docs/scripts/scene#places)

| `place` | What the user sees | Fields |
| --- | --- | --- |
| `mood` | Light and weather behind the chat | `name`: one of the moods above |
| `title` | A chapter card above the reply. With two or more, the chat’s menu gets a list of chapters. | `title`, `subtitle`. With `ending: true` it’s the last card, under the reply, with a button for a new chat. |
| `tracker` | A value under the newest reply, and what changed | `name`: a field of the [record](https://janitorai.com/docs/scripts/scene#record). `label`, and `max` for a bar. |
| `roll` | Dice above the reply | `sides`, `rolls`, `label`, `bonus`, `target` |
| `choice` | A button under the newest reply | `text`, `hint`, `locked` |
| `cue` | Something that happens when the reply reaches certain words | `words`, `mood`, `sound` |
| `waiting` | A line to read while the reply is on its way | `text` |
| `bed` | A sound that loops behind the chat | `name`: an audio asset. See [sound](https://janitorai.com/docs/scripts/sound#bed). |
| `pinned` | A canvas beside the chat, or a phone | `name`: a canvas you put in chat. `phone`. See [story phone](https://janitorai.com/docs/scripts/phone). |

At one time a chat can show one mood, one title and one waiting line, 4 trackers, 2 rolls, 4 choices and 3 cues. A script can list 16 items. If two scripts want different weather, the first one on the bot wins.

## The record[#](https://janitorai.com/docs/scripts/scene#record)

The scene has its own small memory: what is true in this chat, in a form the chat can show. Write with `set`, read from `record`.

A trust bar[Start a script with this](https://janitorai.com/scripts/new?example=trust-bar)

```javascript
if (context.scene) {
  const trust = context.scene.record.trust ?? 0;
  const isKind = /\b(thanks?|sorry|please)\b/i.test(context.chat.last_user_message);
  const now = Math.min(trust + (isKind ? 1 : 0), 10);

  context.scene.set = { trust: now };
  context.scene.on = [
    { place: 'tracker', name: 'trust', label: 'Trust', max: 10 },
  ];
  context.character.scenario +=
    now > 5 ? ' {{char}} has started to trust {{user}}.' : ' {{char}} is wary of {{user}}.';
}
```

A field is a number, `true` or `false`, or one lowercase word such as `harbor`. No sentences and no lists: those go in [chat state](https://janitorai.com/docs/scripts/memory#state). `null` removes a field. Everything on the bot shares one record of 12 fields, so all your scripts can see each other’s.

Changing `record` directly does nothing. Always go through `set`.

## Only while something is true[#](https://janitorai.com/docs/scripts/scene#when)

Give an item a `when`, and it’s on only while the record says so.

Storm at sea, candles in the bar

```javascript
if (context.scene) {
  context.scene.on = [
    { place: 'mood', name: 'storm', when: { at: 'sea' } },
    { place: 'mood', name: 'candle', when: { at: 'bar' } },
  ];
}
```

Nothing shows until a script has written `at` to the record, for example with `context.scene.set = { at: 'sea' }`. `when` tests for equal, nothing else. For “trust above five”, work out a word first: `set = { band: trust > 5 ? 'warm' : 'cold' }`.

## Dice[#](https://janitorai.com/docs/scripts/scene#dice)

You roll, the chat shows it. The model is told how it fell, so the reply matches the card.

Pick the lock[Start a script with this](https://janitorai.com/scripts/new?example=dice)

```javascript
const tries = /\b(pick|force) the lock\b/i.test(context.chat.last_user_message);

if (context.scene && tries) {
  const die = 1 + Math.floor(context.chat.luck[0] * 20);
  context.scene.on = [
    {
      place: 'roll',
      name: 'lock',
      label: 'Pick the lock',
      sides: 20,
      rolls: [die],
      bonus: 2,
      target: 13,
    },
  ];
}
```

`rolls` holds what each die shows, 6 dice at most. The total plus `bonus` succeeds at `target` or above. Leave `target` out for a roll that can’t fail.

## Choices[#](https://janitorai.com/docs/scripts/scene#choices)

A choice is a message the user can send with one press. They can always type something else.

Two ways out[Start a script with this](https://janitorai.com/scripts/new?example=choices)

```javascript
const { state } = context;
const picked = context.chat.picked_choice;

if (picked === 'bribe') state.coins = 0;

if (context.scene) {
  context.scene.on = [
    { place: 'choice', name: 'run', text: 'I go out the back, fast.' },
    {
      place: 'choice',
      name: 'bribe',
      text: 'I put my last coins on the table.',
      hint: 'Costs everything you have',
      locked: state.coins === 0 ? 'You have nothing left' : null,
    },
  ];
}
```

On the next run, `context.chat.picked_choice` is the choice’s `name`, or `null` if they wrote their own message. That’s the safe way to charge a price: nobody can set it off by typing something similar.

`locked` shows the choice with your reason, and it can’t be pressed.

## Cues[#](https://janitorai.com/docs/scripts/scene#cues)

A cue waits for words in the reply and acts the moment they appear.

Lightning, on the right word[Start a script with this](https://janitorai.com/scripts/new?example=cue)

```javascript
if (context.scene) {
  context.scene.on = [
    { place: 'mood', name: 'rain' },
    {
      place: 'cue',
      name: 'lightning',
      words: ['lightning splits the sky'],
      mood: 'storm',
    },
  ];
  context.character.scenario +=
    ' When the storm finally breaks, and only then, write the exact words "lightning splits the sky".';
}
```

Tell the model which words to write and when, as the last line does. Choose words it won’t use by accident. The storm lasts until the next reply. `context.chat.heard_cue` tells your next run which cue was reached, so your script can keep the storm on.

## Start before the first message[#](https://janitorai.com/docs/scripts/scene#arrive)

Turn on **Start when the chat opens** under **Configure → Behavior**, and your script also runs when someone opens a new chat. The rain is already falling behind the greeting, and the first choices are there.

`context.chat.mode` is `'arrive'` on that run and `last_user_message` is empty. No reply is written, so changes to the bot’s text do nothing. It doesn’t happen in every chat, so the first real reply must be able to set everything up by itself.

## What the user can turn off[#](https://janitorai.com/docs/scripts/scene#off)

Anyone can turn the light off for themselves in the chat’s menu, and people who asked their device for less motion get a still picture. So don’t hide a clue in the weather. Say it in the reply too.

The scene shows on the website, in the user’s own chats. It doesn’t show in our phone apps or in published chats.
