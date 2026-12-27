"""The sky round a famous star, drawn large for the top of its page: every star in our records (HYG) at its true place,
brightness and colour, over the Milky Way's own glow (ESO/S. Brunier's panorama with its stars taken out).
Writes public/img/open/<star>.webp and <star>-tall.webp, and src/data/star-skies.json with the lines and names to lay over them.
Run by hand: python3 scripts/build-star-skies.py [star ...]"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/img/open'
EPS = math.radians(23.4392911)
# field: how many degrees the wide picture spans; tall: the same for a phone. x, y: where the star stands, as shares of the picture
SKIES = {
    'vega': dict(row=4, field=57, tall=22, x=.62, y=.46, left=['Sulafat', 'Sadr']),
    'arcturus': dict(row=2, side=-1, field=60, tall=34, x=.62, y=0.62),
    'canopus': dict(row=1, field=60, tall=34, x=.62, y=0.46),
    'capella': dict(row=5, field=55, tall=28, x=.62, y=0.42),
    'rigel': dict(row=6, field=55, tall=30, x=.62, y=0.66),
    'procyon': dict(row=7, field=60, tall=30, x=.62, y=0.5),
    'achernar': dict(row=9, field=60, tall=34, x=.62, y=0.5),
    'hadar': dict(row=10, field=50, tall=24, x=.62, y=0.5),
    'altair': dict(row=11, field=55, tall=28, x=.62, y=0.5),
    'acrux': dict(row=12, field=42, tall=20, x=.62, y=0.6),
    'aldebaran': dict(row=13, side=-1, field=55, tall=28, x=.62, y=0.5),
    'spica': dict(row=15, field=65, tall=36, x=.62, y=0.6),
    'pollux': dict(row=17, field=55, tall=30, x=.62, y=0.42),
    'deneb': dict(row=19, field=55, tall=28, x=.62, y=0.4),
    'regulus': dict(row=22, field=60, tall=32, x=.62, y=0.6),
    'castor': dict(row=24, field=55, tall=30, x=.62, y=0.36),
    'bellatrix': dict(row=27, field=55, tall=30, x=.62, y=0.42),
    'polaris': dict(row=47, field=84, tall=44, x=.62, y=0.5),
    'algol': dict(row=61, field=55, tall=30, x=.62, y=0.55),
    'mizar': dict(row=69, side=-1, field=60, tall=32, x=.62, y=0.42),
    'albireo': dict(row=186, field=55, tall=26, x=.62, y=0.62),
}
WIDE, TALL = (2560, 1240), (1170, 1330)

raw = np.fromfile(ROOT / 'public/data/deep/stars.bin', '<f4').reshape(-1, 5)
dist = np.linalg.norm(raw[:, :3], axis=1)
mag = raw[:, 3] + 5 * np.log10(np.maximum(dist, 1e-6) / 10)
ecl = np.stack([raw[:, 0], -raw[:, 2], raw[:, 1]], 1) / dist[:, None]
bv = raw[:, 4].copy()
extra = json.loads((ROOT / 'public/data/stars-no-distance.json').read_text())['stars']
ecl = np.vstack([ecl, [[s[0], -s[2], s[1]] for s in extra]])
mag = np.concatenate([mag, [s[3] for s in extra]]); bv = np.concatenate([bv, [.6 if s[4] is None else s[4] for s in extra]])
c, s = math.cos(EPS), math.sin(EPS)
eq = np.stack([ecl[:, 0], ecl[:, 1] * c - ecl[:, 2] * s, ecl[:, 1] * s + ecl[:, 2] * c], 1)
eq /= np.linalg.norm(eq, axis=1)[:, None]
meta = json.loads((ROOT / 'public/data/deep/stars-meta.json').read_text())
F = {f: i for i, f in enumerate(meta['fields'])}
FIGURES = json.loads((ROOT / 'public/data/deep/constellations.json').read_text())
GLOW = np.asarray(Image.open(ROOT / 'public/textures/4k_milky_way_band.webp').convert('RGB'), np.float32) / 255
# equator to galaxy, and the small turn that lines the panorama up with the stars: the same figures as src/lib/v2/engine/sky.ts
GAL = np.array([[.998038, .055546, -.028905], [-.055039, .998321, .018052], [.029859, -.016426, .999419]]) @ np.array(
    [[-.0548755604, -.8734370902, -.4838350155], [.4941094279, -.44482963, .7469822445], [-.867666149, -.1980763734, .4559837762]])


def tint(v):
    """src/lib/sky/star.ts, with the colour a little stronger, as a long exposure shows it"""
    t = np.clip(np.nan_to_num(v, nan=.6), -.3, 1.8)
    a, b, k = (t + .3) / .6, (t - .3) / .5, t - .8
    rgb = np.where((t < .3)[:, None], np.stack([185 + 55 * a, 205 + 35 * a, np.full_like(t, 255)], 1),
                   np.where((t < .8)[:, None], np.stack([np.full_like(t, 255), 244 - 14 * b, 236 - 46 * b], 1),
                            np.stack([np.full_like(t, 255), 230 - 50 * k, 190 - 80 * k], 1))) / 255
    return rgb ** 1.9


RGB = tint(bv)


def draw(size, field, x, y, p, zoom, row=-1):
    """the stars and the Milky Way round a direction, as light: before it is turned into a picture"""
    W, H = size
    # a stereographic view centred on the star: north up, east left
    e = np.array([-p[1], p[0], 0]); e /= np.linalg.norm(e); n = np.cross(p, e)
    scale = W / (4 * math.tan(math.radians(field) / 4))
    X0, Y0 = W * x, H * y
    w = 2 / (1 + np.clip(eq @ p, -.9, 1))
    px, py = X0 - (eq @ e) * w * scale, Y0 - (eq @ n) * w * scale
    front = eq @ p > 0

    # the Milky Way behind, looked up at a quarter of the size, since it is all soft
    gy, gx = np.mgrid[0:H:4, 0:W:4].astype(np.float64)
    a, b = -(gx - X0) / scale, -(gy - Y0) / scale
    r2 = (a * a + b * b) / 4
    d = ((1 - r2)[..., None] * p + a[..., None] * e + b[..., None] * n) / (1 + r2)[..., None]
    g = d @ GAL.T
    u = (.5 - np.arctan2(g[..., 1], g[..., 0]) / (2 * math.pi)) % 1 * 4095; v = (.5 - np.arcsin(np.clip(g[..., 2], -1, 1)) / math.pi) * 2047
    ui, vi = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = (u - ui)[..., None], (v - vi)[..., None]
    at = lambda i, j: GLOW[np.clip(j, 0, 2047), i % 4096]
    glow = (at(ui, vi) * (1 - fu) + at(ui + 1, vi) * fu) * (1 - fv) + (at(ui, vi + 1) * (1 - fu) + at(ui + 1, vi + 1) * fu) * fv
    small = Image.fromarray((np.clip(glow, 0, 1) * 255).astype(np.uint8))
    base = np.asarray(small.resize((W, H), Image.BICUBIC), np.float32) / 255
    img = base ** 1.3 * .95 + np.array([.010, .012, .020], np.float32)

    keep = np.where(front & (px > -300) & (px < W + 300) & (py > -300) & (py < H + 300))[0]
    shown = 0
    for i in keep:
        amp = 10 ** (-.4 * (mag[i] - 4) * .62) * 1.5 * zoom
        own = i == row
        core = 1.1 * zoom + .85 * min(3.4, amp ** .5)
        R = int(min(900, 6 + 9 * amp + core * 5)) if not own else 1100
        x0, x1, y0, y1 = max(0, int(px[i]) - R), min(W, int(px[i]) + R + 1), max(0, int(py[i]) - R), min(H, int(py[i]) + R + 1)
        if x0 >= x1 or y0 >= y1: continue
        shown += 0 <= px[i] < W and 0 <= py[i] < H
        yy, xx = np.ogrid[y0:y1, x0:x1]
        q = (xx - px[i]) ** 2 + (yy - py[i]) ** 2
        light = amp * np.exp(-q / (2 * core * core))
        if amp > .8: light = light + .2 * amp / (1 + q / (3.2 * core) ** 2) ** 1.7 * np.clip(1 - q / (R * R), 0, 1)
        if own: light = light + (.95 / (1 + q / (34 * zoom) ** 2) ** 1.05) * np.clip(1 - q / (R * R), 0, 1) ** 2
        img[y0:y1, x0:x1] += (light[..., None] * RGB[i]).astype(np.float32)
    return img, px, py, front, shown


def sky(name, size, field, x, y, row, zoom, left, side0=1):
    W, H = size
    X0, Y0 = W * x, H * y
    img, px, py, front, shown = draw(size, field, x, y, eq[row], zoom, row)
    img = 1 - np.exp(-img * 1.15)
    img = np.clip(img, 0, 1) ** (1 / 1.35)
    rng = np.random.default_rng(1)
    # grain hides the steps in so soft a glow: most where the star's own glow is, as in a long exposure
    yy, xx = np.ogrid[0:H, 0:W]
    near = np.exp(-((xx - X0) ** 2 + (yy - Y0) ** 2) / (2 * (330 * zoom) ** 2)).astype(np.float32)[..., None]
    img += rng.normal(0, 1, (H, W, 1)) * (.004 + .009 * near)
    Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT / f'{name}.webp', quality=88, method=6)

    fig = next(f for f in FIGURES if f['id'] == meta['stars'][row][F['con']])
    inside = lambda i: -60 < px[i] < W + 60 and -60 < py[i] < H + 60 and front[i]
    lines = []
    for f in FIGURES:
        for i, j in f['lines']:
            if not (inside(i) or inside(j)) or not (front[i] and front[j]): continue
            L = math.hypot(px[j] - px[i], py[j] - py[i])
            gap = lambda k: (30 if k == row else 9 + 7 * min(2.5, 10 ** (-.2 * (mag[k] - 3)))) * zoom
            if L < gap(i) + gap(j) + 6: continue
            t0, t1 = gap(i) / L, 1 - gap(j) / L
            q = lambda t: (round(float(px[i] + (px[j] - px[i]) * t)), round(float(py[i] + (py[j] - py[i]) * t)))
            lines.append((f['id'] == fig['id'], *q(t0), *q(t1)))
    # names, brightest first. One that would run into the star, another star's name or a bright star goes to the other side, or is left out
    # letters are bigger on the tall picture, since a phone shows it small; its foot, and the lower left of the wide one, lie under the page's title
    letter, tallness = (24, 30) if H > W else (18, 21)
    own = 28 * len(meta['stars'][row][F['proper']])
    names, taken = [], [(X0 - 60 * zoom, X0 + 60 * zoom, Y0 - 45, Y0 + 45), tuple(sorted((X0 + side0 * 60, X0 + side0 * (84 + own)))) + (Y0 - 32, Y0 + 32)]
    title = lambda a, b: b > .7 * H if H > W else a < .525 * W and b > .62 * H
    known = sorted((m for m in meta['stars'] if m[0] != row and m[F['proper']] and not m[F['proper']].endswith(' B')
                    and mag[m[0]] < (3.1 if m[F['con']] == fig['id'] else 2.3) and front[m[0]]), key=lambda m: mag[m[0]])
    for m in known:
        i, word = m[0], m[F['proper']]
        off, wide = round(20 + 7 * min(4, 10 ** (-.2 * (mag[i] - 3)))), letter * len(word)
        for side in ((-1, 1) if word in left else (1, -1)):
            a = px[i] + side * off; a, b = (a, a + wide) if side > 0 else (a - wide, a)
            if a < 24 or b > W - 24 or not 40 < py[i] < H - 40 or title(a, py[i]): continue
            if any(a < d and b > c and py[i] - tallness < f and py[i] + tallness > e for c, d, e, f in taken): continue
            taken += [(a, b, py[i] - tallness, py[i] + tallness), (px[i] - 14, px[i] + 14, py[i] - 14, py[i] + 14)]
            names.append([word, round(float(px[i])) + side * off, round(float(py[i])), side])
            break
    print(name, W, H, 'stars', shown, 'KB', (OUT / f'{name}.webp').stat().st_size // 1024, names)
    path = lambda own: ''.join(f'M{a} {b}L{c} {d}' for o, a, b, c, d in lines if o == own)
    return dict(w=W, h=H, x=round(X0), y=round(Y0), side=side0, stars=int(shown), own=path(True), others=path(False), names=names)


if __name__ == '__main__':
    file = ROOT / 'src/data/star-skies.json'
    data = json.loads(file.read_text()) if file.exists() else {}
    for id in sys.argv[1:] or SKIES:
        k = SKIES[id]
        data[id] = dict(wide=sky(id, WIDE, k['field'], k['x'], k['y'], k['row'], 1, k.get('left', []), k.get('side', 1)), tall=sky(f'{id}-tall', TALL, k['tall'], k.get('tx', .56), k.get('ty', .34), k['row'], 1.15, k.get('left', []), k.get('side', 1)))
    file.write_text(json.dumps(data, separators=(',', ':')) + '\n')
