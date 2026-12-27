# Ghana History

A static website. Node 18 or newer builds it, and there is nothing to install.

```
node build.mjs          # writes the site into dist/
node tools/check.mjs    # checks every internal link
node tools/serve.mjs    # previews it at http://localhost:4173
```

The live site is the `gh-pages` branch, which holds the contents of `dist/`. To update it after a build:

```
node tools/publish.mjs
```

## Before you go live

Fill in `site.config.mjs`:

- `url`: your address. Turns on the sitemap and canonical links.
- `contactEmail` or `formEndpoint`: where listings and corrections are sent.

## Where the content lives

| File | What it holds |
| --- | --- |
| `data/places.txt` | Places, one per line: name, categories, region, town, Wikipedia title, lat,lon, text, tip |
| `data/regions.mjs`, `data/districts.json` | Regions and the 261 assemblies |
| `data/history.mjs` | Timeline and heads of state |
| `data/culture.mjs` | Festivals, food, crafts, music, religion, peoples, phrases, cities |
| `data/people.mjs` | Notable people |
| `data/government.mjs` | Executive, Parliament, judiciary, agencies, chiefs. Check this one often. |
| `data/directory.mjs` | Banks, media, hospitals, schools, hotels, films and more, plus the Africa page |
| `data/listings.json` | Listings you approve |
| `data/media.json` | Photo sources and credits |
| `data/photos.json` | Which saved file belongs to which source |

After any edit, run `node build.mjs` again.

## Adding a listing

Add an entry to `data/listings.json`. Only entries with `"approved": true` are published. `category` is the page name in `dist/directory/`, without `.html`.

```json
[{ "category": "cars", "name": "Business name", "town": "Kumasi", "about": "One sentence.", "phone": "", "website": "", "approved": true }]
```

## Photos

Photos are kept in `photos/` (with phone sizes in `photos/small/`) and copied into the site when it is built. They come from Wikimedia Commons, and each is credited on `credits.html`. Keep the credits: most of the licences require them.

After adding a photo to `data/media.json`:

```
node build.mjs
python tools/get-photos.py     # saves the new photo
python tools/small-photos.py   # makes its phone size (needs Pillow)
node build.mjs
```

