# Games

> Converted from the Janitor AI Scripts documentation archive.

# Games

A game is a small page of your own under a reply: a lock to pick, a card to draw, a lantern to carry through a graveyard. The user plays, and what happened goes back into the story as their next message.

This one is real. Four pins, three picks.

Pick the lock

When it ends, the game sends one line as the user’s message.

## The smallest game[#](https://janitorai.com/docs/scripts/games#smallest)

Which hand?[Start a script with this](https://janitorai.com/scripts/new?example=coin)

```javascript
const said = context.chat.last_user_message;

if (/\bcoin\b/i.test(said)) {
  const left = context.chat.luck[0] < 0.5;

  context.games = [
    {
      name: 'coin',
      title: 'Which hand?',
      show: true,
      data: { left },
      html: '<button data-action="left">Left</button> <button data-action="right">Right</button>',
      js: `
        game.on('click', (event) => {
          if (!event.action) return;
          const won = (event.action === 'left') === game.data.left;
          game.render(won ? 'The coin is there.' : 'Empty.');
          game.send(won ? '*I pick the full hand.*' : '*I pick the empty hand.*');
        });
      `,
    },
  ];
}
```

Say “coin” to the bot, and two buttons appear under its reply. Three things make it work:

1. **Your script** puts the game in `context.games`. `show: true` places it under this reply.
2. **The game’s own code**, the text in `js`, runs in the user’s browser. It can’t see `context`. It gets only what you pass in `data`.
3. **`game.send`** writes the user’s next message. That’s the only way back.

The user is asked before a game sends a message, and sees the exact text. They can let that game send without asking for the rest of the chat.

## Read what happened[#](https://janitorai.com/docs/scripts/games#result)

The result is an ordinary message, so your script finds it in `last_user_message`:

After the game

```javascript
if (context.chat.last_user_message === '*I pick the full hand.*') {
  context.character.scenario += ' {{user}} won the coin. {{char}} is annoyed.';
}
```

Compare the whole line. If you look for “full” alone, anyone can win by writing the word. Someone who reads your line can still type it, so don’t treat a game as proof of anything. And leave “coin” out of the line, because that word starts the game again.

## The lock, in full[#](https://janitorai.com/docs/scripts/games#lock)

The game at the top of this page is this script. It comes up when the user writes that they pick the lock. It remembers that the door is open, and offers the lock only while it isn’t.

The cellar door[Start a script with this](https://janitorai.com/scripts/new?example=lockpick)

```javascript
const state = context.state;
const said = context.chat.last_user_message.toLowerCase();

// The whole line the game sends, not a word anyone might write.
if (said === '*the last pin sets and the lock clicks open.*') {
  state.open = true;
}

context.character.scenario += state.open
  ? ' The cellar door is unlocked and stands open.'
  : ' The cellar door is locked and nobody has the key.';

const css = `
.pins { display: flex; gap: 8px; padding: 12px 12px 0; }
.pin {
  flex: 1; height: 56px; border-radius: 8px; cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #2c2d33; color: inherit; font-size: 16px;
}
.pin:hover { background: #383a42; }
.pin.set { background: #2f6f4f; border-color: #3f9068; }
.note { margin: 10px 12px 12px; opacity: 0.7; }
`;

const js = `
var order = game.data.order; // the secret order of the pins
var picks = game.data.picks; // mistakes the chatter may make
var set = 0; // pins set so far
var done = false;

function draw(note) {
  var pins = '';
  for (var i = 0; i < order.length; i++) {
    var isSet = order.indexOf(i) < set;
    pins += '<button class="pin' + (isSet ? ' set' : '') + '"' +
      ' data-action="pin" data-pin="' + i + '"' +
      (isSet || done ? ' disabled' : '') + '>' +
      (i + 1) + '</button>';
  }
  game.render('<div class="pins">' + pins + '</div>' +
    '<p class="note">' + note + '</p>');
}

game.on('click', function (event) {
  if (event.action !== 'pin' || done) return;

  if (Number(event.data.pin) === order[set]) {
    set += 1;
    if (set < order.length) {
      draw('That pin sets. ' + (order.length - set) + ' to go.');
      return;
    }
    done = true;
    draw('The lock clicks open.');
    game.send('*The last pin sets and the lock clicks open.*');
    return;
  }

  picks -= 1;
  set = 0;
  if (picks > 0) {
    draw('The pins drop. Picks left: ' + picks);
    return;
  }
  done = true;
  draw('Your last pick snaps.');
  game.send('*My last pick snaps. The door stays shut.*');
});

draw('Set the four pins in the right order. Picks: ' + picks);
`;

if (!state.open && said.includes('lock') && said.includes('pick')) {
  // A new secret order every time.
  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);

  context.games = [
    {
      name: 'lockpick',
      title: 'Pick the lock',
      show: true,
      data: { order, picks: 3 },
      css,
      js,
    },
  ];
}
```

Your script is text inside a script here, so the game’s code can’t contain a backtick. Use normal quotes in it, as above.

## What a game can have[#](https://janitorai.com/docs/scripts/games#fields)

| Field | What it is |
| --- | --- |
| `name` | One lowercase word. Needed. |
| `title` | What the user sees above it. 60 characters. |
| `show` | `true` puts it under this reply. |
| `html`, `css`, `js` | The page. It needs `html` or `js`. |
| `data` | Anything you want to hand over, as plain JSON. The game reads it from `game.data`. |
| `assets` | Up to 8 names of the script’s [assets](https://janitorai.com/docs/scripts/sound#make) the game may use: pictures and sounds. To add a picture, press **Use existing media** in **Assets** and pick one from your Media Library. |
| `description`, `inputs` | For a game the [director](https://janitorai.com/docs/scripts/director#games) may start. |
| `engine` | `'three'` loads Three.js, for a game in 3D. |
| `game` | A [version you kept](https://janitorai.com/docs/scripts/games#versions), like `'lockpick@3'`, in place of `html`, `css`, `js`, `engine` and `assets`. |
| `canvas` | The name of one of your canvases, in place of `html`, `css` and `js`. |

All of it together may be 32,768 bytes, which is 32 KB. The scripts on a bot can list 8 games, and one shows under a reply. A game that is too big is left out, and the test chat tells you.

## Clicks, keys and dragging[#](https://janitorai.com/docs/scripts/games#events)

There’s no `document` in a game. You draw with `game.render(html)` and listen with `game.on(type, handler)`.

| Listen for | When |
| --- | --- |
| `click` | Something was pressed |
| `input`, `change` | A text box, slider or tick box changed |
| `keydown`, `keyup` | A key, once the game has been clicked |
| `pointerdown`, `pointermove`, `pointerup` | A mouse or finger, for dragging and drawing |
| `data` | Only in a canvas beside the chat: the scene changed |
| `quality` | The device can’t keep up. Draw less. |

The handler gets one object:

| On the event | What it holds |
| --- | --- |
| `action` | The nearest `data-action`, so `<button data-action="pin">` gives `'pin'` |
| `data` | That element’s other `data-` values, as text |
| `id`, `name`, `value`, `checked` | Of the element itself |
| `key` | For the keyboard |
| `x`, `y` | The position inside the element |
| `gameX`, `gameY` | The position inside the whole game. Use these for dragging. |
| `over` | On `pointerup`: the `id` and `data` of what is under the finger |
| `cancelled` | On `pointerup`: `true` if the browser took the finger to scroll |

Put `data-drag` on each piece that can be dragged. Without it, a finger scrolls the chat instead.

To draw on a canvas, render `<canvas id="board">` and wait for it: `const canvas = await game.canvas('board')`. Everything on `game` is in the [reference](https://janitorai.com/docs/scripts/reference#game).

## Games people can play[#](https://janitorai.com/docs/scripts/games#good)

- **Try it on a phone.** Buttons at least 44 pixels high, and nothing that needs hovering.
- **Watch the height.** Under a reply, a game can be 960 pixels high. The rest is cut off.
- **Keep it short.** A game sits between two messages. Half a minute is plenty.
- **Let it be lost.** A result either way moves the story. “Try again” doesn’t.
- **Slow devices exist.** Check `game.quality` and draw less when it says `'low'`. A game that stays slow is paused until the user presses it.
- **Save the moves.** `game.setView({ round: 3 })` keeps a small record in this browser, and `game.view` gives it back after a reload.

## What a game can’t do[#](https://janitorai.com/docs/scripts/games#sealed)

It runs in a sealed frame. It can’t load anything from the internet, open links, see the chat, or ask for a password. If its code fails, the user gets a note with a button to try again, and a way to tell you about it.

Games show on the website, under new and regenerated replies. When the chat goes on, only the title stays under the older reply. In our phone apps the user gets the reply without the game, so the story has to work without it.

## Keep versions of a game[#](https://janitorai.com/docs/scripts/games#versions)

A game’s code can also live beside your script, as numbered versions. The script then only says which one to use:

Version 3 of the lock

```javascript
context.games = [
  {
    name: 'lockpick',
    game: 'lockpick@3',
    show: true,
    data: { order: [2, 0, 3, 1], picks: 3 },
  },
];
```

[Janitor](https://janitorai.com/docs/scripts/janitor) keeps the games it makes in the script you have open this way, and each change to one of them is a new version. For a game whose code is in your script, open **Play**, press **What the script did** under the reply, then **Details**, then **Keep versions**.

A version never changes. To go back, pick an older one in the menu beside the game. That changes the number in your code, so other chats get it when you publish. Replies that are already there keep the version they were made with.

To change the code by hand, choose **Put the code back in the script**, edit it, and press **Keep versions** again. Put it back too before you copy the code into another script, because the versions stay with this one.

Write the name and number as plain text, as above. The chat looks for them in your code before it runs.

## Start from a finished one[#](https://janitorai.com/docs/scripts/games#templates)

In an empty script, press **Start from a template**. There are fifteen games to take apart, under **Games**. Each is one script you can read from top to bottom.
