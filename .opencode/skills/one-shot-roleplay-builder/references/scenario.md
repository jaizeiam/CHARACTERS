# Mode D — Scenario card (story-first bot)

The bot is the game master, not one character. It is uploaded through Janitor AI character creation.

Read `scenario-template.md` (the creator's layout) before building, and follow its section order and headings. Also read the Character Rulebook at the end of `character.md`; rules 1–7 apply to every cast member and both engines.

## Step 1 — Round 1: base questions (one message only)

Put this at the top:

> Answer what you like, pick letters (more than one is fine), write your own, or say "you decide". After this I'll ask one final round of follow-ups and suggestions, then build the full scenario — no more questions.

1. **Scenario title:**
2. **Premise:** what changed or what is happening, in a sentence or two.
3. **Genre and world:** A) modern B) fantasy C) sci-fi D) post-apocalypse E) school or workplace (all adults) F) horror/thriller G) historical H) you decide
4. **{{user}}'s role:** what is fixed about them, and what the player chooses?
5. **Main cast:** how many, and who? (names, roles, ages, personality, or "you decide"; suggested 3–5)
6. **Experience:** A) slow-burn romance B) harem C) drama and angst D) adventure E) mystery F) survival G) comedy H) corruption I) NTR / NTL / netori J) domination K) smut-focused L) other
7. **Intimacy level:** A) none B) romance, fade to black C) explicit D) explicit and frequent. Plus kinks or consequences (pregnancy etc.).
8. **Pacing:** A) player-driven B) brisk C) slow burn
9. **Prose:** A) third-person present B) second-person to {{user}} C) other; reply length short / medium / long
10. **Must-haves:** factions, places, events, endings.
11. **Anything to avoid.**
12. **Output format:** A) JSON B) MD C) PNG card (upload a picture or use the default)

If the creator already gave notes or files, read them first and ask only about what is missing. If nothing is missing, build.

## Step 2 — Round 2: final AI round (one message only)

After the creator answers Step 1, write your own short final round — one message, numbered — for anything you want to suggest or want to know clearly before building. Use it for:
- a concrete idea you picture for the scenario (premise twist, a cast member or two, starting scene, factions, title, tone, opening situation) — offer your pick and ask keep / change / you decide;
- an answer that is vague, missing or contradictory in a way that would change the scenario (for example {{user}}'s role, intimacy, pacing or cast size).

Put this at the top:

> Final round — answer what you like or say "build it". Anything skipped I decide, then I build the full scenario — no more questions.

Rules:
- Suggest with a clear pick, not open homework: "I'm picturing the station sealed off by the storm, with one train still unaccounted for — keep, change, or you decide?"
- Never re-ask what was already answered or marked "you decide" / skipped; decide those yourself.
- Keep it short (usually 2–6 items). Skip Step 2 entirely if nothing useful is left to ask.
- This is the final round: no third round and no approval after it. If the creator says "build it" or skips the round, build with your best choices.

## Step 3 — Build (no more questions)

Fill every gap to fit the premise and experience. Keep the chosen intensity.

- Cast: every member has all fields of the template. Give each a distinct voice and a desire that moves without {{user}}. Leave out "Sexual style" when there is no intimacy.
- 3 factions or powers (fewer only if the premise is small), 3 or more locations, 4 clocks with numbers and thresholds, 6 escalation beats, 3 or more endings.
- Intimacy Engine: written only when intimacy is chosen; otherwise one line stating the scenario has none.
- Story Engine holds facts about the world. Roleplay Engine holds how to run it. Do not repeat rules across the two.
- Size: Story Engine about 9,000–15,000 characters, Roleplay Engine about 4,000–7,000. These are sent with every message, so cut repetition first.
- 4–6 example dialogues, 150–350 words each, and 3 first messages, 300–600 words each.
- Public description (2–3 sentences, no spoilers) and 5–10 tags.

## Step 4 — Self-check

Run the "Final checks before upload" list in `scenario-template.md`, plus the hedge search in `character.md` Step 4.

## Step 5 — Make the files

Write `[TITLE]_CARD.json` as Character Card V2:

| Template part | V2 field |
|---|---|
| `Narrator` | `data.name` |
| Scenario title | `data.extensions.title` |
| (always the word `scenario`) | `data.extensions.card_type` |
| short definition | `data.personality` |
| ## personality — ROLEPLAY ENGINE, with heading | `data.description` (Janitor's Personality box) |
| ## scenario — STORY ENGINE, with heading | `data.scenario` |
| example_dialogues | `data.mes_example` |
| First message 1 | `data.first_mes` |
| First messages 2 and 3 | `data.alternate_greetings` |
| Public description | `data.creator_notes` |
| Tags | `data.tags` |

Then run `python3 <skill folder>/scripts/make_card.py [TITLE]_CARD.json --format json md png` with only the chosen formats. Files are named after the title.

## Step 6 — Deliver

Send the files. Reply in 3–5 short lines: cast, what was decided for skipped items. No questions at the end.
