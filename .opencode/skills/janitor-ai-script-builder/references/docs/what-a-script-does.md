# What a script does

> Converted from the Janitor AI Scripts documentation archive.

# What a script does

A bot’s card sets how the story starts. A script decides what happens next: what the bot knows, what it remembers, and what changes when the user does something.

Below, one bartender answers the same three messages twice. Switch between **Card only** and **With script** and watch the second message, when a brass key lands on the bar.

"Quiet night. Pour me a rum and tell me what's new down at the docks."

She slides a chipped glass across the counter with an easy smile. "Same fog, same customs men. Nothing worth losing sleep over."

It's a quiet night at the harbor bar. She pours a rum.

`context.character.scenario`

The script never writes the reply. It changes what the model reads just before the model writes, so the bot still sounds like itself.

## Entries and code[#](https://janitorai.com/docs/scripts#entries-and-code)

A script can hold two things. Use either one, or both.

**Entries** are pieces of text the bot gets only when they matter. Write what happened the night of the harbor fire, give it the keyword `fire`, and the bot knows about it whenever someone brings the fire up. There is nothing to program. [How entries work](https://janitorai.com/docs/scripts/entries)

**Code** is JavaScript that runs before each reply. It reads the last few messages, remembers things, and changes the bot’s text for that one reply. [How code works](https://janitorai.com/docs/scripts/code)

## Find the right tool[#](https://janitorai.com/docs/scripts#pick)

| You want | Use |
| --- | --- |
| A world too big for the bot’s card | [Entries](https://janitorai.com/docs/scripts/entries) |
| A character who warms up slowly, or holds a grudge | [Code](https://janitorai.com/docs/scripts/code) with [chat state](https://janitorai.com/docs/scripts/memory#state) |
| A bot that knows the user again in a new chat | [Player save](https://janitorai.com/docs/scripts/memory#save) |
| Rain on the window, chapter cards, dice, choices to press | [The scene](https://janitorai.com/docs/scripts/scene) |
| A lock to pick or a card game under the reply | [Games](https://janitorai.com/docs/scripts/games) |
| A voice, a song, the sea behind the whole chat | [Sound](https://janitorai.com/docs/scripts/sound) |
| A phone the character texts on | [Story phone](https://janitorai.com/docs/scripts/phone) |
| A bot that speaks first when someone comes back | [Moments](https://janitorai.com/docs/scripts/moments) |

## What you need[#](https://janitorai.com/docs/scripts#need)

An account and a bot of your own. Scripts only go on bots you made.

You don’t need to know how to program. Entries are plain writing, and [Janitor](https://janitorai.com/docs/scripts/janitor) can write the code with you.

Scripts run wherever people chat with your bot. Chat state, the scene, games and sound work on the website only, not in our phone apps yet.

Making and running scripts is free. Generating audio has a price, and you see it before you agree.

## Where to start[#](https://janitorai.com/docs/scripts#start)

- New to this? [Make your first script](https://janitorai.com/docs/scripts/first-script). It takes about ten minutes and ends with a bot that knows a secret.
- Have scripts from before? [Read what changed](https://janitorai.com/docs/scripts/whats-new). They keep working as they are.
- Know some JavaScript? Skim [how a run works](https://janitorai.com/docs/scripts/how-it-runs), then take something from the [recipes](https://janitorai.com/docs/scripts/recipes).
