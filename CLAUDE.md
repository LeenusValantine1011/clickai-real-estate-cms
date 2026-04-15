# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack real estate CMS for **ClickAI Real Estate** — a luxury Dubai property agency. The public site showcases properties (Buy/Rent/Commercial) with cinematic animations. The `/admin` route is a protected CMS for managing all content.

---

## Commands

### Development (run both from root)
```bash
npm run dev            # starts client (:5173) + server (:5001) concurrently
npm run dev:client     # client only
npm run dev:server     # server only (tsx watch)
```

### Build & Lint
```bash
npm run build          # builds client via Vite
cd client && npm run lint   # ESLint on client
```

### Database (run from root)
```bash
npm run db:migrate     # prisma migrate dev
npm run db:seed        # run prisma/seed.ts
npm run db:studio      # Prisma Studio GUI
```

### First-time Setup
```bash
brew services start postgresql@16
psql postgres -c "CREATE DATABASE clickai_realestate;"
# server/.env: DATABASE_URL = postgresql://leenusvalantine@localhost:5432/clickai_realestate?schema=public
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

**Admin:** `http://localhost:5173/admin` — `admin@clickai.com` / `admin123`

---

## Architecture

### Monorepo
```
Real-Estate CMS/
├── client/     # React 19 + Vite + Tailwind 4
├── server/     # Node.js + Express + TypeScript + Prisma
└── package.json  # npm workspaces + concurrently
```

### Client (`client/src/`)

**Routing** — `App.jsx`. Public routes → `<PublicLayout>` (Navbar + Footer). Admin routes → `<AdminLayout>` (custom sidebar + auth guard). All pages except `Home` are lazy-loaded via `React.lazy` + `Suspense`.

**Auth** — `AuthContext.jsx` reads `accessToken` from `localStorage`, calls `GET /api/auth/me` to hydrate user on mount. `AdminLayout` redirects to `/admin/login` if `user` is null after loading. Tokens stored as `accessToken` and `refreshToken` in `localStorage`.

**API layer** — `src/lib/api.js`:
- Axios instance — `baseURL` uses `VITE_API_URL` env var if set (`${VITE_API_URL}/api`), otherwise falls back to `/api` (Vite proxies `/api` → `:5001` in dev)
- Request interceptor: attaches `Authorization: Bearer <token>`
- Response interceptor: clears tokens + hard-redirects to `/admin/login` on 401
- `uploadFiles(files)` — multipart POST to `/api/media/upload`, returns array of `{ url, ... }`

**Utilities** — `src/lib/utils.js`:
- `cn(...inputs)` — `clsx` + `tailwind-merge`. Use for all conditional classNames.
- `formatPrice(price, currency)` — `Intl.NumberFormat` for AED/USD/EUR. Always use this; never display raw numbers.
- `getImageUrl(path)` — normalizes image paths: returns as-is if starts with `http`, otherwise prepends `http://localhost:5001`. Use for all server-uploaded images.
- `slugify(text)`, `truncate(str, length)`

**Smooth scroll** — Lenis is initialized in `App.jsx` via `useEffect` (single instance, raw RAF loop). It is **not** integrated with GSAP ScrollTrigger via `scrollerProxy` — pages that use GSAP ScrollTrigger manage it independently.

**Map** — `src/components/common/MapEmbed.jsx` — react-leaflet + OpenStreetMap, no API key. Used in Contact (hardcoded office coords) and PropertyDetails (requires `property.lat` / `property.lng`).

**Rich text** — TipTap editor in `ManageBlog.jsx`. Saves/renders HTML. Use `dangerouslySetInnerHTML` for output.

**Toasts** — `sonner`. `<Toaster>` mounted in `App.jsx`. Use `toast.success()` / `toast.error()` in all admin pages.

**Social icons** — `react-icons/fa6`: `FaInstagram`, `FaLinkedinIn`, `FaFacebook`, `FaXTwitter`.

**Animation stack:**
- `lenis` — smooth scroll (App.jsx)
- `gsap + ScrollTrigger` — parallax, scroll-driven sequences in individual pages
- `framer-motion` — page/section enter animations, modals, micro-interactions
- `AnimatedSection` (`components/common/AnimatedSection.jsx`) — `whileInView` fade-up wrapper component

**Styling** — Tailwind 4. Custom `@theme` tokens in `index.css`:

| Token | Value | Usage |
|---|---|---|
| `teal` / `teal-light` / `teal-dark` | `#0D7377` / `#15999E` / `#095456` | Primary CTA, active states |
| `rose` / `rose-light` / `rose-dark` | `#B5485F` / `#D4607A` / `#8C3549` | Accents, destructive |
| `gold` / `gold-light` | `#D4A853` / `#E8C97A` | Featured, premium labels |
| `sage` / `sage-light` | `#7A9E7E` / `#9CBEA0` | Secondary accents |
| `terracotta` / `-light` | `#C4704B` / `#D9906E` | Warm accents |
| `charcoal` | `#2C2C2C` | Primary text |
| `warm-gray` / `-light` | `#6B6560` / `#9A9490` | Secondary text |
| `ivory` | `#FFFDF7` | Page background |
| `cream` | `#F5F0E8` | Section backgrounds |
| `sand` / `sand-dark` | `#E8E0D4` / `#D4C9B8` | Borders, dividers |

Fonts: `font-display` = Cormorant Garamond (serif), `font-body` = Outfit (sans-serif, default body).

**`@` alias** — resolves to `client/src/`. Always use `@/` for internal imports.

### Admin Layout

`AdminLayout.jsx` is a **custom sidebar layout** — not shadcn/ui. It has a fixed sidebar (collapsible to 72px icon-only on desktop, slides in as overlay on mobile) and a sticky top header. Sidebar state is managed via local `useState` (not persisted). No shadcn/ui components are installed.

### Server (`server/src/`)

**Security middleware** (in `index.ts`): `helmet` (with `crossOriginResourcePolicy: cross-origin` to allow `/uploads` serving), `cors` (restricted to `ALLOWED_ORIGINS`), `express-rate-limit` (300/15min general, 20/15min auth, 10/hr contact).

**Auth middleware** — `middleware/auth.ts` exports `authenticate`. Verifies Bearer JWT, looks up user in DB, attaches `req.user`. Import `AuthRequest` type for routes that need `req.user`.

**File uploads** — `multer` via `middleware/upload.ts`. Files saved to `server/uploads/` with UUID filenames. Served as static at `/uploads/:filename`.

**Routes:**

| Path | Auth | Notes |
|---|---|---|
| `POST /api/auth/login` | Public | Returns `{ user, tokens: { accessToken, refreshToken } }` |
| `GET /api/auth/me` | Bearer | Returns current user |
| `GET /api/properties` | Public | Filters: type, status, city, featured, search, bedrooms, price range, page, limit. `status=all` bypasses ACTIVE-only filter |
| `GET /api/properties/:slug` | Public | Includes agent + images |
| `POST/PUT/DELETE /api/properties` | Bearer | PUT replaces all images |
| `GET /api/agents` | Public | Includes `_count.properties` |
| `GET/POST/PUT/DELETE /api/agents` | Bearer (mutate) | |
| `GET /api/blog` | Public (published only) | No auth = published only; with auth header = all posts |
| `GET /api/blog/:slug` | Public | |
| `POST/PUT/DELETE /api/blog` | Bearer | `publishedAt` set on first publish |
| `POST /api/contact` | Public | Rate-limited |
| `GET /api/contact` | Bearer | |
| `PUT /api/contact/:id` | Bearer | Status update only |
| `GET/POST/PUT/DELETE /api/users` | Bearer | Cannot delete last admin |
| `POST /api/media/upload` | Bearer | JPEG/PNG/WEBP/GIF, 10MB/file, 10 files max |
| `GET /api/settings` | Public | Returns flat `{ key: value }` object |
| `PUT /api/settings` | Bearer | Bulk upsert |
| `GET /api/health` | Public | `{ status: 'ok', timestamp }` |

**Prisma** — single client from `utils/prisma.ts`. Schema: `Property` → one `Agent` (required), many `PropertyImage` (cascade delete), many `Contact`. `Property` has optional `lat`/`lng` Float fields. `BlogPost` → one `User` (author). `SiteSettings` — key/value store. After schema changes: `npx prisma generate` then `npx prisma migrate dev`.

### Database Schema

- `Property` → one `Agent` (required), many `PropertyImage` (cascade delete)
- `Property.lat` / `Property.lng` — optional Float, enables map pin on detail page
- `BlogPost` → one `User` (author)
- `Contact` → optional link to `Property`
- `SiteSettings` — key/value store

### Environment

**`server/.env`:**
| Variable | Value |
|---|---|
| `DATABASE_URL` | `postgresql://leenusvalantine@localhost:5432/clickai_realestate?schema=public` |
| `JWT_SECRET` | 64-char random string |
| `JWT_REFRESH_SECRET` | 64-char random string |
| `JWT_EXPIRES_IN` | `7d` |
| `PORT` | `5001` |
| `ALLOWED_ORIGINS` | `http://localhost:5173` |

**`client/.env`:**
| Variable | Value |
|---|---|
| `VITE_API_URL` | `http://localhost:5001` |

---

## Key Conventions

- **Slugs** — auto-generated server-side from `title` via the `slugify` package on create/update. Never set manually.
- **Property images on update** — all old images deleted and replaced with the new set on every PUT.
- **`formatPrice(price, currency)`** — always use for displaying prices (AED default).
- **`getImageUrl(path)`** — always use when rendering server-uploaded images (normalizes relative paths to full URL).
- **Map pins** — set `lat` + `lng` on a property in the admin form to enable the map tab on its detail page.
- **Blog content** — stored and rendered as HTML (TipTap). Use `dangerouslySetInnerHTML` for rendering.
- **New admin pages** — add with `React.lazy` in `App.jsx` and a `<Route>` under `/admin`.
- **GSAP cleanup** — use `gsap.context()` scoped to a container ref, call `ctx.revert()` in the `useEffect` cleanup to kill all ScrollTriggers and tweens.

---

## Skills

Project-specific skills are in `.claude/skills/`. Load the relevant one when working on that area.

| Skill | Covers |
|---|---|
| `realestate-ui` | Public-facing pages — cinematic patterns, parallax, hero, property cards |
| `admin-dashboard` | Admin pages — table patterns, form schema, image uploader, skeletons |
| `animation-system` | All animation decisions — durations, easings, GSAP patterns, Lenis, reduced motion |
| `component-architecture` | File structure, custom hooks (useParallax, useScrollEntrance), import rules |
| `realestate-content` | Domain data — property types, statuses, amenities, SEO, price/currency rules |
