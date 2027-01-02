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
| `data/food-articles.txt` | The 12 food articles: story, traditions, ingredients, steps, variations, questions |
| `data/restaurants.json` | Restaurants in each assembly, made by `tools/restaurants.mjs` from OpenStreetMap downloads (see the top of that file). Do not edit by hand |
| `data/assemblies/` | Assembly pages, one text file per region (Bono East so far). Add a file for another region and its pages and buttons appear. |
| `data/census-2021.json` | People in each assembly, approved upgrades, and chief executives where known |
| `data/region-guides/` | Region guides and things to do for all 16 regions (`1-south.txt`, `2-middle.txt`, `3-north.txt`; format explained in `loader.mjs`), with extra photos in `photos.json` |
| `data/history.mjs` | Timeline and heads of state |
| `data/presidents/` | Full article for each leader: `first.mjs` (1957–1981), `later.mjs` (1979 to today), `sources.mjs` (references), `photos.json` (extra photos). Cite with `[^id]`; numbers are automatic and an unknown id stops the build |
| `data/about.mjs` | The About page, its facts box and references. Counts in `{braces}` fill in at build |
| `data/culture.mjs` | Festivals, food, crafts, music, religion, peoples, phrases, cities |
| `data/people.mjs` | Cards on the People page. Every name needs an article here or in `data/presidents/`, or the build stops |
| `data/people-articles/` | Full article for each person: one `.md` file for each group (format explained at the top of `index.mjs`), `sources.mjs` (references), `photos.json` (extra photos). Cite with `[^12]`, the number in `sources.mjs` |
| `data/private-security.mjs` | Private security companies shown on `security.html`, from the Ministry of the Interior's 2026 register. `details` holds each company's location, phone and email. Update it when the 2027 renewals appear |
| `data/government-articles/` | Full article for each minister and leader on the Government page, in the same format: `leaders.md`, `cabinet.md`, `ministers.md`, and `services.md` for the armed forces and security services. Every name in `data/government.mjs` needs one, or the build stops |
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


## Travel calculators

`tools.html` and the home page share one calculator with four tabs: distance, fares in Ghana, flights, and Ghana to Africa. Results stay on the site: do not add buttons that send people to outside price or map pages.

- **Prices** are in `data/travel.mjs`: exchange rates, fuel, coach fares, and yearly flight ranges and visas for 53 countries. Flight prices by month, airline and weekly service are in `data/flights.json` (US dollars, from Accra). Fuel changes twice a month and fares a few times a year. Edit the file, change `checked`, then run `node build.mjs`.
- **Distances** are in `data/roads.json`: 437 towns, suburbs and places, worked out once in December 2026 with OSRM on OpenStreetMap roads. `data/more-places.json` adds about 23,000 suburbs, towns, villages and landmarks from OpenStreetMap and GeoNames. Their distances start as an estimate from the nearest measured places, then OSRM measures the exact road when someone searches. The 437 measured places never need a map service. The live map does: Leaflet 1.9.4 is in `src/leaflet`, tiles come from tile.openstreetmap.org and the road line from router.project-osrm.org. Both are free shared services for light use, so move to a paid map provider if the site gets busy. If they fail, a simple drawing or a dashed line is shown. A new place in `data/places.txt` will not appear in the calculators until this file is worked out again.
- **The sums** are at the top of `src/tools.js`. Trotro, ride-hailing and unlisted coach fares are per-kilometre estimates and are labelled that way on the page.
