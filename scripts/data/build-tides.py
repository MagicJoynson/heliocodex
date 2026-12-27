#!/usr/bin/env python3
"""One month of the sea at Eastport, Maine, for the first thing on the Tides lesson.

Water levels: NOAA Center for Operational Oceanographic Products and Services, station 8410140, verified hourly heights
and high and low waters (US government data, public domain). The Moon's and Sun's places come from the low precision
formulae of the Astronomical Almanac (good to a fraction of a degree, so a transit to within a few minutes).
Run: python3 scripts/data/build-tides.py
"""
import json, math, urllib.request, datetime as dt, pathlib

STATION, LAT, LON, OFFSET = '8410140', 44.9046, -66.9829, -4   # Maine keeps summer time all of September: UTC-4
START = dt.datetime(2025, 9, 1, 4)               # midnight in Maine, as UTC
HOURS = 30 * 24
OUT = pathlib.Path(__file__).resolve().parents[2] / 'src/data/tides-eastport.json'

def get(product, begin='20250831', end=None):
    end = end or ('20250930' if product == 'water_level' else '20251002')   # six-minute readings come at most 31 days at a time
    url = ('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=' + STATION + '&product=' + product +
           '&begin_date=' + begin + '&end_date=' + end + '&datum=MLLW&time_zone=gmt&units=metric&format=json&application=heliocodex')
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)['data']

def hour(t):
    return (dt.datetime.strptime(t, '%Y-%m-%d %H:%M') - START).total_seconds() / 3600

s = lambda a: math.sin(math.radians(a))
c = lambda a: math.cos(math.radians(a))

def sky(h):
    """The Moon's right ascension, its ecliptic longitude less the Sun's, and sidereal time, h hours after START."""
    d = (START - dt.datetime(2000, 1, 1, 12)).total_seconds() / 86400 + h / 24
    T = d / 36525
    lam = (218.32 + 481267.881 * T + 6.29 * s(135.0 + 477198.87 * T) - 1.27 * s(259.3 - 413335.36 * T) + 0.66 * s(235.7 + 890534.22 * T)
           + 0.21 * s(269.9 + 954397.74 * T) - 0.19 * s(357.5 + 35999.05 * T) - 0.11 * s(186.5 + 966404.03 * T))
    beta = (5.13 * s(93.3 + 483202.02 * T) + 0.28 * s(228.2 + 960400.89 * T) - 0.28 * s(318.3 + 6003.15 * T) - 0.17 * s(217.6 - 407332.21 * T))
    sun = 280.46 + 36000.771 * T + 1.915 * s(357.53 + 35999.05 * T) + 0.02 * s(715.05 + 71998.1 * T)
    eps = 23.4393 - 0.013 * T
    ra = math.degrees(math.atan2(s(lam) * c(eps) - math.tan(math.radians(beta)) * s(eps), c(lam)))
    dec = math.degrees(math.asin(math.sin(math.radians(beta)) * c(eps) + math.cos(math.radians(beta)) * s(eps) * s(lam)))
    sun_ra = math.degrees(math.atan2(s(sun) * c(eps), c(sun)))
    sun_dec = math.degrees(math.asin(s(eps) * s(sun)))
    return ra % 360, (lam - sun) % 360, (280.46061837 + 360.98564736629 * d) % 360, dec, sun_ra % 360, sun_dec

def distance(h):
    """The Moon's distance in km, from its parallax."""
    T = ((START - dt.datetime(2000, 1, 1, 12)).total_seconds() / 86400 + h / 24) / 36525
    pi = 0.9508 + 0.0518 * c(135.0 + 477198.87 * T) + 0.0095 * c(259.3 - 413335.36 * T) + 0.0078 * c(235.7 + 890534.22 * T) + 0.0028 * c(269.9 + 954397.74 * T)
    return 6378.14 / s(pi)

def crossings(value):
    """The hours at which an angle that only grows passes zero."""
    out, step = [], 0.25
    h, last = -48.0, value(-48.0)
    while h < HOURS + 48:
        h += step
        now = value(h)
        if last > 300 and now < 60:
            out.append(h - step + step * (360 - last) / (360 - last + now))
        last = now
    return out

def hour_angle(h):
    ra, _, gmst = sky(h)[:3]
    return (gmst + LON - ra) % 360

# the sea every six minutes, from a day before the month to half a day after it
FIRST, LAST = -24, HOURS + 12
six = {round(hour(x['t']) * 10): float(x['v']) for x in get('water_level') + get('water_level', '20251001', '20251002') if x['v']}
cm = [round(six[i] * 100) for i in range(FIRST * 10, LAST * 10 + 1)]   # centimetres above mean lower low water
turns = [{'h': round(hour(x['t']), 2), 'cm': round(float(x['v']) * 100), 'high': x['ty'].strip().startswith('H')}
         for x in get('high_low') if -24 <= hour(x['t']) <= HOURS + 24]
transits = [round(h, 2) for h in crossings(hour_angle)]
phases = []
for quarter, name in enumerate(['New Moon', 'First quarter', 'Full Moon', 'Last quarter']):
    phases += [{'h': round(h, 1), 'name': name} for h in crossings(lambda h: (sky(h)[1] - 90 * quarter) % 360) if 0 <= h < HOURS]
phases.sort(key=lambda p: p['h'])

# where the Moon stands in Eastport's sky, every half hour: [height above the horizon, compass bearing], whole degrees
def place(h):
    ra, _, gmst, dec = sky(h)[:4]
    H = math.radians(gmst + LON - ra)
    d, f = math.radians(dec), math.radians(LAT)
    alt = math.asin(math.sin(f) * math.sin(d) + math.cos(f) * math.cos(d) * math.cos(H))
    az = math.degrees(math.atan2(-math.cos(d) * math.sin(H), math.sin(d) * math.cos(f) - math.cos(d) * math.cos(H) * math.sin(f)))
    return [round(math.degrees(alt)), round(az % 360)]
moon = [place(i / 2) for i in range(FIRST * 2, LAST * 2 + 1)]

def sun_height(h):
    _, _, gmst, _, ra, dec = sky(h)
    H, d, f = math.radians(gmst + LON - ra), math.radians(dec), math.radians(LAT)
    return round(math.degrees(math.asin(math.sin(f) * math.sin(d) + math.cos(f) * math.cos(d) * math.cos(H))))
sun = [sun_height(i / 2) for i in range(FIRST * 2, LAST * 2 + 1)]

# how far away the Moon was at its nearest and furthest that month
km = [(distance(h), h) for h in range(HOURS)]
near, far = min(km), max(km)

waits = []
for t in turns:
    if t['high'] and 0 <= t['h'] < HOURS:
        under = [(a + b) / 2 for a, b in zip(transits, transits[1:])]
        waits.append(t['h'] - max(x for x in transits + under if x <= t['h']))
OUT.write_text(json.dumps({'station': STATION, 'start': '2025-09-01T00:00', 'first': FIRST, 'cm': cm, 'turns': turns,
                           'transits': transits, 'phases': phases, 'moon': moon, 'sun': sun}, separators=(',', ':')) + '\n')
print('mean wait %.2f h' % (sum(waits) / len(waits)))
print('nearest %d km on day %.1f, furthest %d km on day %.1f' % (near[0], near[1] / 24 + 1, far[0], far[1] / 24 + 1))
