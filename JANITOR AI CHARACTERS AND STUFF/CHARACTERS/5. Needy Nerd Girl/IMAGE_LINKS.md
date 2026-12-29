# Penny Chen bio: image links

All 9 image links are already installed in `bio.html`. There are no placeholder tokens left. `preview.html` was rebuilt from the finished `bio.html`, so it loads the same GitHub links as the live page.

| # | Local image | Direct link now used in `bio.html` | Where it appears |
| --- | --- | --- | --- |
| 01 | `.images/Penny_01.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_01.jpg` | Swipe row, card 1 "Spring Break": beach bikini |
| 02 | `.images/Penny_02.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_02.jpg` | Swipe row, card 2 "Downtown · 11:42 PM": black top, night street |
| 03 | `.images/Penny_03.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_03.jpg` | After Dark grid, 10:03 PM: pink frilly set on the bed |
| 04 | `.images/Penny_04.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_04.jpg` | Cover hero: classroom uniform, glasses, shy look up |
| 05 | `.images/Penny_05.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_05.jpg` | Chapter Three polaroid: oversized sweater, looking back over her shoulder |
| 06 | `.images/Penny_06.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_06.jpg` | After Dark grid, 10:47 PM: pink frilly set, lying back |
| 07 | `.images/Penny_07.jpg` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_07.jpg` | Swipe row, card 3 "After the Shower": wet hair, white tank, stairs |
| 08 | `.images/Penny_08.png` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_08.png` | After Dark grid, 8:42 PM: pink robe mirror selfie |
| 09 | `.images/Penny_09.png` | `https://raw.githubusercontent.com/jaizeiam/CHARACTERS/d8df746283a62d7f2d1f1293becd72e2e8ef9756/Character%27s/Needy%20Nerd%20Girl/.images/Penny_09.png` | After Dark grid, 9:15 PM: lavender floral slip on the bed |

## Why the earlier swap broke

The repo folder is named `Character's`, with an apostrophe. In `bio.html` the URLs live inside single-quoted `style='...'` attributes. A raw `'` in the URL closes the style attribute early, which breaks the layout and the image. The link above encodes it as `%27`, and the spaces as `%20`, so everything stays inside the attribute.

The links are pinned to commit `d8df746283a62d7f2d1f1293becd72e2e8ef9756`, so they will not change if the repo is edited later.

## Notes

- Both `bio.html` and `preview.html` now use the GitHub links. A network connection is needed to see the pictures.
- Paste the whole `bio.html` into the Janitor bio editor, then open Preview.
- `{{user}}` appears in the borrower's card, the Chapter One paragraph, and the unsent draft header. It fills in automatically on the real bot page; the local `preview.html` shows it literally.
- If you ever swap an image URL yourself: use a direct link that ends in `.jpg`, `.png`, or `.webp`, keep the `url(...)` wrapper, and percent-encode any `'`, space, or parentheses in the URL (`'` becomes `%27`, a space becomes `%20`).
- The Google Fonts `<link>` sits at the very end of `bio.html`, so the first 169 characters stay readable for the card preview.

## Design map

**Concept:** Penny as a reserved library book, checked out to `{{user}}`.

1. **Cover** — full-bleed `Penny_04` with a reserve-copy sticker, 18+ / pining badge, and dust motes drifting through warm light (animated SVG background, no image file needed).
2. **Borrower's card** — overlaps the cover. Holds her details, a "Checked Out" stamp, and three date-due stamps that tell the story.
3. **Chapter One: She's read every page of you** — short bio with a butter-yellow highlight and a pull quote.
4. **Chapter Two: Notes in the margins** — three tap-to-open tabs (only one stays open): "She melts for," "She hides from," and "She'll never say it."
5. **Chapter Three: Things she's tucked away** — tilted polaroid of `Penny_05`, then a sideways swipe row with `Penny_01`, `Penny_02`, and `Penny_07`.
6. **Chapter Four: Photos she almost sent** — dark 2x2 photo grid with `Penny_08`, `Penny_09`, `Penny_03`, and `Penny_06`, followed by a tap-to-open "message she never sent."
7. **Date Due: Your move** — closing stamp card with the story's hook and tags.

## Checked

- All 9 GitHub links return HTTP 200 with the right image type and byte size.
- Bio checker reports no errors.
- Rendered in headless Chromium at 430px (366px inner preview width), plus 320, 360, and 390px widths with no page-level horizontal overflow.
- Swipe row, margin-note accordion, and unsent draft all open and scroll correctly.
