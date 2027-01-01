# The director

> Converted from the Janitor AI Scripts documentation archive.

# The director

The director is a second, smaller model that reads the chat right after the bot’s reply. It can offer choices, roll dice or start one of your games, without a line of code to say when.

Use it when “the right moment” is easy to describe and hard to test for. Use [code](https://janitorai.com/docs/scripts/scene#choices) when the rules matter, because the director uses its own judgment and will sometimes pass on a moment you’d have taken.

## Turn it on[#](https://janitorai.com/docs/scripts/director#on)

Under **Configure → Behavior → Director tools**:

- **Offer choices** puts a few things to say or do under the reply.
- **Roll dice** rolls when someone tries something that could fail.

In **Director instructions**, say when. One plain rule works better than five:

> Roll a d20 when the user tries something dangerous. Don’t roll for talking.

You have 600 characters. The director rolls after the reply, so the bot plays out the result in its next one. Your script isn’t told what the director rolled or offered.

## Let it start a game[#](https://janitorai.com/docs/scripts/director#games)

Give a [game](https://janitorai.com/docs/scripts/games) a `description` in place of `show`, and the director decides when it begins. `inputs` are things it fills in for you.

It starts when they try the lock

```javascript
context.games = [
  {
    name: 'lockpick',
    title: 'Pick the lock',
    description: 'Start it when the user tries to pick the cellar lock.',
    inputs: { tool: 'What they pick the lock with' },
    js: "game.render('You work ' + (game.inputs.tool || 'a hairpin') + ' into the lock.');",
  },
];
```

A description may be 300 characters. A game can have 6 inputs, and any of them may come back empty, so have a fallback like `'a hairpin'`.

## When it doesn’t run[#](https://janitorai.com/docs/scripts/director#when)

Only on new and regenerated replies on the website, and only when JanitorAI serves the reply. If your script already shows dice, choices or a game in a reply, the director doesn’t add more of the same, and it offers no choices after an ending. If the user chats through their own API key or a proxy, the director stays out of it. Games and clips with `show: true` still appear.
