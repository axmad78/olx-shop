# OLX — Marketplace Frontend

Frontend for an OLX-style buy & sell marketplace (listings, search/filters,
product page, chat, seller dashboard). Built with React + Vite + Tailwind.

## Running the project

```bash
npm i
npm run dev
```

## Status: ready for backend integration

The UI is fully built and works standalone with **mock data** — no backend
required to run and demo it.

For the backend developer:

- **`API_SPEC.md`** (project root) — full list of endpoints, request/response
  JSON shapes. Start here.
- **`src/app/lib/types.ts`** — the exact TypeScript shapes the frontend
  expects (`Listing`, `Category`, `Conversation`, `ChatMessage`, `MyAd`,
  `User`, etc).
- **`src/app/lib/api.ts`** — the only place the frontend calls the network.
  Once real endpoints exist, no frontend code changes are needed — see below.
- **`src/app/lib/mockData.ts`** — the demo data currently powering the UI.

### Switching from mock data to the real API

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_URL` to the backend's base URL, e.g.
   `VITE_API_URL=http://localhost:4000/api`.
3. Restart `npm run dev`. Every function in `api.ts` will now call the real
   backend, automatically falling back to mock data if a request fails
   (useful while endpoints are being built one by one).

## Project structure

```
src/app/App.tsx          # Pages: Home, Product, Dashboard, Chat + Navbar/Footer
src/app/lib/types.ts      # Shared data types (share with backend team)
src/app/lib/api.ts        # API service layer (fetch calls live here only)
src/app/lib/hooks.ts      # React hooks wrapping api.ts (useListings, etc.)
src/app/lib/mockData.ts   # Demo/mock data
src/app/components/ui/    # shadcn/ui component library
```
