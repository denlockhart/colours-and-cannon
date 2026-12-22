# Colours & Cannon

An illustrated field manual for Napoleonic and Civil War tabletop battles with 15 mm miniatures. Read the nine chapters in order, follow links between rules or open the quick reference at the table. Bookmarks and the grid or list preference stay in the current browser.

**Coming soon** — starting a battle, selecting armies, tracking activations and resolving actions. This version documents the rules and has no battle engine.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Edit chapter text and cross-references in [src/rules.js](src/rules.js). Keep the corresponding reminders in [src/reference.js](src/reference.js) in sync. Chapter IDs are used for links and saved bookmarks.

## Build and preview

```sh
npm run build
npm run preview
```

Vite builds a static site in `dist/`. Netlify can use the included [netlify.toml](netlify.toml) at the site root. No API, credentials or external font services are required.

The production build precaches the rulebook, fonts and illustrations on the first successful online visit. It tries the network first and falls back to the cached build when offline. The service worker requires HTTPS or localhost and stays off during development.

## Browser tests

```sh
npx playwright install chromium
npm test
```

To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable instead. Tests run against a fresh production build on port 4173 and cover chapter links, keyboard and mobile navigation, saved preferences, offline reading and the disabled battle control.

## Artwork and type

The battlefield panorama and illustrated chapter plates were created for this rulebook. The app bundles EB Garamond, Source Sans 3 and Lucide icons. Their licence notices ship in [public/licenses](public/licenses).
