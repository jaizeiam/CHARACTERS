#!/usr/bin/env python3
"""Check a Janitor AI profile stylesheet for things that tend to break or be ignored.

Usage: check_css.py theme.css
Exit code 1 when there are errors.
"""
import pathlib
import re
import sys

ERRORS = [
    (r"/\*", "CSS comment: can show up as stray text; remove it"),
    (r"\bvar\s*\(", "var(): CSS variables are reported as switched off; use plain values"),
    (r"url\s*\(", "url(): reported as switched off; use gradients and solid colors"),
    (r"@import", "@import: not available"),
    (r"@font-face", "custom fonts: not available; use system fonts"),
    (r"<\s*script\b", "script tag: not allowed in the CSS box"),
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
        stripped = line.strip()
        if (
            stripped
            and ":" in stripped
            and not stripped.endswith((";", "{", "}", ","))
            and not stripped.startswith(("<", "@", "}"))
            and "{" not in stripped
        ):
            warnings.append(f"line {lineno}: declaration may be missing a semicolon: {stripped[:60]}")
    if text.count("{") != text.count("}"):
        errors.append(f"unbalanced braces: {text.count('{')} opening vs {text.count('}')} closing")
    if text.count("(") != text.count(")"):
        errors.append(f"unbalanced parentheses: {text.count('(')} opening vs {text.count(')')} closing")
    if text.count('"') % 2 or text.count("'") % 2:
        warnings.append("odd number of quote marks; check for a missing closing quote")
    has_style_tag = "<style" in text.lower()
    print(f"Total length: {len(text)} characters; style tags {'present' if has_style_tag else 'not present'}")
    if has_style_tag:
        print("note: <style> tags are for the older About me setup; the CSS tab does not need them")
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("ERROR:", e)
    if errors:
        sys.exit(1)
    print("No errors found.")


if __name__ == "__main__":
    main()
