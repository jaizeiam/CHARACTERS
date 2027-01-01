# How a run works

> Converted from the Janitor AI Scripts documentation archive.

# How a run works

Every time the bot is about to write, its scripts run first. This page is the order things happen in, and what is kept afterwards. Most “why did it do that” questions end here.

1. **A message arrives**The user writes, or asks for the reply again.
2. **Your scripts run**They change the bot’s text for this one reply.
3. **The bot answers**The model reads the card, your changes and the chat.
4. **What you kept is saved**Chat state and the scene go with the reply.

## When a script runs[#](https://janitorai.com/docs/scripts/how-it-runs#when)

Before every reply, but not only then. The script also runs when the user regenerates or continues a reply, when the chat’s memory summary is written, and when the user asks for a suggested message. `context.chat.mode` tells you which one it is:

| `mode` | What is being written |
| --- | --- |
| `new` | A reply to a new message |
| `regenerate` | The same reply again |
| `continue` | The rest of a reply that stopped |
| `summary` | The chat’s memory summary |
| `suggestion` | A message for the user to send |
| `opening` | The first word after a break. See [moments](https://janitorai.com/docs/scripts/moments) |
| `arrive` | Nothing. A new chat was opened. See [start before the first message](https://janitorai.com/docs/scripts/scene#arrive) |

Most scripts never look at `mode`. Check it when you count something, so that a summary doesn’t count as a turn.

## Every run starts empty[#](https://janitorai.com/docs/scripts/how-it-runs#fresh)

A variable you set is gone by the next reply. This counts to one, forever:

Does not work

```javascript
let visits = 0;
visits += 1;
```

What you want to keep goes in one of the places made for it, described in [Memory](https://janitorai.com/docs/scripts/memory). Changes to the bot’s text aren’t kept either: `context.character.scenario += "..."` holds for one reply and never touches the bot’s card. If something is still true, your script has to say it again next time.

## What is kept, and when[#](https://janitorai.com/docs/scripts/how-it-runs#kept)

|  | New reply | Regenerated | Continued, summary, suggestion |
| --- | --- | --- | --- |
| [Chat state](https://janitorai.com/docs/scripts/memory#state) | Kept | Kept, in place of the old reply’s | Dropped |
| [Scene](https://janitorai.com/docs/scripts/scene) | Kept | Kept, in place of the old reply’s | Dropped |
| [Player save](https://janitorai.com/docs/scripts/memory#save) and [scores](https://janitorai.com/docs/scripts/memory#board) | Kept | Dropped | Dropped |

Regenerating rewinds first. If trust was 3 before the reply and 4 after it, the second try starts from 3 again, so nobody can farm trust by pressing regenerate.

## Several scripts on one bot[#](https://janitorai.com/docs/scripts/how-it-runs#order)

They run one after another, in the order you see under **Script order on your bots** in the script’s menu. Each one sees the personality, scenario and example dialogs as the script before it left them. Each has its own chat state, but they all share one [scene](https://janitorai.com/docs/scripts/scene).

Move one up or down there and the new order is used from the next reply.

## Code and entries together[#](https://janitorai.com/docs/scripts/how-it-runs#together)

The code runs first, and then the keywords are checked against the real chat. Your code can send an entry that no keyword asked for, or hold one back. [How to do that](https://janitorai.com/docs/scripts/entries#from-code)

If the code stops with an error, the entries in that script stay out of the reply too.

## When something goes wrong[#](https://janitorai.com/docs/scripts/how-it-runs#errors)

A script that fails changes nothing, and the bot still answers. The user sees no error. Your other scripts run as usual.

You see the error in the test chat, right under the reply. Press it to open **Debug**, which has the details. [How to test](https://janitorai.com/docs/scripts/test)

## The run budget[#](https://janitorai.com/docs/scripts/how-it-runs#budget)

One run may use 2,000 ticks. A tick is an amount of work, not a length of time, and a normal script uses a handful. You can only run out by looping over something huge, or by matching a very slow pattern again and again. A script that runs out is stopped with `ScriptBudgetError`, which counts as an error like any other.
