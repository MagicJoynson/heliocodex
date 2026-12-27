#!/usr/bin/env python3
"""Makes the pictures of the Ring and Crab nebulae for the 3D view, from the Hubble photographs the site already holds
(ESA/Hubble, CC BY 4.0, see /sources): the middle square, smaller, with the edge of the frame faded away.

Run from the repository root: python3 scripts/data/build-nebulae.py
"""
import os
from PIL import Image
import numpy as np

# the Ring's picture is wider than it is high and black round the nebula, so its middle square is taken. The Crab fills
# its frame, so the whole square frame is taken: only its very edge fades, outside the nebula
for name, src, side in (('ring', 'public/img/open/ring-nebula.webp', 1536), ('crab', 'public/img/learn/crab-nebula-hubble.jpg', 1100)):
    im = Image.open(src).convert('RGB')
    left = (im.width - im.height) // 2
    im = im.crop((left, 0, left + im.height, im.height)).resize((side, side), Image.LANCZOS)
    a = (np.arange(side) + 0.5) / side
    t = np.clip(np.minimum(a, 1 - a) / 0.035, 0, 1)
    fade = t * t * (3 - 2 * t)
    out = f'public/textures/nebula-{name}.webp'
    Image.fromarray((np.asarray(im, np.float32) * (fade[:, None] * fade[None, :])[..., None]).round().astype(np.uint8)).save(out, quality=84, method=6)
    print(out, os.path.getsize(out))
