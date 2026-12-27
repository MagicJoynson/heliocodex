#!/usr/bin/env python3
"""The first gravitational wave, from the detectors' own data, for the drawing on /history.

Reads the two 32-second files that the Gravitational Wave Open Science Center publishes for GW150914 (4,096 readings a
second, CC BY 4.0) and writes src/data/gw150914.json.

    python3 scripts/build-gw150914.py <folder holding the two .txt.gz files>
    https://gwosc.org/eventapi/html/GWTC-1-confident/GW150914/v3/

Treated as the discovery paper treats its first figure (Abbott and others 2016, PRL 116, 061102): only 35 to 350 waves
a second are kept, the detectors' own steady hums are taken out, and Hanford is moved 6.9 thousandths of a second
earlier and turned over, because the wave reached it later and it is laid out the other way round.
"""
import gzip, json, sys
from pathlib import Path
import numpy as np

RATE, START, EVENT, DELAY = 4096, 1126259447, 1126259462, 0.0069
SPAN = (0.26, 0.46)   # seconds after the event's whole second, 09:50:45 UTC on 14 September 2015


def load(path):
    with gzip.open(path, 'rt') as f:
        return np.array([float(line) for line in f if line[0] != '#'])


def spectrum(x, n=4 * RATE):
    """Typical strength at each frequency: the median over four-second pieces, so the event itself does not count."""
    w = np.hanning(n)
    parts = [np.abs(np.fft.rfft(w * (x[i:i + n] - x[i:i + n].mean()))) for i in range(0, len(x) - n + 1, n // 2)]
    return np.fft.rfftfreq(n, 1 / RATE), np.median(parts, axis=0)


def clean(x):
    f, s = spectrum(x)
    k = 32
    near = np.array([np.median(s[max(0, i - k):i + k + 1]) for i in range(len(s))])
    keep = np.where(s > 2.2 * near, near / s, 1.0)          # a hum stands far above its neighbours
    for _ in range(2):
        keep = np.minimum(keep, np.minimum(np.roll(keep, 1), np.roll(keep, -1)))
    freq = np.fft.rfftfreq(len(x), 1 / RATE)
    n = RATE // 2
    edge = np.ones(len(x)); ramp = .5 * (1 - np.cos(np.pi * np.arange(n) / n)); edge[:n] = ramp; edge[-n:] = ramp[::-1]
    band = 1 / (1 + (35 / np.maximum(freq, 1e-6)) ** 16) / (1 + (freq / 350) ** 16)
    return np.fft.irfft(np.fft.rfft((x - x.mean()) * edge) * band * np.interp(freq, f, keep ** 2), len(x)) * 1e21


def clear(x):
    """For the lesson, where the rise has to be seen and heard: each pitch is weighed against the detector's usual
    noise at that pitch, and only 35 to 250 a second are kept, the sweep the discovery paper reports."""
    f, s = spectrum(x)
    freq = np.fft.rfftfreq(len(x), 1 / RATE)
    n = RATE // 2
    edge = np.ones(len(x)); ramp = .5 * (1 - np.cos(np.pi * np.arange(n) / n)); edge[:n] = ramp; edge[-n:] = ramp[::-1]
    band = 1 / (1 + (35 / np.maximum(freq, 1e-6)) ** 16) / (1 + (freq / 250) ** 16)
    return np.fft.irfft(np.fft.rfft((x - x.mean()) * edge) * band / np.interp(freq, f, s), len(x))


folder = Path(sys.argv[1])
raw = [load(folder / f'{d}_GWOSC_4KHZ_R1-{START}-32.txt.gz') for d in ('H-H1', 'L-L1')]
hanford, livingston = (clean(x) for x in raw)
h_clear, l_clear = (clear(x) for x in raw)
t = START - EVENT + np.arange(len(hanford)) / RATE
at = np.arange(SPAN[0], SPAN[1], 1 / 2048)
out = {
    'from': SPAN[0], 'step': 1 / 2048, 'unit': 'parts in 10^21',
    'livingston': [round(v, 3) for v in np.interp(at, t, livingston).tolist()],
    'hanford': [round(-v, 3) for v in np.interp(at + DELAY, t, hanford).tolist()],
}
top = max(np.abs(np.interp(at, t, x)).max() for x in (l_clear, h_clear))
out['clear'] = {
    'livingston': [round(v, 3) for v in (np.interp(at, t, l_clear) / top).tolist()],
    'hanford': [round(v, 3) for v in (-np.interp(at + DELAY, t, h_clear) / top).tolist()],
}
Path('src/data/gw150914.json').write_text(json.dumps(out, separators=(',', ':')) + '\n')
print(len(at), 'readings each; largest', max(map(abs, out['livingston'])), max(map(abs, out['hanford'])), 'agreement', round(float(np.corrcoef(out['livingston'], out['hanford'])[0, 1]), 2))
