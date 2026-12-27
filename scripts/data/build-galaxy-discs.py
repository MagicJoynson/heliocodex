#!/usr/bin/env python3
"""Makes the pictures the 3D view lays on the discs of Andromeda, Triangulum and the Magellanic Clouds.

Each comes from a photograph the site already holds (all CC BY 4.0, see /sources): the separate stars, which are mostly
in our own galaxy, are taken out, the sky is taken back to black, the galaxy is turned so its long axis lies across,
and its edge is faded away. The companions beside it are painted out.

Run from the repository root: python3 scripts/data/build-galaxy-discs.py
"""
import os
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

Image.MAX_IMAGE_PIXELS = None
OUT = 'public/textures/galaxy-%s.webp'
# centre and half-length in the source's own pixels; turn: degrees the long axis rises to the right; flat: height to
# width of the oval kept; spots: (x, y, radius) painted out
GALAXIES = {
    'm31': dict(src='public/img/open/andromeda-galaxy.webp', centre=(1620, 515), half=1500, turn=5.0, flat=0.36, spots=[(1204, 282, 85), (1722, 1150, 200), (944, 301, 90), (300, 232, 100), (64, 979, 100), (1905, 155, 60), (3128, 217, 60)], bulge=0.32),
    'm33': dict(src='public/img/open/triangulum-galaxy.webp', centre=(1310, 1060), half=1180, turn=28.0, flat=0.68, spots=[]),
    'lmc': dict(src='public/img/learn/lmc-vista-eso.jpg', centre=(530, 600), half=500, turn=28.0, flat=0.82, spots=[]),
    'smc': dict(src='public/img/learn/smc-vista-eso.jpg', centre=(520, 470), half=400, turn=-40.0, flat=0.75, clean=True, spots=[(960, 340, 80), (417, 90, 30)]),
}


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def build(name, g, width, suffix=''):
    im = Image.open(g['src']).convert('RGB')
    cx, cy = g['centre']
    half = g['half']
    work = round(width * 5 / 8)  # half the galaxy's width while it is worked on
    scale = work / half
    k = work / 640
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    cx, cy = cx * scale, cy * scale
    # the sky's own colour, from the darkest parts of the frame
    a = np.asarray(im, np.float32)
    dark = a.reshape(-1, 3)
    sky = np.percentile(dark, 12, axis=0)
    # stars out: the middle value of each patch, used wherever the picture stands well above it
    med = im.filter(ImageFilter.MedianFilter(5))
    b = np.asarray(med, np.float32)
    wide = np.asarray(im.resize((im.width // 4, im.height // 4)).filter(ImageFilter.MedianFilter(9)).resize(im.size, Image.BICUBIC), np.float32)
    star = smooth(14, 45, (b - wide).max(axis=2))[..., None]
    core = smooth(55 * k, 20 * k, np.hypot(*np.meshgrid(np.arange(im.width) - cx, np.arange(im.height) - cy)))[..., None]
    b = b * (1 - star * (1 - core)) + wide * (star * (1 - core))
    for (x, y, r) in g['spots']:
        m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).ellipse([(x - r) * scale, (y - r) * scale, (x + r) * scale, (y + r) * scale], fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur(r * scale / 4)), np.float32)[..., None] / 255
        around = np.asarray(im.resize((im.width // 16, im.height // 16)).filter(ImageFilter.MedianFilter(9)).resize(im.size, Image.BICUBIC), np.float32)
        b = b * (1 - m) + around * m
    b = np.clip((b - sky) / (255 - sky), 0, 1) * 255
    if g.get('bulge'):
        # the round middle does not lie in the disc, so stretched out with it it would show as a long bar. It is taken back
        # to the disc's own brightness here (the dust across it stays), and the 3D view draws it as a rounded glow of its own
        yy, xx = np.mgrid[0:im.height, 0:im.width]
        t = np.radians(g['turn'])
        along = (xx - cx) * np.cos(t) - (yy - cy) * np.sin(t)
        across = (xx - cx) * np.sin(t) + (yy - cy) * np.cos(t)
        r = np.hypot(along, across / g['flat']) / work
        level = b.mean(axis=2)
        edges = np.linspace(0, g['bulge'], 41)
        mid = np.array([np.median(level[(r >= edges[i]) & (r < edges[i + 1])]) for i in range(40)])
        want = mid[-1]
        ratio = np.minimum(1, want / np.maximum(mid, 1))
        b = b * np.interp(r, (edges[:-1] + edges[1:]) / 2, ratio, right=1)[..., None]
    if g.get('clean'):
        # the sky's grain goes: only what stands above it, seen broadly, is kept, so the cloud fades as unevenly as it does
        # in the photograph and no round edge of grain is left
        soft = lambda r: np.asarray(Image.fromarray(b.round().astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)
        level = soft(14 * k).mean(axis=2)
        # (the grain's own level is read round the cloud, at the distance where the picture's edge would fall)
        yy, xx = np.mgrid[0:im.height, 0:im.width]
        far = np.hypot(xx - cx, yy - cy) / work
        floor = np.median(level[(far > 0.8) & (far < 1.0)])
        keep = smooth(floor * 1.15, np.percentile(level[far < 0.5], 92), level)[..., None]
        b = (soft(1.6 * k) * (1 - keep) * 0.6 + b * keep) * np.where(keep > 0, keep ** 0.6, 0)
    out = Image.fromarray(b.round().astype(np.uint8))
    out = out.rotate(-g['turn'], resample=Image.BICUBIC, center=(cx, cy))
    hw, hh = work, round(work * g['flat'])
    out = out.crop((round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh)))
    x, y = np.meshgrid((np.arange(out.width) + 0.5) / hw - 1, (np.arange(out.height) + 0.5) / hh - 1)
    edge = smooth(1.0, 0.62, np.hypot(x, y))[..., None]
    out = Image.fromarray((np.asarray(out, np.float32) * edge).round().astype(np.uint8))
    out = out.resize((width, round(width * g['flat'])), Image.LANCZOS)
    if suffix:  # a little more bite in the dust lanes, for a wide screen
        out = out.filter(ImageFilter.UnsharpMask(radius=2.4, percent=70, threshold=2))
    out.save(OUT % (name + suffix), quality=80 if suffix else 86, method=6)
    print(name + suffix, out.size, os.path.getsize(OUT % (name + suffix)))


for name, g in GALAXIES.items():
    build(name, g, 1024)
    # computers get a sharper one for the two whose photographs hold the detail, loaded only on the way there
    if name in ('m31', 'm33'):
        build(name, g, 2048, '-large')
