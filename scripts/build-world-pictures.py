#!/usr/bin/env python3
"""The small square picture of each world in the list at /worlds/catalogue: the world itself, cut close, from the photograph its page already shows and credits.
Writes public/img/thumbs/worlds/<id>.webp, 96 px, and for the small worlds that go round the Sun public/img/thumbs/near/<id>.webp, 480 px, shown large at /worlds. A world with no picture here is drawn on the page as an outline. Run from the repository: python3 scripts/build-world-pictures.py"""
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

# shown large at /worlds; the second list is framed by eye: the share of the picture's shorter side to keep, and its middle
NEAR = 'public/img/thumbs/near'
LARGE = 'bennu eros gaspra vesta juno pallas hygiea mathilde ida churyumov-gerasimenko hartley-2 wild-2 arrokoth ceres pluto psyche'.split()
FRAMED = {'didymos': (.8, .5, .5), 'tempel-1': (1, .5, .4), 'borrelly': (.8, .5, .45), 'encke': (.8, .5, .5), 'halley': (1, .4, .5), 'hale-bopp': (1, .5, .5), 'makemake': (.7, .5, .5)}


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

os.makedirs(NEAR, exist_ok=True)
for name in [*LARGE, *FRAMED]:
    im = Image.open(f'{OPEN}{name}-tall.webp').convert('RGB')
    if name in FRAMED:
        part, mx, my = FRAMED[name]
        side = round(min(im.size) * part)
        x, y = (min(max(round(m * all_ - side / 2), 0), all_ - side) for m, all_ in ((mx, im.width), (my, im.height)))
    else:
        x0, y0, x1, y1 = blob(im)
        side = round(max(x1 - x0, y1 - y0) * 1.08)
        x, y = round((x0 + x1 - side) / 2), round((y0 + y1 - side) / 2)
    im = im.crop((x, y, x + side, y + side))
    big = min(480, side)
    im.resize((big, big), Image.LANCZOS).save(f'{NEAR}/{name}.webp', quality=80, method=6)
print(len(os.listdir(OUT)), 'small pictures,', len(os.listdir(NEAR)), 'large')

# the Solar System page's planets: the whole Earth, from the Apollo 17 photograph the lessons use, and a lighter copy of each for phones
WHOLE = 'public/img/learn/earth-blue-marble-apollo-17.jpg'
PLANETS = 'public/img/planet-photos/'
whole = Image.open(WHOLE).convert('RGB')
for px, name in ((1100, 'earth-whole'), (720, 'earth-whole-720')):
    whole.resize((px, px), Image.LANCZOS).save(f'{PLANETS}{name}.webp', quality=76, method=6)
for name in ('mercury', 'venus', 'earth', 'mars', 'jupiter', 'neptune'):
    im = whole if name == 'earth' else Image.open(f'{PLANETS}{name}-tall.webp').convert('RGB')
    w, q = (960, 72) if name in ('jupiter', 'neptune') else (800, 66)  # rock and cloud are heavy, and these four load while the first screen is still coming in
    im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(f'{PLANETS}{name}-phone.webp', quality=q, method=6)
for name in ('mercury', 'venus'):  # two to a row, so half a window each
    im = Image.open(f'{PLANETS}{name}.webp').convert('RGB')
    im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS).save(f'{PLANETS}{name}-1000.webp', quality=76, method=6)
im = Image.open(f'{PLANETS}mars.webp').convert('RGB')  # the mountain and the ground before it, to stand as high as the Earth
im = im.crop((40, 0, 40 + 1571, 827))
im.save(f'{PLANETS}mars-near.webp', quality=78, method=6)
im.resize((1000, 526), Image.LANCZOS).save(f'{PLANETS}mars-near-1000.webp', quality=76, method=6)
