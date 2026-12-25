"""Build public/data/stars.bin, the bright stars behind the planet scenes, from the HYG star database
(HYG v4.4, D. Nash, CC BY-SA 4.0, https://codeberg.org/astronexus/hyg).

  python3 -I scripts/build-stars.py <folder with hyg_v44.csv.gz>

Every star of apparent magnitude 6.5 or brighter, brightest first. The scenes need only the direction of each star,
so a star for which HYG gives no usable distance is kept too. Those stars are also written, with their names, to
public/data/stars-no-distance.json, for the sky map, the constellation maps and the 3D view. Output: little-endian float32 records
[x, y, z, vmag, b_minus_v], unit vectors in ecliptic J2000 coordinates with y towards the north ecliptic pole
(the same frame as the solar-system scene). Afterwards run npm run check:star-counts and correct what it names.
"""
import csv, gzip, json, math, os, struct, sys

# borrow build-deep.py's catalogue names without running it
code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'build-deep.py'), encoding='utf-8').read().split('# ---- stars')[1].split('# Stars whose distance')[0]
ns = {}
exec(code, ns)

if len(sys.argv) != 2:
    sys.exit(__doc__)
eps = math.radians(23.4392911)
ce, se = math.cos(eps), math.sin(eps)
out, unplaced = [], []
with gzip.open(os.path.join(sys.argv[1], 'hyg_v44.csv.gz'), 'rt') as f:
    for r in csv.DictReader(f):
        if r['id'] == '0' or not r['mag'] or float(r['mag']) > 6.5005:  # id 0 is the Sun
            continue
        ra, dec = math.radians(15 * float(r['ra'])), math.radians(float(r['dec']))
        x, y, z = math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec)
        bv = float(r['ci']) if r['ci'] else 0.6
        star = (x, -y * se + z * ce, -(y * ce + z * se), float(r['mag']), bv)
        out.append(star)
        if float(r['dist']) >= 100000:  # HYG's mark for no usable distance
            name = r['proper'].strip() or ns['catalogue_name'](r) or (f"HIP {r['hip']}" if r['hip'] else f"HD {r['hd']}" if r['hd'] else '')
            unplaced.append([*(round(v, 6) for v in star[:3]), round(star[3], 2), round(bv, 3), name, r['con'].strip()])
out.sort(key=lambda s: s[3])
with open('public/data/stars.bin', 'wb') as f:
    for s in out:
        f.write(struct.pack('<5f', *s))
unplaced.sort(key=lambda s: s[3])
with open('public/data/stars-no-distance.json', 'w', encoding='utf-8') as f:
    json.dump({'source': 'HYG v4.4, D. Nash (astronexus), CC BY-SA 4.0, https://codeberg.org/astronexus/hyg',
               'fields': ['x', 'y', 'z', 'mag', 'bv', 'name', 'con'], 'stars': unplaced}, f, separators=(',', ':'), ensure_ascii=False)
print(len(unplaced), 'with no distance')
print(len(out), 'stars, brightest', round(out[0][3], 2), 'faintest', round(out[-1][3], 2))
