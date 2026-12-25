"""The true shapes of three small worlds for the 3D view, made from downloads whose own pages state open terms.

  python3 -I scripts/shape-models.py <folder of downloads> [body ...]

The folder holds, by these names:
  bfx.tif bfy.tif bfz.tif bennu.tif
      Bennu. USGS Astrogeology, "Bennu OSIRIS-REx OCAMS Global PAN Mosaic 5cm": the mosaic and its BodyFixedXYZ images
      (the point of the ground, in km, that every pixel shows). Use constraints "public domain".
      https://astrogeology.usgs.gov/search/map/bennu_osiris_rex_ocams_global_pan_mosaic_5cm
  arrokoth.obj arrokoth.fits
      Arrokoth. PDS Small Bodies Node, New Horizons Porter (2024) shape model and albedo map. CC0 1.0.
      https://pdssbn.astro.umd.edu/holdings/pds4-nh_derived:arrokoth_shapemodel_porter2024-v1.0/SUPPORT/dataset.shtml
  eros.bshc.gz
      Eros. Wieczorek (2024), spherical harmonic model of the NEAR stereophotoclinometry shape
      (Eros_SPC_shape_511). CC BY 4.0. https://zenodo.org/records/10820812

Each shape is written with the radius of a sphere of the same volume as 1, so the page can scale it to the body's
measured size. Needs numpy and Pillow.
"""
import gzip, os, struct, sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
W, H = 256, 128
# the measured colour, as what each body reflects in linear red, green and blue (luminance 1): from Arrokoth's slope of
# 27% per 100 nm (Grundy et al. 2020, Science 367, eaay3705) and Eros's B-V 0.88 and V-R 0.43 against the Sun's 0.65
# and 0.35, seen through the eye's colour curves
COLOUR = {'arrokoth': (1.207, 0.97, 0.685), 'eros': (1.079, 0.995, 0.814)}


def write(name, pos, uv, tri):
    """pos in any unit, y north; uv with v = 1 at the top of the picture"""
    t = pos[tri]
    six = np.einsum('ij,ij->i', t[:, 0], np.cross(t[:, 1], t[:, 2]))
    assert six.sum() > 0, 'faces point inwards'
    centre = (six[:, None] * t.sum(1)).sum(0) / (4 * six.sum())  # of volume: it turns and is circled about this
    mean = (six.sum() / 6 * 3 / (4 * np.pi)) ** (1 / 3)
    pos = (pos - centre) / mean
    reach = np.linalg.norm(pos, axis=1).max()
    assert len(pos) <= 65535 and uv.min() >= 0 and uv.max() <= 4
    with open(f'public/models/{name}.bin', 'wb') as out:
        out.write(b'HSHP' + struct.pack('<IIf', len(pos), tri.size, reach))
        out.write(np.round(pos / reach * 32767).astype('<i2').tobytes())
        out.write(np.round(uv * 16383).astype('<u2').tobytes())
        out.write(tri.astype('<u2').tobytes())
    print(f'{name}: {len(pos)} corners, {len(tri)} faces, mean radius {mean:.3f}, furthest {reach:.3f} times that')


def grid(radius, west=0.0):
    """radius[j, i]: rows south pole to north pole, columns from longitude `west` eastwards, the seam not repeated.
    Returns positions (y north), places on a picture that starts at longitude `west`, and faces."""
    r = np.concatenate([radius, radius[:, :1]], axis=1)  # the seam is doubled so the picture can run to its edge
    lo = np.radians(west) + np.linspace(0, 2 * np.pi, r.shape[1])[None, :]
    la = np.linspace(-np.pi / 2, np.pi / 2, r.shape[0])[:, None]
    pos = np.stack([r * np.cos(la) * np.cos(lo), r * np.sin(la) * np.ones_like(lo), -r * np.cos(la) * np.sin(lo)], -1).reshape(-1, 3)
    u, v = np.meshgrid(np.linspace(0, 1, r.shape[1]), np.linspace(0, 1, r.shape[0]))
    n = r.shape[1]
    a = (np.arange(r.shape[0] - 1)[:, None] * n + np.arange(n - 1)[None, :]).ravel()
    tri = np.concatenate([np.stack([a, a + 1, a + n + 1], -1), np.stack([a, a + n + 1, a + n], -1)])
    area = np.linalg.norm(np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]]), axis=1)
    return pos, np.stack([u, v], -1).reshape(-1, 2), tri[area > area.max() * 1e-9]  # no slivers at the poles


def harmonics(path, lmax=128, W=W, H=H):
    """the radius on the grid, from coefficients of 4-pi normalised spherical harmonics (pyshtools .bshc)"""
    d = np.frombuffer(gzip.open(path).read(), '<f8')
    top = int(d[1])
    count = (top + 1) * (top + 2) // 2
    cs, ss = d[2:2 + count], d[2 + count:2 + 2 * count]
    lmax = min(lmax, top)
    x = np.sin(np.linspace(-np.pi / 2, np.pi / 2, H + 1))
    c = np.cos(np.linspace(-np.pi / 2, np.pi / 2, H + 1))
    A = np.zeros((lmax + 1, H + 1))  # the sums over degree, one for each order
    B = np.zeros((lmax + 1, H + 1))
    pmm = np.ones(H + 1)
    for m in range(lmax + 1):
        if m:
            pmm = pmm * c * (np.sqrt(3) if m == 1 else np.sqrt((2 * m + 1) / (2 * m)))
        before, p = 0, pmm
        for l in range(m, lmax + 1):
            if l > m:
                a = np.sqrt((2 * l - 1) * (2 * l + 1) / ((l - m) * (l + m)))
                b = 0 if l == m + 1 else np.sqrt((2 * l + 1) * (l + m - 1) * (l - m - 1) / ((l - m) * (l + m) * (2 * l - 3)))
                before, p = p, a * x * p - b * before
            k = l * (l + 1) // 2 + m
            A[m] += cs[k] * p
            B[m] += ss[k] * p
    ml = np.arange(lmax + 1)[:, None] * (np.arange(W) / W * 2 * np.pi)[None, :]
    return A.T @ np.cos(ml) + B.T @ np.sin(ml)  # columns from longitude 0


def bennu(folder):
    ROWS, COLS, START = 15709, 31417, 126339  # the size of the images, and where their pixels begin
    xyz = [np.memmap(f'{folder}/bf{a}.tif', '<f4', 'r', offset=START, shape=(ROWS, COLS)) for a in 'xyz']
    radius = np.full((H + 1, W), np.nan)
    for j in range(H + 1):  # south first; the images run north first
        mid = (1 - j / H) * ROWS
        top, bottom = max(0, int(mid - ROWS / H / 2)), min(ROWS, int(mid + ROWS / H / 2) + 1)
        x, y, z = (np.array(b[top:bottom:4, ::4], float) for b in xyz)  # every fourth pixel is plenty
        seen = x > -1e30  # the rest is marked as no data
        r = np.where(seen, np.sqrt(np.where(seen, x * x + y * y + z * z, 0)), 0)
        total, count = r.sum(0), seen.sum(0)
        for i in range(W):
            centre = i / W * COLS / 4
            cols = np.arange(int(np.floor(centre - COLS / W / 8)), int(np.ceil(centre + COLS / W / 8))) % total.size
            if count[cols].sum():
                radius[j, i] = total[cols].sum() / count[cols].sum()
    for row in (0, H):
        radius[row] = np.nanmean(radius[row])
    for row in radius:
        empty = np.isnan(row)
        if empty.any():
            assert empty.mean() < 0.5, 'a grid row has little ground near it'
            row[empty] = np.interp(np.flatnonzero(empty), np.flatnonzero(~empty), row[~empty], period=W)
    write('bennu', *grid(radius))
    m = Image.open(f'{folder}/bennu.tif').convert('L').resize((2048, 1024), Image.LANCZOS)
    # Bennu is nearly black (it sends back about 4% of the light); raised so its boulders can be seen beside other worlds
    gain = 105 / np.asarray(m, float).mean()
    m.point(lambda x: min(255, round(x * gain))).save('public/textures/worlds/bennu.webp', quality=78, method=6)


def coloured(light, colour, path, quality=82):
    """light: linear brightness per pixel; saved in the measured colour"""
    c = np.clip(light[..., None] * np.array(colour), 0, 1)
    s = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    Image.fromarray(np.round(s * 255).astype(np.uint8)).save(path, quality=quality, method=6)


def lobes(V, F):
    """the faces of the two halves of a shape made of two closed surfaces, the larger first"""
    _, same = np.unique(V.round(4), axis=0, return_inverse=True)
    parent = list(range(same.max() + 1))

    def root(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b, c in same[F]:
        parent[root(a)] = root(b)
        parent[root(c)] = root(b)
    of = np.array([root(a) for a in same[F[:, 0]]])
    halves = [F[of == k] for k in np.unique(of)]
    assert len(halves) == 2
    return sorted(halves, key=lambda h: -np.ptp(V[h].reshape(-1, 3), axis=0).prod())  # (they have as many faces each)


def neck(V, F, wide=0.55, round_=180, along=14):
    """Where the two seated halves cross, a smooth fillet is laid along the whole of the join, `wide` km out from the
    crease on each side. It is ours, as the seating is: New Horizons saw a thin, soft, bright line there. Returns corners,
    faces and, for each corner, how far round (0..1) and how far across (0..1) it is."""
    big, small = lobes(V, F)
    b, a = V[np.unique(big)], V[np.unique(small)]
    axis = b.mean(0) - a.mean(0)
    length = np.linalg.norm(axis)
    axis /= length
    e1 = np.cross(axis, [0, 0, 1])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(axis, e1)
    # the middle of the crossing: where the corners of each half that lie inside the other are
    near = np.linalg.norm(a[:, None] - b[None, ::4], axis=2).min(1) < 0.8
    centre = a[near].mean(0)
    off = centre - a.mean(0)
    centre = a.mean(0) + axis * (off @ axis) + (off - axis * (off @ axis))

    def hits(half, start):
        """every distance along the axis at which the line from `start` meets the surface of a half"""
        t = V[half]
        u, v = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]
        p = np.cross(axis, v)
        det = (u * p).sum(1)
        ok = np.abs(det) > 1e-12
        det = np.where(ok, det, 1)
        s = start - t[:, 0]
        x = (s * p).sum(1) / det
        q = np.cross(s, u)
        y = (q @ axis) / det
        far = (v * q).sum(1) / det
        return far[ok & (x >= -1e-4) & (y >= -1e-4) & (x + y <= 1.0001)]

    def faces_of(out, r):
        """where, along the axis from the centre, each half's side towards the other is"""
        start = centre + r * out - 40 * axis
        s, l = hits(small, start), hits(big, start)
        if not len(s) or not len(l):
            return None
        return s.max() - 40, l.min() - 40

    corners, place = [], []
    for k in range(round_ + 1):
        turn = 2 * np.pi * (k % round_) / round_
        out = np.cos(turn) * e1 + np.sin(turn) * e2
        low, high = 0.0, None
        for r in np.arange(0, 9, 0.25):
            f = faces_of(out, r)
            if f is None or f[1] - f[0] > 0:
                high = r
                break
            low = r
        assert high is not None and high > 0, 'the halves do not cross here'
        for _ in range(14):
            mid = (low + high) / 2
            f = faces_of(out, mid)
            low, high = (mid, high) if f is not None and f[1] - f[0] <= 0 else (low, mid)
        cross = low
        at = faces_of(out, cross)
        crease = np.array([(at[0] + at[1]) / 2, cross])
        edge = faces_of(out, cross + wide)
        assert edge is not None
        ends = [np.array([edge[0] - 0.06, cross + wide]), np.array([edge[1] + 0.06, cross + wide])]
        for n in range(along + 1):
            t = n / along
            s, r = (1 - t) ** 2 * ends[0] + 2 * t * (1 - t) * crease + t ** 2 * ends[1]
            corners.append(centre + s * axis + r * out)
            place.append((k / round_, t))
    n = along + 1
    at = (np.arange(round_)[:, None] * n + np.arange(along)[None]).ravel()
    faces = np.concatenate([np.stack([at, at + n, at + n + 1], -1), np.stack([at, at + n + 1, at + 1], -1)])
    c = np.array(corners)
    tri = c[faces]
    normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    middle = tri.mean(1) - centre
    if (normal * (middle - (middle @ axis)[:, None] * axis)).sum() < 0:
        faces = faces[:, ::-1]
    return c, faces, np.array(place)


def arrokoth(folder):
    V, T, F = [], [], []
    for line in open(f'{folder}/arrokoth.obj'):
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            V.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt':
            T.append([float(x) for x in p[1:3]])
        elif p[0] == 'f':
            F.append([[int(y) - 1 for y in x.split('/')[:2]] for x in p[1:4]])
    V, T, F = np.array(V), np.array(T), np.array(F)
    assert np.all(F[..., 0] == F[..., 1]), 'corners and picture places are numbered apart'
    faces = F[..., 0]
    # the halves are seated 1.2 km closer, so they read as the joined body in the pictures: ours too
    big, small = lobes(V, faces)
    way = V[np.unique(big)].mean(0) - V[np.unique(small)].mean(0)
    V[np.unique(small)] += 1.2 * way / np.linalg.norm(way)
    bridge, joins, place = neck(V, faces)
    # the neck takes its colour from a patch of its own, in a corner of the picture that nothing else uses
    px, py = 4 + 64 * np.abs(place[:, 0] * 2 - 1), 4 + 64 * place[:, 1]
    T = np.concatenate([T, np.stack([px / 600, 1 - py / 1200], -1)])
    faces = np.concatenate([faces, joins + len(V)])
    V = np.concatenate([V, bridge])
    # the model's z is the spin axis (New Horizons saw the side towards its south); the view's north is y
    write('arrokoth', np.stack([V[:, 0], V[:, 2], -V[:, 1]], -1), T, faces)
    a = np.frombuffer(open(f'{folder}/arrokoth.fits', 'rb').read(), '>f4', 600 * 1200, 2880).reshape(1200, 600)
    a = a[::-1].astype(float)  # FITS counts its lines from the bottom
    # its markings differ by little: the contrast is raised so they can be made out, as the team's own picture of the map does
    light = 0.15 * (a / np.median(a)) ** 2.2
    # the neck's bright collar, as New Horizons saw it: brightest at the waist, broken up a little
    grain = np.asarray(Image.fromarray(np.random.default_rng(486958).standard_normal((18, 18)).astype(np.float32), mode='F').resize((72, 72), Image.BICUBIC))
    t = np.clip((np.arange(72) + 0.5 - 4) / 64, 0, 1)[:, None]
    light[:72, :72] = 0.16 + 0.17 * np.exp(-((t - 0.5) / 0.22) ** 2) * np.clip(1 + 0.2 * grain, 0.6, 1.4) + 0.006 * grain
    coloured(light, COLOUR['arrokoth'], 'public/textures/worlds/arrokoth.webp', 88)


def blurred(r, cells):
    """the radius smoothed over `cells` pixels, going round the seam"""
    pad = 4 * cells
    wide = np.concatenate([r[:, -pad:], r, r[:, :pad]], axis=1).astype(np.float32)
    im = Image.fromarray(wide, mode='F')
    small = im.resize((im.width // cells, im.height // cells), Image.BOX)
    return np.asarray(small.resize(im.size, Image.BICUBIC))[:, pad:-pad]


def drawn(path, fine, colour, light, seed, out):
    """A surface drawn by us, since no picture of this ground comes with stated open terms. The hollows and rims are the
    measured shape's own (hollows a little darker, rims a little lighter); the patches and speckle are made up. No
    lighting is painted on: the page lights the shape."""
    W2, H2 = fine
    r = harmonics(path, 360, W2, H2)
    mean = r.mean()
    detail = sum(w * np.tanh((r - blurred(r, c)) / (mean * k)) for c, k, w in ((8, 0.0025, 0.22), (32, 0.008, 0.13)))
    # the made-up part is worked in space, at the places on the ground, so it is not stretched on a long body
    v = ((np.arange(H2) + 0.5) / H2 - 0.5)[:, None] * np.pi
    u = ((np.arange(W2) + 0.5) / W2)[None, :] * 2 * np.pi
    rows = ((np.arange(H2) + 0.5) / H2 * (r.shape[0] - 1)).astype(int)
    R = r[rows] / mean
    pos = np.stack([R * np.cos(v) * np.cos(u), R * np.cos(v) * np.sin(u), R * np.sin(v) * np.ones_like(u)], -1)
    rng = np.random.default_rng(seed)
    total = np.zeros((H2, W2))
    for cells, weight in ((3, 0.07), (8, 0.05), (21, 0.045), (55, 0.04), (140, 0.04), (320, 0.035)):
        lattice = rng.standard_normal((64, 64, 64))
        p = pos * cells
        i = np.floor(p).astype(int)
        f = p - i
        f = f * f * (3 - 2 * f)
        value = 0
        for corner in range(8):
            o = np.array([corner & 1, corner >> 1 & 1, corner >> 2 & 1])
            w = np.where(o, f, 1 - f).prod(-1)
            k = (i + o) % 64
            value = value + w * lattice[k[..., 0], k[..., 1], k[..., 2]]
        total += value * weight * 1.6
    coloured(light * np.clip(1 + detail[rows] + total, 0.35, 1.8)[::-1], colour, out)


def relief(path, fine, out, lmax=256):
    """which way the measured ground faces at every point of the picture, finer than the small shape can hold: its own x, y
    and z as red, green and blue. North at the top"""
    W2, H2 = fine
    r = harmonics(path, lmax, W2, H2)
    la = np.linspace(-np.pi / 2, np.pi / 2, H2 + 1)[:, None]
    lo = (np.arange(W2) / W2 * 2 * np.pi)[None, :]
    pos = np.stack([r * np.cos(la) * np.cos(lo), r * np.sin(la) * np.ones_like(lo), -r * np.cos(la) * np.sin(lo)], -1)
    n = np.cross(np.roll(pos, -1, 1) - np.roll(pos, 1, 1), np.gradient(pos, axis=0))
    n[0], n[-1] = n[1].mean(0), n[-2].mean(0)  # the poles are single points
    n = (n[:-1] + n[1:]) / 2  # from the rows' edges to their middles
    n = (n + np.roll(n, -1, 1)) / 2
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(np.round((n[::-1] * 0.5 + 0.5) * 255).astype(np.uint8)).save(out, quality=88, method=6)


def eros(folder):
    write('eros', *grid(harmonics(f'{folder}/eros.bshc.gz', 64)))
    drawn(f'{folder}/eros.bshc.gz', (2048, 1024), COLOUR['eros'], 0.17, 433, 'public/textures/worlds/eros.webp')
    relief(f'{folder}/eros.bshc.gz', (2048, 1024), 'public/textures/worlds/eros-relief.webp')


folder, wanted = sys.argv[1], sys.argv[2:] or ['bennu', 'arrokoth', 'eros']
for name in wanted:
    {'bennu': bennu, 'arrokoth': arrokoth, 'eros': eros}[name](folder)
