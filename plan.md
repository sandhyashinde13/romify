# ROMIFY — Week 2 Plan (Flow 1: E-commerce Website)

> **Theme:** International Travel & Holiday Booking (mapped to Flow 1 — ShopEase)  
> **Goal:** Define every page, table, API endpoint, wireframe, and MVP vs Stretch decision before writing feature code.

## Domain Mapping

To stay aligned with the 15-week Flow 1 (E-commerce) guide and project rules in `.agents/rules/romify.md`, entities and REST endpoints keep standard E-commerce naming while representing ROMIFY's travel domain:

- **`Product`** -> International holiday package
- **`stock`** -> Available booking slots/seats
- **`CartItem`** -> Package saved in a traveler's booking cart
- **`Order` / `OrderItem`** -> Confirmed reservation & booked package snapshot

---

## 1. Pages List & UI Types

| Page | Route | UI Type | Purpose | Scope |
|---|---|---|---|---|
| **Home** | `/` | Landing | Hero banner, featured holiday packages, CTA to explore | MVP |
| **Package List** | `/products` | Listing | Server-side search, category filter, sort, pagination | MVP |
| **Package Detail** | `/products/:id` | Detail | Full itinerary/description, price, seats left, Add to Cart | MVP |
| **Booking Cart** | `/cart` | Listing + Summary | Selected packages, +/- quantity, remove, subtotal + 5% tax + total | MVP |
| **Checkout** | `/checkout` | Multi-step Form | 3 steps: Traveler/Address details -> Mock Payment -> Review | MVP |
| **Order History** | `/orders` | List / Dashboard | Traveler's confirmed bookings with items, snapshot prices & totals | MVP |
| **Login / Register** | `/login` | Form | Auth forms with validation (JWT `httpOnly` cookie from Week 9) | MVP |
| **Manage Packages** | `/admin/products` | Dashboard + Form | Admin-only CRUD to add/edit/delete packages (Week 8+) | MVP |
| **Not Found** | `*` | Utility | 404 fallback page | MVP |

---

## 2. Wireframes (Required 3 Screens)

### A. Package / Product List (`/products`)

```text
+-------------------------------------------------------------------+
| ROMIFY logo    Home  Packages  Cart(2)  Orders   [Login / User]   |
|                                            [API & DB Connected]   |
+-------------------------------------------------------------------+
| [ Search destination or package... ]  [Category v]  [Sort v]      |
+-------------------------------------------------------------------+
| +-----------------+ +-----------------+ +-----------------+       |
| |   [Image]       | |   [Image]       | |   [Image]       |       |
| | [Europe] Badge  | | [Asia] Badge    | | [Beach] Badge   |       |
| | Paris 5D/4N     | | Bali 6D/5N      | | Maldives 4D/3N  |       |
| | $1,299 | 8 left | | $899 | 5 left   | | $1,599 | 3 left |       |
| | [Quick][+Cart]  | | [Quick][+Cart]  | | [Quick][+Cart]  |       |
| +-----------------+ +-----------------+ +-----------------+       |
+-------------------------------------------------------------------+
|               < Previous    Page 1 of 2    Next >                 |
+-------------------------------------------------------------------+
```

### B. Package / Product Detail (`/products/:id`)

```text
+-------------------------------------------------------------------+
| ROMIFY Navbar                                                     |
+-------------------------------------------------------------------+
| <- Back to Packages                                               |
| +---------------------------+  [Category Badge]                   |
| |                           |  Paris Romantic Escape (5D / 4N)    |
| |      Large Package        |  $1,299 / traveler                  |
| |          Image            |  Availability: 8 seats left         |
| |                           |                                     |
| +---------------------------+  Description / itinerary summary    |
|                                                                   |
|                                Quantity: [ - ]  1  [ + ]          |
|                                [      Add to Booking Cart      ]  |
+-------------------------------------------------------------------+
```

### C. 3-Step Checkout (`/checkout`)

```text
+-------------------------------------------------------------------+
| ROMIFY Navbar                                                     |
+-------------------------------------------------------------------+
|   (1) Traveler & Address  --->  (2) Payment (Mock)  ---> (3) Review
+-------------------------------------------------------------------+
| Left: Active Step Form                 | Right: Order Summary     |
|                                        |--------------------------|
| Step 1: Full Name, Email, Phone,       | Paris 5D/4N x 1  $1,299  |
|         Billing / Contact Address      | Bali 6D/5N  x 2  $1,798  |
| Step 2: Mock Card Form                 |--------------------------|
|         (Never real card data)         | Subtotal:        $3,097  |
| Step 3: Review items, total, confirm   | Tax (5%):        $  155  |
|                                        | Total:           $3,252  |
|   [ Back ]      [ Next / Place Order ] |                          |
+-------------------------------------------------------------------+
```

---

## 3. Mermaid ERD (5 MVP Tables)

Wishlist and Review tables are intentionally excluded from the MVP schema (kept as Stretch features).

```mermaid
erDiagram
    User ||--o{ CartItem : "has"
    Product ||--o{ CartItem : "added in"
    User ||--o{ Order : "places"
    Order ||--o{ OrderItem : "contains"
    Product ||--o{ OrderItem : "referenced by"

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        string role "USER or ADMIN (default USER)"
        datetime createdAt
    }

    Product {
        int id PK
        string name
        string slug UK
        string description
        float price
        int stock "available seats/units >= 0"
        string category "e.g. Europe, Asia, Beach, Adventure"
        string imageUrl
        datetime createdAt
    }

    CartItem {
        int id PK
        int userId FK "unique with productId"
        int productId FK "unique with userId"
        int quantity "min 1, max Product.stock"
    }

    Order {
        int id PK
        int userId FK
        float total
        string status "default CONFIRMED/PENDING"
        string address
        datetime createdAt
    }

    OrderItem {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        float priceAtPurchase "price snapshot at booking"
    }
```

**Relationships:**
- One `User` -> many `CartItem`s; one `Product` -> many `CartItem`s (unique constraint on `userId + productId` prevents duplicate cart rows).
- One `User` -> many `Order`s.
- One `Order` -> many `OrderItem`s; one `Product` -> many `OrderItem`s.

---

## 4. API Endpoint Table

> Existing Week 1 health route in `server/server.js` returns `{ status: 'success', message: 'ROMIFY API is running!' }`; in Week 6 it is updated to run a Prisma database connectivity check.

| Group | Method | Path | Login Needed | Request Body / Query | Success Response | Key Errors |
|---|---|---|---|---|---|---|
| **Health** | `GET` | `/api/health` | No | — | `200` `{ ok: true, db: "connected" }` | `500` DB down |
| **Auth** | `POST` | `/api/auth/register` | No | `{ name, email, password }` | `201` `{ id, name, email, role }` (never `passwordHash`) | `400` Zod, `409` duplicate email |
| **Auth** | `POST` | `/api/auth/login` | No | `{ email, password }` | `200` user + sets `httpOnly` JWT cookie | `400` Zod, `401` bad credentials |
| **Auth** | `POST` | `/api/auth/logout` | No | — | `200` clears JWT cookie | — |
| **Auth** | `GET` | `/api/auth/me` | Yes | Cookie | `200` `{ id, name, email, role }` | `401` no/invalid cookie |
| **Products** | `GET` | `/api/products` | No | `?q=&category=&sort=&page=&limit=` (`price_asc` \| `price_desc` \| `newest`) | `200` `{ items, total, page, pages }` | `400` invalid query |
| **Products** | `GET` | `/api/products/:id` | No | — | `200` Product object | `404` not found |
| **Products** | `POST` | `/api/products` | Yes (**ADMIN**) | `{ name, slug, description, price, stock, category, imageUrl }` | `201` created Product | `400` Zod, `401`, `403` |
| **Products** | `PATCH` | `/api/products/:id` | Yes (**ADMIN**) | Partial product fields | `200` updated Product | `400` Zod, `401`, `403`, `404` |
| **Products** | `DELETE` | `/api/products/:id` | Yes (**ADMIN**) | — | `204` No Content | `401`, `403`, `404` |
| **Cart** | `GET` | `/api/cart` | Yes | — | `200` CartItem[] including `product` | `401` |
| **Cart** | `POST` | `/api/cart` | Yes | `{ productId, quantity }` | `201` / `200` upserted CartItem | `400` Zod, `401`, `404`, `409` exceeds stock |
| **Cart** | `PATCH` | `/api/cart/:productId` | Yes | `{ quantity }` (>= 1) | `200` updated CartItem | `400` Zod, `401`, `404`, `409` exceeds stock |
| **Cart** | `DELETE` | `/api/cart/:productId` | Yes | — | `204` No Content | `401`, `404` |
| **Orders** | `POST` | `/api/orders` | Yes | `{ address }` (reads user's DB cart inside `prisma.$transaction`) | `201` Order + `items` | `400` empty cart/Zod, `401`, `409` insufficient stock |
| **Orders** | `GET` | `/api/orders` | Yes | — | `200` Order[] (only logged-in user's) incl. `items` & `product` | `401` |

---

## 5. MVP vs Stretch Scope

| Feature | Classification | Notes |
|---|---|---|
| Package list with server-side search, filter, sort, pagination | **MVP** | DB-backed from Week 7 |
| Package detail page (`/products/:id`) | **MVP** | `404` handling for invalid IDs |
| Register / Login / Logout with bcrypt + `httpOnly` JWT cookie | **MVP** | Persists across refresh |
| Admin-only package CRUD (`/admin/products`) + Zod validation | **MVP** | `requireAuth` + `requireAdmin` |
| Database-backed booking cart (`GET/POST/PATCH/DELETE /api/cart`) | **MVP** | Isolated per user |
| 3-step checkout with `prisma.$transaction` stock check & decrement | **MVP** | Returns `409` on low stock |
| Order history with `priceAtPurchase` snapshot | **MVP** | Only owner sees their orders |
| Security hardening (`helmet`, rate-limit, strict CORS, ErrorBoundary) | **MVP** | Week 13 |
| Automated tests (Vitest + Supertest, 8+ tests + checkout tests) & README | **MVP** | Week 14 |
| Saved trip wishlist (referenced in `project-brief.md`) | **Stretch** | Add only after Weeks 1–12 are done |
| Traveler reviews & ratings | **Stretch** | Optional |
| Multer image upload for package photos | **Stretch** | Optional (use URLs for MVP) |
| 3D destination/product viewer | **Stretch** | Optional |
| `/api/stats` admin analytics & free cloud deployment | **Stretch** | Optional |

---

## 6. Key Design Decisions

1. **Preventing negative stock / overselling:** `POST /api/orders` executes inside `prisma.$transaction`: it re-reads the user's cart, checks `product.stock >= item.quantity` for every item, decrements stock, creates `Order` and `OrderItem` rows, and clears the cart. If any item lacks sufficient stock, the transaction rolls back and returns HTTP `409`.
2. **Price changes after booking:** `OrderItem.priceAtPurchase` snapshots the package price at checkout time so future admin price updates never alter historical orders.
3. **Guest vs logged-in cart:** MVP supports a **logged-in database cart only** (`requireAuth` on `/api/cart`), avoiding guest-to-user merge complexity inside a 15-week semester.
4. **Server-side total calculation:** Never trust prices or totals sent from the React client — the backend computes subtotal, 5% tax, and total strictly from database `Product.price` values.

---

## 7. Week-by-Week Build Order Summary (Weeks 1–15)

| Weeks | Focus | Gate |
|---|---|---|
| **1–2** | Monorepo setup, `project-brief.md`, Week 2 planning (`plan.md`) | — |
| **3–5** | Tailwind layout, `ProductCard`, shadcn/ui, MCP, React Router, forms | **Gate 1:** FE-Lite Freeze (`v1-frontend`) |
| **6–8** | Prisma + SQLite schema & seed, server query APIs, Zod CRUD, `/admin/products` | **Gate 2:** Mid-Term Review |
| **9–10** | bcrypt + JWT cookie auth, `AuthContext`, `requireAuth`/`requireAdmin`, relations | — |
| **11–12** | DB-backed Cart + 3-step transactional Checkout + Order History | **Gate 3:** MVP Freeze (`v2-mvp`) |
| **13** | Hardening (`helmet`, rate-limit, CORS), dark mode, Skeletons, Lighthouse | — |
| **14–15** | Vitest + Supertest tests, audit, README, fresh-clone check, demo & viva | **Gate 4:** Release Candidate |
