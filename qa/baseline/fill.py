"""Screen fill: share of 16 px blocks on each screenshot that hold visible detail
(luminance range in the block above THRESH). Usage: fill.py <out-dir>/<width> -> writes fill.json"""
import sys, json, glob, os, re
import numpy as np
from PIL import Image
THRESH = 32
d = sys.argv[1]
res = {}
for f in sorted(glob.glob(os.path.join(d, '*-[0-9][0-9].png'))):
    name = re.sub(r'-\d\d\.png$', '', os.path.basename(f))
    g = np.asarray(Image.open(f).convert('L'), dtype=np.int16)
    h, w = (g.shape[0] // 16) * 16, (g.shape[1] // 16) * 16
    b = g[:h, :w].reshape(h // 16, 16, w // 16, 16)
    rng = b.max(axis=(1, 3)) - b.min(axis=(1, 3))
    res.setdefault(name, []).append(round(float((rng > THRESH).mean()), 4))
out = {k: {'screens': len(v), 'median': round(float(np.median(v)), 3), 'under_quarter': round(float(np.mean([x < .25 for x in v])), 3)} for k, v in res.items()}
json.dump(out, open(os.path.join(d, 'fill.json'), 'w'), indent=1)
print(len(out), 'templates')
