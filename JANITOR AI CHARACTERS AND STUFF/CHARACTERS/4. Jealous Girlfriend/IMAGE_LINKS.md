# Emilian bio: image links

All 8 images are used in `bio.html` and `preview.html` as CSS `background-image` layers, using the direct links from `.images/direct_link.md`. Every link returned HTTP 200 with type `image/webp` and all 8 loaded in the phone-width preview.

| # | File | Direct link | Where it appears |
| --- | --- | --- | --- |
| 01 | `EMILIAN_01.jpg` | https://ella.janitorai.com/media-approved/jVBpa09WmQhRzhHG0TGTV.webp | Hero / cover sheet: navy uniform, arms crossed, phone on the table. Animated scan overlay, scan sweep and tracing border. |
| 02 | `EMILIAN_02.jpg` | https://ella.janitorai.com/media-approved/N4WAeBsGXqB32NmsaumTj.webp | Exhibit 02, The Notification: maroon hoodie on the couch with her phone. Intercepted-notifications panel overlaps below. |
| 03 | `EMILIAN_03.jpg` | https://ella.janitorai.com/media-approved/99yLqwUsbaMQQ1AlS6yMs.webp | Exhibit 03, The Receipt: yellow hoodie, reading the receipt. Overlapped by the "Pocket Search" paper receipt. |
| 04 | `EMILIAN_04.jpg` | https://ella.janitorai.com/media-approved/uhJPO7B8rtLdAL8VJH2Qu.webp | Exhibit 04, The Kitchen: looking back over her shoulder mid-argument. Overlapped by the Emilian-to-English phrasebook. |
| 05 | `EMILIAN_05.jpg` | https://ella.janitorai.com/media-approved/y0VysdzGHs1kvgFhXG6YM.webp | Exhibit 05, Personnel File: correctional officer uniform in the cell block. Overlapped by the manila personnel record. |
| 06 | `EMILIAN_06.jpg` | https://ella.janitorai.com/media-approved/UC0v4Y_xKv9dCdyD-N7_I.webp | Exhibit 06, The Mirror: white robe, bathroom mirror selfie inside an arched frame. |
| 07 | `EMILIAN_07.jpg` | https://ella.janitorai.com/media-approved/UaR51gvENvALs4fBEJKNQ.webp | Exhibit 07, The Bedroom: black lingerie, inset photo inside an animated moving colour glow. Reassurance slider below. |
| 08 | `EMILIAN_08.jpg` | https://ella.janitorai.com/media-approved/cG1MqVUX6uPcUksKXMMk3.webp | Exhibit 08, The Shore: red bikini on the beach, inside the cyan/coral shore band with sparkle overlay and tracked border. |

## Notes

- No `IMAGE_LINK_...` placeholders remain.
- Photos use `background-size:cover` with vertical positions tuned so faces and expressions stay in frame at phone width; no `<img>` tags are used, so captions never rely on `position:absolute`.
- `bio.html` uses three Google Fonts loaded from one `<link>` at the very end: Anton (display), Barlow (body) and IBM Plex Mono (case-file labels). Fallbacks are Impact/Arial Narrow, Arial and Courier New.
- Animated pieces: 9 tracing SVG borders, 4 shimmer dividers, 1 evidence-tape marquee, pulsing REC/UNREAD dots, hero CCTV scan overlay with drifting dust, light-sweep overlays, bedroom moving colour glow, shore sparkles, and a tapping reveal. The film-strip of features is decorative only; the interactive parts are 3 `<details>` sections, a reassurance range slider and an alibi textarea.
- There is no checkbox/checkmark checklist section.
- If a very long single paste gets cut off in the mobile editor, run `python3 scripts/split_parts.py bio.html --parts 4` from the skill folder and paste the parts in order.
