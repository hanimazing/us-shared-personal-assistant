# Us — Shared Personal Assistant

A shared household & couple personal assistant for two: **You** (Lead Vocals) and **Josh** (Lead Guitar).
Light lavender + dark charcoal, built with React 18, Vite, and Tailwind CSS.

## Modules
- **Main HUB** — bento dashboard: latest love note, calendar preview, dual honey-do lists, shared shopping, financial snapshot, docs vault preview
- **Family Calendar** — monthly grid, Google Calendar connect / .ics import / push-to-Google links
- **Shopping & Honey-Do** — shared shopping list (with SmartCart store deals folded in), Josh's honey-do, my honey-do
- **Our Finances** — budget KPIs, savings goal, spending chart, shared expense logger
- **Docs Vault** — 4 folders: ID's & Personal Files, Legal Documents, Medical History, Misc.
- **Love Notes** — daily notes between partners with mood presets

## Sync
Data is stored per **Shared Space Code** (default `JOSH-AND-ME-2026`, switchable in Settings, or via `?space=CODE` in the URL) in `localStorage`, with live cross-tab sync via the `storage` event. Add `VITE_FIREBASE_*` keys (see `.env.example`) to enable Firestore-backed cross-device sync.

## Develop
```bash
npm install
npm run dev
npm run build
```
