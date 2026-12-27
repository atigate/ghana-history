# python tools/small-photos.py  ->  makes 500px phone versions in photos/small/ (needs Pillow)
import glob, os
from PIL import Image, ImageOps
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('photos/small', exist_ok=True)
n = 0
for f in glob.glob('photos/*.*'):
    out = 'photos/small/' + os.path.basename(f)
    if os.path.exists(out): continue
    im = ImageOps.exif_transpose(Image.open(f)); fmt = Image.open(f).format; im.thumbnail((500, 5000))
    im.save(out, fmt, **({'quality': 80, 'optimize': True, 'progressive': True} if fmt == 'JPEG' else {'optimize': True} if fmt == 'PNG' else {})); n += 1
print(n, 'small versions made')
