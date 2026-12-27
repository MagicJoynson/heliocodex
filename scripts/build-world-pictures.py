#!/usr/bin/env python3
"""The small square picture of each world in the list at /worlds/catalogue: the world itself, cut close, from the photograph its page already shows and credits.
Writes public/img/thumbs/worlds/<id>.webp, 96 px. A world with no picture here is drawn on the page as an outline. Run from the repository: python3 scripts/build-world-pictures.py"""
import os
from collections import deque
from PIL import Image

SIZE, OUT = 96, 'public/img/thumbs/worlds'
OPEN, SMALL = 'public/img/open/', 'public/img/thumbs/'
DISCS = 'moon io europa ganymede callisto titan enceladus mimas tethys dione rhea iapetus charon pluto triton ceres'.split()
# found by looking for the largest bright thing on black
FIND = {**{p: SMALL + p + '.jpg' for p in 'mercury venus earth mars jupiter uranus neptune'.split()},
        **{w: OPEN + w + '-tall.webp' for w in 'titania oberon umbriel ariel miranda proteus nix larissa janus amalthea puck epimetheus thebe prometheus pandora hyperion phoebe hygiea pallas mathilde gaspra hartley-2 wild-2 deimos phobos ida arrokoth juno churyumov-gerasimenko bennu vesta eros'.split() if os.path.exists(OPEN + w + '-tall.webp')}}
# a comet's light, a wide ring or ground that fills the picture: the older square pictures, already framed by eye
AS_IS = 'saturn makemake nereid psyche hale-bopp halley tempel-1 encke borrelly didymos'.split()


def blob(im):
    """The box round the largest bright area."""
    k = max(im.size) / 160
    g = im.convert('L').resize((max(1, round(im.width / k)), max(1, round(im.height / k))))
    w, h = g.size
    lit = [v > 26 for v in g.tobytes()]
    best = None
    for s in range(w * h):
        if not lit[s]:
            continue
        lit[s] = False
        todo, x0, y0, x1, y1, n = deque([s]), w, h, 0, 0, 0
        while todo:
            q = todo.popleft()
            x, y = q % w, q // w
            n, x0, y0, x1, y1 = n + 1, min(x0, x), min(y0, y), max(x1, x), max(y1, y)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    a, b = x + dx, y + dy
                    if 0 <= a < w and 0 <= b < h and lit[b * w + a]:
                        lit[b * w + a] = False
                        todo.append(b * w + a)
        if not best or n > best[0]:
            best = (n, x0, y0, x1 + 1, y1 + 1)
    return [v * k for v in best[1:]]


def save(im, name):
    im.resize((SIZE, SIZE), Image.LANCZOS).save(f'{OUT}/{name}.webp', quality=82, method=6)


os.makedirs(OUT, exist_ok=True)
for name in DISCS:
    im = Image.open(f'public/img/discs/{name}.webp').convert('RGBA')
    side = round(max(im.size) * 1.08)
    ground = Image.new('RGB', (side, side))
    ground.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    save(ground, name)
for name, src in FIND.items():
    im = Image.open(src).convert('RGB')
    x0, y0, x1, y1 = blob(im)
    side = round(max(x1 - x0, y1 - y0) * 1.08)
    left, top = round((x0 + x1 - side) / 2), round((y0 + y1 - side) / 2)
    save(im.crop((left, top, left + side, top + side)), name)
for name in AS_IS:
    save(Image.open(f'{SMALL}{name}.jpg').convert('RGB'), name)
print(len(os.listdir(OUT)), 'pictures')
