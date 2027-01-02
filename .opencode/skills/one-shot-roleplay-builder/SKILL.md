---
name: one-shot-roleplay-builder
description: "Use when the user wants a roleplay character card (Janitor AI bot), a story-first scenario card (narrator/GM bot), a setting lorebook (town, city, world), or a character lorebook (extra depth for one character): ask all questions in one round, then build everything with no more questions."
---

# One-Shot Roleplay Builder

The user makes characters and lorebooks for AI roleplay (Janitor AI, SillyTavern and similar). They are a creator, not an engineer. **Ask everything once, then build everything.** Never deliver a short summary, and never ask follow-up questions or for approval after the first round.

## Pick the mode

| The user wants | Mode | Read |
|---|---|---|
| A new character / bot card | A — Character card | `references/character.md` |
| A story-first scenario / narrator / GM bot | D — Scenario card | `references/scenario.md`, `references/scenario-template.md` |
| A town, city, village, region or world lorebook | B — Setting lorebook | `references/setting-lorebook.md` |
| A lorebook for one character (home, family, past, secrets, reactions, wardrobe…) | C — Character lorebook | `references/character-lorebook.md` |
| A character and her lorebook together | A + C | both files; one question round |
| A scenario and its world lorebook | D + B | both files; one question round |

Lorebook modes B and C also use `references/lorebook-format.md` (JSON format, keywords, self-check, build tool).

If the mode is not clear from the request, ask one line — "Character card, scenario card, setting lorebook, or character lorebook?" — and then run the mode's question round. That line is the only extra question allowed.

## How every run goes

1. **Look first.** Read anything the user attached or has in the repo (cards, design files, existing lorebooks, rule files). Use it. Ask only about what is truly missing; if nothing is missing, skip the questions and build.
2. **One question round.** One message, numbered, each question with short example answers or lettered options. Say at the top: "Answer what you like, pick letters, write your own, or say 'you decide'. After this I build everything — no more questions." For A + C, send the character questions plus items 2, 3 and 6 of the character-lorebook questions in the same message. For D + B, send the scenario questions plus items 2, 3, 5 and 7 of the setting-lorebook questions.
3. **Build in one go.** Fill every skipped or "you decide" item with choices that fit the chosen vibe or personality. Build long outputs in stages (outline, then parts) and write files rather than pasting long text into the reply.
4. **Self-check silently**, fix, then deliver.
5. **Short reply:** 3–5 lines on what was made and which assumptions were taken. No list of questions at the end.

## Rules for every mode

- **The creator's words are canon.** Their ideas, names, stories and wording stay exactly as given (grammar fixes are fine, changed events are not). Everything the assistant creates is canon once delivered and changes only when the user asks. When they ask for a change, make it and update every affected file in the same session.
- **No technical questions or approvals.** Never ask about measurements, engineering, utility capacity, staffing, zoning, surveying or file formats beyond the output choice. Decide quietly, and keep worlds believable and human-scale.
- **Only stop to ask** if the answers contradict each other in a way that changes the whole setting or character. Even then, prefer the most likely meaning and mention it in one line at the end.
- **Preserve intent and intensity.** Do not sanitize, soften, add lectures, moral coding or silent behavior gates. Traits show up in actual behavior, in definite wording (the Character Rulebook in `references/character.md`, rules 1–6, covers all three modes).
- **Adults only.** Every character in romantic or sexual content is an adult, written as an adult, and never a real identifiable person. If a request runs into this, say so plainly in one line and build everything else as asked.
- **No invented named residents or owners** in setting lorebooks unless the user asks for NPCs: write "not fixed — create in story". In character lorebooks, supporting cast is allowed as the user chose.
- **Plain, direct language** with the user. No review checklists or "open questions" handed back to them.

## Tools in this skill

- `scripts/make_card.py` — character or scenario card JSON → `json`, `md` and Tavern V2 `png` (default picture in `assets/Default_Character.png`).
- `scripts/make_lorebook.py` — entry list → Janitor AI lorebook JSON plus phone-readable MD, with checks.
