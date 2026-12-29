# Chloe Bennett bio: direct image links

All 15 images are wired directly into `bio.html` and `preview.html` using raw GitHub links pinned to commit `c3cb8fa6bb7a2493d2616af27ec52d9135816037`. No `IMAGE_LINK_...` tokens remain. Every link below returned HTTP 200 with the correct image type, and all 15 loaded in the phone-width preview.

Base URL:
`https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/`

| File | Direct link now in the bio | Where it is used |
| --- | --- | --- |
| `scene_1.png` | [scene_1.png](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/scene_1.png) | Hero story, Friday 20:04: couch, laptop and phone / Opening 01 |
| `Chloe_Bennett_07.jpg` | [Chloe_Bennett_07.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_07.jpg) | Before tonight, WED 17:42: desk and color swatches |
| `Chloe_Bennett_05.jpg` | [Chloe_Bennett_05.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_05.jpg) | Before tonight, THU 19:15: laundromat |
| `Chloe_Bennett_04.jpg` | [Chloe_Bennett_04.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_04.jpg) | Friday swipe row, 21:48: vending machines |
| `Chloe_Bennett_12.png` | [Chloe_Bennett_12.png](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_12.png) | Friday swipe row, 22:57: red dress |
| `Chloe_Bennett_06.jpg` | [Chloe_Bennett_06.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_06.jpg) | Friday swipe row, 23:36: karaoke room |
| `scene_2.png` | [scene_2.png](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/scene_2.png) | Story 02, Saturday 00:17: doorway in the oversized jacket / Opening 02 |
| `Chloe_Bennett_02.jpg` | [Chloe_Bennett_02.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_02.jpg) | 00:46: black slip on the bed |
| `Chloe_Bennett_08.jpg` | [Chloe_Bennett_08.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_08.jpg) | Four frames, 01:02: Gone. |
| `Chloe_Bennett_09.jpg` | [Chloe_Bennett_09.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_09.jpg) | Four frames, 01:04: Almost. |
| `Chloe_Bennett_10.jpg` | [Chloe_Bennett_10.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_10.jpg) | Four frames, 01:06: Begging. |
| `Chloe_Bennett_11.jpg` | [Chloe_Bennett_11.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_11.jpg) | Four frames, 01:08: No dignity left. |
| `Chloe_Bennett_01.jpg` | [Chloe_Bennett_01.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_01.jpg) | Saturday 08:12: robe and mirror selfie |
| `scene_3.png` | [scene_3.png](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/scene_3.png) | Story 03, Saturday 16:46: the mall / Opening 03 |
| `Chloe_Bennett_03.jpg` | [Chloe_Bennett_03.jpg](https://raw.githubusercontent.com/jaizeiam/CHARACTERS/c3cb8fa6bb7a2493d2616af27ec52d9135816037/Character%27s/Chloe%20Bennett/.images/Chloe_Bennett_03.jpg) | Saturday 19:41: the shore at dusk |

## Notes

- The links use `Character%27s` and `Chloe%20Bennett` instead of spaces and an apostrophe, so they survive inside the bio editor's single-quoted `style='...'` attributes.
- Links are pinned to commit `c3cb8fa6bb7a2493d2616af27ec52d9135816037`, which keeps them stable if the branch changes. If you later replace an image and want the new version to show, update the commit hash in the links (or use the branch name instead).
- `preview.html` uses the same direct links as `bio.html`; it needs an internet connection to show the pictures. The original local copies remain in `.images/` as backup.
- Every photo sits in a background panel with `aspect-ratio` matched to the source file and `background-size:100% 100%`. Portraits use 9:16 (every source portrait is within a fraction of a percent of 9:16); the three scenes use 1672:941. Nothing uses `cover`, so no image is cropped. Captions and timestamps sit on gradient scrims over the lower part of each panel.
- `bio.html` uses two Google Fonts at the very end of the file: Syne for display and DM Sans for text. If the font link is stripped, it falls back to Arial Black/Arial.
- Interactive parts: the three red `OPEN` story tabs (Openings 01, 02 and 03), the Light Mode / Dark Mode switcher, the eight "Keep her interested" checkboxes and the three reply radios at the end.
- The Friday night row (21:48 / 22:57 / 23:36) is a deliberate sideways swipe row; the rest of the page does not scroll sideways.
