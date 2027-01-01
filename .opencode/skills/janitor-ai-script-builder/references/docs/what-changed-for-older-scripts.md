# What changed for older scripts

> Converted from the Janitor AI Scripts documentation archive.

# What changed for older scripts

If you made scripts before this version, they still run, on the same bots, in the same order. You don’t have to do anything. Here is what is different when you open one.

## One kind of script[#](https://janitorai.com/docs/scripts/whats-new#one-kind)

There used to be two kinds, lorebooks and code scripts. Now a script holds entries, code, or both, under two tabs.

Your lorebooks open on the **Entries** tab with every entry in place. They stay entries only: for code, make a new script on the same bot. Your code scripts open on **Code**, and you can add entries beside it.

## The bot comes first[#](https://janitorai.com/docs/scripts/whats-new#bot-first)

**New Script** now asks which bot the script is for, and that is all it asks. The script is on your bot from the start, and nobody else gets it before you publish. The templates are in the editor: press **Start from a template** while the script is empty. **Play** shows the bot and its first message, and what you make shows up under it.

## Saving is not publishing[#](https://janitorai.com/docs/scripts/whats-new#drafts)

The editor saves your work as a draft while you type, and bots keep using the last version you published. The line next to the script’s name says which is which. When you’re happy, press **Update**.

Settings are the exception. They have no draft and go live as soon as you save them.

## A test chat inside the editor[#](https://janitorai.com/docs/scripts/whats-new#test)

**Test** opens a chat in the editor that uses the draft. You can read errors and `console.log` there, and see what your script changed in each reply. [How to test](https://janitorai.com/docs/scripts/test) **Play** runs through your story without a model. A button under the box takes you from one to the other. [How to play](https://janitorai.com/docs/scripts/test#play)

## New things your code can do[#](https://janitorai.com/docs/scripts/whats-new#code)

- Draw in the chat: [light, chapter cards, trackers, dice and choices](https://janitorai.com/docs/scripts/scene).
- Put a [game](https://janitorai.com/docs/scripts/games) under a reply.
- Keep a [save](https://janitorai.com/docs/scripts/memory#save) for each user that outlives the chat, and a [score board](https://janitorai.com/docs/scripts/memory#board).
- Read what the user said without digging for it: `context.chat.last_user_message`.

## Two habits worth dropping[#](https://janitorai.com/docs/scripts/whats-new#habits)

**Guessing the turn from `message_count`.** It counts messages, both sides, and some apps send only the end of a long chat. Count turns yourself in [chat state](https://janitorai.com/docs/scripts/memory#state).

**`Math.random()` for things that matter.** It rolls again when the user regenerates, so a bad roll can be retried until it’s good. `context.chat.luck` holds random numbers that stay the same for the same message. [How to roll](https://janitorai.com/docs/scripts/code#luck)
