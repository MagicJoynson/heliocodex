#!/usr/bin/env python3
"""Cuts the whole ball out of the photographs of each world, for the drawings that set one world beside another (src/data/discs.ts).

Each ball's edge is found by fitting a circle to the outside of the lit part. The part in shadow is left as plain dark grey, so the ball is
always its full size. Run from the top of the repository: python3 scripts/build-discs.py
"""
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

BALLS = ['moon', 'io', 'ganymede', 'callisto', 'titan', 'enceladus', 'mimas', 'tethys', 'dione', 'rhea', 'iapetus', 'charon', 'pluto', 'triton', 'ceres', 'europa']
# seen better in another picture than the one its page opens on: Titan in natural colour, Europa almost fully lit (PIA00502, left half)
OTHER = {'titan': 'public/img/learn/titan-cassini-2012.jpg', 'europa': 'scripts/data/europa-galileo-1996.jpg'}
SIZE = 360
OUT = Path('public/img/discs')
OUT.mkdir(parents=True, exist_ok=True)


def circle(p, q, r):
    """The circle through three points."""
    a = np.array([[2 * (q[0] - p[0]), 2 * (q[1] - p[1])], [2 * (r[0] - p[0]), 2 * (r[1] - p[1])]], float)
    b = np.array([q @ q - p @ p, r @ r - p @ p], float)
    if abs(np.linalg.det(a)) < 1e-3:
        return None
    c = np.linalg.solve(a, b)
    return c, float(np.hypot(*(p - c)))


for name in BALLS:
    full = Image.open(OTHER.get(name, f'public/img/open/{name}.webp')).convert('RGB')
    k = full.width / 500
    small = np.asarray(full.resize((500, round(full.height / k)), Image.BOX)).max(2) > 22
    rows = [(y, np.flatnonzero(line)) for y, line in enumerate(small) if line.sum() > 6]
    edge = np.array([(x, y) for y, on in rows for x in (on[0], on[-1] + 1)], float)
    random.seed(1)
    best, votes = None, -1
    for _ in range(4000):
        found = circle(*edge[random.sample(range(len(edge)), 3)])
        if not found or not 60 < found[1] < 260:
            continue
        near = np.abs(np.hypot(*(edge - found[0]).T) - found[1])
        score = int((near < 1.2).sum())
        if score > votes:
            best, votes = found, score
    (cx, cy), r = best[0] * k, best[1] * k
    if name == 'titan':  # the fit takes in the faint outer haze
        cy, r = cy - r * .02, r * .96
    ball = Image.new('RGB', (SIZE, SIZE), (38, 36, 32))
    cut = full.transform((SIZE * 2, SIZE * 2), Image.AFFINE, (r / SIZE, 0, cx - r, 0, r / SIZE, cy - r), Image.BICUBIC).resize((SIZE, SIZE), Image.LANCZOS)
    lit = np.asarray(cut)
    ball = Image.fromarray(np.maximum(lit, np.asarray(ball)))
    mask = Image.new('L', (SIZE * 4, SIZE * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, SIZE * 4 - 1, SIZE * 4 - 1), fill=255)
    ball.putalpha(mask.resize((SIZE, SIZE), Image.LANCZOS))
    ball.save(OUT / f'{name}.webp', quality=82, method=6)
    print(f'{name}: middle {cx:.0f}, {cy:.0f}; radius {r:.0f}; {votes} of {len(edge)} edge points on it')
