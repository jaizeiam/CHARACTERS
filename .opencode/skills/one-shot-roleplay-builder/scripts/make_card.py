#!/usr/bin/env python3
"""
Make a character card in the creator's chosen format.

Input:  a Character Card V2 JSON file (see CHARACTER_INSTRUCTIONS.md, "Card source").
Output: json  -> <NAME>_CARD.json   (Tavern / Character Card V2, imports into Janitor AI, SillyTavern, etc.)
        md    -> <NAME>_CARD.md     (readable card in the repo's layout)
        png   -> <NAME>_CARD.png    (Tavern V2 PNG card: the image with the card hidden inside)

Usage:
  python3 make_card.py CARD.json --format png [--image photo.jpg] [--out FOLDER]
  python3 make_card.py CARD.json --format json md png

If --image is not given, the skill's assets/Default_Character.png is used.
Needs Pillow (pip install pillow) only for the png format.
"""
import argparse, base64, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_IMAGE = os.path.join(HERE, "..", "assets", "Default_Character.png")

V2_FIELDS = ["name", "description", "personality", "scenario", "first_mes", "mes_example"]


def load_card(path):
    with open(path, encoding="utf-8") as f:
        card = json.load(f)
    if card.get("spec") != "chara_card_v2":  # accept a bare "data" object too
        card = {"spec": "chara_card_v2", "spec_version": "2.0", "data": card.get("data", card)}
    d = card["data"]
    for k in V2_FIELDS + ["creator_notes", "system_prompt", "post_history_instructions", "creator", "character_version"]:
        d.setdefault(k, "")
    d.setdefault("alternate_greetings", [])
    d.setdefault("tags", [])
    d.setdefault("extensions", {})
    missing = [k for k in ["name", "description", "first_mes"] if not str(d[k]).strip()]
    if missing:
        sys.exit("Card is missing: " + ", ".join(missing))
    # V1 copies at top level so older importers also read it
    for k in V2_FIELDS:
        card[k] = d[k]
    return card


def safe_name(name):
    return re.sub(r"[^A-Za-z0-9 _.-]", "", name).strip().replace(" ", "_").upper() or "CHARACTER"


def file_label(card):
    """Scenario cards are all named Narrator, so their files use the title."""
    d = card["data"]
    ext = d.get("extensions", {})
    if ext.get("card_type") == "scenario":
        return ext.get("title") or d["name"]
    return d["name"]


def to_md(card):
    d = card["data"]
    ext = d.get("extensions", {})
    if ext.get("card_type") == "scenario":
        out = [f"# {ext.get('title', d['name'])}", "",
               f"**CHARACTER NAME:** {d['name']}", "**CARD TYPE:** Scenario Card",
               f"**short definition:** \"{d['personality']}\"", "",
               d["scenario"].strip(), "", d["description"].strip(), "",
               "## example_dialogues", d["mes_example"].strip(), "",
               "## First Messages", "", "### First message 1", d["first_mes"].strip()]
        for i, g in enumerate(d["alternate_greetings"], 2):
            out += ["", f"### First message {i}", g.strip()]
        out += ["", "## Public Description", d["creator_notes"].strip(), "",
                "**Tags:** " + ", ".join(d["tags"]), ""]
        return "\n".join(out)
    out = [f"**TITLE**: {ext.get('title', d['name'])}", "",
           f"**short definition:** \"{d['personality']}\"", "",
           "## scenario", d["scenario"].strip(), "",
           d["description"].strip(), "",
           "## example_dialogues", d["mes_example"].strip(), "",
           "## First Messages", "", "### First message 1", d["first_mes"].strip()]
    for i, g in enumerate(d["alternate_greetings"], 2):
        out += ["", f"### First message {i}", g.strip()]
    out += ["", "## Public Description", d["creator_notes"].strip(), "",
            "**Tags:** " + ", ".join(d["tags"]), ""]
    return "\n".join(out)


def to_png(card, image_path, out_path):
    from PIL import Image, PngImagePlugin
    img = Image.open(image_path)  # works even if a JPEG is named .png
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA")
    info = PngImagePlugin.PngInfo()
    payload = base64.b64encode(json.dumps(card, ensure_ascii=False).encode("utf-8")).decode("ascii")
    info.add_text("chara", payload)
    img.save(out_path, "PNG", pnginfo=info)
    # read back to prove the card is inside
    check = Image.open(out_path)
    check.load()
    back = json.loads(base64.b64decode(check.text["chara"]).decode("utf-8"))
    assert back["data"]["name"] == card["data"]["name"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("card")
    ap.add_argument("--format", nargs="+", choices=["json", "md", "png"], required=True)
    ap.add_argument("--image", default=None)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()

    card = load_card(a.card)
    out = a.out or os.path.dirname(os.path.abspath(a.card))
    os.makedirs(out, exist_ok=True)
    base = os.path.join(out, safe_name(file_label(card)) + "_CARD")

    if "json" in a.format:
        with open(base + ".json", "w", encoding="utf-8") as f:
            json.dump(card, f, ensure_ascii=False, indent=2)
        print("made", base + ".json")
    if "md" in a.format:
        with open(base + ".md", "w", encoding="utf-8") as f:
            f.write(to_md(card))
        print("made", base + ".md")
    if "png" in a.format:
        to_png(card, a.image or DEFAULT_IMAGE, base + ".png")
        print("made", base + ".png", "(card checked inside image)")


if __name__ == "__main__":
    main()
