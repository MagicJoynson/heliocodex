"""Writes src/data/craft-paths.json: the paths of the spacecraft on /spacecraft, from JPL Horizons.

Each path is the craft's position round the Sun, looked at from north of the plane of the Earth's orbit, at true scale.
Once a craft goes into orbit round a planet, the planet's own path is drawn, because the loops are too small to see.
Run: python3 scripts/build-craft-paths.py <folder to keep the downloads in>"""
import datetime as D, json, math, os, sys, time, urllib.parse, urllib.request

KEEP = sys.argv[1]
os.makedirs(KEEP, exist_ok=True)
TODAY = '2026-12-25'


def horizons(body, start, stop, step):
    """[(days from 2000-01-01, x, y, z)] in au, ecliptic of J2000, centred on the Sun"""
    f = os.path.join(KEEP, f'{body}_{start}_{stop}_{step.replace(" ", "")}.txt')
    if not os.path.exists(f):
        q = dict(format='text', COMMAND=f"'{body}'", OBJ_DATA="'NO'", MAKE_EPHEM="'YES'", EPHEM_TYPE="'VECTORS'", CENTER="'500@10'", START_TIME=f"'{start}'",
                 STOP_TIME=f"'{stop}'", STEP_SIZE=f"'{step}'", OUT_UNITS="'AU-D'", VEC_TABLE="'1'", CSV_FORMAT="'YES'", REF_PLANE="'ECLIPTIC'")
        text = urllib.request.urlopen('https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode(q), timeout=90).read().decode()
        assert '$$SOE' in text, text[-400:]
        open(f, 'w').write(text)
        time.sleep(1)
    text = open(f).read()
    rows = [r.split(',') for r in text[text.find('$$SOE') + 5:text.find('$$EOE')].strip().split('\n')]
    return [(float(r[0]) - 2451544.5, float(r[2]), float(r[3]), float(r[4])) for r in rows]


def day(s):
    return (D.date.fromisoformat(s) - D.date(2000, 1, 1)).days


# one turn of each planet round the Sun
YEAR = dict(mercury=('199', 88, '1 d'), venus=('299', 225, '2 d'), earth=('399', 366, '3 d'), mars=('499', 687, '6 d'), jupiter=('5', 4333, '30 d'),
            saturn=('6', 10760, '60 d'), uranus=('7', 30690, '180 d'), neptune=('8', 60190, '365 d'), pluto=('9', 90560, '365 d'))
ORBITS = {n: horizons(c, '1950-01-01', str(D.date(1950, 1, 1) + D.timedelta(days=d)), step) for n, (c, d, step) in YEAR.items()}


def place(path, date):
    t = day(date)
    for a, b in zip(path, path[1:]):
        if a[0] <= t <= b[0]:
            k = (t - a[0]) / (b[0] - a[0])
            return tuple(a[i] + (b[i] - a[i]) * k for i in (1, 2))
    return path[-1][1:3] if t > path[-1][0] else path[0][1:3]


def thin(p, tol):
    """leaves out points that lie within tol of the line between their neighbours (Douglas and Peucker)"""
    keep, todo = {0, len(p) - 1}, [(0, len(p) - 1)]
    while todo:
        a, b = todo.pop()
        (ax, ay), (bx, by) = p[a], p[b]
        length, far, at = math.hypot(bx - ax, by - ay), 0, None
        for k in range(a + 1, b):
            x, y = p[k]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length if length > 1e-9 else math.hypot(x - ax, y - ay)
            if d > far:
                far, at = d, k
        if far > tol:
            keep.add(at)
            todo += [(a, at), (at, b)]
    return [p[i] for i in sorted(keep)]


def line(p):
    return 'M' + 'L'.join(f'{round(x, 1):g} {round(y, 1):g}' for x, y in p)


def drawing(path, turn, size, box, orbits, stops, every, tol=.2):
    """box: the left edge, the top edge and the width in au, once the plan has been turned by `turn` degrees"""
    c, s, k = math.cos(math.radians(turn)), math.sin(math.radians(turn)), size[0] / box[2]
    at = lambda p: (((p[0] * c - p[1] * s) - box[0]) * k, (box[1] - (p[0] * s + p[1] * c)) * k)
    r1 = lambda p: [round(p[0], 1), round(p[1], 1)]
    years, y = [], 2000 + int(path[0][0] // 365.25) + 1
    while day(f'{y}-01-01') <= path[-1][0]:
        if y % every == 0:
            years.append(r1(at(place(path, f'{y}-01-01'))) + [y])
        y += 1
    return dict(w=size[0], h=size[1], path=line(thin([at(p[1:3]) for p in path], tol)), orbits=[line(thin([at(p[1:3]) for p in ORBITS[o]], .12)) + 'Z' for o in orbits],
                years=years, stops=[r1(at(place(path, d))) for d in stops], end=r1(at(path[-1][1:3])), sun=r1(at((0, 0))))


def then(path, planet, arrive, leave):
    return [p for p in path if p[0] < day(arrive)] + horizons(planet, arrive, leave, '20 d')


V1 = horizons('-31', '1977-09-06', TODAY, '5 d')
V2 = horizons('-32', '1977-08-21', TODAY, '5 d')
NH = horizons('-98', '2006-01-20', TODAY, '4 d')
GAL = then(horizons('-77', '1989-10-20', '2003-09-20', '2 d'), '5', '1995-12-08', '2003-09-21')
CAS = then(horizons('-82', '1997-10-16', '2017-09-14', '2 d'), '6', '2004-07-01', '2017-09-15')
JUNO = then(horizons('-61', '2011-08-06', TODAY, '2 d'), '5', '2016-07-05', TODAY)
PSP = horizons('-96', '2018-08-13', TODAY, '6 h')
IN, OUT = ['mercury', 'venus', 'earth', 'mars'], ['jupiter', 'saturn', 'uranus', 'neptune']

out = {
    'voyager-2': drawing(V2, 90, (1000, 640), (-15, 15, 50), IN + OUT, ['1977-08-21', '1979-07-09', '1981-08-26', '1986-01-24', '1989-08-25'], 1),
    'voyager-1': drawing(V1, 90, (1000, 560), (-15, 8, 50), IN + OUT[:3], ['1977-09-06', '1979-03-05', '1980-11-13'], 1),
    'galileo': drawing(GAL, 0, (1000, 1000), (-5.9, 5.9, 11.8), IN + OUT[:1], ['1989-10-20', '1990-02-10', '1990-12-08', '1992-12-08', '1995-12-08'], 1),
    'cassini-huygens': drawing(CAS, 0, (1000, 1350), (-12.2, 11, 23), IN + OUT[:2], ['1997-10-16', '1998-04-26', '1999-06-24', '1999-08-18', '2000-12-30', '2004-07-01'], 1),
    'cassini-inner': drawing([p for p in CAS if p[0] < day('1999-12-01')], 0, (500, 500), (-2, 2, 4), IN, ['1997-10-16', '1998-04-26', '1999-06-24', '1999-08-18'], 100),
    'new-horizons': drawing(NH, 90, (1000, 580), (-7.5, 16, 56), IN + OUT + ['pluto'], ['2006-01-20', '2007-02-28', '2015-07-14', '2019-01-01'], 1),
    'juno': drawing(JUNO, 0, (1000, 1000), (-5.9, 5.9, 11.8), IN + OUT[:1], ['2011-08-06', '2013-10-09', '2016-07-05'], 1),
    'parker-solar-probe': drawing(PSP, 0, (1000, 760), (-.62, .47, 1.75), IN[:3], ['2018-08-13'], 1, .6),
    'leaving': [drawing(p, 90, (1600, 860), (-16, 49, 172), OUT, [], 10) for p in (V1, V2, NH)],
    'leaving-tall': [drawing(p, 0, (900, 1530), (-50, 39, 110), OUT, [], 10) for p in (V1, V2, NH)],
    'now': {n: dict(au=round(math.hypot(*p[-1][1:]), 1), up=round(p[-1][3], 1)) for n, p in (('voyager-1', V1), ('voyager-2', V2), ('new-horizons', NH))},
    'on': TODAY,
}
open('src/data/craft-paths.json', 'w').write(json.dumps(out, separators=(',', ':')) + '\n')
print(len(json.dumps(out)) // 1024, 'KB', out['now'])
