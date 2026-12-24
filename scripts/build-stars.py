"""Build public/data/stars.bin, the bright stars behind the planet scenes, from the HYG star database already in
public/data/deep/stars.bin (HYG v4.4, D. Nash, CC BY-SA 4.0; see scripts/data/build-deep.py).

  python3 scripts/build-stars.py

Every star of apparent magnitude 6.5 or brighter, brightest first. Output: little-endian float32 records
[x, y, z, vmag, b_minus_v], unit vectors in ecliptic J2000 coordinates with y towards the north ecliptic pole
(the same frame as the solar-system scene). A star with no usable distance in HYG is not in the source file.
"""
import math, struct

with open('public/data/deep/stars.bin', 'rb') as f:
    deep = f.read()
out = []
for x, y, z, absmag, bv in struct.iter_unpack('<5f', deep):
    r = math.sqrt(x * x + y * y + z * z)
    if r == 0:  # the Sun
        continue
    mag = absmag + 5 * math.log10(r) - 5
    if mag <= 6.5005:
        out.append((x / r, y / r, z / r, mag, bv))
out.sort(key=lambda s: s[3])
with open('public/data/stars.bin', 'wb') as f:
    for s in out:
        f.write(struct.pack('<5f', *s))
print(len(out), 'stars, brightest', round(out[0][3], 2), 'faintest', round(out[-1][3], 2))
