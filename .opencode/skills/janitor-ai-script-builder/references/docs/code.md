# Code

> Converted from the Janitor AI Scripts documentation archive.

# Code

Code is ordinary JavaScript with one object to work on, `context`. You read the chat from it, and you write what the bot should know into it.

## Your first line[#](https://janitorai.com/docs/scripts/code#first-line)

Always true[Start a script with this](https://janitorai.com/scripts/new?example=first-line)

```javascript
context.character.scenario += ' It has been raining for three days.';
```

Before each reply, this adds a sentence to the bot’s scenario. The model reads it, and the bar gets a wet doorstep.

Two details matter. `+=` adds to what the creator wrote on the card, while `=` would throw it away. And the text starts with a space, so it doesn’t stick to the last word on the card.

## React to what the user said[#](https://janitorai.com/docs/scripts/code#react)

She notices the key[Start a script with this](https://janitorai.com/scripts/new?example=react)

```javascript
const said = context.chat.last_user_message.toLowerCase();

if (said.includes('brass key')) {
  context.character.scenario +=
    ' {{user}} has the brass key. {{char}} recognizes it and is afraid.';
}
```

`last_user_message` is the newest thing the user wrote. Lowercase it before you compare, or “Brass key” gets past you. You can write `{{user}}` and `{{char}}` in this text, and the names are filled in later.

This version forgets. One message later nobody has said “brass key” and she’s no longer afraid. To make it stick, [remember it](https://janitorai.com/docs/scripts/memory#state).

> A word isn’t a meaning. “I don’t have the brass key” also contains “brass key”. Look for something only one situation would produce, or let the user [press a choice](https://janitorai.com/docs/scripts/scene#choices) when it matters.

## Where to write[#](https://janitorai.com/docs/scripts/code#where)

A script can change three pieces of text. Everything else on `context.character` is there to read.

| On `context.character` | Good for |
| --- | --- |
| `scenario` | What is true right now: the place, the mood, what just happened. Start here. |
| `personality` | How the bot behaves now: she trusts them, she’s drunk, she’s hiding something. |
| `example_dialogs` | Lines that show a way of speaking. |

Say what is true, in one or two short sentences. The model follows “The back door is bolted” much better than a paragraph of rules about doors. And write it for the bot, not about your code: “Trust is 4” means nothing to a bartender, “She has started to like them” does.

## Read more of the chat[#](https://janitorai.com/docs/scripts/code#messages)

`context.chat.last_messages` holds the newest messages, oldest first. Each has `message` and `is_bot`.

Did either of them mention the fire?

```javascript
const recent = context.chat.last_messages;
const aboutFire = recent.some((m) => /\bfire\b/i.test(m.message));

if (aboutFire) {
  context.character.scenario += ' The room has gone quiet. People are listening.';
}
```

`\b` marks the edge of a word, so “fireplace” doesn’t count. It only knows the letters a to z. If your chats use accents or another alphabet, leave it out.

You get three messages unless you change **Message Depth** under **Configure → Behavior**. Ten is the most. For anything older, [write it down](https://janitorai.com/docs/scripts/memory#state) when it happens.

## Roll dice fairly[#](https://janitorai.com/docs/scripts/code#luck)

`context.chat.luck` holds six random numbers from 0 up to 1. They stay the same however often the user regenerates, and change with the next message.

A d20

```javascript
const roll = 1 + Math.floor(context.chat.luck[0] * 20);

if (/\b(pick|force) the lock\b/i.test(context.chat.last_user_message)) {
  context.character.scenario +=
    roll >= 12
      ? ' {{user}} gets the lock open without a sound.'
      : ' The pick snaps. Someone in the next room stands up.';
}
```

Use `luck[1]` for a second die, and so on. `Math.random()` works too, but it rolls again with every regenerate.
You can also [show the dice](https://janitorai.com/docs/scripts/scene#dice) above the reply.

## Stop early[#](https://janitorai.com/docs/scripts/code#return)

`return` ends the script there. Everything it did up to that point counts.

Not for memory summaries

```javascript
if (context.chat.mode === 'summary') return;
```

## What JavaScript you have[#](https://janitorai.com/docs/scripts/code#javascript)

Modern JavaScript: `let` and `const`, arrow functions, template literals, `?.` and `??`, classes, regular expressions, `Map`, `Set`, `JSON`, `Math` and `Date`.

What isn’t there, and what happens if you try:

| You write | What happens |
| --- | --- |
| TypeScript types | A syntax error. Take the types out. |
| `fetch` and other network calls | They don’t exist. A script can’t reach the internet. |
| `setTimeout`, `async`, `await` | A script runs once, from top to bottom, and can’t wait. `setTimeout` stops it with an error, and so does an `await` that isn’t in an `async` function. Inside one, the lines after the `await` never run. |
| `import`, `require` | Everything lives in the one script. |
| `eval`, `Proxy`, `Reflect`, `globalThis[...]` | Not allowed. The editor marks the line, and publishing is refused. |
| `while (true)` | Not allowed, even with a `break` inside. Give the loop a condition that ends. |
| `toLocaleString()` | Runs, but leaves numbers as they are and writes every date the American way. |

`Date` gives you the server’s clock in UTC. You can’t tell what time it is where the user is, so don’t build a script on “good morning”.

## Look inside[#](https://janitorai.com/docs/scripts/code#log)

`console.log` prints to the **Debug** tab of your test chat, under **Console**. Users never see it.

See what you're working with

```javascript
console.log(context.chat.mode, context.chat.last_messages);
```

The full list of what’s on `context` is in the [reference](https://janitorai.com/docs/scripts/reference).
