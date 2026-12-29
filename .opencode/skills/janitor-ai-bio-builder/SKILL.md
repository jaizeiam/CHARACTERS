---
name: "janitor-ai-bio-builder"
description: "Design and write custom character bio pages for Janitor AI (JAI) bots using phone-friendly, inline-styled HTML, including image-backed panels, animated SVG and WebP layers, tap sequences and interactive blocks. Use this whenever someone wants to make, restyle, or fix a Janitor AI bot's bio or description page, such as layouts, themed colors, story boxes, tap-to-open sections, image galleries, swipe rows, scene cards or animated effects, or says things like \"make my character page look cool\" even if they never say HTML. Builds an original design as a previewable file and delivers it as one HTML file to paste straight into the bio editor."
---

# Janitor AI character bio builder

Helps people turn a character idea into a bio page that looks designed instead of default. Many creators build on a phone, and the bio editor is picky about what HTML it accepts, so the job is half design and half knowing what survives the editor.

## Workflow

Follow these steps in order. Each one exists because skipping it usually costs the person a frustrating paste-and-fail cycle later. The person has confirmed that pasting HTML straight into the editor works, so never ask them to use a console or split the code unless they ask.

1. **Short interview.** Ask only what you don't already know, at most four questions:
   - What is the character and the mood of the story (romance, rivals, slice of life, dark fantasy)?
   - What palette or feeling do they want? ("soft purple and black" works better than "nice colors")
   - Which sections do they want? Common ones: title, story box, character box, scenes, gallery, notes. Suggest a few if they are unsure.
   - Phone or computer, and do they already have direct image links?
   If they give a vague answer, pick a sensible default and say what you picked instead of interrogating them.

2. **Design first, as a file.** Start from a concept taken from the character's world (a night timeline, a phone lock screen, a convent logbook), not from a stack of text and image blocks (see "Aim higher than text and images"). Write the bio markup to `bio.html`, then run `scripts/make_preview.py bio.html preview.html` and send `preview.html`. The preview frames the bio at phone width (390px) so they judge it the way readers will see it. Get their reaction and revise before touching paste formats. Changing a design is cheap; debugging a pasted one is not.

3. **Check the code.** Run `scripts/check_bio.py bio.html`. It flags things the editor tends to strip or break (see "What the editor accepts"). Fix every error it reports, then re-run.

4. **Deliver one HTML file.** The Janitor bio editor now accepts HTML directly (tested and working, 2026-12-07), so there is no split into parts and no console snippet. Send `bio.html` as a single file and tell them to paste it into the bio editor, then open Preview. Only offer `scripts/split_parts.py bio.html --parts 4` if they say a long paste gets cut off on their phone.

5. **Tell them how to verify.** Check the preview on a phone-width screen, then view the saved bot page once as a reader. Offer to fix anything that looks off.

## What the editor accepts

These come from community guides and hands-on testing and can change when the site updates. The live preview is always the final judge, so when unsure, build a tiny test block and look at it.

- **Use inline styles on tags** (`style='...'`). Style blocks and CSS classes are not available in bot bios, so every bit of styling has to live on the element itself.
- **Use single quotes for attribute values.** Double quotes cause trouble in some paste and publishing paths, and single quotes work everywhere.
- **Images:** two ways work. A plain `<img src='DIRECT_LINK' style='width:100%;height:auto'>`, and a CSS `background-image:url(DIRECT_LINK)` on a div (tested 2026-12-18 and 2026-12-19, including GitHub raw links and Janitor media links). Use a direct link that ends in the image type. Percent widths scale on phones; fixed pixel widths can overflow. Tested 2026-12-07: iframes, `<object>`, inline `<svg>` and `data:` links inside `<img>` do NOT render. But an SVG as a CSS `background-image:url(data:image/svg+xml,...)` DOES render, and its SMIL animation plays (tested by the creator 2026-12-19); encode it with `scripts/svg_bg.py`.
- **Text on pictures:** put the picture in `background-image` and the text in the same flex box (see "Text on pictures, motion and layers"). Text positioned over an `<img>` with `position:absolute` dropped below the picture on a real bot page (2026-12-18), so do not rely on it.
- **Links:** Markdown `[text](url)` links don't work in the bio editor. Use an HTML `<a href='...'>` or the editor's link button.
- **Dividers:** `<hr>` works. Typing `---` or `***` does not.
- **Preview text:** the card preview shows only roughly the first 169 characters of the source, tags included, so put any preview image or key line first.
- **Works (tested 2026-12-07 and later):** `<details><summary>` tap-to-open (also nested inside each other), `background-image` with url(), gradient layers and multiple layers, `background-blend-mode`, animated WebP/GIF as a background layer, animated SVG backgrounds (SMIL `<animate>`, CSS `@keyframes` written inside the SVG, `feTurbulence` smoke, falling-particle fields), autoplay muted looping `<video>`, animated border and photo as two background layers of one box, moving color glow behind an inset photo, tabs with different animated frames, light-sweep shine (all tested 2026-12-19), SVG filter on a photo (`filter:url(data:image/svg+xml,...#f)`, animated water ripple), animated mask reveal (iris), animated `border-image`, `shape-outside` text wrap, `writing-mode` vertical text, `-webkit-text-stroke` outline text, `columns`, `-webkit-box-reflect`, animated `list-style-image` bullets, readonly `<textarea>` paper box (all tested 2026-12-19), scrollable phone chat (fixed `height` plus `overflow-y:auto`, seen in the user's reference designs and used in Natsumi v2), tap-the-picture tricks (see patterns.md), negative `margin-top` to pull a layer up over a picture, exclusive accordions (`<details name='grp'>`, opening one closes the others), photo shapes cut with `mask-image` (SVG data URI, heart etc.) plus `-webkit-mask-*` (all tested 2026-12-19), a sideways auto-scrolling photo strip made of `<marquee>` with `<img>` children, vertical `<marquee direction='up' height=...>`, sideways swipe rows (flex + `overflow-x:auto` + scroll-snap), gradient text (`-webkit-background-clip:text`), `transform:rotate`, `text-shadow`, `box-shadow`, `clip-path`, CSS variables (`--c` with `var(--c)`), `filter:hue-rotate`, `mix-blend-mode`, tables, buttons, text fields, selects, range sliders, `<progress>`, `<meter>`, `<audio controls>` and `<video controls>` players, a Google Fonts `<link>` with `font-family`, emoji, `<marquee>` (scrolling text), `<center>`, `<big>`, `<ruby>`, `<pre>`, `<blockquote>`, `<dialog open>` and external `<a href>` links.
- **Does NOT work (tested 2026-12-07 and 2026-12-18):** `<style>` blocks and classes (so no `@keyframes` animation, `:hover`, `::before` or checkbox-hack), `position:fixed` (renders in the normal flow), reliable `position:absolute` overlays, `backdrop-filter` blur, `#id` jump links, `onclick` and other event attributes, and canvas drawing, an external stylesheet `<link>` with `class=` (loads nothing, tested 2026-12-19), `popover`/`popovertarget` in either form (nothing opens), `position:relative` with `top:` (offset ignored; use negative margins instead), `display:grid` stacking with `grid-area:1/1` (does not overlay), `position:sticky` (does not stick), `contenteditable` (not editable) and `<marquee behavior='alternate'>` (moves one way only) and the indeterminate `<progress>` animation (stays a static grey bar). For motion, use `<marquee>`, animated GIF or WebP layers, SMIL-animated SVG backgrounds, or tap-to-open `<details>`.
- **Scripts** do not run in the bio (tested 2026-12-07). Build with plain HTML and inline styles.

See `references/patterns.md` for ready-to-adapt building blocks.

## Text on pictures, motion and layers

Read `references/patterns.md` for the copy-ready versions.

1. **Image-backed panel.** A div with `min-height`, `display:flex;flex-direction:column;justify-content:flex-end`, and `background-image:linear-gradient(...),url(IMAGE);background-size:cover`. The gradient keeps text readable and the `background-color` is the fallback.
2. **Animated overlay layers.** Transparent animated WebP files (rain, neon pulse, drifting dust) listed first in the `background-image` stack lay motion over a photo. Generate them with PIL, then ask the creator to upload them to their image repo; the page still looks right without them.
3. **Animated SVG backgrounds.** Write the SVG (with `<animate>` or `<animateTransform>`), run `python3 scripts/svg_bg.py file.svg`, and paste the `url(data:...)` into `background-image`. Ready-made: `assets/svg/animated-border.svg`, `assets/svg/shimmer-divider.svg`. The same background also works on an `<img>` tag (with `padding:7px` and a matching `border-radius`) or on a wrapper div, which gives any picture an animated frame (tested 2026-12-19; see "Animated frame around an image" in `references/patterns.md`).
4. **Interaction that readers can really use:** nested `<details>` unlock sequences, checkboxes, range sliders, `<meter>`, `<progress>`, a vertical marquee feed.
5. **Tint tricks:** `background-blend-mode:multiply` plus `filter` makes a duotone version of a photo with no image editing.

## Aim higher than text and images

Creators compare their page to elaborate ones from other makers, and a page that is only headings, paragraphs and pictures feels basic to them. Before writing markup, choose one concept from the character's world and let it set the structure: a timeline of one night, a ticket, a phone lock screen, a case file, a convent logbook. Then give every section its own look and at least one thing to do or watch (a tap, a ticking ticker, an animated edge, a checklist). Keep it readable and original; one signature effect per section is plenty. Colors can shift down the page to follow the story (cold to warm). Set `color:` explicitly on table cells.

## Design principles

- **Original work only.** If someone points at another creator's bio and says "like this", take the general idea (for example "a tap-to-open section") and design everything else fresh: layout, palette, wording, naming, structure. Never reproduce another creator's code or text. People put real effort into these pages, and copying feels disrespectful to them and makes the new page forgettable.
- **Phone first.** Design at about 390px wide with comfortable tap targets and no horizontal page scroll (deliberate swipe rows are fine).
- **Readable beats pretty.** Keep strong contrast between text and background. A beautiful page nobody can read has failed.
- **Restraint.** Two or three colors plus one accent, one consistent corner radius, and a clear order of sections look more professional than every effect at once. A Google Fonts `<link>` works (put it at the very end of the file so the first 169 characters stay meaningful), but always give a fallback font and size big display text so the page still fits when the font fails to load.
- **Match the story.** Let the character's world pick the style: a student council ID card, a neon rooftop, a parchment letter. A concept makes a page memorable.
- **Credit and respect.** Credit artists when you know who made an image, and follow Janitor AI's content rules.

## Keep the person's workflow in mind

Many users are beginners learning by doing. Explain choices briefly (one line on why, not a lecture), avoid jargon, and offer one small next improvement instead of a long list.