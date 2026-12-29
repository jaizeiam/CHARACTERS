#!/usr/bin/env python3
"""Turn an SVG file into a CSS background value that survives the Janitor bio editor.

Usage: svg_bg.py file.svg            prints  url(data:image/svg+xml,...)
       svg_bg.py file.svg --full     prints  background-image:url(...);background-size:100% 100%;background-repeat:no-repeat

Why: the bio is written with single-quoted style='...' attributes, so the SVG
must contain no quotes, spaces, # signs or angle brackets in raw form. Every
one of them is percent-encoded here. Animated SVG (SMIL: <animate>,
<animateTransform>) keeps playing when used as a CSS background-image.
"""
import pathlib
import re
import sys
import urllib.parse


def encode(svg: str) -> str:
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = re.sub(r">\s+<", "><", svg.strip())
    svg = re.sub(r"\s+", " ", svg)
    svg = svg.replace('"', "'")
    return "url(data:image/svg+xml," + urllib.parse.quote(svg, safe="/=:,.-_") + ")"


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    svg = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    url = encode(svg)
    if len(sys.argv) == 3 and sys.argv[2] == "--full":
        print(f"background-image:{url};background-size:100% 100%;background-repeat:no-repeat")
    else:
        print(url)


if __name__ == "__main__":
    main()
