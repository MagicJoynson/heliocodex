"""Draw public/img/learn/charts/two-clusters.svg: colour against true brightness for the stars of the Pleiades
and the Hyades, over the stars within 25 parsecs, all from HYG (v4.4, D. Nash, CC BY-SA 4.0).

  python3 -I scripts/data/build-hr-clusters.py <folder with hyg_v44.csv.gz>

Members are our own selection by place in the sky, motion and distance. The Pleiades are all put at 444 light
years, as everywhere on the site; each Hyades star keeps its own distance, because that cluster is near enough
for its depth to matter.
"""
import csv, gzip, math, os, sys

if len(sys.argv) != 2:
    sys.exit(__doc__)
rows = list(csv.DictReader(gzip.open(os.path.join(sys.argv[1], 'hyg_v44.csv.gz'), 'rt')))
stars = [r for r in rows if r['ci'] and r['mag'] and r['id'] != '0' and float(r['dist']) < 100000]

def members(ra0, dec0, radius, pmra, pmdec, tol, near, far):
    out = []
    for r in stars:
        ra, dec, d = math.radians(float(r['ra']) * 15), math.radians(float(r['dec'])), float(r['dist'])
        if not r['hip'] or not near <= d <= far:
            continue
        c = math.sin(dec) * math.sin(math.radians(dec0)) + math.cos(dec) * math.cos(math.radians(dec0)) * math.cos(ra - math.radians(ra0))
        if math.degrees(math.acos(min(1, c))) <= radius and math.hypot(float(r['pmra']) - pmra, float(r['pmdec']) - pmdec) <= tol:
            out.append(r)
    return out

pleiades = members(56.75, 24.12, 4, 20, -45, 8, 100, 170)
hyades = members(66.75, 15.87, 10, 105, -30, 30, 35, 60)
nearby = [r for r in stars if float(r['dist']) <= 25]
PLEIADES_PC = 444 / 3.26156

INK, MUTE, AMB, BLUE, BG = '#ece7dc', '#a9a396', '#ffb347', '#8fb4ff', '#07080c'
X0, X1, Y0, Y1 = 150, 775, 130, 830
BV0, BV1, M0, M1 = -0.25, 1.75, -3.5, 12.5
X = lambda bv: X0 + (bv - BV0) / (BV1 - BV0) * (X1 - X0)
Y = lambda m: Y0 + (m - M0) / (M1 - M0) * (Y1 - Y0)
inside = lambda bv, m: BV0 <= bv <= BV1 and M0 <= m <= M1
o = []

def text(x, y, s, fill=INK, anchor='start'):
    o.append(f'<text x="{x:.0f}" y="{y:.0f}" fill="{fill}" text-anchor="{anchor}">{s}</text>')

def two(x, y, a, b, fill=INK):
    o.append(f'<text fill="{fill}"><tspan x="{x}" y="{y}">{a}</tspan><tspan x="{x}" dy="1.25em">{b}</tspan></text>')

def dot(bv, m, r, fill, extra=''):
    if inside(bv, m):
        o.append(f'<circle cx="{X(bv):.1f}" cy="{Y(m):.1f}" r="{r}" fill="{fill}"{extra}/>')

two(20, 45, 'Visible light each star gives', 'out, with the Sun as 1')
for m, label in [(-2.67, '1,000'), (-0.17, '100'), (2.33, '10'), (4.83, '1'), (7.33, '0.1'), (9.83, '0.01')]:
    o.append(f'<line x1="{X0}" y1="{Y(m):.1f}" x2="{X1}" y2="{Y(m):.1f}" stroke="{INK}" stroke-opacity=".13" stroke-width="2"/>')
    text(X0 - 14, Y(m) + 11, label, MUTE, 'end')
o.append(f'<path d="M{X0} {Y0}V{Y1}H{X1}" fill="none" stroke="{INK}" stroke-opacity=".4" stroke-width="2"/>')
for r in nearby:
    dot(float(r['ci']), float(r['absmag']), 2.5, INK, ' opacity=".28"')
for r in hyades:
    dot(float(r['ci']), float(r['absmag']), 5.5, BLUE)
for r in pleiades:
    dot(float(r['ci']), float(r['mag']) - 5 * math.log10(PLEIADES_PC / 10), 6.5, AMB)
text(X(1.0) + 40, Y(0.3) + 8, 'red giants')
o.append(f'<circle cx="{X(0.656):.1f}" cy="{Y(4.85):.1f}" r="12" fill="none" stroke="{INK}" stroke-width="3"/>')
o.append(f'<line x1="{X(0.656) - 10:.1f}" y1="{Y(4.85) + 10:.1f}" x2="{X(0.656) - 62:.1f}" y2="{Y(4.85) + 58:.1f}" stroke="{INK}" stroke-width="2"/>')
text(X(0.656) - 68, Y(4.85) + 80, 'Sun', INK, 'end')
text(X0, Y1 + 45, '← hotter, bluer', MUTE)
text(X1, Y1 + 45, 'cooler, redder →', MUTE, 'end')
y = Y1 + 115
o.append(f'<circle cx="40" cy="{y - 10}" r="9" fill="{AMB}"/>')
text(70, y, 'The Pleiades')
o.append(f'<circle cx="330" cy="{y - 10}" r="8" fill="{BLUE}"/>')
text(360, y, 'The Hyades')
o.append(f'<circle cx="40" cy="{y + 45}" r="4" fill="{INK}" opacity=".5"/>')
text(70, y + 55, 'Stars within 82 light years')
H = y + 85
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 {H}" font-family="Georgia, serif" font-size="32">'
       f'<rect width="800" height="{H}" fill="{BG}"/>' + ''.join(o) + '</svg>\n')
open('public/img/learn/charts/two-clusters.svg', 'w', encoding='utf-8').write(svg)
print(len(pleiades), 'Pleiades,', len(hyades), 'Hyades,', len(nearby), 'nearby; height', H, 'bytes', len(svg))
