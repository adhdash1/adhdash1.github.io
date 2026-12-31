# Adhdash

Ash's website. Static files, no build step; served by GitHub Pages.

- `content/links.json`: links on the home and links pages. Add a line to add a link; `icon` is a symbol id from `assets/icons/icons.svg`.
- `content/partners.json`: contact email and discount codes, e.g. `{ "id": "shop", "ar": "...", "en": "...", "code": "ASH10", "url": "https://...", "home": true }`; `home` also shows it on the home page.
- `content/text.json`: all Arabic and English text.
- `content/credits.json`: credits, in order.
- `js/count.js`: visit and link counter (GoatCounter); a new link in `links.json` is counted by its `icon` name.
- `new-art/`: drop a drawing named after its artist and it joins the gallery.

Run locally with `python3 -m http.server`.

Artwork and music belong to Ash and their credited artists. Fonts: Zain and IBM Plex Sans Arabic (OFL). Icons: Lucide (ISC) and Simple Icons (CC0).
