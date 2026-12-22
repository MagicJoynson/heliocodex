"""How crowded the space round each survey galaxy is, for the 3D view of the cosmic web.

Reads public/data/deep/sdss.bin (made by build-deep.py: x, y, z in parsecs and absolute magnitude, one row per
galaxy) and writes public/data/deep/sdss-crowd.bin: one byte per galaxy, in the same order.

The byte is a ratio times 32, capped at 255: the number of survey galaxies within a few million parsecs of this one,
over the average for galaxies as far from us as it is. The survey catches fewer galaxies further out, so without that
average the far ones would all count as lonely. Nothing is added or moved: the 3D view only uses it to draw
galaxies in clusters and threads brighter than ones on their own.

    python3 scripts/data/build-sdss-crowd.py
"""
from collections import defaultdict
from pathlib import Path

import numpy as np

DEEP = Path(__file__).resolve().parents[2] / 'public' / 'data' / 'deep'
CELL = 8e6  # pc: neighbours are looked for this far out
SIGMA = 3.2e6  # pc: and count for less the further off they are
ALIKE = 1500  # galaxies either side, in order of distance from us, that make the average

pos = np.fromfile(DEEP / 'sdss.bin', '<f4').reshape(-1, 4)[:, :3].astype(float)

cells = defaultdict(list)
for i, k in enumerate(map(tuple, np.floor(pos / CELL).astype(int))):
    cells[k].append(i)
cells = {k: np.array(v) for k, v in cells.items()}

near = np.zeros(len(pos))
for (a, b, c), here in cells.items():
    around = [cells[k] for k in ((a + i, b + j, c + l) for i in (-1, 0, 1) for j in (-1, 0, 1) for l in (-1, 0, 1)) if k in cells]
    d2 = ((pos[here][:, None] - pos[np.concatenate(around)][None]) ** 2).sum(2)
    near[here] = np.exp(-d2 / (2 * SIGMA ** 2)).sum(1) - 1  # less itself

order = np.argsort(np.linalg.norm(pos, axis=1))
total = np.concatenate([[0], np.cumsum(near[order])])
at = np.arange(len(pos))
lo, hi = np.clip(at - ALIKE, 0, None), np.clip(at + ALIKE, None, len(pos))
usual = np.empty(len(pos))
usual[order] = (total[hi] - total[lo]) / (hi - lo)

crowd = (near + 0.05) / (usual + 0.05)
np.clip(np.round(crowd * 32), 0, 255).astype(np.uint8).tofile(DEEP / 'sdss-crowd.bin')
print(f'{len(pos)} galaxies; ratio at the 10th, 50th, 90th and 99th percentiles:', np.percentile(crowd, [10, 50, 90, 99]).round(2))
