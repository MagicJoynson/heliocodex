"""Build public/data/stars.bin, the bright stars behind the planet scenes, from the HYG star database
(HYG v4.4, D. Nash, CC BY-SA 4.0, https://codeberg.org/astronexus/hyg).

  python3 -I scripts/build-stars.py <folder with hyg_v44.csv.gz>

Every star of apparent magnitude 6.5 or brighter, brightest first. The scenes need only the direction of each star,
so a star for which HYG gives no usable distance is kept too. Output: little-endian float32 records
[x, y, z, vmag, b_minus_v], unit vectors in ecliptic J2000 coordinates with y towards the north ecliptic pole
(the same frame as the solar-system scene). Afterwards run npm run check:star-counts and correct what it names.
"""
import csv, gzip, math, os, struct, sys

if len(sys.argv) != 2:
    sys.exit(__doc__)
eps = math.radians(23.4392911)
ce, se = math.cos(eps), math.sin(eps)
out = []
with gzip.open(os.path.join(sys.argv[1], 'hyg_v44.csv.gz'), 'rt') as f:
    for r in csv.DictReader(f):
        if r['id'] == '0' or not r['mag'] or float(r['mag']) > 6.5005:  # id 0 is the Sun
            continue
        ra, dec = math.radians(15 * float(r['ra'])), math.radians(float(r['dec']))
        x, y, z = math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec)
        bv = float(r['ci']) if r['ci'] else 0.6
        out.append((x, -y * se + z * ce, -(y * ce + z * se), float(r['mag']), bv))
out.sort(key=lambda s: s[3])
with open('public/data/stars.bin', 'wb') as f:
    for s in out:
        f.write(struct.pack('<5f', *s))
print(len(out), 'stars, brightest', round(out[0][3], 2), 'faintest', round(out[-1][3], 2))
