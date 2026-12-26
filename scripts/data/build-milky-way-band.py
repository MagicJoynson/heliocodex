#!/usr/bin/env python3
"""The faint band behind the stars in the 3D view, from ESO/S. Brunier's all-sky panorama (CC BY 4.0).

    python3 scripts/data/build-milky-way-band.py eso0932a.jpg     # the 6000 by 3000 "Large JPEG" from eso.org/public/images/eso0932a/

The 3D view draws the stars to magnitude 6.5 from the catalogue, so each of those is painted out of the picture first
and none shows twice. So are the planets that were in the sky when it was photographed. The panorama's own
fainter stars are then smoothed into the glow, at the picture's full size so that no square patches are left, the grey
of the empty sky is taken off, and the pictures are written for computers (4096) and phones (2048, then 1024 first).
"""
import math, os, struct, sys
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
k = W / 4096  # sizes below are given for a picture 4096 wide

# from the catalogue's equatorial axes to galactic ones, and the panorama's own offset (fitted in sky.ts to 23 stars)
X = (-0.0548757, -0.0964767, 0.9938214); Y = (0.4941094, 0.8622859, 0.1109908); Z = (-0.8676661, 0.4971472, 0.0003515)
FIT = ((0.998038, 0.055546, -0.028905), (-0.055039, 0.998321, 0.018052), (0.029859, -0.016426, 0.999419))
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

def places():
    """each catalogue star: where it lies in the panorama, and how bright it looks"""
    b = open(os.path.join(ROOT, 'public/data/deep/stars.bin'), 'rb').read()
    for i in range(len(b) // 20):
        x, y, z, M, _ = struct.unpack_from('<5f', b, i * 20)
        r = math.hypot(x, y, z)
        if r <= 0: continue
        v = (x / r, y / r, z / r)
        g = (dot(v, X), dot(v, Y), dot(v, Z))
        q = [dot(row, g) for row in FIT]
        lon, lat = math.atan2(q[1], q[0]), math.asin(max(-1, min(1, q[2])))
        m = M + 5 * math.log10(r / 10)
        if m > 6.5: continue
        yield (0.5 - lon / (2 * math.pi)) * W, (0.5 - lat / math.pi) * H, lat, m

def near():
    """the surroundings without any star, to paint with"""
    return im.resize((W // 6, H // 6), Image.LANCZOS).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BICUBIC)

mask = Image.new('L', (W, H), 0)
pen = ImageDraw.Draw(mask)
for px, py, lat, m in places():
    rad = k * (max(7, 26 - 5 * m) if m <= 4.5 else max(3.5, 9 - m))
    rx = rad / max(0.15, math.cos(lat))
    for off in (-W, 0, W):
        pen.ellipse((px + off - rx, py - rad, px + off + rx, py + rad), fill=255)
# Jupiter and the other planets that were in the sky (places read off the panorama at 1600 wide)
for sx, sy in ((493, 659), (740, 473), (1325, 83), (1437, 103)):
    px, py = sx * W / 1600, sy * H / 800
    pen.ellipse((px - 28 * k, py - 20 * k, px + 28 * k, py + 20 * k), fill=255)
clean = Image.composite(near(), im, mask.filter(ImageFilter.GaussianBlur(2 * k)))

g = clean.filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.4)).resize((4096, 2048), Image.LANCZOS)
grey = sorted(g.crop((0, 150, 4096, 560)).resize((1024, 100)).convert('L').tobytes())
floor = grey[int(len(grey) * 0.6)]  # the empty sky's grey
g = g.point([max(0, v - floor) for v in range(256)] * 3)
for name, width, quality in (('4k', 4096, 95), ('2k', 2048, 92), ('1k', 1024, 82)):
    path = os.path.join(ROOT, f'public/textures/{name}_milky_way_band.webp')
    g.resize((width, width // 2), Image.LANCZOS).save(path, quality=quality, method=6)
    print(name, os.path.getsize(path) // 1024, 'KB')

# how many catalogue stars still stand out of the glow as a point of their own
final = g.convert('L')
def stands_out(px, py):
    x, y = int(px * 4096 / W), int(py * 2048 / H)
    core = final.crop((x - 2, y - 2, x + 3, y + 3)).getextrema()[1]
    ring = sorted(final.crop((x - 9, y - 9, x + 10, y + 10)).tobytes())
    return core - ring[int(len(ring) * 0.75)]
left = [(m, stands_out(px, py)) for px, py, lat, m in places() if abs(lat) < 1.4]
print('floor', floor, '| stars checked', len(left), '| standing 20 or more levels out:', sum(d >= 20 for _, d in left), '| of those brighter than 4.5:', sum(d >= 20 and m <= 4.5 for m, d in left))
