#!/usr/bin/env python3
"""Writes public/data/deep/planet-systems.json from the planets spreadsheet: one row for each star with a confirmed planet
and a measured distance, as [name, x, y, z (parsecs from the Sun, the 3D view's axes), planets, 1 if remarkable].

    python3 scripts/exo-systems.py heliocodex-planets-beyond-the-solar-system.xlsx

The data is from the Extrasolar Planets Encyclopaedia (exoplanet.eu), CC BY 4.0. Needs openpyxl."""
import collections, json, math, pathlib, re, sys
import openpyxl

rows = list(openpyxl.load_workbook(sys.argv[1], read_only=True)['Confirmed planets'].iter_rows(values_only=True))
head = next(i for i, r in enumerate(rows) if r and r[0] == 'Planet')
systems = collections.defaultdict(list)
for r in rows[head + 1:]:
    d = dict(zip(rows[head], r))
    if d['Planet']:
        systems[d['Star'] or d['Planet']].append(d)

# the catalogue shortens Bayer names ("eps Eri"): they are written out here
GREEK = {'alf': 'Alpha', 'alpha': 'Alpha', 'bet': 'Beta', 'beta': 'Beta', 'gam': 'Gamma', 'gamma': 'Gamma', 'del': 'Delta', 'eps': 'Epsilon', 'zet': 'Zeta', 'eta': 'Eta', 'the': 'Theta', 'iot': 'Iota', 'kap': 'Kappa', 'kappa': 'Kappa', 'lam': 'Lambda', 'mu': 'Mu', 'nu': 'Nu', 'ksi': 'Xi', 'xi': 'Xi', 'omi': 'Omicron', 'pi': 'Pi', 'rho': 'Rho', 'sig': 'Sigma', 'tau': 'Tau', 'ups': 'Upsilon', 'phi': 'Phi', 'chi': 'Chi', 'psi': 'Psi', 'ome': 'Omega'}
OF = dict(p.split(':') for p in 'And:Andromedae Ant:Antliae Aps:Apodis Aql:Aquilae Aqr:Aquarii Ara:Arae Ari:Arietis Aur:Aurigae Boo:Boötis Cae:Caeli Cam:Camelopardalis Cap:Capricorni Car:Carinae Cas:Cassiopeiae Cen:Centauri Cep:Cephei Cet:Ceti Cha:Chamaeleontis Cir:Circini CMa:Canis_Majoris CMi:Canis_Minoris Cnc:Cancri Col:Columbae Com:Comae_Berenices CrA:Coronae_Australis CrB:Coronae_Borealis Crt:Crateris Cru:Crucis Crv:Corvi CVn:Canum_Venaticorum Cyg:Cygni Del:Delphini Dor:Doradus Dra:Draconis Equ:Equulei Eri:Eridani For:Fornacis Gem:Geminorum Gru:Gruis Her:Herculis Hor:Horologii Hya:Hydrae Hyi:Hydri Ind:Indi Lac:Lacertae Leo:Leonis Lep:Leporis Lib:Librae LMi:Leonis_Minoris Lup:Lupi Lyn:Lyncis Lyr:Lyrae Men:Mensae Mic:Microscopii Mon:Monocerotis Mus:Muscae Nor:Normae Oct:Octantis Oph:Ophiuchi Ori:Orionis Pav:Pavonis Peg:Pegasi Per:Persei Phe:Phoenicis Pic:Pictoris PsA:Piscis_Austrini Psc:Piscium Pup:Puppis Pyx:Pyxidis Ret:Reticuli Scl:Sculptoris Sco:Scorpii Sct:Scuti Ser:Serpentis Sex:Sextantis Sge:Sagittae Sgr:Sagittarii Tau:Tauri Tel:Telescopii TrA:Trianguli_Australis Tri:Trianguli Tuc:Tucanae UMa:Ursae_Majoris UMi:Ursae_Minoris Vel:Velorum Vir:Virginis Vol:Volantis Vul:Vulpeculae'.split())
OF['Umi'] = OF['UMi']


def written_out(name):
    m = re.match(r'^([A-Za-z]+)\.?\s?(\d?) ([A-Za-z]{3})(\b.*)$', name)
    if not m or m[1].lower() not in GREEK or m[3] not in OF:
        return name
    return GREEK[m[1].lower()] + m[2].translate(str.maketrans('123456789', '¹²³⁴⁵⁶⁷⁸⁹')) + ' ' + OF[m[3]].replace('_', ' ') + m[4]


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
    name = {'eps Eridani': 'Epsilon Eridani', 'Teegarden\'s': 'Teegarden\'s Star'}.get(name, name)
    name = written_out(name)
    out.append([name, *[round(v * pc, 2) for v in at], len(planets), int(any(p['Remarkable'] == 'Yes' for p in planets))])

# a system the 3D view can fly to has one place, the one in its own file with the source it cites (src/data/systems):
# its glint is put exactly there
for f in sorted((pathlib.Path(__file__).resolve().parent.parent / 'src/data/systems').glob('*.json')):
    s = json.loads(f.read_text())
    if s.get('rings'):
        continue
    a, d = math.radians(s['raDeg']), math.radians(s['decDeg'])
    x, y, z = math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d)
    at = (x, -y * math.sin(EPS) + z * math.cos(EPS), -(y * math.cos(EPS) + z * math.sin(EPS)))
    named = s.get('glint', s.get('catalogueName', s['name']))
    row = next((r for r in out if r[0] == named), None)
    if row is None:
        # the catalogue gives this star no distance (Kepler-16): its file cites one, so it gets its marker
        row = [named, 0, 0, 0, len(s['planets']), 1]
        out.append(row)
        left -= 1
    row[1:4] = [round(v * s['distancePc'], 6) for v in at]
out.sort(key=lambda s: s[1] ** 2 + s[2] ** 2 + s[3] ** 2)
path = pathlib.Path(__file__).resolve().parent.parent / 'public/data/deep/planet-systems.json'
path.write_text(json.dumps({'left': left, 'systems': out}, separators=(',', ':'), ensure_ascii=False) + '\n')
print(len(out), 'systems,', left, 'without a distance')
