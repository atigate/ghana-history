# python tools/get-photos.py  ->  saves every photo the built site uses into photos/
# Run after "node build.mjs": it saves only photos the site still loads from Wikimedia.
# Then run tools/small-photos.py and build again.
import glob, hashlib, html, json, os, re, sys, time, urllib.request, urllib.error
from urllib.parse import unquote
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
index = 'data/photos.json'
have = json.load(open(index, encoding='utf-8')) if os.path.exists(index) else {}
urls = set()
for f in glob.glob('dist/**/*.html', recursive=True):
    urls |= {html.unescape(u) for u in re.findall(r'<img src="(https://[^"]+)"', open(f, encoding='utf-8').read())}
MAGIC = {b'\xff\xd8\xff': '.jpg', b'\x89PNG': '.png', b'RIFF': '.webp', b'GIF8': '.gif'}
bad = 0
for n, u in enumerate(sorted(urls), 1):
    if not re.match(r'https://(upload|thumb)\.wikimedia\.org/', u): print('skipped, not Wikimedia:', u); bad += 1; continue
    if u in have and os.path.exists('photos/' + have[u]): continue
    for attempt in range(6):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'photo-saver/1.0 (one request at a time)'}), timeout=60).read(); break
        except urllib.error.HTTPError as e:
            b = None
            if e.code not in (429, 503): print('failed', e.code, u); break
            time.sleep(max(int(e.headers.get('Retry-After') or 0) if (e.headers.get('Retry-After') or '0').isdigit() else 0, 10 * (attempt + 1)))
        except Exception as e: b = None; print('retry', type(e).__name__, u); time.sleep(5)
    ext = next((x for m, x in MAGIC.items() if b and b.startswith(m)), None)
    if not ext: print('NOT SAVED', u); bad += 1; continue
    name = re.sub(r'^\d+px-', '', unquote(u.split('?')[0].rsplit('/', 1)[1]))
    stem = re.sub(r'[^a-z0-9]+', '-', name.rsplit('.', 1)[0].lower()).strip('-')[:50].strip('-') or 'photo'
    have[u] = f'{stem}-{hashlib.md5(u.encode()).hexdigest()[:6]}{ext}'
    open('photos/' + have[u], 'wb').write(b)
    json.dump(have, open(index, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    if n % 25 == 0: print(n, 'of', len(urls), flush=True)
    time.sleep(1)
print(len(urls), 'photos were loading from Wikimedia;', sum(u in have for u in urls), 'saved,', bad, 'problems')
