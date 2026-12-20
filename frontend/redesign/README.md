# SantaVerse redesign

A standalone, fully interactive version of the new festive UI.

- Open it at `/redesign/` while the app is running (FastAPI already serves the `frontend` folder), or `/redesign/?page=matching` to start in a given room (`home`, `account`, `exchange`, `matching`, `ai`, `social`, `celebrate`, `infra`).
- The FastAPI root `/` now redirects to `/redesign/`, so `http://127.0.0.1:8000` opens this interface directly.
- `index.html` holds the styles and the page template. `app.js` holds all behaviour: door transitions, the snow engine, the matching demo and every room's interactions.
- It runs on Vue 3 (`../vendor/vue.global.prod.js`, MIT licence), so no build step is needed.
- Phase A now uses only locally bundled Nunito and Playfair Display font files. The first experimental layered-scene patch was rolled back after a browser mount failure; the last render-safe Claude hero structure is retained while browser diagnostics continue.
- Data in the rooms is demo data. To wire a room to the real API, replace the matching handler in `app.js` (for example `drawNames`, `repairMatch`, `sendMsg`) with a `fetch` to the existing FastAPI endpoints.
- Your existing `frontend/index.html` is untouched.
