#!/usr/bin/env python3
"""Writes public/data/deep/planet-systems.json from the planets spreadsheet: one row for each star with a confirmed planet
and a measured distance, as [name, x, y, z (parsecs from the Sun, the 3D view's axes), planets, 1 if remarkable].

    python3 scripts/exo-systems.py heliocodex-planets-beyond-the-solar-system.xlsx

The data is from the Extrasolar Planets Encyclopaedia (exoplanet.eu), CC BY 4.0. Needs openpyxl."""
import collections, json, math, pathlib, sys
import openpyxl

rows = list(openpyxl.load_workbook(sys.argv[1], read_only=True)['Confirmed planets'].iter_rows(values_only=True))
head = next(i for i, r in enumerate(rows) if r and r[0] == 'Planet')
systems = collections.defaultdict(list)
for r in rows[head + 1:]:
    d = dict(zip(rows[head], r))
    if d['Planet']:
        systems[d['Star'] or d['Planet']].append(d)

EPS = math.radians(23.4392911)
out, left = [], 0
for name, planets in systems.items():
    first = next((p for p in planets if p['Light years away'] and p['RA (deg)'] is not None), None)
    if not first:
        left += 1
        continue
    a, d, pc = math.radians(first['RA (deg)']), math.radians(first['Dec (deg)']), first['Light years away'] / 3.26156
    x, y, z = math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d)
    at = (x, -y * math.sin(EPS) + z * math.cos(EPS), -(y * math.cos(EPS) + z * math.sin(EPS)))
    name = {'Teegarden\'s': 'Teegarden\'s Star'}.get(name, name)
    out.append([name, *[round(v * pc, 2) for v in at], len(planets), int(any(p['Remarkable'] == 'Yes' for p in planets))])
out.sort(key=lambda s: s[1] ** 2 + s[2] ** 2 + s[3] ** 2)
path = pathlib.Path(__file__).resolve().parent.parent / 'public/data/deep/planet-systems.json'
path.write_text(json.dumps({'left': left, 'systems': out}, separators=(',', ':'), ensure_ascii=False) + '\n')
print(len(out), 'systems,', left, 'without a distance')
