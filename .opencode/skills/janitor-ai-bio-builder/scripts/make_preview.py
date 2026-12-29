#!/usr/bin/env python3
"""Wrap bio markup in a phone-width frame so it can be viewed as a single HTML file.

Usage: make_preview.py bio.html preview.html [--light]
The frame is an approximation of a bot page; the editor's own Preview is the
final check.
"""
import argparse
import pathlib

SHELL = pathlib.Path(__file__).resolve().parent.parent / "assets" / "preview-shell.html"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("bio")
    ap.add_argument("out")
    ap.add_argument("--light", action="store_true", help="light page background")
    args = ap.parse_args()
    bio = pathlib.Path(args.bio).read_text(encoding="utf-8")
    html = SHELL.read_text(encoding="utf-8").replace("<!--BIO_HERE-->", bio)
    html = html.replace("PAGE_BG", "#f4f4f6" if args.light else "#14141a")
    pathlib.Path(args.out).write_text(html, encoding="utf-8")
    print(f"Wrote {args.out}")


if __name__ == "__main__":
    main()
