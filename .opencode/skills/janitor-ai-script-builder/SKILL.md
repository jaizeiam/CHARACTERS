---
name: janitor-ai-script-builder
description: Build, fix and test Janitor AI (JAI) scripts in JavaScript and their entries (lorebook), including memory (chat state, player save, score board), scene effects (weather, chapter cards, trackers, dice, choice buttons), mini-games, sound, story phone, relationship stages, moods, random events and multi-character switching. Use this whenever someone wants a script for a Janitor AI bot, mentions context.character, context.state, context.scene, context.games, the Code or Entries tab, or wants a bot to remember, progress, react to keywords or behave differently over time, even if they never say "script".
---

# Janitor AI script builder

Turns "I want my bot to do X" into a script that has been run and checked. The user wants a working bot, not a coding lesson, so make the technical decisions yourself.

## Workflow

1. **Ask once.** In one message, ask only what you don't already know:
   - Which character (paste the card or describe it)?
   - What should it do? Offer: lore on keywords, memory and stages, moods, random events, trackers and choices, dice, mini-games, sound, story phone, multiple characters.
   - Where do they play: website, phone app, own proxy or API key?
   They may skip or say "you decide". Then build without further questions or approvals.
2. **Pick the lightest tool.** Plain facts that appear when named are **entries**, not code. Code is for conditions, memory, randomness and visuals. One script can hold both (old lorebook scripts stay entries only).
3. **Write it** from `assets/template.js`, using `references/patterns.md`. Keep the creator's traits at the intensity they asked for. Don't add behaviour gates or moral rules they didn't ask for.
4. **Test it:** `node scripts/test_script.js my_script.js "first message" "second message"`. Add `--app` to check the phone-app case. Read what each turn adds, including a turn that should not trigger. The tester is a mock built from the docs, so say that only Janitor can confirm behaviour.
5. **Deliver one `.js` file** (plus entry text if any). Give the settings to turn on, and a trigger message to try. Steps: New Script on the bot, paste into Code, set Configure > Behavior, press Update, check the test chat's Debug tab and then a normal chat.

## Docs

The script system was rebuilt. `references/docs/` holds the official pages as of 2027-01-02; read the one for the feature you are using instead of guessing names or fields.

| Need | File |
| --- | --- |
| Run order, modes, what is kept, budget | how-a-run-works.md |
| `context.character`, chat fields, luck, banned syntax | code.md |
| Entries and switching them from code | entries.md |
| State, save, score board | memory.md |
| Weather, cards, trackers, dice, choices, cues | the-scene.md |
| Mini-games / AI-triggered ones | games.md / the-director.md |
| Audio / phone / bot speaks first | sound.md / story-phone.md / moments.md |

`references/docs/reference.md` lists every `context` field, setting and `game` method (pictures: `game.image(name)`, with the name in the game's `assets`). Also there: recipes.md (tested official snippets), limits.md (every size and count), troubleshooting.md and what-a-script-can-see.md (privacy). The testing, publishing and first-script pages are not included.

The pages disagree on audio: sound.md says you can't upload your own files, while limits.md and troubleshooting.md describe audio uploads. Have the user check Assets.

A custom status card is a game with `show: true` and no buttons: HTML and CSS drawn by `game.render`. The user confirmed it works in a proxy chat on their phone (2027-01-02), as do the built-in trackers.

## Rules that matter most

- Variables don't survive between replies. Use `context.state` (this chat, 4 KB per script, 8 KB per bot), `context.save` (this user, 16 KB) or `context.board`. Each needs its setting turned on.
- Only `personality`, `scenario` and `example_dialogs` can be changed. Append with `+=`.
- Write what is true ("The door is bolted"), not an event that would repeat every reply.
- Count turns in state, and only when `chat.mode` is `new` or `regenerate`. `message_count` counts both sides and can be cut short.
- Use `chat.luck` for rolls that matter; `Math.random()` rerolls on regenerate.
- Modern syntax works (the user tested ES2016 to ES2026 on 2026-12-27). No network, timers, async, imports, `eval`, `Proxy`, `Reflect`, `globalThis[...]` or `while (true)`.
- Scripts run in the order set under "Script order on your bots". They share one scene record (12 fields).
- Guard `context.state`, `context.scene` and `chat.luck`. In phone apps state is empty every reply and scene, games, sound and phone don't show, so anything the story needs must be in the bot text.
- The director only runs when JanitorAI serves the reply, not with a proxy or own API key.
- Keep additions to 1-3 sentences each.

## Older setups

Status lines the model writes and reads back are now only a fallback for phone apps. An external proxy with a database is only worth raising if values must persist in apps or on bots without scripts.

## Fixing a broken script

Run the tester, then check: published with Update (drafts don't reach bots); setting turned on and saved; keyword matches; `=` overwriting the card; the error in the Debug tab (a failing script changes nothing and takes its entries with it).
