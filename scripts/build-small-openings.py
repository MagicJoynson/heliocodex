#!/usr/bin/env python3
"""The opening pictures of worlds whose only photograph is small: the photograph stands on black at close to its own size, never stretched to fill the window.
Reads the photographs already in public/img/learn and writes <id>.webp and <id>-tall.webp in public/img/open. Run from the repository: python3 scripts/build-small-openings.py"""
from PIL import Image, ImageChops, ImageDraw, ImageFilter

# id: (photograph, the part of it to use, height of the wide picture, side of the phone picture, how far its edges fade into the black)
JOBS = {
    'borrelly': ('borrelly-deep-space-1-2001', (0, 0, 500, 500), 640, 500, 60),
    'hartley-2': ('comet-hartley-2-epoxi-2010', (0, 0, 509, 444), 560, 460, 0),
    'hygiea': ('hygiea-sphere-eso-2019', (240, 24, 1040, 824), 900, 760, 60),
    'gaspra': ('gaspra-galileo-1991', (0, 0, 1024, 1024), 960, 900, 0),
    'makemake': ('makemake-hubble-2015', (0, 0, 1280, 1280), 1100, 1000, 120),
    'mathilde': ('mathilde-near-1997', (0, 0, 640, 398), 640, 640, 0),
    'oberon': ('oberon-voyager2-1986', (40, 50, 420, 440), 500, 400, 0),
    'pallas': ('pallas-sphere-eso-2020', (0, 0, 1280, 638), 980, 1280, 0),
    'titania': ('titania-voyager2-1986', (0, 0, 784, 560), 620, 560, 0),
    'umbriel': ('umbriel-voyager2-1986', (0, 0, 290, 270), 440, 320, 0),
    'wild-2': ('wild-2-stardust-2004', (0, 0, 390, 352), 500, 370, 0),
}
GREY = {'wild-2': 52, 'titania': 8}  # the level of the even grey behind these two
WIDE = 1.3  # width over height, as the other whole worlds on black


def faded(im, edge):
    if not edge:
        return im
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rectangle((edge, edge, im.width - edge, im.height - edge), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(edge / 2.2))
    return ImageChops.multiply(im, Image.merge('RGB', [mask] * 3))


def black(im, level):
    """Takes the even grey behind a comet down to black, and everything else with it by the same amount."""
    return im.point(lambda v: max(0, round((v - level) * 255 / (255 - level))))


def stand(im, w, h):
    out = Image.new('RGB', (w, h))
    out.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return out


for name, (src, box, high, side, edge) in JOBS.items():
    im = faded(Image.open(f'public/img/learn/{src}.jpg').convert('RGB').crop(box), edge)
    if name in GREY:
        im = black(im, GREY[name])
    wide = stand(im, round(high * WIDE), high)
    tall = stand(im, side, round(side * .9))
    wide.save(f'public/img/open/{name}.webp', quality=90, method=6)
    tall.save(f'public/img/open/{name}-tall.webp', quality=88, method=6)
    print(f'{name}: width: {wide.width}, height: {wide.height}, tallWidth: {tall.width}, tallHeight: {tall.height}')

# the ground of Dimorphos fills its picture, so nothing is added round it
ground = Image.open('public/img/learn/dimorphos-dart-2-seconds.jpg').convert('RGB')
ground.crop((0, 180, 1100, 920)).save('public/img/open/didymos.webp', quality=82, method=6)
ground.save('public/img/open/didymos-tall.webp', quality=80, method=6)
