---
name: "janitor-ai-profile-theme-builder"
description: Design custom CSS themes for a Janitor AI (JAI) user profile page, including the profile card, avatar, username, follow button, bot cards, tabs, backgrounds, colors, gradients and animations. Use this whenever someone wants to restyle or theme their Janitor AI profile, mentions the profile CSS editor, the palette icon, pp- class names or "my profile looks plain", or wants a new look such as claymorphism, glass, neon, soft pastel or dark romance, even if they never say CSS. Builds an original theme as one pasteable file (style block plus HTML), using the real page structure.
---

# Janitor AI profile theme builder

Helps people give their Janitor AI profile a look of its own. The profile page is styled through the site's built-in CSS editor, which has quirks (hashed class names, features that are switched off, one typo that breaks everything), so the work is knowing which selectors to target and which CSS features survive.

## Workflow

1. **Ask once.** Concept or vibe, colors, mood, amount of movement (including an opening animation), what must stay (bio, content policy, tags, gallery, links), and banner/avatar links. The user may skip any.
2. **Mock the concept before code** when the layout changes: a phone-width picture of the idea. A concept needs its own layout, not just colors (a "stream" theme made of neon boxes read as cyberpunk; a video-site layout read as a stream).
3. **Get the real structure before moving things.** Read `references/page-structure.md`. If it may be stale or the part you need is not in it, have them paste `scripts/scan_layout.js` into the browser console and send the output. Moving elements from selector names alone is guesswork.
4. **Build as one file:** a `<style>` block, then the HTML on a single line after `</style>`. HTML outside the style tags renders in the profile bio. Banners go in `<img>` tags.
5. **Check and preview.** Run `scripts/check_css.py` on the CSS, and `scripts/make_preview.py theme.css preview.html` for a mock. Confirm `@keyframes` blocks are intact. Say that the mock is not the real page.
6. **Iterate from screenshots** of phone and desktop view, and a screen recording for animations. Keep the previous working file as a backup. Say whether to paste the whole file or only the style block.
7. **Splitting is a fallback.** Only if a long paste gets cut off, use `scripts/split_parts.py theme.css --parts 4`.

## Where the code goes

- Where the editor takes a style block plus HTML in one box, paste the whole file.
- Where there are separate HTML and CSS tabs, put each in its tab.
- Writing in a separate bio box can wipe the theme, so keep a backup in a notes app.

## What works and what to avoid

These come from community guides and testing and can change with site updates. When in doubt, test a tiny rule in the live preview first.

- **Target `pp-` classes** such as `.pp-uc-background` (profile card) and `.pp-cc-description` (bot card text). The editor's element picker adds exact selectors when you click an element. Full list in `references/pp-selectors.md`, structure and traps in `references/page-structure.md`.
- **Some classes are hashed** (look like `css-a1b2c3` or `_name_xxxx_1`) and can differ per account. Find those with the element picker or browser inspect, and prefer `pp-` classes when one exists.
- **Reported as switched off:** CSS comments (they show up as stray text), `var()` variables, `url()` backgrounds, `@import`, custom fonts, and music embeds. Use plain values, gradients (`linear-gradient`) and system fonts instead.
- **What does work well:** colors, gradients, borders, radius, shadows (layered shadows make clay and glass looks), spacing, `transform`, `transition`, and `@keyframes` animations. Layout can be reshaped by styling containers with flex or grid.
- **One typo breaks the whole sheet.** Missing semicolons, braces or quotes are the usual cause. If something stops working, look at the last thing you added.
- **If a selector does nothing,** the target is probably a different layer of the card. Try the parent or child element.

## Testing

Check the theme on a phone-width screen and on desktop, since layouts can compress on phones. Look at the profile from a second account or while logged out to confirm other people see it. Keep text readable, with strong contrast and sizes that don't strain tired eyes. Tell them to save as a draft, test, then publish.

## Design principles

- **Original work only.** If someone points at another creator's profile and says "like this", take the general idea (for example "a glass card") and design everything else fresh: palette, layout, shapes, spacing. Never reuse another creator's code. People put real effort into these themes, and copying feels disrespectful and makes the profile forgettable.
- **Pick a concept, then be consistent.** One idea (soft clay, midnight glass, cherry neon) with two or three colors, one accent, one corner radius, and one shadow style looks designed. Mixing many effects looks messy.
- **Make it feel different, not just recolored.** Change shape, depth and spacing, not only hues. A new layout idea does more than a new palette.
- **Not childish, not cluttered.** Impressive usually means restrained, with good spacing and one standout detail.
- **Accessibility first.** Contrast and readability matter more than decoration.

## Working with beginners

Many people using this are learning by doing. Explain choices in one line, skip jargon, and offer one small next improvement instead of a long list.
