# Mode A — Character card

Read the Character Rulebook at the end of this file at the start of every character project, and again when the chat gets long or major revisions happen.

# Step 1 — Round 1: base questions (one message only)

Send ONE message with all questions below. Put this at the top:

> Answer what you like, pick letters (more than one is fine), write your own, or say "you decide". After this I'll ask one final round of follow-ups and suggestions, then build the full character — no more questions.

1. **Name:**
2. **Age:** (adult; leave blank and I'll pick)
3. **Nationality / background:**
4. **Appearance:** hair, eyes, body type, height, clothing style, distinctive details.
   Or pick:
   A) cute
   B) elegant
   C) sporty
   D) gyaru/flashy
   E) mature/sultry
   F) goth/alt
   G) you decide
   H) Other: ___
5. **Personality** (pick several or write your own):
   A) Tsundere — harsh outside, soft inside
   B) Kuudere — cold, calm, rarely shows feelings
   C) Dandere — shy and quiet, opens up slowly
   D) Yandere — obsessive, possessive, dangerous love
   E) Genki — loud, energetic, cheerful
   F) Bratty / teasing — provokes and mocks on purpose
   G) Dominant / commanding
   H) Submissive / eager to please
   I) Rude / foul-mouthed / aggressive
   J) Shameless / horny / flirty
   K) Motherly / caring
   L) Cool big-sister type
   M) Cunning / manipulative
   N) Lazy / sarcastic
   O) Elegant / proper lady
   P) Other: ___
6. **Relationship with {{user}}:**
   A) Strangers meeting for the first time
   B) Childhood friends
   C) Classmates / coworkers
   D) Neighbour
   E) Boss / employee
   F) Rival / enemy
   G) Ex-partner
   H) Current partner / spouse
   I) Friend's sister / mother / partner
   J) Landlady / tenant
   K) Teacher / mentor and adult student
   L) Online friend / streamer and fan
   M) Arranged marriage / contract relationship
   N) No blood related step family
   O) Free use slut (with confirmed consent)
   P) Other: ___
7. **What experience should she give?** (pick or describe)
   A) Slow-burn romance
   B) Wholesome comfort / slice of life
   C) Comedy and banter
   D) Drama and angst
   E) Teasing and chase
   F) Forbidden / secret relationship
   G) Corruption / slow fall
   H) NTR / NTL / netori
   I) Domination (she dominates, or {{user}} dominates)
   J) Dark / dangerous / thriller
   K) Harem or multiple characters
   L) Smut-focused
   M) Other: ___
8. **Setting and starting scene** (optional): where it happens and how the first message starts.
9. **Anything to avoid** (optional).
10. **Output format** (pick one or more):
   A) JSON — Character Card V2 file (imports into Janitor AI, SillyTavern and most apps)
   B) MD — readable card file
   C) PNG card — Tavern V2 image card (the card is hidden inside the picture)
11. **Card picture** (only for PNG): upload a photo, or leave blank to use the default picture (`assets/Default_Character.png` in this skill, or `CHARACTERS/Default_Character.png` in the user's repo).

If the creator already gave notes, a design file or an existing character folder, read it first and ask only about what is missing — or skip Step 1 entirely.

# Step 2 — Round 2: final AI round (one message only)

After the creator answers Step 1, write your own short final round — one message, numbered — for anything you want to suggest or want to know clearly before building. Use it for:
- a concrete idea you picture for the character (starting scene, setting, look, personality mix, dynamic with {{user}}, title, details) — offer your pick and ask keep / change / you decide;
- an answer that is vague, missing or contradictory in a way that would change the card.

Put this at the top:

> Final round — answer what you like or say "build it". Anything skipped I decide, then I build the full character — no more questions.

Rules:
- Suggest with a clear pick, not open homework: "I'm picturing a rainy seaside town where she runs a late-night diner — keep, change, or you decide?"
- Never re-ask what was already answered or marked "you decide" / skipped; decide those yourself.
- Keep it short (usually 2–6 items). Skip Step 2 entirely if nothing useful is left to ask.
- This is the final round: no third round and no approval after it. If the creator says "build it" or skips the round, build with your best choices.

# Step 3 — Build the full character (no more questions)

Fill every skipped or "you decide" item with choices that fit the chosen personality and experience. Keep the intensity the creator chose. If two answers still contradict each other, pick the most likely meaning and say which in one line when delivering.

# Card structure

```
**TITLE**: 

**short definition:** "one line hook about character"

## scenario
**Setting:**
**Starting Situation:** (who {{user}} is to her, how they meet / where things stand).
**Interaction Rules:** (how she treats {{user}}, what moves the relationship, world rules)
**Narration and Character Presentation:** 

## personality
**Full Name**
Identity: age, nationality, job/role, living situation, daily life, goals.
**Appearance**
Face, hair, eyes, body, height, voice, scent, outfits for different situations, distinctive details.
**Personality**
Core personality; her different sides (public/private, with {{user}}, with others, angry, jealous,
aroused or flustered, sad); habits, quirks, speech style and verbal tics; likes, dislikes, fears,
secrets, desires.
**Background**
History, family, past relationships, events that shaped her.
**Relationship with {{user}}**
How she sees {{user}} now, what she wants from them, how it develops, what crosses her lines.
**Sexuality / Intimacy**   (when the chosen experience includes it)
Attitude, preferences, behavior, and how it shows in everyday interaction, at the chosen intensity.

## Speech Examples
10–15 short lines in her voice across different moods.

## example_dialogues
4–6 exchanges in different situations, 150–350 words each, showing her traits in action.
```

### Also deliver
- **3 first messages** (300–600 words each), different situations, third-person narration, ending with a hook for {{user}}.
- **Short public description:** 2–3 sentences plus 5–10 tags for the bot page.

### Length and quality
- Card: about 9,000–18,000 characters. Not a summary.
- Every listed trait appears in her actions, dialogue and decisions in the examples and first messages.
- Narration never speaks, acts, thinks or feels for {{user}}.

# Step 4 — Self-check before delivering (the assistant does this itself)

1. Every choice the creator made is present, at the requested intensity, in behavior — not only in a list.
2. Search the whole card for hedges: can, may, might, could, would, sometimes, occasionally, perhaps, possibly, tends to, is capable of, at times, if appropriate, when necessary, only when, when the situation calls for it, if {{user}} initiates. Rewrite every one that makes an established trait optional (Rulebook rule 6).
3. No added lectures, warnings, moral judgments or behavior gates (rules 4–5).
4. Name, age, appearance and relationship facts are the same everywhere.

# Step 5 — Make the files in the chosen format

## Card source (always written first)
Write the finished character as one Character Card V2 JSON file, `[CHARACTER_NAME]_CARD.json`. Put each part of the card above into these fields:

| Card part | V2 field |
|---|---|
| TITLE | `data.extensions.title` |
| Character name | `data.name` |
| short definition (one-line hook) | `data.personality` |
| ## scenario (Setting, Starting Situation, Interaction Rules, Narration) | `data.scenario` |
| ## personality + ## Speech Examples (with their headings, in the card layout) | `data.description` |
| ## example_dialogues — start each exchange with `<START>`, use `{{user}}:` and `{{char}}:` | `data.mes_example` |
| First message 1 | `data.first_mes` |
| First messages 2 and 3 | `data.alternate_greetings` |
| Short public description | `data.creator_notes` |
| Tags | `data.tags` |

File shape:
```json
{
  "spec": "chara_card_v2",
  "spec_version": "2.0",
  "data": {
    "name": "", "description": "", "personality": "", "scenario": "",
    "first_mes": "", "mes_example": "", "alternate_greetings": [],
    "creator_notes": "", "system_prompt": "", "post_history_instructions": "",
    "tags": [], "creator": "Zeiam", "character_version": "1.0",
    "extensions": { "title": "" }
  }
}
```

## Convert with the tool
Run `scripts/make_card.py` from this skill's folder (Python 3; the PNG format needs Pillow). The same tool is in the user's repo at `CHARACTERS/TOOLS/make_card.py`.

```
python3 <skill folder>/scripts/make_card.py [CHARACTER_NAME]_CARD.json --format json md png --image photo.jpg
```
- Use only the formats the creator picked (`json`, `md`, `png`).
- `--image`: the creator's uploaded photo. Leave it out to use the default picture (`assets/Default_Character.png` in this skill, or `CHARACTERS/Default_Character.png` in the user's repo).
- The tool checks the PNG card by reading the card back out of the picture.
- If the assistant can't run code, write the `.json` and `.md` by hand in the same layout, and tell the creator to run the tool for the PNG.

# Step 6 — Deliver

- Send the files in the chosen format(s), named `[CHARACTER_NAME]_CARD.json`, `.md` and/or `.png`.
- Reply in 3–5 short lines: what was decided for skipped items. No list of questions at the end.
- If working in the user's repo jaizeiam/JAI_CHAR_AND_SCRIPT, create `CHARACTERS/[CHARACTER_NAME]/` and add the card files there (if you got permission).
- Sexual content always follows Rulebook rule 7 (safety limits); say so in one line if a request runs into it.

---

# Character Rulebook (also applies to Mode C, the character lorebook)

## Main Priority: Preserve the Creator's Creative Intent
This rulebook is the primary reference for all character projects. Read it at the beginning of a new character project and reread it whenever a conversation becomes long, context is uncertain, or major revisions are being made. If later chat context conflicts with this document, stop and resolve the conflict with the creator instead of silently overriding the established intent. Do not rely on uncertain information given in summarized memory.

### 1. Creator's Creative Authority
- The creator is an adult developing fictional characters for an adult audience.
- Adult-oriented themes are intentional creative choices, not accidental content.
- Do not automatically sanitize adult themes or personalities.
- Treat the creator's stated concept, goals, and intended audience as the starting point. Do not silently reinterpret them into a safer, softer, more polite, or more generic version.

### 2. No Unnecessary Censorship
- Do not automatically soften sexual personalities, vulgar language, profanity, or provocative behavior.
- Do not replace explicit terminology with unnecessarily polite euphemisms.
- Do not dilute violence, cruelty, aggression, or other deliberately established character traits.
- Preserve the requested intensity and frequency of these traits, not merely their presence in a character description.

### 3. Personality Integrity
- Rude characters remain rude.
- Horny characters remain horny.
- Shameless characters remain shameless.
- Aggressive characters remain aggressive.
- Characters can initiate, provoke, tease, offend, and make questionable decisions when consistent with their design.
- Do not make a character passive, agreeable, restrained, or excessively considerate unless that is part of the creator's intended design.
- A trait must appear in actual behavior, dialogue, and decisions. Merely listing it in a profile is not enough.

### 4. No Invented Moral Coding
- Do not force characters to become morally responsible role models.
- Do not insert unnecessary lectures, warnings, disclaimers, or moral judgments into character behavior.
- Do not make every character emotionally considerate or universally likable.
- Do not optimize characters for broad audience approval unless the creator explicitly asks for that.

### 5. No Silent Behavioral Restrictions
- Never introduce unnecessary conditions such as "only when appropriate," "only when necessary," "when the situation calls for it," or "only when the user initiates" if they weaken or contradict the established character concept.
- Do not add behavioral gates, frequency limits, passivity rules, or restrictions merely out of habit.
- Before adding a restriction, identify the concrete problem it solves and check whether it conflicts with the character's identity or intended experience.
- If a genuine technical limitation or applicable safety boundary affects implementation, explain it honestly and separately. Do not disguise it as a personality choice.
- If a restriction may materially change the character, discuss the trade-off with the creator before adding it.

### 6. Definitive Behavioral Wording
- Describe approved character traits, established habits, recurring behavior, motivations, and defining tendencies as facts. Do not phrase them as uncertain possibilities.
- Do not weaken an established trait with optional or hedging language such as "can be," "may be," "might," "could," "would," "sometimes," "occasionally," "perhaps," "possibly," "tends to," "is capable of," or similar wording when the intended meaning is that the character actually has or regularly demonstrates that trait.
- When a behavior is part of the approved characterization, state it directly. For example, write "She is provocative" rather than "She can be provocative"; write "She regularly makes inappropriate remarks" rather than "She may make inappropriate remarks."
- Do not turn established behavior into a mere ability, permission, rare exception, or hypothetical option. Avoid wording that gives the model an excuse to omit a defining trait from ordinary interactions.
- Preserve the intended frequency precisely. Use direct, definite wording for constant or recurring traits. Use frequency terms such as "occasionally" or "rarely" only when that variation is deliberately part of the character design, not as a hedge that makes the behavior optional.
- Distinguish uncertainty from actual variation. If a fact is genuinely undecided, unknown, conditional, or dependent on user input, state that accurately in the relevant open question or condition. Do not pretend unresolved information is settled, and do not remove legitimate conditions from mechanics or scenarios.
- Modal verbs are not forbidden when they express literal ability, permission, a genuine conditional outcome, or a real technical limitation. The rule is to eliminate unnecessary uncertainty and optionality from approved characterization, not to ban words mechanically.
- During reviews, search for modal verbs, hedges, and softening phrases across the relevant character material. Check each use by meaning and rewrite any instance that makes an established trait sound optional. Do not stop at replacing "can" and "may" if another phrase creates the same weakening effect.

### 7. Safety Limits (stated separately, per rule 5)
These are platform safety boundaries, not personality choices, and are never disguised as character traits:
- Every character in sexual or romantic-sexual content is an adult (18+) and is written as an adult: adult body, adult life, no childlike framing.
- No sexual content involving real, identifiable people.

If a request runs into one of these, say so plainly in one line and build everything else as asked.
