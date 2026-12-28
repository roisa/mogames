#!/usr/bin/env python3
"""Puts the captures from tools/store-shots/_out into store/ for the App Store kit:
store/screens/{iphone-6.9,iphone-6.3,ipad-13,iphone-duo,iphone-duo-small}/{en,id}/NN-name.jpg (captioned), store/raw/{iphone-6.9,ipad-13,iphone-duo}/{en,id}/name.jpg
(plain) and store/thumbs/... (webp, 480 px high). Old pictures in those folders are removed first."""
import pathlib, shutil
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parents[1]; out = here / '_out'; store = root / 'store'
def save(src, dst, size=None):
    im = Image.open(src).convert('RGB')
    if size: im = im.resize(size, Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True); im.save(dst, 'JPEG', quality=90, optimize=True, progressive=True)
    t = store / 'thumbs' / dst.relative_to(store).with_suffix('.webp'); t.parent.mkdir(parents=True, exist_ok=True)
    th = im.copy(); th.thumbnail((10000, 480), Image.LANCZOS); th.save(t, 'WEBP', quality=82)
for d in ['screens/iphone-6.9', 'screens/iphone-6.3', 'screens/ipad-13', 'screens/iphone-duo', 'screens/iphone-duo-small', 'raw/iphone-6.9', 'raw/ipad-13', 'raw/iphone-duo']:
    for base in [store / d, store / 'thumbs' / d]:
        if base.exists(): shutil.rmtree(base)
for lang in ['en', 'id']:
    for f in sorted((out / 'cap/iphone' / lang).glob('*.png')):
        save(f, store / 'screens/iphone-6.9' / lang / (f.stem + '.jpg'))
        save(f, store / 'screens/iphone-6.3' / lang / (f.stem + '.jpg'), (1206, 2622))
    for f in sorted((out / 'cap/ipad' / lang).glob('*.png')):
        save(f, store / 'screens/ipad-13' / lang / (f.stem + '.jpg'))
    # iPhone Duo: 2007 x 2853 and 1398 x 2034 (composed separately, the shapes differ a little)
    for dev, name in [('duo', 'iphone-duo'), ('duo2', 'iphone-duo-small')]:
        for f in sorted((out / 'cap' / dev / lang).glob('*.png')):
            save(f, store / 'screens' / name / lang / (f.stem + '.jpg'))
    for dev, name in [('iphone', 'iphone-6.9'), ('ipad', 'ipad-13'), ('duo', 'iphone-duo')]:
        for f in sorted((out / 'raw' / dev / lang).glob('*.png')):
            save(f, store / 'raw' / name / lang / (f.stem + '.jpg'))
print('done')
