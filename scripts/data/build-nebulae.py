#!/usr/bin/env python3
"""Makes the pictures of the nebulae for the 3D view from photographs the site already holds (all CC BY 4.0, see
/sources): put on a black square, smaller, with the edges faded away. From the Helix the stars in
front are also taken out, where the sky round a star is smooth enough for no patch to show (the Dumbbell's field is too
crowded for that, so its stars all stay). Where it is not, the star
stays, and so does every star near the middle.

Run from the repository root: python3 scripts/data/build-nebulae.py
"""
import os
import sys
from PIL import Image, ImageFilter
import numpy as np


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def unstar(im, keep, lift, rough, size):
    """takes out small bright points that stand on smooth sky. keep: radius round the middle left alone (of the width)"""
    a = np.asarray(im, np.float32)
    out = a.copy()
    lum = im.convert('L')
    opened = lum.filter(ImageFilter.MinFilter(size)).filter(ImageFilter.MaxFilter(size))
    over = (np.asarray(lum, np.float32) - np.asarray(opened, np.float32)) > lift
    h, w = over.shape
    seen = np.zeros_like(over)
    taken = left = 0
    grown = np.asarray(Image.fromarray((over * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    def blur(x, r=7):  # a box blur by running sums
        for axis in (0, 1):
            pad = [(r + 1, r) if k == axis else (0, 0) for k in range(x.ndim)]
            c = np.cumsum(np.pad(x, pad, mode='edge'), axis=axis, dtype=np.float64)
            x = (c.take(range(2 * r + 1, c.shape[axis]), axis=axis) - c.take(range(c.shape[axis] - 2 * r - 1), axis=axis)) / (2 * r + 1)
        return x
    # the sky as it is between the stars, for filling where one is taken out
    weight = (~grown).astype(np.float64)
    behind = blur(a * weight[..., None]) / np.maximum(blur(weight), 1e-6)[..., None]
    known = blur(weight) > 0.15
    for y0, x0 in zip(*np.nonzero(grown)):
        if seen[y0, x0]:
            continue
        stack, blob = [(y0, x0)], []
        seen[y0, x0] = True
        while stack:
            y, x = stack.pop()
            blob.append((y, x))
            for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= v < h and 0 <= u < w and grown[v, u] and not seen[v, u]:
                    seen[v, u] = True
                    stack.append((v, u))
        ys, xs = np.array(blob).T
        bh, bw = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
        if np.hypot(ys.mean() - h / 2, xs.mean() - w / 2) < keep * w:
            continue
        # a star is small and round: anything long or large is cloud
        if max(bh, bw) > size * 2.2 or max(bh, bw) > 2.2 * min(bh, bw) or len(blob) < 0.45 * bh * bw:
            left += 1
            continue
        t, b, l, r = max(ys.min() - 6, 0), min(ys.max() + 7, h), max(xs.min() - 6, 0), min(xs.max() + 7, w)
        ring = a[t:b, l:r][~grown[t:b, l:r]]
        if len(ring) < 20 or not known[ys, xs].all():
            left += 1
            continue
        lo, hi = np.percentile(ring.mean(axis=1), (10, 90))
        if hi - lo > rough * 2:  # the sky round it is not smooth: a patch would show
            left += 1
            continue
        out[ys, xs] = behind[ys, xs]
        taken += 1
    print(f'  {taken} stars taken out, {left} left in')
    return Image.fromarray(out.round().astype(np.uint8))


# name, picture, side of the square made, box fade (of the side), round fade (centre x, y, then the radii where it starts
# and ends, across and up, all of the side) or None, and for taking stars out: radius round the middle whose stars
# stay, how much brighter than its sky a star must be, how rough that sky may be (or None to keep all stars)
NEBULAE = (
    # the Ring's picture is wider than it is high and black round the nebula, so its middle square is taken. The Crab
    # fills its frame, so the whole square frame is taken: only its very edge fades, outside the nebula
    ('ring', 'public/img/open/ring-nebula.webp', 1536, 0.035, None, None),
    ('crab', 'public/img/learn/crab-nebula-hubble.jpg', 1100, 0.035, None, None),
    ('helix', 'public/img/open/helix-nebula.webp', 1280, 0.06, (0.5, 0.5, 0.33, 0.29, 0.5, 0.46), (0.04, 34, 13)),
    ('dumbbell', 'public/img/open/dumbbell-nebula.webp', 1280, 0.06, (0.48, 0.5, 0.31, 0.38, 0.47, 0.52), None),
    ('southern-ring', 'public/img/open/southern-ring.webp', 1200, 0.06, (0.49, 0.48, 0.36, 0.34, 0.52, 0.5), None),
    ('little-dumbbell', 'public/img/learn/m76-little-dumbbell-hubble.jpg', 1100, 0.06, (0.5, 0.5, 0.41, 0.28, 0.52, 0.38), None),
    ('owl', 'public/img/learn/m97-owl-nebula-gemini.jpg', 1100, 0.04, (0.505, 0.49, 0.42, 0.41, 0.49, 0.48), None),
    ('cas-a', 'public/img/learn/cassiopeia-a-webb.jpg', 1100, 0.07, (0.485, 0.49, 0.29, 0.32, 0.415, 0.47), None),
)

for name, src, side, edge, oval, keep in NEBULAE:
    if len(sys.argv) > 1 and name not in sys.argv[1:]:
        continue
    im = Image.open(src).convert('RGB')
    if name == 'ring':
        left = (im.width - im.height) // 2
        im = im.crop((left, 0, left + im.height, im.height))
    long = max(im.size)
    w, h = round(im.width * side / long), round(im.height * side / long)
    im = im.resize((w, h), Image.LANCZOS)
    if keep is not None:
        for size in (7, 9, 13):  # again, for stars that stood too close together to be told apart
            im = unstar(im, *keep, size)
    ax, ay = (np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h
    fade = smooth(np.minimum(ay, 1 - ay) / edge)[:, None] * smooth(np.minimum(ax, 1 - ax) / edge)[None, :]
    square = np.zeros((side, side, 3), np.float32)
    ox, oy = (side - w) // 2, (side - h) // 2
    square[oy:oy + h, ox:ox + w] = np.asarray(im, np.float32) * fade[..., None]
    if oval:
        cx, cy, x0, y0, x1, y1 = oval
        a = (np.arange(side) + 0.5) / side
        dx, dy = a[None, :] - cx, a[:, None] - cy
        r = np.hypot(dx, dy)
        cos, sin = dx / np.maximum(r, 1e-9), dy / np.maximum(r, 1e-9)
        inner, outer = 1 / np.hypot(cos / x0, sin / y0), 1 / np.hypot(cos / x1, sin / y1)
        square *= (1 - smooth((r - inner) / np.maximum(outer - inner, 1e-9)))[..., None]
    if name == 'dumbbell':
        # its middle is close to white in the photograph, though the detail is there: the bright parts are brought down.
        # Its sky is so thick with stars that a round fade reads as a ball of them, so here the fade follows the glow of
        # the nebula itself (what is left once small points are set aside), gently, and the sky round it goes dark
        glow = Image.fromarray(square.round().astype(np.uint8)).convert('L').filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(30))
        mask = smooth((np.asarray(glow, np.float32) - 4) / 70)
        square = 255 * (square / 255) ** 1.65 * 0.92 * np.sqrt(mask)[..., None]
    out = f'public/textures/nebula-{name}.webp'
    Image.fromarray(square.round().astype(np.uint8)).save(out, quality=84 if name in ('ring', 'crab') else 82, method=6)
    print(out, os.path.getsize(out))
