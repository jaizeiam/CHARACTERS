# Memory

> Converted from the Janitor AI Scripts documentation archive.

# Memory

A script forgets everything between replies unless you write it down. There are different places to write, and the right one depends on how long something should last.

|  | Lasts for | Good for |
| --- | --- | --- |
| [Chat state](https://janitorai.com/docs/scripts/memory#state) | This chat | Trust, inventory, what has been found out |
| [The scene](https://janitorai.com/docs/scripts/scene#record) | This chat | A few facts the chat itself should show, like rain or a trust bar |
| [Player save](https://janitorai.com/docs/scripts/memory#save) | This user, in all their chats with the bot | Endings seen, a name the bot gave them |
| [Score board](https://janitorai.com/docs/scripts/memory#board) | Everyone who plays | High scores |

## Chat state[#](https://janitorai.com/docs/scripts/memory#state)

Turn on **Chat state** under **Configure → Behavior**. If your code already uses it, the editor offers to turn it on for you.

`context.state` is a plain object. It starts as `{}`, and what you leave in it is there on the next run.

She never forgets the key[Start a script with this](https://janitorai.com/scripts/new?example=remember)

```javascript
const state = context.state;
const said = context.chat.last_user_message.toLowerCase();

if (said.includes('brass key')) {
  state.sawKey = true;
}

if (state.sawKey) {
  context.character.scenario +=
    ' {{char}} knows {{user}} has the brass key. She is afraid of it.';
}
```

The pattern is always the same: read the message, update the state, then say what is true. That last step runs on every reply, because the bot’s text starts fresh each time.

> Chat state is kept on the website. In our phone apps it is `{}` again on every reply for now, so your script has to make sense from an empty state too.

### It follows the story[#](https://janitorai.com/docs/scripts/memory#state-story)

State belongs to a place in the chat, not to the clock. Regenerate a reply, and the script starts from the state before it. Delete messages, and the state goes back with them. A new chat starts empty.

### Say the result, not the event[#](https://janitorai.com/docs/scripts/memory#state-result)

This sentence is added to every reply from now on, so it must stay true:

- Write “The back door is bolted.” That’s still true in an hour.
- Don’t write “She gets up and bolts the back door.” She’ll get up and bolt it again in every reply.

If you want the moment itself, tell it only on the run where it happens:

Once, then the result

```javascript
const state = context.state;
const said = context.chat.last_user_message.toLowerCase();

if (!state.bolted && said.includes('brass key')) {
  state.bolted = true;
  context.character.scenario += ' {{char}} gets up and bolts the back door.';
} else if (state.bolted) {
  context.character.scenario += ' The back door is bolted.';
}
```

### Count turns[#](https://janitorai.com/docs/scripts/memory#state-turns)

From the tenth reply on

```javascript
const state = context.state;
const isTurn = context.chat.mode === 'new' || context.chat.mode === 'regenerate';

if (isTurn) {
  state.turns = (state.turns ?? 0) + 1;
}

if (state.turns >= 10) {
  context.character.scenario += ' It is almost closing time.';
}
```

A regenerated reply counts once, not twice, because its state starts from before the first try.

### What fits[#](https://janitorai.com/docs/scripts/memory#state-room)

State is saved as JSON: text, numbers, true and false, lists and plain objects. No functions, `Map` or `Set`. If it grows past 4 KB, that change is dropped and the old state stays, so keep the last ten things instead of all of them. All scripts on a bot share 8 KB.

## Player save[#](https://janitorai.com/docs/scripts/memory#save)

Turn on **Player save** in the same place. `context.save` works like state, with two differences: it belongs to the user and not to the chat, and it never goes back.

She remembers you[Start a script with this](https://janitorai.com/scripts/new?example=regular)

```javascript
const { chat, save } = context;

// The first message of a new chat.
if (chat.mode === 'new' && chat.message_count <= 2) {
  save.visits = (save.visits ?? 0) + 1;
}

if (save.visits > 1) {
  context.character.scenario +=
    ` {{user}} has been here before. This is visit number ${save.visits}. {{char}} remembers.`;
}
```

A save changes only on a new reply. Regenerating leaves it alone, and so does deleting messages. Use it for things that happened, not for things that may still be undone.

Up to 16 KB for one script. All scripts on a bot share 64 KB. You can’t look into other people’s saves.

## Score board[#](https://janitorai.com/docs/scripts/memory#board)

Turn on **Score board**, and `context.board` holds the ten best scores on this bot, how many people have one, and where this user stands. Set `context.board.score` to a whole number to send in a score.

Best score

```javascript
const { board, state } = context;

if (state.finished) {
  board.score = state.points;
}

if (board.rank === 1) {
  context.character.scenario += ' Nobody has ever done this better than {{user}}.';
}
```

Only a person’s best score counts, and the board has no names on it. The new score shows up on the next run.

## If context.state is undefined[#](https://janitorai.com/docs/scripts/memory#undefined)

The setting is off. Reading `context.state.trust` then stops the script with an error. Turn it on, and check that you saved the settings.
