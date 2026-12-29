#!/usr/bin/env python3
"""Check a Janitor AI bio file for things the bio editor tends to strip or break.

Usage: check_bio.py bio.html
Exit code 1 when there are errors.
"""
import pathlib
import re
import sys

ERRORS = [
    (r"<\s*style\b", "style block: not available in bot bios; use inline style='...' on each tag"),
    (r"\sclass\s*=", "class attribute: classes have no effect without a style block; use inline styles"),
    (r"<\s*script\b", "script tag: do not rely on scripts in a bio"),
    (r"<\s*iframe\b", "iframe/embed: not supported"),
    (r'"', "double quote: use single quotes for attribute values"),
    (r"<\s*svg\b", "inline <svg> does not render in bios; save it as a .svg file and run scripts/svg_bg.py to use it as a CSS background-image"),
    (r"url\(\s*data:image/svg\+xml,[^)]*[ '#<>]", "SVG data URL contains a raw space, quote, # or angle bracket; encode it with scripts/svg_bg.py"),
]
WARNINGS = [
    (r"<!--", "HTML comment: remove it so it cannot show up as stray text"),
    (r"<img[^>]+src\s*=\s*'data:", "data: URL inside <img> does not render; use it as a CSS background-image instead"),
    (r"position\s*:\s*absolute", "position:absolute overlays dropped below the picture on a real bot page (2026-12-18); put the picture in background-image and the text in the same flex box"),
    (r"position\s*:\s*fixed", "position:fixed renders in the normal flow in bios"),
    (r"\[[A-Z][A-Z _]+\]", "leftover template placeholder in square brackets"),
]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    errors, warnings = [], []
    for lineno, line in enumerate(text.splitlines(), 1):
        for pattern, msg in ERRORS:
            if re.search(pattern, line, re.I):
                errors.append(f"line {lineno}: {msg}")
        for pattern, msg in WARNINGS:
            if re.search(pattern, line, re.I):
                warnings.append(f"line {lineno}: {msg}")
        for m in re.finditer(r"url\(\s*(?!data:)([^)]*)\)", line, re.I):
            if re.search(r"[\"\s]", m.group(1).strip("'")):
                warnings.append(f"line {lineno}: url(...) value has a quote or space; remove it or encode it")
        for m in re.finditer(r"width\s*:\s*(\d+)px", line):
            if int(m.group(1)) > 380:
                warnings.append(f"line {lineno}: fixed width {m.group(1)}px may overflow a phone; use a percentage")
    # unclosed tags (simple check on common container tags)
    for tag in ("div", "details", "summary", "p", "span"):
        opens = len(re.findall(rf"<{tag}\b", text, re.I))
        closes = len(re.findall(rf"</{tag}\s*>", text, re.I))
        if opens != closes:
            errors.append(f"<{tag}> opened {opens} times but closed {closes} times")

    first = re.sub(r"\s+", " ", text.strip())[:169]
    print(f"Card preview (first 169 characters of source): {first}")
    print(f"Total length: {len(text)} characters")
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("ERROR:", e)
    if errors:
        sys.exit(1)
    print("No errors found.")


if __name__ == "__main__":
    main()
