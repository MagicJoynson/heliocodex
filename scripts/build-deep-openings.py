"""The pictures that the plainer galaxy, nebula and cluster pages open on: our own photograph of the object beside its place in the sky,
drawn from our star records as build-star-skies.py draws them. Three layouts, one for each kind of object:
  open      the sky across the whole width, the place ringed, and two lines to the photograph in a large circle
  globular  the ball large on the right, and its place in a small round of sky on the left
  galaxy    the photograph on the right, fading into its own patch of sky, with the place ringed
Writes public/img/open/<id>.webp and <id>-tall.webp, and src/data/deep-openings.json with the lines and names to lay over them.
Run by hand: python3 scripts/build-deep-openings.py [--from folder] [id ...]
--from: a folder of larger copies of the photographs, named by Messier number (67.jpg). Without it the ones on the site are used."""
import importlib.util, json, math, re, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

spec = importlib.util.spec_from_file_location('skies', Path(__file__).with_name('build-star-skies.py'))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
ROOT, OUT, mag, F = S.ROOT, S.OUT, S.mag, S.F
WIDE, TALL = (2560, 1240), (1170, 1330)
AMBER = np.array([233, 196, 138], np.float32) / 255
MOON = 31.1  # the full Moon's mean width in minutes of arc

# how many minutes of arc each photograph of an open cluster is across, by its page at NOIRLab
FIELD = {18: 22, 21: 28.76, 23: 34.65, 24: 66.72, 25: 42.3, 26: 23.69, 29: 6.33, 34: 34.65, 35: 47.38, 36: 20.41, 37: 14.2, 38: 47.29, 39: 46.52, 41: 42.3,
         44: 60.91, 47: 40.6, 48: 40.61, 50: 34.65, 52: 34.65, 67: 35.1, 73: 10.21, 93: 27.07, 103: 8.62}
# the stars a small map may name
WELL_KNOWN = ('Sirius', 'Arcturus', 'Vega', 'Capella', 'Rigel', 'Procyon', 'Betelgeuse', 'Altair', 'Aldebaran', 'Antares', 'Spica', 'Pollux', 'Deneb', 'Regulus', 'Castor', 'Dubhe', 'Merak', 'Alkaid', 'Mirach',
              'Alphecca', 'Denebola', 'Enif', 'Nunki', 'Sabik', 'Kaus Australis', 'Rasalhague', 'Eltanin', 'Gienah', 'Arneb', 'Sadalsuud', 'Albireo', 'Cor Caroli', 'Vindemiatrix', 'Dabih', 'Deneb Algedi', 'Algieba', 'Unukalhai', 'Acrab', 'Zubeneschamali')
# where the middle of the subject is in its photograph and how much of the photograph is kept, where that is not the middle and the whole
CUT = {35: (.35, .4, 1)}
# photographs of galaxies with a tinted sky, which is brought down to black so that they fade into the drawn one
TINTED = (58, 91, 108, 109)

# shapes that the words name in place of the whole constellation
SHAPES = (('teapot', 'the teapot'), ('Plough', 'the Plough'), ('keystone', 'the keystone'))

src = (ROOT / 'src/data/deep-sky.ts').read_text()
ways = (ROOT / 'src/data/ways-on.ts').read_text()
places = json.loads((ROOT / 'src/data/deep-sky-places.json').read_text())
code = {f['name']: f['id'] for f in S.FIGURES}
known = [m for m in S.meta['stars'] if m[F['proper']] and not m[F['proper']].endswith(' B')]


def about(id):
    i = src.index(f"id: '{id}'"); part = src[i:src.index('\n  },\n', i)]
    kind = re.search(r"kind: '([^']+)", part)[1]
    near = re.search(rf"'{id}': \[[\d.]+, -?[\d.]+, \[([^\]]*)\]", ways)
    m = int(re.search(r'\bm: (\d+)', part)[1])
    line = re.search(rf"'{id}': \[[^\n]*\n?[^\n]*", ways)[0]
    con = re.search(r"constellation: '([^']+)", part)[1].split(' and ')[0]
    shape = next((n for w, n in SHAPES if w in line.split('Star Cloud')[0]), con)
    return dict(shape=shape, m=m, name=re.search(r"name: '([^']+)", part)[1], con=code[re.search(r"constellation: '([^']+)", part)[1].split(' and ')[0]], near=re.findall(r"'([^']+)'", near[1]),
                file=re.search(r"photo: \{\s*src: '([^']+)'", part)[1],
                kind='globular' if 'Globular' in kind else 'open' if m in FIELD else 'galaxy')


def photo(o, folder):
    big = folder / f"{o['m']}.jpg" if folder else None
    f = big if big and big.exists() else ROOT / f"public{o['file']}"
    im = Image.open(f).convert('RGB')
    return im


def picture(light):
    img = np.clip(1 - np.exp(-light * 1.15), 0, 1) ** (1 / 1.35)
    return (img + np.random.default_rng(1).normal(0, 1, img.shape[:2] + (1,)) * .004).astype(np.float32)


def calm(pic, top=.2):
    """where the Milky Way is bright its glow is turned down, so that the names on it can be read; the stars keep their light"""
    small = np.asarray(Image.fromarray((pic * 255).astype(np.uint8)).resize((40, 40), Image.BOX), np.float32) / 255
    k = min(1, top / np.percentile(small.mean(-1), 92))
    if k == 1: return pic
    # the glow is what is left once every point of light is taken out
    glow = Image.fromarray((np.clip(pic, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(5))
    glow = np.minimum(np.asarray(glow, np.float32) / 255, pic)
    return glow * k + (pic - glow)


def black_sky(pic):
    """a scan's grey sky is brought down to black, one colour at a time"""
    low = np.percentile(pic[::4, ::4].reshape(-1, 3), 12, axis=0)
    return np.clip((pic - low) / (1 - low), 0, 1)


def arr(im): return np.asarray(im, np.float32) / 255


def round_cut(im, cx, cy, half, r):
    a = arr(im.crop((round(cx - half), round(cy - half), round(cx + half), round(cy + half))).resize((round(2 * r),) * 2, Image.LANCZOS))
    return a


def paste_round(img, disc, cx, cy, r, rim):
    H, W = img.shape[:2]; n = disc.shape[0]; x0, y0 = round(cx - r), round(cy - r)
    yy, xx = np.ogrid[0:H, 0:W]; q = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    whole = np.zeros_like(img)
    ax, ay = max(0, x0), max(0, y0); bx, by = min(W, x0 + n), min(H, y0 + n)
    whole[ay:by, ax:bx] = disc[ay - y0:by - y0, ax - x0:bx - x0]
    m = np.clip(r - q, 0, 1)[..., None]; img = img * (1 - m) + whole * m
    e = np.clip(rim - np.abs(q - r), 0, 1)[..., None]
    return (img * (1 - e) + AMBER * e).astype(np.float32)


def strokes(img, draw_on):
    H, W = img.shape[:2]; over = Image.new('L', (W * 2, H * 2)); draw_on(ImageDraw.Draw(over))
    a = np.asarray(over.resize((W, H), Image.LANCZOS), np.float32)[..., None] / 255
    return (img * (1 - a) + AMBER * a).astype(np.float32)


def ring(img, x, y, s, pen): return strokes(img, lambda d: d.ellipse([2 * (x - s), 2 * (y - s), 2 * (x + s), 2 * (y + s)], outline=255, width=round(2 * pen)))


def direction(id):
    a, d = map(math.radians, places[id][:2])
    return np.array([math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d)])


def over(o, px, py, front, X, Y, W, H, zoom, ok, title, off=30, disc=None):
    """the constellation's lines and the names, wherever `ok` says a point is in the open and `title` does not say it lies under the page's name"""
    own, others, drawn = [], [], []
    free = lambda x, y: -40 < x < W + 40 and -40 < y < H + 40 and ok(x, y) and not title(x, y)
    for f in S.FIGURES:
        for i, j in f['lines']:
            if not (front[i] and front[j]): continue
            L = math.hypot(px[j] - px[i], py[j] - py[i])
            gap = lambda k: (9 + 7 * min(2.5, 10 ** (-.2 * (mag[k] - 3)))) * zoom * (.45 if disc else 1)
            if L < gap(i) + gap(j) + 6: continue
            n = max(2, int(L / 6)); start = None
            t0, t1 = gap(i) / L, 1 - gap(j) / L
            run = []
            for q in range(n + 1):
                t = t0 + (t1 - t0) * q / n; x, y = px[i] + (px[j] - px[i]) * t, py[i] + (py[j] - py[i]) * t
                if free(x, y) and math.hypot(x - X, y - Y) > off * zoom + 5: run.append((x, y))
                if (not free(x, y) or math.hypot(x - X, y - Y) <= off * zoom + 5 or q == n) and run:
                    if math.hypot(run[-1][0] - run[0][0], run[-1][1] - run[0][1]) > 24:
                        drawn.append((run[0], run[-1]))
                        (own if f['id'] == o['con'] else others).append(f'M{run[0][0]:.0f} {run[0][1]:.0f}L{run[-1][0]:.0f} {run[-1][1]:.0f}')
                    run = []
    letter, half = (27, 30) if H > W else (15.5, 22)
    stars = [(px[k], py[k], 16 * min(2.2, 10 ** (-.12 * (mag[k] - 3)))) for k in np.where(front & (mag < 4.9))[0] if -20 < px[k] < W + 20 and -20 < py[k] < H + 20]
    taken = []
    # a short wide window cuts a strip off the bottom of the drawing, never off its top
    foot = H - (230 if W > H else 34)
    # and the page's own name, with large text, comes further up and across it than `title` allows for
    named = W * (.6 if len(o['name']) > 20 else .48)
    def fits(a, b, y):
        return not (W > H and a < named and y > .61 * H) and a > W * (.095 if W > H else .02) and b < W * (.905 if W > H else .98) and (40 if W > H else 34) < y < foot and all(free(x, y + e) for x in np.linspace(a, b, 6) for e in (-half, half)) \
            and not any(a < d and b > c and y - half < f and y + half > e for c, d, e, f in taken)
    def crossed(a, b, y):
        """how many lines of the constellations run through a name set there"""
        return sum(any(a - 6 < x0 + (x1 - x0) * t < b + 6 and y - half * .8 < y0 + (y1 - y0) * t < y + half * .8 for t in np.linspace(0, 1, 60)) for (x0, y0), (x1, y1) in drawn)
    # the object's own name first: beside, above or below its ring, wherever it covers no star, and so that no star beside it can be taken for it
    wide = (27 if H > W else 17.8) * len(o['name']); g = off * zoom + 16
    spots = [(X - g - wide, Y, -1), (X + g, Y, 1), (X - wide + 20, Y - g - half, -1), (X - 20, Y - g - half, 1), (X - wide + 20, Y + g + half, -1), (X - 20, Y + g + half, 1)]
    def cost(s):
        a, y, _ = s; b = a + wide
        if not fits(a, b, y): return 99
        return sum(1 for x, z, r in stars if a - r < x < b + r and y - half - r < z < y + half + r) + crossed(a, b, y) + (.5 if o['kind'] == 'open' and s[2] > 0 else 0)
    best = min(spots, key=cost)
    # in the small round of sky on a phone there may be no room, and the page's own name is right under it
    room = cost(best) < 99
    a, y, side = best; X1, Y1 = a if side > 0 else a + wide, y
    if room: taken.append((a - 14, a + wide + 14, y - half, y + half))
    taken.append((X - g, X + g, Y - g, Y + g))
    names = []
    if disc and H > W:
        # a phone's small round has room for one name: the brightest star that every map names, well clear of the rim
        for m in sorted((m for m in known if front[m[0]] and mag[m[0]] < 3.2 and m[F['proper']] in WELL_KNOWN), key=lambda m: mag[m[0]]):
            i, word = m[0], m[F['proper']]; w = letter * len(word)
            spots = [(px[i] + d * 20 - (w if d < 0 else 0), py[i], d) for d in (1, -1)] + [(px[i] - w / 2, py[i] + e * 38, 0) for e in (1, -1)]
            fine = [(crossed(a, a + w, y), n) for n, (a, y, _) in enumerate(spots) if all(math.hypot(x - disc[0], z - disc[1]) < disc[2] * .86 for x in (a, a + w) for z in (y - half * .7, y + half * .7))
                    and not (a < X + g and a + w > X - g and abs(y - Y) < g + half * .7)]
            if fine:
                a, y, d = spots[min(fine)[1]]; names = [[word, round(float(a + (w if d < 0 else 0))), round(float(y)), d or 1]]; break
        return dict(w=W, h=H, x=None, y=round(Y), side=1, own=''.join(own), others=''.join(others), names=names, lift=True)
    rank = lambda m: (0 if m[F['proper']] in o['near'] else 1, mag[m[0]])
    for m in sorted((m for m in known if front[m[0]] and (m[F['proper']] in o['near'] or mag[m[0]] < (3.4 if m[F['con']] == o['con'] else 2.2))), key=rank):
        i, word = m[0], m[F['proper']]
        away, w = round(18 + 7 * min(4, 10 ** (-.2 * (mag[i] - 3)))), letter * len(word)
        if not free(px[i], py[i]): continue
        sides = []
        for side2 in (1, -1):
            a = px[i] + side2 * away; a, b = (a, a + w) if side2 > 0 else (a - w, a)
            if fits(a, b, py[i]): sides.append((crossed(a, b, py[i]), -side2, a, b))
        if not sides: continue
        _, turned, a, b = min(sides)
        taken += [(a, b, py[i] - half, py[i] + half), (px[i] - 14, px[i] + 14, py[i] - 14, py[i] + 14)]
        names.append([word, round(float(px[i])) - turned * away, round(float(py[i])), -turned])
        if len(names) >= (3 if o['kind'] == 'globular' or H > W else 7): break
    shape = None
    if W > H:
        mine = [(x, y) for f in S.FIGURES if f['id'] == o['con'] for k in {n for pair in f['lines'] for n in pair} for x, y in [(px[k], py[k])] if front[k] and free(x, y)]
        w = 17 * len(o['shape'])
        if o['shape'] == 'the Plough': mine = [(px[m[0]], py[m[0]]) for m in known if m[F['proper']] in ('Dubhe', 'Merak', 'Phecda', 'Megrez') and free(px[m[0]], py[m[0]])]
        if o['shape'] == 'the teapot': mine = [(px[m[0]], py[m[0]]) for m in known if m[F['proper']] in ('Kaus Borealis', 'Kaus Media', 'Kaus Australis', 'Ascella', 'Nunki', 'Alnasl') and free(px[m[0]], py[m[0]])]
        if mine:
            mx, my = np.mean(mine, 0); best = None
            for y in np.arange(my - 330, my + 331, 22):
                for x in np.arange(mx - 420, mx + 421, 30):
                    a, b = x - w / 2, x + w / 2
                    if not fits(a, b, y) or crossed(a, b, y) or (disc and any(math.hypot(q - disc[0], y - disc[1]) > disc[2] * .9 for q in (a, b))): continue
                    if any(a - z < u < b + z and y - half - z < v < y + half + z for u, v, z in stars): continue
                    d = math.hypot(x - mx, y - my)
                    if o['m'] == 55: continue  # there is no room beside the teapot, and among other lines the name would sit on the wrong shape
                    if best is None or d < best[0]: best = (d, x, y)
            if best: shape = [o['shape'], round(float(best[1])), round(float(best[2]))]
    # the page sets the first name 74 (84 on a phone) from the point it is given
    lead = 84 if H > W else 74
    return dict(w=W, h=H, x=round(X1 - side * lead) if room else None, y=round(Y1), side=side, own=''.join(own), others=''.join(others), names=names, **(dict(shape=shape) if shape else {}), **(dict(lift=True) if disc else {}))


def save(img, name):
    """as good as it can be at no more than 480 KB: a ball of stars is all fine detail"""
    im = Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)); f = OUT / f'{name}.webp'
    for q in (86, 78, 70, 62, 54):
        im.save(f, quality=q, method=4)
        if f.stat().st_size < 480 * 1024: return


def build(id, folder):
    o = about(id); p = direction(id); im = photo(o, folder); w, h = im.size
    cx, cy, keep = CUT.get(o['m'], (.5, .5, 1)); cx *= w; cy *= h
    says, made = {}, {}
    for size in (WIDE, TALL):
        W, H = size; tall = H > W; zoom = 1.15 if tall else 1
        title = (lambda x, y: y > .86 * H) if tall else (lambda x, y: x < .42 * W and y > .67 * H)
        if o['kind'] == 'open':
            field = FIELD[o['m']]; per = w / field; most = min(cx, cy, w - cx, h - cy) * keep
            half = MOON / 2 * per if MOON * per / 2 <= most and field < 55 else most
            says = dict(moons=round(2 * half / per / MOON, 2))
            X, Y, view = (.46 * W, .115 * H, 34) if tall else (.40 * W, .40 * H, 62)
            CX, CY, r = (.56 * W, .56 * H, .335 * W) if tall else (.715 * W, .45 * H, .37 * H) if len(o['name']) < 24 else (.755 * W, .4 * H, .34 * H)  # clear of a long name
            img, px, py, front, _ = S.draw(size, view, X / W, Y / H, p, zoom); img = calm(picture(img))
            s = 30 * zoom; D, turn = math.hypot(CX - X, CY - Y), math.atan2(CY - Y, CX - X); lean = math.acos((r - s) / D)
            def zoom_lines(d):
                for t in (turn + math.pi - lean, turn - math.pi + lean):
                    d.line([2 * (X + s * math.cos(t)), 2 * (Y + s * math.sin(t)), 2 * (CX + r * math.cos(t)), 2 * (CY + r * math.sin(t))], fill=120, width=round(5 * zoom))
            img = ring(strokes(img, zoom_lines), X, Y, s, 2.8 * zoom)
            img = paste_round(img, black_sky(round_cut(im, cx, cy, half, r)) + np.array([.02, .022, .03], np.float32), CX, CY, r, 1.6 * zoom)
            ok = lambda x, y: math.hypot(x - CX, y - CY) > r * 1.03
        else:
            if tall: X, Y, r = (.785 * W, .19 * H, .19 * W) if o['m'] != 89 else (.215 * W, .47 * H, .19 * W)  # Messier 89 is at the top of its photograph
            else: X, Y, r = (.275 * W, .345 * H, .285 * H) if o['kind'] == 'globular' else (.25 * W, .36 * H, None)
            pic = np.zeros((H, W, 3), np.float32)
            if tall: bw, bh = W, min(H, round(W * 1.02))
            elif o['kind'] == 'globular': bw, bh = round(1.12 * H), H
            else: bw, bh = round(min(1.42, max(1.12, w / h)) * H), H
            # the largest cut of that shape round the subject
            side = min(w / bw, h / bh) * keep; cw, ch = bw * side, bh * side
            x0, y0 = min(max(0, cx - cw / 2), w - cw), min(max(0, cy - ch / 2), h - ch)
            cut = arr(im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch))).resize((bw, bh), Image.LANCZOS))
            if o['m'] in TINTED: cut = black_sky(cut)
            fade = np.ones((bh, bw, 1), np.float32)
            if tall: fade *= np.clip((bh - np.arange(bh)) / (.16 * bh), 0, 1)[:, None, None] ** 1.2
            else:
                t = np.clip(np.arange(bw) / ((.16 if o['kind'] == 'globular' else .34) * bw), 0, 1); fade *= (t * t * (3 - 2 * t))[None, :, None]
            if o['kind'] == 'galaxy' and not tall:
                img, px, py, front, _ = S.draw(size, 58, X / W, Y / H, p, zoom); img = calm(picture(img * .8))
                m = np.zeros((H, W, 1), np.float32); m[:, W - bw:] = fade; full = np.zeros_like(img); full[:, W - bw:] = cut
                img = img * (1 - m) + full * m
                img = ring(img, X, Y, 30, 2.8)
                ok = lambda x, y: x < W - bw + .14 * bw
            else:
                img = np.zeros((H, W, 3), np.float32); img[:bh, W - bw:] = cut * fade
                D = round(2 * r); q, px, py, front, _ = S.draw((D, D), 30 if tall else 34, .5, .5, p, zoom * .9)
                img = paste_round(img, calm(picture(q), .13), X, Y, r, 1.8 * zoom)
                img = ring(img, X, Y, 24 * zoom, 2.6 * zoom)
                px, py = px + X - r, py + Y - r
                ok = lambda x, y: math.hypot(x - X, y - Y) < r * .97
        save(img, id + ('-tall' if tall else ''))
        made['tall' if tall else 'wide'] = over(o, px, py, front, X, Y, W, H, zoom, ok, title, 30 if o['kind'] == 'open' or (o['kind'] == 'galaxy' and not tall) else 24,
                                                   None if o['kind'] == 'open' or (o['kind'] == 'galaxy' and not tall) else (X, Y, r))
    near = [n[0] for n in made['wide']['names'] if n[0] in o['near']]
    print(id, o['kind'], im.size, says, 'named:', near, 'KB', (OUT / f'{id}.webp').stat().st_size // 1024, (OUT / f'{id}-tall.webp').stat().st_size // 1024, flush=True)
    return dict(kind=o['kind'], **says, **(dict(dark=True) if o['m'] in TINTED else {}), **made)


if __name__ == '__main__':
    args = sys.argv[1:]; folder = None
    if '--from' in args: k = args.index('--from'); folder = Path(args[k + 1]); del args[k:k + 2]
    file = ROOT / 'src/data/deep-openings.json'
    with Pool(min(4, len(args))) as pool: made = dict(zip(args, pool.starmap(build, [(id, folder) for id in args])))
    data = json.loads(file.read_text()) if file.exists() else {}
    file.write_text(json.dumps(dict(sorted({**data, **made}.items())), separators=(',', ':')) + '\n')
