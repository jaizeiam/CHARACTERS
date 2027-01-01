# Entries

> Converted from the Janitor AI Scripts documentation archive.

# Entries

An entry is a piece of text and the words that bring it up. When one of its keywords appears in the chat, the bot gets the text for that reply. The rest of the time it takes no room.

Type something to the bartender:

Your message

- **The harbor fire**`fire``arson``burned down`*Sent with this reply*
- **The brass key**`brass key``back room`*Stays out*
- **How the bar talks**Always on*Sent with this reply*

## Write one[#](https://janitorai.com/docs/scripts/entries#write)

On the **Entries** tab, press **Add Entry**. Only two fields matter at first.

**Lore** is what the bot reads. Write it the way you’d tell a friend who has to play the part: “Marlow owned the warehouse and was the only one insured. Everyone at the bar suspects him and nobody says it.” Facts, not instructions, and no longer than it needs to be.

**Trigger keys** are the words that bring it up, separated by commas. Think of what a user would type, not what you’d call it: `fire, burned down, arson`, not `harbor incident`.

**Entry Name** is for you and for your code. The bot never sees it.

## How keywords match[#](https://janitorai.com/docs/scripts/entries#keywords)

- One keyword is enough.
- Capitals don’t matter, unless you turn on **Case Sensitive** under **Advanced** in the entry.
- New entries match whole words: `king` finds “the king’s hall” but not “kings” or “liking”. List the forms you need, like `king, kings`.
- Chinese, Japanese, Korean, Thai, Lao, Khmer and Burmese match anywhere in the text, because they don’t put spaces between words the same way.
- The bot’s own replies count too. If she mentions the fire, the entry comes up.
- The search covers the last three messages. Change **Message Depth** in **Configure → Behavior** for the whole script, or **Depth** under **Advanced** on one entry.

One entry never sets off another. If the fire entry mentions Marlow and Marlow has an entry of his own, he still has to come up in the chat.

## Always on[#](https://janitorai.com/docs/scripts/entries#always)

Turn on **Always on** for text the bot should have in every reply, like the way people talk in this town. It takes room in every reply too, so keep these few and short.

## Patterns[#](https://janitorai.com/docs/scripts/entries#regex)

A keyword between slashes is a regular expression: `/lock(s|ed)?/`. It ignores capitals until you add flags of your own, and then your flags are all it gets. Write `/lock/gi`, not `/lock/g`.

## More control[#](https://janitorai.com/docs/scripts/entries#advanced)

Open **Advanced** in an entry.

| Setting | What it does |
| --- | --- |
| Secondary Keys | A second condition. The message with the keyword must also have these words in it, or must not. |
| Placement | Where the text goes. **Default** is right for most lore. **Scenario** puts it closer to what is happening now. |
| Probability | A chance out of 100. It is rolled for every message that matches, so with three matching messages 50 is closer to 88. |
| Min Messages | Keeps the entry out until the chat has this many messages, counting both sides. |
| Group Label(s) | Of the entries that share a label, only one is sent. It’s picked at random, unless the settings next to the label say otherwise. |
| Activation Conditions | Choose **Advanced (Script)** to let a short piece of JavaScript decide instead of keywords. The entry is sent only when the code returns `true`. |

`{{user}}` and `{{char}}` are filled in when the entry is placed in personality, scenario or example dialogs. With **Default** they stay as they are, so write the names out or say “the visitor”.

## How much fits[#](https://janitorai.com/docs/scripts/entries#room)

Entries go in from top to bottom until this script has used half of the bot’s context. One that doesn’t fit is left out whole, and shorter ones after it can still get in. Put what matters most at the top, and don’t give it a group label: entries with a label always go in last. To drag them, press **⋯** next to **Add Entry**, then **Reorder entries**.

## Try it without a chat[#](https://janitorai.com/docs/scripts/entries#try)

**Check trigger keys** checks one message against all your entries and tells you which come up. It looks at keywords only, so it won’t run your code or remember earlier messages.

## Bring entries from elsewhere[#](https://janitorai.com/docs/scripts/entries#import)

Press **⋯** next to **Add Entry**. **Import JSON** reads lorebooks exported from here and from SillyTavern. Some settings from SillyTavern work differently here:

- `disable: true` is ignored, so switch those entries off again.
- The comment lands in **Comment**, not in the name.
- `order` decides which entries go in first, highest first, wherever you drag them in the list.
- `depth` is how many messages are searched.
- `sticky` and `cooldown` do nothing, and keywords never bring up an entry with a `delay` above 0.

**Upload text** turns each `.txt` or `.md` file into one entry.

## Switch entries from code[#](https://janitorai.com/docs/scripts/entries#from-code)

When the script has code too, the code can send an entry whatever its keywords say, or keep it back. Use the entry’s name.

Never tell Marlow

```javascript
const persona = context.chat.persona_name ?? '';

if (/marlow/i.test(persona)) {
  // The user is playing the man who did it.
  context.entries.push({ name: 'The harbor fire', on: false });
  context.entries.push('How she treats Marlow');
}
```

This is also how you keep a secret. An entry with no keywords stays out of the chat until your code sends it, so no user can get it out by asking.

The choice lasts one reply. An entry your code sends skips the chance, the group and the half-of-the-context limit.
