<!-- # Videoselz — Shoppable Video Analytics Dashboard

A small full-stack dashboard for tracking how shoppable product videos are
performing: views, clicks, add-to-carts, and conversion rate per video.

## Tech stack

- **Backend:** Node.js + Express, SQLite via `better-sqlite3`
- **Frontend:** React (Vite), CSS Modules (no Tailwind / utility CSS)

## Project structure

```
videoselz-dashboard/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── db.js               # SQLite schema + demo seed data
│   └── routes/
│       ├── events.js       # POST /api/events
│       └── analytics.js    # GET  /api/analytics/videos
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   └── components/
    │       ├── VideoTable.jsx
    │       └── SimulateButton.jsx
    └── vite.config.js      # proxies /api → http://localhost:4000
```

## Data model

- **products** — `id, name, price, created_at`
- **videos** — `id, product_id, video_url, title`
- **engagement_events** — `id, video_id, event_type (view|click|add_to_cart), timestamp`

## Setup & run locally

Requires Node.js 18+.

### 1. Backend

```bash
cd backend
npm install
npm start        # starts the API on http://localhost:4000
```

On first run, `db.js` automatically creates `videoselz.db` (SQLite file),
applies the schema, and seeds it with demo products, videos, and a
realistic spread of engagement events — no separate migration step needed.
To re-seed from scratch, delete `backend/videoselz.db` and restart the
server.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev       # starts Vite dev server on http://localhost:5173
```

Open `http://localhost:5173`. API calls to `/api/...` are proxied to the
backend automatically (see `vite.config.js`), so no CORS setup is needed
in dev.

### 3. Production build (optional)

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
```

## API

### `POST /api/events`

Ingests a single engagement event (simulates a storefront webhook).

```json
{ "videoId": 1, "eventType": "view" }
```

`eventType` must be one of `view`, `click`, `add_to_cart`. Returns the
created event with a `201`.

### `GET /api/analytics/videos?page=1&pageSize=10`

Returns videos joined with their product and aggregated engagement
counts, paginated.

```json
{
  "data": [
    {
      "id": 1,
      "title": "Aria Linen Blazer - Why customers love it",
      "videoUrl": "...",
      "productId": 1,
      "productName": "Aria Linen Blazer",
      "productPrice": 128,
      "views": 190,
      "clicks": 31,
      "conversions": 7
    }
  ],
  "pagination": { "page": 1, "pageSize": 10, "total": 9, "totalPages": 1 }
}
```

Conversion rate (`conversions / views`) is calculated on the **frontend**,
per the assignment spec.

## Design notes

- The conversion-rate column is rendered as a horizontal "scrubber" bar —
  a nod to video playback progress — so funnel health reads at a glance.
- "Simulate traffic" fires a weighted-random event (mostly views, fewer
  clicks, fewer still add-to-carts) against a random seeded video, then
  refetches the current page so the table updates in place.
- Styling is plain CSS Modules, no utility-class framework, per the
  assignment's styling constraint.

## Links

- **Public repositories:** _add links to your GitHub/GitLab repos here_
- **YouTube pitch (30s, private/unlisted):** _add link here_
- **Technical walkthrough (Loom/screen recording):** _add link here_

## AI collaboration log

See [`AI_PROMPTING.md`](./AI_PROMPTING.md) for the running log of AI
prompts, tools, and outcomes used while building this project. -->
