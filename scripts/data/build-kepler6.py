# Twenty days of the light of the star Kepler-6, for the opening of "Planets round other stars".
# Needs kplr010874614-2009166043257_llc.fits from NASA's archive MAST (archive.stsci.edu/missions/kepler/lightcurves/0108/010874614/),
# whose data are CC0.   python3 scripts/data/build-kepler6.py THAT_FILE
import numpy as np, sys, os, json
b = open(sys.argv[1], 'rb').read()
def header(pos):
    h = {}
    while True:
        block = b[pos:pos + 2880]; pos += 2880
        for i in range(0, 2880, 80):
            card = block[i:i + 80].decode('ascii'); key = card[:8].strip()
            if key == 'END': return h, pos
            if card[8:10] == '= ': h[key] = card[10:].split('/')[0].strip().strip("'").strip()
_, pos = header(0)
h, pos = header(pos)
kinds = {'D': '>f8', 'E': '>f4', 'J': '>i4', 'K': '>i8', 'I': '>i2', 'B': 'u1'}
row = np.dtype([(h[f'TTYPE{i}'], kinds[h[f'TFORM{i}'].lstrip('1')]) for i in range(1, int(h['TFIELDS']) + 1)])
a = np.frombuffer(b, dtype=row, count=int(h['NAXIS2']), offset=pos)
t, f = a['TIME'].astype(float), a['PDCSAP_FLUX'].astype(float)
ok = np.isfinite(t) & np.isfinite(f) & (a['SAP_QUALITY'] == 0)
t, f = t[ok], f[ok] / np.median(f[ok])
start, days = 132.6, 20.0
keep = (t >= start) & (t <= start + days)
t, f = t[keep] - start, f[keep]
low = t[f < 0.995]
dips = [float(g.mean()) for g in np.split(low, np.where(np.diff(low) > 0.5)[0] + 1)]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'kepler6.json')
json.dump({'days': days, 'dips': [round(d, 2) for d in dips], 'points': [[round(float(x), 3), round(float(y), 5)] for x, y in zip(t, f)]}, open(out, 'w'), separators=(',', ':'))
print(len(t), dips, np.diff(dips).mean(), float(1 - np.median(f[f < 0.992])), f.min(), f.max())
