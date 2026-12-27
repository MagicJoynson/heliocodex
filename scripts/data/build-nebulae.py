#!/usr/bin/env python3
"""Makes the pictures of the Ring and Crab nebulae for the 3D view, from the Hubble photographs the site already holds
(ESA/Hubble, CC BY 4.0, see /sources): the middle square, smaller, with the edge of the frame faded away.

Run from the repository root: python3 scripts/data/build-nebulae.py
"""
import os
from PIL import Image
import numpy as np

for name, src, side in (('ring', 'public/img/open/ring-nebula.webp', 1536), ('crab', 'public/img/open/crab-nebula.webp', 1536)):
    im = Image.open(src).convert('RGB')
    left = (im.width - im.height) // 2
    im = im.crop((left, 0, left + im.height, im.height)).resize((side, side), Image.LANCZOS)
    x, y = np.meshgrid((np.arange(side) + 0.5) / side * 2 - 1, (np.arange(side) + 0.5) / side * 2 - 1)
    t = np.clip((np.hypot(x, y) - 0.82) / (1.0 - 0.82), 0, 1)
    edge = (1 - t * t * (3 - 2 * t))[..., None]
    out = f'public/textures/nebula-{name}.webp'
    Image.fromarray((np.asarray(im, np.float32) * edge).round().astype(np.uint8)).save(out, quality=84, method=6)
    print(out, os.path.getsize(out))
