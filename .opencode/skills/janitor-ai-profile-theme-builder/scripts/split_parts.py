#!/usr/bin/env python3
"""Split a code file into N pasteable parts on line boundaries.

Usage: split_parts.py INPUT [--parts 4] [--outdir DIR]

Writes part-1-of-4.txt ... next to the input (or in --outdir) and checks that
joining the parts gives back the exact original, so nothing is lost or
duplicated. Lines are never cut, so write the code with one element per line.
"""
import argparse
import pathlib
import sys


def split_lines(lines, n):
    parts = []
    idx = 0
    remaining = sum(len(line) for line in lines)
    for p in range(n):
        left_parts = n - p
        if left_parts == 1:
            parts.append(lines[idx:])
            break
        target = remaining / left_parts
        cur, size = [], 0
        # keep at least one line available for every part still to come
        while idx < len(lines) and (len(lines) - idx) > (left_parts - 1):
            cur.append(lines[idx])
            size += len(lines[idx])
            idx += 1
            if size >= target:
                break
        parts.append(cur)
        remaining -= size
    return parts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("--parts", type=int, default=4)
    ap.add_argument("--outdir")
    args = ap.parse_args()

    src = pathlib.Path(args.input)
    text = src.read_text(encoding="utf-8")
    lines = text.splitlines(keepends=True)
    if len(lines) < args.parts:
        sys.exit(f"Only {len(lines)} lines; write one element per line so it can be split into {args.parts} parts.")

    parts = split_lines(lines, args.parts)
    joined = "".join("".join(p) for p in parts)
    if joined != text:
        sys.exit("Internal check failed: parts do not rejoin to the original.")

    outdir = pathlib.Path(args.outdir) if args.outdir else src.parent
    outdir.mkdir(parents=True, exist_ok=True)
    for i, p in enumerate(parts, 1):
        path = outdir / f"part-{i}-of-{args.parts}.txt"
        path.write_text("".join(p), encoding="utf-8")
        chars = sum(len(x) for x in p)
        print(f"{path}  {chars} characters, {len(p)} lines")
        longest = max((len(x) for x in p), default=0)
        if longest > 3000:
            print(f"  warning: one line is {longest} characters long and cannot be cut; break it up")
    print(f"OK: {args.parts} parts rejoin to the original ({len(text)} characters).")


if __name__ == "__main__":
    main()
