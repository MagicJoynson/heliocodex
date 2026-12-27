"""Work out which of our deep-sky pages lie in which constellation, from each object's position.

  python3 -m venv /tmp/v && /tmp/v/bin/pip install PyOngc==1.2.2
  /tmp/v/bin/python scripts/data/build-constellation-contents.py /tmp/deep-sky-ids.json

Positions, visual magnitudes and constellations: OpenNGC by Mattia Verga, CC BY-SA 4.0 (as packaged in PyOngc).
No boundary table is used: only tables with a named open licence go in. An object OpenNGC does not hold keeps the
constellation its own page names. The input lists our pages: [{"id", "m", "name", "con"}] from src/data/deep-sky.ts.

Also writes src/data/deep-sky-places.json: each page's position, [right ascension, declination, magnitude], degrees (ICRS), 98 or 99 where none, for the
"tonight" times.

Writes src/data/deep-sky-sizes.json: how wide each looks, [long, short] in arcminutes, where OpenNGC holds it.

Writes src/data/constellation-contents.json: { "Orion": [{id, need}] }. First is the brightest object with a name of its
own (not only a Messier number), star clouds aside; then the rest, brightest first. "need" is what it takes to see it,
as our own page for it says (NEED, read from the pages' words), or failing that from its magnitude. A page whose own words name a
different constellation is printed, so that the two can be read against each other.
"""
import json, sys
from math import degrees
from pathlib import Path
from pyongc.ongc import Dso

# OpenNGC writes a constellation as its three letters (Serpens in its two halves, Se1 and Se2); the names are those of our map's list
NAMES = {c['id']: c['name'] for c in json.loads((Path(__file__).parents[2] / 'public/data/deep/constellations.json').read_text())}
NAMES.update(Se1='Serpens', Se2='Serpens')

# pages with no Messier number: the catalogue name that is the same object
OTHER = {'large-magellanic-cloud': 'ESO056-115', 'small-magellanic-cloud': 'NGC0292', 'helix-nebula': 'NGC7293',
         'pillars-of-creation': 'M16',
         # OpenNGC takes M102 to be M101 again; our page follows the usual reading, NGC 5866
         'messier-102': 'NGC5866'}
# the black hole is in no optical catalogue: its radio position (GRAVITY Collaboration; ICRS)
AT = {'sagittarius-a-star': (15 * (17 + 45 / 60 + 40.04 / 3600), -(29 + 0 / 60 + 28.1 / 3600))}

NEED = {
    'eye': 'andromeda-galaxy orion-nebula large-magellanic-cloud hercules-cluster messier-2 lagoon-nebula messier-22 messier-92 messier-44',
    'binoculars': 'omega-nebula messier-81 cigar-galaxy messier-3 messier-5 messier-15 southern-pinwheel messier-10 messier-12 messier-30 messier-62 wild-duck-cluster messier-28 messier-49 messier-54 messier-68 messier-69 messier-71 messier-75 messier-86 messier-88 messier-90 messier-95 messier-107 messier-79 messier-19',
    'telescope': 'crab-nebula whirlpool-galaxy dumbbell-nebula trifid-nebula messier-4 sunflower-galaxy messier-94 messier-100 messier-74 messier-66 messier-77 messier-9 messier-43 messier-53 messier-56 messier-59 messier-60 messier-65 messier-70 messier-72 messier-84 messier-85 messier-96 messier-105 messier-110 messier-87 pillars-of-creation',
    'radio': 'sagittarius-a-star',
}
SAID = {i: need for need, ids in NEED.items() for i in ids.split()}

pages = json.load(open(sys.argv[1]))
found, places, sizes = {}, {}, {}
for p in pages:
    if p['id'] in AT:
        (ra, dec), mag, con = AT[p['id']], 99.0, p['con']
    else:
        o = Dso(OTHER.get(p['id']) or f"M{p['m']}")
        ra, dec = (degrees(x) for x in o.rad_coords)
        b, v = (o.magnitudes[0], o.magnitudes[1])
        mag = v if v is not None else b if b is not None else 98.0
        con = NAMES[o.constellation]
        # arcminutes, longest and shortest; the Pillars are a detail of Messier 16, whose size is not theirs
        wide = [x for x in o.dimensions[:2] if x]
        if wide and p['id'] != 'pillars-of-creation':
            sizes[p['id']] = [round(float(x), 2) for x in wide]
    places[p['id']] = [round(float(ra), 3), round(float(dec), 3), mag]
    if con not in p['con']:
        print(f"{p['id']}: OpenNGC says {con}, the page says {p['con']}")
    need = SAID.get(p['id']) or ('eye' if mag <= 5 else 'binoculars' if mag <= 8 else 'telescope')
    named = not p['name'].startswith('Messier ') and 'Star Cloud' not in p['name'] and need != 'radio'
    found.setdefault(con, []).append((mag, p['id'], need, named))
    if mag >= 98: print(f"{p['id']}: no magnitude")

def order(v):
    v = sorted(v)
    lead = next((x for x in v if x[3]), v[0])
    return [{'id': x[1], 'need': x[2]} for x in [lead] + [x for x in v if x is not lead]]


out = {c: order(v) for c, v in sorted(found.items())}
json.dump(out, open('src/data/constellation-contents.json', 'w'), indent=1, ensure_ascii=False)
json.dump(places, open('src/data/deep-sky-places.json', 'w'), separators=(',', ':'))
json.dump(sizes, open('src/data/deep-sky-sizes.json', 'w'), separators=(',', ':'))
print(len(pages), 'pages in', len(out), 'constellations')
