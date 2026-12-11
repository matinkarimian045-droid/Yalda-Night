# Yalda Glass — «یلدا؛ قصه‌ای به بلندای یک شب»

A Persian Yalda fortune web app: choose a fortune type, set an intention, watch a short reveal, and read, copy or share the result.

## Run it

Open `index.html` directly in a modern browser, or serve the folder locally:

    python3 -m http.server 8000

then visit http://localhost:8000.

The Vazirmatn Persian font loads from jsDelivr, so an internet connection is needed the first time. Without it, the page falls back to Tahoma or the system font.

## Structure

    index.html            Markup and dialog structure
    css/main.css          Design tokens, glass materials, motion, responsive rules
    js/fortunes.js        Love and hope fortune content and random selection
    js/hafez-database.js  The 495 Hafez ghazals with interpretations (generated)
    js/hafez-engine.js    Hafez selection with session history
    tools/                Validation and build scripts
    data/Faals.json       Source data for the Hafez database
    js/app.js             UI behaviour: categories, reveal flow, copy, share, keyboard
    assets/images/        Hero and supporting photography (see README inside)

## Adding fortunes

Add an object with `title`, `text`, `interpretation` and `closing` (and `source` for poetry) to any category array in `js/fortunes.js`.

## Hafez content

The Hafez fortune draws from all 495 ghazals of the Divan (`js/hafez-database.js`). Each result shows the complete ghazal, its interpretation and a closing line. The engine never repeats a ghazal within a session, and it resets once all 495 have been shown.

- Validate the data: `node tools/validate-hafez.js`
- Rebuild the data from `data/Faals.json`: `python3 tools/build-hafez-db.py`
- Licensing and provenance: see `NOTICE.md`. Interpretations come from a GPL-3.0 source and the wording should be checked against a critical edition before publishing.

Not yet implemented: search, browsing, favourites and reading history.

## Accessibility and motion

Keyboard navigation works across the category selector (arrow keys) and the reveal dialog (Escape closes it). Motion is reduced automatically when the system setting `prefers-reduced-motion` is enabled.
