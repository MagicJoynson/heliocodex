"""Move the stars in src/data/star-distances.json to their newer distances in public/data/deep/stars.bin.

build-deep.py does this when it builds the whole star file from the HYG catalogue. This does the same to the file as it
stands, so a distance can be added without downloading the catalogue again: each listed star's position is scaled to
the new distance along the same line of sight, and its absolute magnitude moves with it (5 log10 of the scale), so
the star looks as bright in the sky as before. Safe to run twice: it scales from wherever the star is now.
Run from the repository root: python3 -I scripts/data/apply-star-distances.py
"""
import json, math, struct

dist = json.load(open('src/data/star-distances.json'))
meta = json.load(open('public/data/deep/stars-meta.json'))
index = {s[1] or s[2]: s[0] for s in meta['stars'] if s[1] or s[2]}
path = 'public/data/deep/stars.bin'
buf = bytearray(open(path, 'rb').read())
for rec in dist.values():
    name = rec.get('proper') or rec['catalogue']
    i = index[name]
    x, y, z, absmag, ci = struct.unpack_from('<5f', buf, i * 20)
    r = math.sqrt(x * x + y * y + z * z)
    k = rec['pc'] / r
    if abs(k - 1) < 0.0005:
        print(f"{name}: already at {rec['pc']} pc")
        continue
    struct.pack_into('<5f', buf, i * 20, x * k, y * k, z * k, absmag - 5 * math.log10(k), ci)
    print(f"{name}: {r:.4f} pc -> {rec['pc']} pc")
open(path, 'wb').write(buf)

# keep stars-meta.json (the table the pages read first) at the same distances, so no file disagrees:
# distance, absolute magnitude and luminosity move together, as above. Also safe to run twice.
rows = {s[0]: s for s in meta['stars']}
for rec in dist.values():
    row = rows[index[rec.get('proper') or rec['catalogue']]]
    k = rec['pc'] / row[7]
    if abs(k - 1) < 0.0005:
        continue
    row[7] = round(rec['pc'], 3)
    row[9] = round(row[9] - 5 * math.log10(k), 2)
    row[11] = float(f"{row[11] * k * k:.4g}")
open('public/data/deep/stars-meta.json', 'w').write(json.dumps(meta, separators=(',', ':'), ensure_ascii=False))
