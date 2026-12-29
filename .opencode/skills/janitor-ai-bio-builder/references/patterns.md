# Bio building blocks

Starting points to adapt, not to paste unchanged. Change names, colors, spacing and structure to fit the character and make the page original. All of them use inline styles and single quotes only. Test each in the live preview.

## Contents
- Page wrapper
- Section box with title
- Tap-to-open section
- Sideways swipe row
- Image block
- Divider and spacing notes
- Image-backed panel (text sits on the picture)
- Animated SVG border and shimmer divider
- Animated frame around an image
- Animated overlay layers (rain, neon, dust)
- Scrolling ticker and phone lock screen
- Nested tap sequence
- Checklist and slider
- Duotone toggle
- Table cell colors

## Page wrapper

One outer div keeps the palette consistent and the width friendly.

```html
<div style='max-width:100%;padding:14px;background:#1b1426;color:#f3e9ff;border-radius:16px;font-family:Georgia,serif;line-height:1.6'>
  ...sections go here...
</div>
```

## Section box with title

```html
<div style='margin:12px 0;padding:14px;border-radius:14px;background:#2a1d3d;border:1px solid #5b3f86'>
  <div style='font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#d9a7ff'>Section title</div>
  <div style='margin-top:6px'>Body text here.</div>
</div>
```

## Tap-to-open section

```html
<details style='margin:10px 0;padding:10px 14px;border-radius:12px;background:#2a1d3d'>
  <summary style='cursor:pointer;font-weight:bold;color:#ffc2e6'>Tap to open</summary>
  <div style='margin-top:8px'>Hidden text appears here.</div>
</details>
```

Why it helps: long scenes or notes stay tidy until the reader asks for them.

## Sideways swipe row

```html
<div style='display:flex;gap:10px;overflow-x:auto;padding:6px 0'>
  <div style='flex:0 0 78%;padding:12px;border-radius:12px;background:#2a1d3d'>Card one</div>
  <div style='flex:0 0 78%;padding:12px;border-radius:12px;background:#2a1d3d'>Card two</div>
  <div style='flex:0 0 78%;padding:12px;border-radius:12px;background:#2a1d3d'>Card three</div>
</div>
```

Cards at about 78% width show a sliver of the next one, which tells readers to swipe.

## Image block

```html
<img src='DIRECT_IMAGE_LINK' style='width:100%;height:auto;border-radius:12px;display:block'>
```

Keep `height:auto` so the picture isn't distorted. Use a direct link that ends in the image type.

## Divider and spacing notes

- `<hr style='border:0;border-top:1px solid #5b3f86;margin:14px 0'>` gives a tidy divider.
- Use `margin` and `padding` for spacing instead of stacking empty paragraphs.
- Keep the first 169 characters of the source meaningful, because that is what the card preview shows.

## Image-backed panel (text sits on the picture)

Tested working in the real editor (2026-12-18 and 2026-12-19). Use this whenever text has to be on a picture. Do not float text over an `<img>` with `position:absolute`; on a real bot page that text dropped below the image.

```html
<div style='min-height:520px;box-sizing:border-box;border-radius:16px;padding:16px;display:flex;flex-direction:column;justify-content:flex-end;background-color:#1d1230;background-image:linear-gradient(180deg,rgba(17,11,27,0) 40%,rgba(17,11,27,.93) 100%),url(DIRECT_IMAGE_LINK);background-size:cover;background-position:50% 20%'>
  <div style='font-size:11px;letter-spacing:3px;color:#ff8ae2'>02 / PORTRAIT</div>
  <div style='font-size:24px;font-weight:bold'>Panel title</div>
  <div style='font-size:13px;opacity:.92'>Text sits right on the picture.</div>
</div>
```

Notes: the gradient layer listed before `url(...)` keeps the text readable. Use `justify-content:space-between` with a top div and a bottom div to put a label at the top and text at the bottom. Portrait (9:16) pictures need `min-height` around 520 to 700 on a phone. If the picture fails to load, the dark `background-color` still keeps the text readable.

## Animated SVG border and shimmer divider

Inline `<svg>` and `<img src='data:...'>` do not render, but an SVG used as a CSS `background-image` does, and its SMIL animation keeps playing (tested 2026-12-19). Write the SVG as a file, then encode it with `scripts/svg_bg.py file.svg`. Ready-made sources: `assets/svg/animated-border.svg` (a light that travels around the panel edge, 6 seconds) and `assets/svg/shimmer-divider.svg` (a glint sliding along a 3px line). Rules for new ones: `xmlns` on the root, no scripts, no external references, and `pathLength='100'` on a rect plus `stroke-dasharray='22 78'` to animate a stroke-dashoffset trace.

Animated border panel (change the colors in the SVG source before encoding):

```html
<div style='padding:22px 20px;border-radius:16px;background-image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cdefs%3E%3ClinearGradient%20id=%27g%27%20x1=%270%27%20y1=%270%27%20x2=%271%27%20y2=%271%27%3E%3Cstop%20offset=%270%27%20stop-color=%27%23ff8ae2%27/%3E%3Cstop%20offset=%271%27%20stop-color=%27%237a5cff%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27%237a5cff%27%20stroke-opacity=%27.35%27%20stroke-width=%276%27/%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27url%28%23g%29%27%20stroke-width=%276%27%20stroke-linecap=%27round%27%20stroke-dasharray=%2722%2078%27%3E%3Canimate%20attributeName=%27stroke-dashoffset%27%20from=%27100%27%20to=%270%27%20dur=%276s%27%20repeatCount=%27indefinite%27/%3E%3C/rect%3E%3C/svg%3E);background-size:100% 100%;background-repeat:no-repeat'>
  ...panel content...
</div>
```

Shimmer divider:

```html
<div style='height:3px;margin:16px 0;background-image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cdefs%3E%3ClinearGradient%20id=%27s%27%20x1=%270%27%20y1=%270%27%20x2=%271%27%20y2=%270%27%3E%3Cstop%20offset=%270%27%20stop-color=%27%237a5cff%27%20stop-opacity=%270%27/%3E%3Cstop%20offset=%27.5%27%20stop-color=%27%23ffd1f4%27/%3E%3Cstop%20offset=%271%27%20stop-color=%27%237a5cff%27%20stop-opacity=%270%27/%3E%3CanimateTransform%20attributeName=%27gradientTransform%27%20type=%27translate%27%20from=%27-1%200%27%20to=%271%200%27%20dur=%273s%27%20repeatCount=%27indefinite%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20width=%27100%25%27%20height=%27100%25%27%20fill=%27%237a5cff%27%20fill-opacity=%27.25%27/%3E%3Crect%20width=%27100%25%27%20height=%27100%25%27%20fill=%27url%28%23s%29%27/%3E%3C/svg%3E);background-size:100% 100%;background-repeat:no-repeat;border-radius:2px'></div>
```

## Animated frame around an image

Tested working in the real editor (2026-12-19): both versions below show the light travelling around the picture. Version A puts the animated SVG background on the `<img>` tag itself, and the frame appears in the padding ring around the picture. Version B puts it on a wrapper div. Rules: padding at least 7px (the SVG stroke is 6px and half of it sits on the edge), the same `border-radius` on the outer element as the `rx` in the SVG (16), and `display:block;box-sizing:border-box` so the width stays 100%. In B give the inner image a smaller radius (outer minus padding). To change the color, speed or thickness, edit `assets/svg/animated-border.svg` (stop colors, `dur`, `stroke-width`) and re-encode it with `scripts/svg_bg.py`. Use a different frame color per image for variety.

A. frame on the img tag:

```html
<img src='DIRECT_IMAGE_LINK' style='display:block;width:100%;height:auto;box-sizing:border-box;padding:7px;border-radius:16px;background-image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cdefs%3E%3ClinearGradient%20id=%27g%27%20x1=%270%27%20y1=%270%27%20x2=%271%27%20y2=%271%27%3E%3Cstop%20offset=%270%27%20stop-color=%27%23ff8ae2%27/%3E%3Cstop%20offset=%271%27%20stop-color=%27%237a5cff%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27%237a5cff%27%20stroke-opacity=%27.35%27%20stroke-width=%276%27/%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27url%28%23g%29%27%20stroke-width=%276%27%20stroke-linecap=%27round%27%20stroke-dasharray=%2722%2078%27%3E%3Canimate%20attributeName=%27stroke-dashoffset%27%20from=%27100%27%20to=%270%27%20dur=%276s%27%20repeatCount=%27indefinite%27/%3E%3C/rect%3E%3C/svg%3E);background-size:100% 100%;background-repeat:no-repeat'>
```

B. frame on a wrapper div (use this inside swipe rows, cards or anywhere the img needs a caption in the same frame):

```html
<div style='padding:7px;border-radius:16px;background-image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cdefs%3E%3ClinearGradient%20id=%27g%27%20x1=%270%27%20y1=%270%27%20x2=%271%27%20y2=%271%27%3E%3Cstop%20offset=%270%27%20stop-color=%27%23ff8ae2%27/%3E%3Cstop%20offset=%271%27%20stop-color=%27%237a5cff%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27%237a5cff%27%20stroke-opacity=%27.35%27%20stroke-width=%276%27/%3E%3Crect%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%20rx=%2716%27%20ry=%2716%27%20fill=%27none%27%20pathLength=%27100%27%20stroke=%27url%28%23g%29%27%20stroke-width=%276%27%20stroke-linecap=%27round%27%20stroke-dasharray=%2722%2078%27%3E%3Canimate%20attributeName=%27stroke-dashoffset%27%20from=%27100%27%20to=%270%27%20dur=%276s%27%20repeatCount=%27indefinite%27/%3E%3C/rect%3E%3C/svg%3E);background-size:100% 100%;background-repeat:no-repeat'>
  <img src='DIRECT_IMAGE_LINK' style='display:block;width:100%;height:auto;border-radius:10px'>
</div>
```

## Animated overlay layers (rain, neon, dust)

Animated WebP (or GIF) files with a transparent background can be stacked as the first layers of a panel's `background-image`, above the gradient and the photo (tested 2026-12-19). Make them with PIL (`save(..., save_all=True, loop=0, format='WEBP')`, about 540x960, 24 frames, seamless loop). Host them next to the character's images in the creator's repo, and keep each under about 1 MB. If a file is missing the other layers still show.

```html
<div style='min-height:600px;background-color:#1a1020;background-image:url(RAIN.webp),url(NEON.webp),linear-gradient(180deg,rgba(21,10,28,.45),rgba(21,10,28,0) 22%,rgba(21,10,28,0) 40%,rgba(21,10,28,.96)),url(PHOTO.jpg);background-size:cover;background-position:center top;display:flex;flex-direction:column;justify-content:flex-end;padding:12px'>...text...</div>
```

## Scrolling ticker and phone lock screen

`<marquee>` scrolls. `direction='right'` reverses it. A vertical one needs a height: `<marquee direction='up' scrollamount='2' height='230' style='height:230px'>` with a stack of message bubbles inside makes an incoming-message feed. Put it in a rounded dark box with a large clock and a `<meter min='0' max='100' value='7'>` battery to build a phone.

## Nested tap sequence

Each `<details>` can contain the next one, so a story beat can be unlocked by tapping in order (knock, knock, knock, pause, knock, knock, then the scene). Keep the padding inside each level small (about 5px) so the innermost content keeps its width.

```html
<details style='border:1px solid #ffb36b77;border-radius:30px'><summary style='padding:11px 18px;text-align:center'>KNOCK</summary>
  <div style='padding:0 5px 7px'>
    <details>...next tap...</details>
  </div>
</details>
```

## Checklist and slider

Form controls work and are usable by readers, so they make small interactive moments: `<label style='display:block'><input type='checkbox' style='accent-color:#ff2e88;width:19px;height:19px;vertical-align:middle;margin-right:10px'>Item</label>` and `<input type='range' min='0' max='100' value='68' style='width:100%;accent-color:#ff2e88'>`.

## Duotone toggle

A tinted version of a picture can be made without editing the file: `background-color:#ff2e88;background-image:url(IMG);background-blend-mode:multiply;filter:saturate(1.5) contrast(1.15)` on an empty div, with the caption outside it so the text is not filtered. Put the natural picture inside a `<details>` below it for a tap-to-reveal "mask off" moment.

## Table cell colors

Set `color:` on every table cell. A table inherits the page color in standards mode but not in quirks mode, and dark text on a dark box has already shipped once.


## Animated SVG scenes (smoke, falling particles, pulsing outline)
All tested working on 2026-12-19. Encode with `scripts/svg_bg.py`, then use as `background-image` on a sized div with `background-size:cover`.
- **Smoke:** a dark `<rect>` plus a second `<rect filter='url(#f)'>`; the filter is `feTurbulence type='fractalNoise' baseFrequency='0.012 0.05' numOctaves='3'` with a child `<animate attributeName='baseFrequency' dur='9s' values='0.012 0.05;0.02 0.09;0.012 0.05' repeatCount='indefinite'/>`, then `feColorMatrix` to tint it (alpha row `0 0 0 1.6 -0.55`).
- **Falling particles (snow, stars, petals, embers):** 20-30 `<circle>`; each has `<animate attributeName='cy' from='-5%' to='105%' dur='4-9s' begin='-N s' repeatCount='indefinite'/>` plus a twinkle `<animate attributeName='opacity' values='.2;1;.2'>`. A negative `begin` staggers them so the field is full from the first frame.
- **Pulsing outline:** `<style>@keyframes p{0%,100%{opacity:.2}50%{opacity:1}}.r{animation:p 1.6s infinite}</style>` inside the SVG works, so keyframes are possible *inside* an SVG background even though not on the page.

## Video background and photo strip
- `<video src='https://.../clip.mp4' autoplay muted loop playsinline style='width:100%;border-radius:12px;display:block'></video>` autoplays and loops. The file needs a host that serves a direct video URL.
- Auto-scrolling photo strip: `<marquee scrollamount='3' style='height:190px'><img src='...' style='height:180px;width:auto;margin-right:8px;border-radius:10px'>...</marquee>`.

## Photo cut into a shape (mask) and exclusive accordion
Both tested working on 2026-12-19.
- Shape: on a sized div, `background-image:url(PHOTO);background-size:cover;background-position:center top;` then add the mask twice, `-webkit-mask-image:SVG;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center;` and the unprefixed `mask-*` versions. SVG is a filled `<path>` with `width`, `height` and `viewBox` (encode with `scripts/svg_bg.py`). Double-check the photo file name; a wrong name gives a blank box, not a heart.
- Tabs: give every `<details>` the same `name='grp'` and only one stays open at a time.

## Tap the picture: reveal text, swap photo, photo buttons
All tested working in the real editor on 2026-12-19. Everything is `<details>`; the second layer is pulled up over the first with a negative `margin-top` (that works; `position:relative;top:-N` does not).
- **Tap picture, text card appears on it:** `<details style='border-radius:14px;overflow:hidden'><summary style='display:block;list-style:none;height:300px;background-image:...url(PHOTO);background-size:cover'>tap me</summary><div style='margin:-150px 14px 14px;padding:14px;border-radius:12px;background-color:rgba(10,6,20,.85);color:#fff'>text</div></details>`
- **Tap picture, picture changes:** same shape, but the second layer is a div with the other photo as `background-image`, the same height as the summary, with `margin-top:-<that height>px`. It covers the first photo while open.
- **Buttons that swap the photo:** several `<details name='sw'>`; each summary is a pill button, each content is a photo div. Opening one closes the others.
- **Caption on a photo:** use a negative `margin-top` on the caption div, or put the caption inside the image-backed flex panel. `top:-N` with `position:relative` does nothing.
- Check every photo file name before testing; a wrong name shows a blank box (image 12 of NATSUMI has a long name).

## Scrollable phone chat (from the user's reference designs)
Seen in `BIO_DESIGNS_FOR_REFERENCE/REFERENCE_3.html` (After the Leak). The reader scrolls the conversation by hand, which feels more real than a marquee.
- Phone frame: outer div `width:94%;max-width:340px;margin:0 auto;padding:8px;border-radius:40px;background:linear-gradient(145deg,A,#15121f 55%,B);box-shadow:0 0 26px ...`; inner div `border-radius:32px;overflow:hidden;background:#0e0a18`.
- Inside: a status-bar row (time left, signal and battery right, flex space-between), a chat header (back arrow, name, subtitle), then the scroll box `height:360px;overflow-y:auto;padding:6px 12px 12px` holding the bubbles.
- Bubbles: incoming `border-radius:16px 16px 16px 4px` on a dark panel; outgoing `border-radius:16px 16px 4px 16px` text-align right in the accent color; a tiny timestamp under each; centered day/time dividers between groups.
- Several chats: put each in `<details name='chats'>` with a summary like "Tap to open chat" and a small avatar header. Opening one closes the others.
- The reference designs also use hosted `.svg` files in `<img src>` as dividers, bars and banners (via jsDelivr or raw GitHub) and an SVG tile as a page `background`; our inline data-URI backgrounds do the same without hosting.

## Animated border + photo in one box (two or three background layers)
Tested working in the real editor on 2026-12-19, including inside a `<summary>` and with a third animated sparkle layer.
- Box: `min-height:380px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;border-radius:18px;background-color:#1a1020;background-image:BORDER,linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(8,4,16,.88)),url(PHOTO);background-size:100% 100%,100% 100%,cover;background-repeat:no-repeat;background-position:center,center,center top` with the text in a child div (`padding:16px 18px;color:#fff`).
- BORDER is `scripts/svg_bg.py` output for the animated-border SVG (rect `width='100%' height='100%'`, `rx` matching the box radius, `pathLength='100'`, `stroke-dasharray='22 78'`, SMIL `stroke-dashoffset` 100 to 0). Use a stroke of 6 to 10, since half of it sits outside the box.
- Photo inset inside the border: add `padding:10px;background-origin:border-box,content-box,content-box;background-clip:border-box,content-box,content-box` and `background-size:100% 100%,cover,cover`.
- Sparkles: put `<circle>` elements with `cy` and `opacity` animations in the same border SVG (embers pattern above).
- Works as a `<summary>` too, so a framed photo can be tap-to-open.

## Glow, framed tabs and light sweep
All tested working on 2026-12-19.
- **Moving color glow behind an inset photo:** bottom layer is an SVG with a dark `<rect>` plus a `<g filter='url(#b)'>` (`feGaussianBlur stdDeviation='28'`) of large circles whose `cx`/`cy` animate (`values='10%;90%;10%' dur='7s'`). Box gets `padding:14px;background-origin:content-box,border-box;background-clip:content-box,border-box` with layers `url(PHOTO),GLOW` and sizes `cover,cover`. The glow shows as a moving colored frame.
- **Tabs with a different frame each:** `<details name='fr'>` per look; each content box uses its own border SVG (different colors, `stroke-dasharray`, `dur`).
- **Light sweep:** SVG `<linearGradient id='s' x1='0' y1='0' x2='.35' y2='.12'>` white at opacity 0, .55, 0, with `<animateTransform attributeName='gradientTransform' type='translate' values='-1 0;-1 0;1.2 0' keyTimes='0;.45;1' dur='5s' repeatCount='indefinite'/>` inside it, applied to a full `<rect>`. Put it above the photo layer.
- **Size rule when stacking with an inset photo:** `background-size` is measured from each layer's own `background-origin` box. A layer with `content-box` origin must use `100% 100%`; subtracting the padding again (for example `calc(100% - 28px)`) shrinks it and the sweep stops short of the photo edges.

## Effects tested 2026-12-19 (probe 6)
Working:
- **Water ripple on a photo:** `filter:url(data:image/svg+xml,...#f)` where the SVG holds `<filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='turbulence' baseFrequency='0.01 0.03' numOctaves='2' result='n'><animate attributeName='baseFrequency' dur='6s' values='0.01 0.03;0.02 0.06;0.01 0.03' repeatCount='indefinite'/></feTurbulence><feDisplacementMap in='SourceGraphic' in2='n' scale='22' xChannelSelector='R' yChannelSelector='G'/></filter>`. Encode the SVG with `scripts/svg_bg.py`, drop its closing `)`, then append `#f)`. The checker warns about the raw `#`; ignore it for this case. Smaller `scale` (8 to 12) for a subtle shimmer.
- **Iris reveal:** `mask-image` (and `-webkit-mask-image`) with an SVG `<circle cx='50%' cy='50%' r='0' fill='black'>` animating `r` with `values='0;80%;80%;0' keyTimes='0;.4;.7;1'`; `mask-size:100% 100%`.
- **Animated frame with border-image:** `border:16px solid transparent;border-image-source:SVG;border-image-slice:30;border-image-width:16px;border-image-repeat:stretch`; the SVG is 90x90 with a stroked `<rect>` whose gradient `stop-color` animates.
- **Text wrapping around a round photo:** `float:left;width:130px;height:130px;border-radius:50%;shape-outside:circle(50%);margin:0 14px 6px 0` on a background-image div.
- **Vertical text** `writing-mode:vertical-rl`, **outline text** `color:transparent;-webkit-text-stroke:2px #ff8ae2`, **newspaper columns** `columns:2;column-gap:18px;column-rule:1px solid #7a5cff`, **reflection** `-webkit-box-reflect:below 4px linear-gradient(transparent 55%,rgba(255,255,255,.4))` (leave margin below for it), **animated bullets** `list-style-image:SVG` (SVG needs `width` and `height`), **paper text box** readonly `<textarea>` with its own background.
Not working: `display:grid` plus `grid-area:1/1` stacking (children just stack in normal flow), `position:sticky`, `contenteditable`, and `<marquee behavior='alternate'>` (moves one direction only). A marquee with `direction='up'` and a tall photo pans once and restarts.
