#!/usr/bin/env python3
"""
Build a Janitor AI lorebook from a simple entry list, and check it.

Input JSON (either a list, or {"entries": [...]}), each entry:
  {"name": "Entry title", "keys": ["Name", "nickname"], "content": "...",
   "tags": ["location"], "constant": false}

Output (in --out, default: next to the input):
  <BASENAME>_Lorebook.json            Janitor AI import file
  <BASENAME>_Lorebook_readable.md     same content, readable on a phone

Usage:
  python3 make_lorebook.py entries.json --basename Sarbala --min-entries 50 --min-chars 2000 --max-chars 5000
  python3 make_lorebook.py entries.json --basename Aiko --min-entries 30 --min-chars 800 --max-chars 2500

Numbers priority 1,2,3... and insertion_order 100,200,300... in entry order.
Prints warnings; exit code 1 if there are errors (fix them and run again).
"""
import argparse, json, os, re, sys, uuid

GENERIC = {"work", "walk", "road", "car", "food", "the town", "the city", "town", "city", "history",
           "day", "night", "home", "house", "go", "going", "see", "look", "time", "people", "she", "he",
           "her", "his", "they", "love", "like", "want", "yes", "no", "eat", "drink", "talk", "say"}


def build_entry(e, i):
    keys = [k.strip() for k in e.get("keys", []) if k.strip()]
    raw = ", ".join(keys)
    return {
        "activationMode": "standard", "activationScript": "", "case_sensitive": False,
        "category": "other", "comment": "", "constant": bool(e.get("constant", False)),
        "content": e["content"].strip(), "enabled": True, "extensions": {}, "groupWeight": 100,
        "id": str(uuid.uuid4()), "inclusionGroupRaw": "", "insertion_order": 100 * (i + 1),
        "key": keys, "keyMatchPriority": False, "keysecondary": [], "keysecondaryRaw": "",
        "keysRaw": raw, "matchWholeWords": True, "minMessages": 0, "name": e["name"].strip(),
        "placement": "default", "placementPosition": "after", "prioritizeInclusion": False,
        "priority": i + 1, "probability": 100, "selectiveLogic": 0,
        "tags": e.get("tags", []), "keywordsRaw": raw,
    }


def check(entries, a):
    errs, warns = [], []
    if len(entries) < a.min_entries:
        errs.append(f"only {len(entries)} entries, need {a.min_entries}+")
    seen_names, paras = set(), {}
    for e in entries:
        n, c = e["name"], e["content"]
        if n.lower() in seen_names:
            errs.append(f"duplicate entry name: {n}")
        seen_names.add(n.lower())
        L = len(c)
        if e["constant"]:
            if L > a.constant_max:
                errs.append(f"[{n}] always-on entry is {L} chars, max {a.constant_max}")
        elif not (a.min_chars <= L <= a.max_chars):
            warns.append(f"[{n}] {L} chars (target {a.min_chars}-{a.max_chars})")
        keys = e["key"]
        low = [k.lower() for k in keys]
        if len(set(low)) != len(low):
            errs.append(f"[{n}] duplicate keywords")
        if not e["constant"] and not (4 <= len(keys) <= 12):
            errs.append(f"[{n}] has {len(keys)} keywords, need 4-12")
        for k in low:
            if k in GENERIC:
                errs.append(f"[{n}] generic keyword: {k}")
        for p in re.split(r"\n\s*\n", c):
            p = p.strip()
            if len(p) > 80:
                paras.setdefault(p, []).append(n)
    for p, ns in paras.items():
        if len(ns) > 1:
            errs.append(f"same paragraph in {ns}: {p[:60]}...")
    # a keyword shared by many entries fires too much
    owners = {}
    for e in entries:
        for k in e["key"]:
            owners.setdefault(k.lower(), []).append(e["name"])
    for k, ns in owners.items():
        if len(ns) > 2:
            warns.append(f"keyword '{k}' is in {len(ns)} entries: {ns[:4]}")
    return errs, warns


def to_md(title, out_entries):
    lines = [f"# {title} — Lorebook", "", f"{len(out_entries)} entries", ""]
    for i, e in enumerate(out_entries, 1):
        tag = " (always on)" if e["constant"] else ""
        lines += [f"## {i}. {e['name']}{tag}", f"**Keywords:** {e['keysRaw']}", "", e["content"], ""]
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entries")
    ap.add_argument("--basename", required=True)
    ap.add_argument("--out", default=None)
    ap.add_argument("--min-entries", type=int, default=50)
    ap.add_argument("--min-chars", type=int, default=2000)
    ap.add_argument("--max-chars", type=int, default=5000)
    ap.add_argument("--constant-max", type=int, default=1500)
    a = ap.parse_args()

    with open(a.entries, encoding="utf-8") as f:
        data = json.load(f)
    raw = data["entries"] if isinstance(data, dict) else data
    out_entries = [build_entry(e, i) for i, e in enumerate(raw)]
    errs, warns = check(out_entries, a)

    out = a.out or os.path.dirname(os.path.abspath(a.entries))
    os.makedirs(out, exist_ok=True)
    base = os.path.join(out, f"{a.basename}_Lorebook")
    with open(base + ".json", "w", encoding="utf-8") as f:
        json.dump(out_entries, f, ensure_ascii=False, indent=2)
    with open(base + "_readable.md", "w", encoding="utf-8") as f:
        f.write(to_md(a.basename, out_entries))
    json.load(open(base + ".json", encoding="utf-8"))  # proves it loads

    print(f"made {base}.json and {base}_readable.md: {len(out_entries)} entries, "
          f"{sum(e['constant'] for e in out_entries)} always on")
    for w in warns:
        print("WARN ", w)
    for e in errs:
        print("ERROR", e)
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
