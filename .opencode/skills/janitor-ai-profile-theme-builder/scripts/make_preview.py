#!/usr/bin/env python3
"""Apply a profile stylesheet to a mock profile page that uses the real pp- class names.

Usage: make_preview.py theme.css preview.html
The mock is only an approximation of the real page. The editor's live preview
is the final check.
"""
import pathlib
import re
import sys

SHELL = pathlib.Path(__file__).resolve().parent.parent / "assets" / "profile-mock.html"


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    css = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    css = re.sub(r"</?style[^>]*>", "", css, flags=re.I)  # accept files wrapped in style tags
    html = SHELL.read_text(encoding="utf-8").replace("/*THEME_CSS_HERE*/", css)
    pathlib.Path(sys.argv[2]).write_text(html, encoding="utf-8")
    print(f"Wrote {sys.argv[2]}")


if __name__ == "__main__":
    main()
