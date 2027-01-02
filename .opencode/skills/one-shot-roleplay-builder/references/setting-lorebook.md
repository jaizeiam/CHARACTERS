# Mode B — Setting lorebook (town, city, village, region, world)

The user wants a detailed setting lorebook for AI roleplay. They are not a planner, engineer or architect. Two question rounds only, then build: **round 1 base questions, round 2 final AI suggestions and questions, then build everything.**

## Phase 1 — Round 1: base questions (single message)

Send ONE message with all questions, numbered, each with 2–3 short example answers. Put at the top: "Answer what you like, skip anything, or write 'you decide'. After this I'll ask one final round of follow-ups and suggestions, then build the whole lorebook — no more questions."

1. **Name and type:** name of the place; town / city / village / district / fantasy kingdom?
2. **Vibe:** 3–5 words (rainy and cozy; neon and dangerous; sleepy seaside).
3. **References:** anime, games, films, real places it should feel like.
4. **Era and tech:** modern day, near future, fantasy, 1990s…?
5. **Size:** rough population or "small / medium / big".
6. **Must-have places or features:** rivers, a mansion, a school, a red-light district, a shrine…
7. **Culture:** festivals, local foods, legends, traditions already in mind.
8. **Story use:** what kind of roleplay happens here (school romance, crime, slice of life, NSFW-allowed areas…) and any characters who live there.
9. **Avoid list:** anything they don't want in the world.

If the user already has design files, a repo folder or an existing lorebook for the place, read them first and ask only about what is truly missing. If nothing is missing, skip Phase 1 (Phase 2 may still be used for suggestions).

## Phase 2 — Round 2: final AI round (single message)

After the creator answers Phase 1, write your own short final round — one message, numbered — for anything you want to suggest or want to know clearly before building. Use it for:
- a concrete idea you picture for the place (name, a district or landmark, a festival or local legend, a few story hooks, the overall mood) — offer your pick and ask keep / change / you decide;
- an answer that is vague, missing or contradictory in a way that would shape the world (size, era/tech, story use, must-haves vs avoid list).

Put at the top: "Final round — answer what you like or say 'build it'. Anything skipped I decide, then I build the whole lorebook — no more questions."

Rules:
- Suggest with a clear pick, not open homework: "I'm picturing a harbour town where the old lighthouse is now a late-night bar — keep, change, or you decide?"
- Never re-ask what was already answered or marked "you decide" / skipped; decide those yourself.
- Keep it short (usually 2–6 items). Skip Phase 2 entirely if nothing useful is left to ask.
- This is the final round: no third round and no approval after it. If the creator says "build it" or skips the round, build with your best choices.

## Phase 3 — Build (no questions, no approvals)

Fill every gap with choices that fit the vibe. Never ask about measurements, engineering, utility capacity, staffing, zoning, surveying or similar; decide quietly and keep it believable (roads connect, bridges cross water, services are reachable). Keep content human-scale: population, opening hours, travel times, rough sizes. If answers still contradict each other, pick the most likely meaning and say which in one line at the end.

The user's own ideas, names, stories and wording are canon: keep them exactly (fixing grammar is fine, changing events is not). What the assistant creates is canon once delivered and changes only when the user asks.

### Size and entry plan
50–100 entries. Groups to cover:
- **Always-on core (2, `constant: true`, under ~1,500 chars each):** overview; map / district guide (what is where, in plain directions).
- **World and atmosphere:** weather, day/night feel, daily life, economy and jobs, history, legends, utilities (plain language).
- **Geography and nature:** rivers/coast/hills, countryside, parks, farms, nearby towns.
- **Districts and neighbourhoods:** one entry each.
- **Civic and emergency:** town hall, police, fire, hospital, library, post office.
- **Education:** each school, college, a general school-life entry.
- **Shops and food:** market, shopping streets, individual cafés and restaurants, signature dishes, nightlife if it fits.
- **Landmarks and hangouts:** bridges, shrines, viewpoints, stations, places where scenes happen.
- **Culture:** festivals, traditions, customs.
- **Transport:** roads, buses/trains, travel times.
- **Story hooks:** rumours, secret places, mysteries — only if they fit the vibe and the avoid list.

### Each entry
- 2,000–5,000 characters, plain vivid third person.
- Where it is (relative to other places), what it looks, sounds and smells like, who goes there, when it's busy, what scenes happen there.
- No invented named residents, owners or families unless the user asked for NPCs: write "not fixed — create in story". Characters the user supplies go in only as they described them.
- 4–12 trigger keywords (see `lorebook-format.md`).

### Files
```
<TownName>/
  MASTER_DESIGN.md        full design record (all facts about the town)
  WORK_PROGRESS.md        short log: what was done, when, what changed
  JANITOR_LOREBOOK/
    <TownName>_Lorebook.json
    <TownName>_Lorebook_readable.md
```
`MASTER_DESIGN.md` is the full reference; the JSON is the roleplay version made from it. When one changes, update the other in the same session. If the town already has these files, use them.

Build with `scripts/make_lorebook.py` (defaults fit this mode) and run the self-check in `lorebook-format.md`.

### Changes later
When the user asks for a change, make it, update every affected file in the same session, and record it in `WORK_PROGRESS.md`.

### Delivery
Send the `.json` and the readable `.md`. Reply in 3–5 short lines: entry count, what's always on, what was left open for the story, one line on any assumption made. No list of questions at the end.
