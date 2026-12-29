# Lorebook file format and checks (Modes B and C)

## Janitor AI import JSON
A JSON array, one object per entry. Fields:

```json
{
  "activationMode": "standard", "activationScript": "", "case_sensitive": false,
  "category": "other", "comment": "", "constant": false,
  "content": "...", "enabled": true, "extensions": {}, "groupWeight": 100,
  "id": "<uuid>", "inclusionGroupRaw": "", "insertion_order": 100,
  "key": ["Name", "nickname"], "keyMatchPriority": false,
  "keysecondary": [], "keysecondaryRaw": "", "keysRaw": "Name, nickname",
  "matchWholeWords": true, "minMessages": 0, "name": "Entry title",
  "placement": "default", "placementPosition": "after",
  "prioritizeInclusion": false, "priority": 1, "probability": 100,
  "selectiveLogic": 0, "tags": ["location"], "keywordsRaw": "Name, nickname"
}
```
If the user's repo has a reference lorebook (for example `jaizeiam/JAI_CHAR_AND_SCRIPT/SCRIPTS/Mizuhama_City.json`), match its fields exactly.

`priority` runs 1, 2, 3… and `insertion_order` 100, 200, 300… in entry order.

## Use the tool
Write the entries as a simple JSON list (`name`, `keys`, `content`, `tags`, `constant`), then run `scripts/make_lorebook.py` from this skill's folder:

```
python3 <skill folder>/scripts/make_lorebook.py entries.json --basename <Name> --min-entries 50 --min-chars 2000 --max-chars 5000
```
It writes `<Name>_Lorebook.json` and `<Name>_Lorebook_readable.md` (the phone-readable copy), and checks entry count, entry length, always-on size, keyword count (4–12), duplicate and generic keywords, and paragraphs copied between entries. Fix every ERROR and re-run. Fix WARN lines when they point to a real problem.

For long lorebooks, write the entries in several part files (`entries_1.json`, `entries_2.json`…) and merge them with a short script before running the tool. This keeps each write small and avoids cut-off output.

If the assistant can't run code, write the JSON and the MD by hand in the same layout.

## Keywords
- 4–12 per entry: the exact name, short names, nicknames and natural phrases people type ("the bakery", "bus stop").
- No generic words that fire every message (work, walk, road, car, food, the town, history, home, she).
- No duplicates inside an entry (case-insensitive). A keyword in more than two entries fires too often.
- Always-on entries (`constant: true`) stay under about 1,500 characters.

## Self-check (the assistant does it, never hands it to the user)
- JSON loads, entry count meets the target, every id is unique.
- Names are spelled the same everywhere.
- Facts agree across entries (directions, numbers, ages, dates, who knows whom).
- No paragraph is copied into two entries; an entry mentions the other briefly and lets it hold the detail.
- Nothing conflicts with the user's answers or avoid list.
- Fix problems silently, then deliver.
