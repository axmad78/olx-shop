# OLX Marketplace — Backend API Spec

This document describes exactly what the frontend expects from the backend.
The frontend already works standalone with mock data — once these endpoints
exist, set `VITE_API_URL` in `.env` (see `.env.example`) and the frontend
will start using real data automatically. No frontend code changes needed.

Frontend code that calls these endpoints: `src/app/lib/api.ts`
Shared data shapes: `src/app/lib/types.ts`

**Base URL:** everything below is relative to `VITE_API_URL`, e.g.
`GET {VITE_API_URL}/listings`

**Auth:** all requests (except `/auth/*`) send `Authorization: Bearer <token>`
when a token is stored client-side. Endpoints that don't require login should
still work without this header.

**Format:** JSON in, JSON out. Errors should return a non-2xx status; body can
be plain text or `{ "message": string }`.

---

## Auth

### POST /auth/register
Request: `{ name: string, email: string, password: string }`
Response: `{ token: string, user: User }`

### POST /auth/login
Request: `{ email: string, password: string }`
Response: `{ token: string, user: User }`

### GET /auth/me
Requires auth. Response: `User`

```ts
User = { id: number, name: string, email: string, phone?: string, avatar?: string }
```

---

## Categories

### GET /categories
Response: `Category[]`

```ts
Category = { name: string, slug: string, icon: string, color: string, iconColor: string }
```
`icon` must be one of the keys the frontend maps to an icon:
`Car, Building2, Smartphone, Phone, Briefcase, Shirt, Sofa, Wrench`.

---

## Listings

### GET /listings
Query params (all optional): `category, q, location, priceMin, priceMax, condition (all|new|used), sortBy (newest|price_asc|price_desc|popular), page, pageSize`

Response: `Listing[]`

```ts
Listing = {
  id: number, title: string, price: string, location: string, date: string,
  image: string, images?: string[], verified: boolean, category: string,
  views: number, isFavorite: boolean, description?: string,
  sellerName?: string, sellerAvatar?: string, sellerPhone?: string
}
```

### GET /listings/:id
Response: `Listing`

### POST /listings
Requires auth. Request: `Partial<Listing>` (new listing fields). Response: `Listing`

### PATCH /listings/:id
Requires auth (owner only). Request: `Partial<Listing>`. Response: `Listing`

### DELETE /listings/:id
Requires auth (owner only). Response: `204 No Content`

---

## Favorites

### GET /favorites
Requires auth. Response: `Listing[]`

### POST /favorites/:listingId
Requires auth. Toggles favorite for the current user.
Response: `{ isFavorite: boolean }`

---

## Chat

### GET /conversations
Requires auth. Response: `Conversation[]`

```ts
Conversation = {
  id: number, name: string, avatar: string, lastMessage: string, time: string,
  unread: number, product: string, productPrice: string, productImage: string,
  online: boolean
}
```

### GET /conversations/:id/messages
Requires auth. Response: `ChatMessage[]`

```ts
ChatMessage = { id: number, from: "me" | "them", text: string, time: string }
```

### POST /conversations/:id/messages
Requires auth. Request: `{ text: string }`. Response: `ChatMessage` (the created message).

Real-time delivery (websocket/SSE for incoming messages) is a nice-to-have,
not required for v1 — the frontend currently polls/refetches on send.

---

## Dashboard (seller's own account)

### GET /dashboard/ads
Requires auth. Response: `MyAd[]`

```ts
MyAd = { id: number, title: string, price: string, status: "active"|"sold"|"paused"|"expired", views: number, date: string, image: string }
```

### GET /dashboard/stats
Requires auth. Response:
```ts
{ activeAds: number, totalViews: number, totalFavorites: number, unreadMessages: number }
```

---

## Notes for the backend developer

- Keep field names exactly as above (camelCase) — the frontend does no field
  mapping.
- `price` is a display string on purpose (e.g. `"$42,500"`, `"$3,500/mo"`,
  `"From $800"`) to match the existing UI; if you'd rather store a numeric
  price + currency, let the frontend team know and we'll adjust `types.ts`
  together.
- Pagination shape (`page`/`pageSize` in, total count out) isn't finalized —
  propose a shape and we'll wire it into `getListings()`.
- Image uploads (for creating a listing) aren't specified yet — flag this
  once you're ready to start on `POST /listings` and we'll agree on
  multipart vs. pre-signed URL upload.
