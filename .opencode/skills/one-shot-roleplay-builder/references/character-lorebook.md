# Mode C — Character lorebook (extra depth for one character)

A lorebook that sits behind a character and fires on keywords: her home, routine, wardrobe, family, friends, past events, secrets, reactions, intimacy at the chosen intensity. It keeps the card itself short enough to stay sharp while the lorebook holds the detail. The Character Rulebook in `character.md` applies in full (creator's intent, no softening, definitive wording, no moral coding, adults only).

Two question rounds only, then build: **round 1 base questions, round 2 final AI suggestions and questions, then build everything.**

## Phase 1 — Round 1: base questions (single message)

If a card, JSON, MD or design notes for the character are attached or in the repo, read them first. Ask only about what the card does not already answer. If nothing is missing, skip Phase 1 (Phase 2 may still be used for suggestions).

Send ONE message, numbered, with short examples. Put at the top: "Answer what you like, skip anything, or write 'you decide'. After this I'll ask one final round of follow-ups and suggestions, then build the whole lorebook — no more questions."

1. **Which character?** Attach or paste the card, or give name, age and a short description.
2. **What should the lorebook add?** (pick several)
   A) Home and belongings
   B) Daily routine, job or school
   C) Wardrobe and looks in different situations
   D) Family
   E) Friends, coworkers, rivals, exes (supporting cast)
   F) Past events and backstory
   G) Secrets and hidden sides
   H) Reactions: jealous, angry, drunk, sick, crying, flirty, flustered, ignored, praised
   I) Hobbies, tastes, habits, phone and social media
   J) Places she goes
   K) Relationship with {{user}} as it develops
   L) Intimacy and turn-ons / turn-offs, at the chosen intensity
   M) Story hooks and events
   N) Other: ___
3. **Supporting cast:** (a) I name and create them, (b) you name them, (c) none. Give any names you already have.
4. **Setting:** town, era, tech (or "use the card's"). If a setting lorebook exists, name it so places match.
5. **Intensity and tone:** keep the card's intensity, or say what to push further.
6. **Size:** small (about 20), medium (about 35), large (50+), or "you decide".
7. **Avoid list:** optional.

## Phase 2 — Round 2: final AI round (single message)

After the creator answers Phase 1, write your own short final round — one message, numbered — for anything you want to suggest or want to know clearly before building. Use it for:
- a concrete idea you picture for the lorebook (supporting cast names/roles, a routine or place, a secret or story hook, the size) — offer your pick and ask keep / change / you decide;
- an answer that is vague, missing or contradictory in a way that would shape the lorebook (intensity, setting, supporting cast, size, add list).

Put at the top: "Final round — answer what you like or say 'build it'. Anything skipped I decide, then I build the whole lorebook — no more questions."

Rules:
- Suggest with a clear pick, not open homework: "I'm picturing her older brother running the family garage and covering for her when she skips class — keep, change, or you decide?"
- Never re-ask what was already answered or marked "you decide" / skipped; decide those yourself.
- Keep it short (usually 2–6 items). Skip Phase 2 entirely if nothing useful is left to ask.
- This is the final round: no third round and no approval after it. If the creator says "build it" or skips the round, build with your best choices.

## Phase 3 — Build (no questions, no approvals)

Fill every gap to fit the character. Keep every trait the card sets at its intensity, in definite wording. The creator's names, events and wording are canon. If the card and a new entry would disagree, the card wins.

### Entry plan
Match the size chosen (default medium, about 35; large goes to 50+).
- **Always-on core (1–2, `constant: true`, under ~1,500 chars):** a world-anchor — her daily rhythm and social circle in short form (who is who, where she lives and works). Do not repeat the card's personality text.
- **Home and belongings:** each important room, her phone, car or bike, favourite objects.
- **Routine:** weekday, weekend, morning, night, work or school day.
- **Wardrobe:** one entry per situation (home, work, going out, sleeping, exercise, formal, swimwear, underwear if the experience includes it).
- **Family and supporting cast:** one entry per person: looks, personality, speech, how they treat her and {{user}}, how they behave when {{user}} is present. Names only per answer 3.
- **Past events:** one entry per formative event, with how it still shows in her behavior.
- **Secrets:** each secret, who knows it, what she does when it comes close to the surface.
- **Reactions:** one entry per mood or trigger (jealous, angry, drunk, sick, crying, flirty, flustered, ignored, praised, caught in a lie, a gift, a compliment, being touched).
- **Habits and tastes:** food and drink, hobbies, music, quirks, verbal tics with sample lines.
- **Places:** each place she goes, how she acts there, who she meets.
- **Relationship stages with {{user}}:** keyed to what {{user}} does, not to time. State how her behavior changes at each stage as fact.
- **Intimacy (if chosen):** attitude, turn-ons and turn-offs, behavior and speech in each kind of situation, at the chosen intensity, adults only.
- **Story hooks:** events, rivals, problems that arrive and push scenes.

### Each entry
- 800–2,500 characters, third person, present tense, definite wording about her behavior ("She laughs too loudly when nervous", never "She may laugh…").
- Concrete: what she does, says, wears, smells like; sample lines in her voice where useful.
- Narration never speaks, acts, thinks or feels for {{user}}.
- 4–12 keywords (see `lorebook-format.md`): names, objects, situations, natural phrases. Not her own name alone as a trigger for everything (it fires every message): use it only in the core entry.

### Self-check extras
- Run the hedge search from the Character Rulebook (rule 6) across the whole lorebook; rewrite every hedge that makes a set trait optional.
- No lectures, warnings, moral judgments or silent behavior gates.
- Name, age, looks, relationships and timeline agree with the card and across entries.

### Files and tool
Build with `scripts/make_lorebook.py` using `--min-entries 20 --min-chars 800 --max-chars 2500` (raise `--min-entries` for larger sizes). Deliver `<CHARACTER_NAME>_Lorebook.json` and `<CHARACTER_NAME>_Lorebook_readable.md`. If the character has a repo folder, put them beside the card (for example `CHARACTERS/<CHARACTER_NAME>/`).

### Delivery
Reply in 3–5 short lines: entry count, what's always on, any assumption made. No list of questions at the end.
