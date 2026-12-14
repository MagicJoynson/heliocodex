"""Makes the small round pictures for the Messier list on /deep-sky: public/img/thumbs/ds/<id>.jpg, 128 px square, cut from the
middle of each object's own photograph (the corners of mosaics are often black or ragged). Run: python3 scripts/deep-sky-thumbs.py"""
import re, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'src/data/deep-sky.ts').read_text()
out = root / 'public/img/thumbs/ds'
out.mkdir(parents=True, exist_ok=True)
# a few photographs have a black corner or a small inset box: cut these from a tighter, shifted square (centre x, centre y, share of the short side)
CUT = {'messier-60': (0.5, 0.42, 0.36), 'messier-65': (0.56, 0.62, 0.4)}
n = 0
for m in re.finditer(r"id: '([^']+)',\n\s+name: '(Messier \d+)'", src):
    ph = re.search(r"src: '(/img/learn/[^']+)'", src[m.end():])
    im = Image.open(root / 'public' / ph.group(1).lstrip('/')).convert('RGB')
    w, h = im.size
    cx, cy, k = CUT.get(m.group(1), (0.5, 0.5, 0.55))
    side = round(min(w, h) * k)
    x, y = round(w * cx - side / 2), round(h * cy - side / 2)
    im.crop((x, y, x + side, y + side)).resize((128, 128), Image.LANCZOS).save(out / f'{m.group(1)}.jpg', quality=82, optimize=True)
    n += 1
print(n, 'thumbnails')
