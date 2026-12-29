#!/usr/bin/env python3
"""Screenshot a character preview page in headless Chromium.

Usage:
    python3 screenshot.py /path/to/preview.html [output_dir] [--width 430]

Open the preview.html (the local-image copy next to bio.html), not bio.html,
so the images resolve. The preview wrapper has a 390px phone frame plus
padding, so 430 is the right default width; pass --width 390 to shoot the raw
bio markup at phone width instead.

Writes into output_dir (default: ./screenshots next to the html file):
    full.png      the whole page at 2x
    page_01.png   readable 2x slices of the page (about 900 CSS px each)

Requires:
    apt-get install chromium
    pip install selenium

Notes:
    - Uses the device scale factor 2 for crisp text.
    - Prints font-load status and flags any horizontal overflow.
    - Uses mobile: False so the layout viewport equals the requested width.
"""
import argparse
import base64
import pathlib
import shutil
import sys

from PIL import Image
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

TMP = pathlib.Path('/data/data/com.termux/files/usr/tmp/opencode')


def find_binary(*names):
    for n in names:
        p = shutil.which(n)
        if p:
            return p
    return None


def main():
    ap = argparse.ArgumentParser(description='Screenshot a Janitor AI bio preview page.')
    ap.add_argument('html', help='path to preview.html (preferred) or a bio with local images')
    ap.add_argument('out', nargs='?', default=None, help='output folder (default: ./screenshots next to the html)')
    ap.add_argument('--width', type=int, default=430, help='viewport width in CSS px (default 430 for the preview frame; use 390 for raw bio)')
    ap.add_argument('--height', type=int, default=844, help='viewport height in CSS px (default 844)')
    args = ap.parse_args()

    html = pathlib.Path(args.html).resolve()
    if not html.exists():
        sys.exit(f'not found: {html}')
    out = pathlib.Path(args.out).resolve() if args.out else html.parent / 'screenshots'
    out.mkdir(parents=True, exist_ok=True)

    chromium = find_binary('chromium-browser', 'chromium', 'google-chrome')
    chromedriver = find_binary('chromedriver')
    if not chromium or not chromedriver:
        sys.exit('chromium/chromedriver not found (apt-get install chromium)')

    logdir = TMP / 'shots'
    logdir.mkdir(parents=True, exist_ok=True)

    opts = Options()
    opts.binary_location = chromium
    for a in ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
              '--hide-scrollbars', '--disable-extensions', '--no-first-run']:
        opts.add_argument(a)
    svc = Service(chromedriver, log_output=str(logdir / 'cd.log'))
    d = webdriver.Chrome(service=svc, options=opts)
    try:
        d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {
            'width': args.width, 'height': args.height, 'deviceScaleFactor': 2, 'mobile': False})
        d.get(html.as_uri())
        d.execute_async_script("const cb=arguments[0]; document.fonts.ready.then(()=>setTimeout(cb,500));")
        info = d.execute_script("""
          return {
            innerWidth: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            scrollHeight: document.documentElement.scrollHeight,
            fraunces: document.fonts.check('700 30px Fraunces'),
            karla: document.fonts.check('15px Karla'),
            images: Array.from(document.querySelectorAll('*')).filter(function(e){
              var bg = getComputedStyle(e).backgroundImage; return bg && bg !== 'none';
            }).length
          };
        """)
        print(info)
        if info['scrollWidth'] > info['innerWidth'] + 1:
            print(f"WARNING: horizontal overflow: scrollWidth {info['scrollWidth']} > viewport {info['innerWidth']}")

        m = d.execute_cdp_cmd('Page.getLayoutMetrics', {})['cssContentSize']
        shot = d.execute_cdp_cmd('Page.captureScreenshot', {
            'format': 'png', 'captureBeyondViewport': True, 'fromSurface': True,
            'clip': {'x': 0, 'y': 0, 'width': m['width'], 'height': m['height'], 'scale': 1}})
        full = out / 'full.png'
        full.write_bytes(base64.b64decode(shot['data']))

        im = Image.open(full)
        W, H = im.size
        step = args.height * 2  # 2x pixels per screen
        n = 0
        for top in range(0, H, step):
            n += 1
            im.crop((0, top, W, min(H, top + step))).save(out / f'page_{n:02d}.png')
        print(f'saved {full} ({W}x{H}) and {n} slices -> {out}')
    finally:
        d.quit()


if __name__ == '__main__':
    main()
