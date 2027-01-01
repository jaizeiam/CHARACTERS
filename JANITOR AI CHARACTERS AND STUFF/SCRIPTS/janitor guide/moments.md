# Moments

> Converted from the Janitor AI Scripts documentation archive.

# Moments

Someone closes the chat on Friday and opens it on Sunday. A moment lets the bot speak first.

## Add one[#](https://janitorai.com/docs/scripts/moments#add)

Go to **Configure → Moments** and press **Add moment**. A moment has two parts: how many hours the user must have been away, and what the bot should do.

> 48 hours. “Mention that the lamp in the window was left on for them. Don’t ask where they were.”

When they come back after that long, the bot writes one message before they do. Then it waits. It won’t write another until they answer. This happens on the website, and by itself only with JanitorAI’s free model. People who use an API key, a proxy or the Router get it once they turn on **Let bots message first** under **Customize** in the chat’s menu, and anyone can turn it off there. In our phone apps the bot waits for the user, as always.

Write a direction, not the message itself. The bot puts it in its own words, in its own voice, knowing what happened in the chat.

## More than one[#](https://janitorai.com/docs/scripts/moments#several)

If several fit, the one with the longest time wins. So you can have something small after eight hours, and something else after a week. A script can have 8 moments, from 1 to 720 hours, with 600 characters each.

> Moments are settings, and settings have no draft. They go live in your bots when you save. The test chat doesn’t play them. To try one, set it to 1 hour, write to the bot in an ordinary chat, and open that chat again an hour after the last message.

## In code[#](https://janitorai.com/docs/scripts/moments#code)

Your code runs for this message too, with `context.chat.mode` set to `'opening'`. Chat state is kept, so you can move time along:

While you were gone

```javascript
const { state } = context;

if (context.chat.mode === 'opening') state.sailed = true;

if (state.sailed) {
  context.character.scenario += ' The ship {{user}} was waiting for has sailed.';
}
```
