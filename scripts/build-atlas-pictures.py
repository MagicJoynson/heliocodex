#!/usr/bin/env python3
"""The small pictures of moons that have no page of their own, for the Atlas charts: each cut from the closest picture NASA has published of it.
Writes public/img/thumbs/atlas/<id>.webp, 96 px. Credits are in src/data/small-pictures.ts. The originals are not kept in the repository: download the
large copy of each PIA number below from images.nasa.gov into one folder, then run: python3 scripts/build-atlas-pictures.py FOLDER"""
import os
import sys
from PIL import Image

OUT = 'public/img/thumbs/atlas'
# moon: the picture, and the part of it to look in, as shares of its width and height (left, top, right, bottom)
FROM = {
    'pan': ('PIA21436', (0, 0, .5, 1)),
    'atlas': ('PIA21449', (0, 0, 1, .4)),
    'daphnis': ('PIA21449', (0, .42, 1, .6)),
    'helene': ('PIA12773', (.05, .05, 1, 1)),
    'telesto': ('PIA07696', (0, 0, 1, 1)),
    'calypso': ('PIA07633', (0, 0, 1, 1)),
    'methone': ('PIA14633', (0, 0, 1, 1)),
    'metis': ('PIA02531', (.8, 0, 1, 1)),
    'hydra': ('PIA19847', (.58, .3, .9, .8)),
    'kerberos': ('PIA20034', (0, 0, 1, 1)),
}
os.makedirs(OUT, exist_ok=True)
for name, (pia, (l, t, r, b)) in FROM.items():
    im = Image.open(os.path.join(sys.argv[1], pia + '.jpg')).convert('RGB')
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    if im.getpixel((2, 2))[0] > 4:  # a ground that is not quite black would show as a square
        im = im.point(lambda v: max(0, v - 16) * 255 // 239)
    x0, y0, x1, y1 = im.convert('L').point(lambda v: 255 if v > 40 else 0).getbbox()
    side = round(max(x1 - x0, y1 - y0) * 1.08)
    left, top = round((x0 + x1 - side) / 2), round((y0 + y1 - side) / 2)
    im.crop((left, top, left + side, top + side)).resize((96, 96), Image.LANCZOS).save(f'{OUT}/{name}.webp', quality=82, method=6)
print(len(os.listdir(OUT)), 'small pictures')
