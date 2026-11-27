# GO BEYOND — Destination Discovery Platform

**GO BEYOND** is a curated, editorial tourism discovery platform designed to help travellers uncover hidden gems, unexplored places, local food spots, cultural quarters, historical landmarks, scenic lookouts, and offbeat experiences across **Jaipur, Delhi, Udaipur, and Mumbai**.

> **Scope Note:** GO BEYOND is purely a destination discovery and exploration platform — not a hotel or flight booking engine.

---

## Features

### Public Discovery Experience
- **Editorial Home (`/`)**: Full-width hero (*"Go Beyond the Ordinary"*), city & keyword search bar, horizontal photography-led category rail, asymmetric Featured Hidden Gems spread, Thematic Collections, City Discovery Guides, filterable destination index, and monthly dispatch signup.
- **Explore Cities (`/explore`, `/explore/:citySlug`)**: City selector for Jaipur, Delhi, Udaipur, and Mumbai with city editorial overview, interactive **React Leaflet + OpenStreetMap** multi-marker map, category filter, keyword search, and sorting.
- **All Destinations (`/destinations`)**: Combined city, category, hidden-gem, and keyword search filters with **Featured First**, **Alphabetical (A–Z)**, and **Recently Added** sorting, pagination, and bookmarkable URL query parameters (`?city=...&category=...&q=...&sort=...&hidden=1&page=...`).
- **Category Results (`/categories`, `/category/:categorySlug`)**: Browse all 6 curated themes (*Hidden Gems, Local Food Spots, Cultural Locations, Historical Places, Scenic Locations, Offbeat Experiences*) with combined city, search, and sort controls.
- **Destination Details (`/destination/:slug`)**: Asymmetric photo gallery with keyboard-navigable lightbox, editorial description, address & exact coordinates (`lat, lng`), **Get Directions** & **OpenStreetMap** external links, travel tips, nearby attractions, **Saved Field Notes** bookmarking, and related destinations (same city or category).
- **About & Contact (`/about`, `/contact`)**: Editorial philosophy and functional inquiry / *"Suggest a Hidden Gem"* submission form.

### Admin Dashboard (`/admin/login`, `/admin`)
- **Protected Routes & Role Security**: Powered by Supabase Auth + `public.profiles` (`role = 'admin'`) and enforced server-side via PostgreSQL Row Level Security (`public.is_admin()`).
- **Dashboard Overview**: Summary cards for Total Cities, Total Destinations (published vs. drafts), Categories, and Featured Destinations.
- **Cities & Category Management**: Add, edit, and delete cities and categories with cover image upload/preview, validation, and foreign-key deletion protection.
- **Destination Management**: Search and filter by city, category, and status; add, edit, **Preview** (including drafts), **Publish / Unpublish**, and **Delete** with confirmation dialogs.
- **Supabase Storage Image Management**: Upload cover images and multi-photo galleries directly to the `destination-photos` bucket (with local DataURL preview fallback when Supabase is unconfigured).

---

## Technology Stack

- **Frontend:** React 19 (JavaScript only, no TypeScript), Vite 8, Tailwind CSS v4, React Router v7, Lucide React, React Leaflet & OpenStreetMap
- **Backend & Database:** Supabase PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security (RLS)
- **Fallback Layer:** Structured `localStorage`-persisted mock dataset (20 curated destinations across 4 cities) when Supabase credentials are not configured

---

## Folder Structure

```text
Go-Beyond/
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/                  # Local high-resolution editorial photography
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/               # AdminLayout, CityManager, CategoryManager, DestinationFormModal, Preview, ConfirmDialog, ProtectedAdminRoute
│   │   │   ├── common/              # EditorialImage, CategoryIcon, SectionHeader, Skeletons, EmptyState, ErrorState, Pagination
│   │   │   ├── destinations/        # DestinationCard
│   │   │   ├── layout/              # Layout, Navbar (search modal & saved drawer), Footer
│   │   │   └── maps/                # DestinationMap (React Leaflet + OpenStreetMap)
│   │   ├── context/                 # AuthContext, SavedContext, contextStore
│   │   ├── hooks/                   # useAuth, useSaved
│   │   ├── data/                    # mockData.js (Jaipur, Delhi, Udaipur, Mumbai)
│   │   ├── lib/                     # supabaseClient.js
│   │   ├── pages/                   # HomePage, ExploreCitiesPage, AllDestinationsPage, CategoryResultsPage, DestinationDetailsPage, AboutPage, ContactPage, AdminLoginPage, AdminDashboardPage
│   │   ├── services/                # cityService, categoryService, destinationService, storageService, submissionService, localStore, dataService
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js               # Configured with envDir: '..'
├── backend/
│   └── supabase/
│       ├── schema.sql               # Normalized tables, indexes, triggers, RLS & Storage bucket policies
│       └── seed.sql                 # Sample cities, categories, destinations & destination_nearby links
├── tests/
│   ├── discovery.test.mjs           # Automated tests for city, category, search, combined filters, sort, pagination & details
│   └── admin.test.mjs               # Automated tests for city, category & destination CRUD + draft/publish lifecycle
├── .env.example
├── .gitignore
├── package.json                     # Root workspace scripts (dev, build, lint, test)
└── README.md
```

---

## Installation & Local Development

### 1. Install Dependencies

```bash
npm run install:all
```

*(Or run `cd frontend && npm install`.)*

### 2. Run Locally (Mock Data Fallback Mode)

Without configuring Supabase, the app runs immediately using the built-in mock dataset:

```bash
npm run dev
```

Open `http://localhost:5173`.

- **Local Demo Admin Login** (visit `/admin/login` directly — hidden from public navigation):
  - **Email:** `admin@gobeyond.in`
  - **Password:** `admin123`

### 3. Run Tests, Lint & Production Build

```bash
npm test          # Runs discovery & admin CRUD test suites (10 tests)
npm run lint      # Runs oxlint across frontend/src (0 warnings, 0 errors)
npm run build     # Builds production bundle into frontend/dist
```

---

## Environment Variables

Copy `.env.example` to `.env` at the project root (Vite reads it automatically via `envDir: '..'`):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security:** Never place a Supabase `service_role` key in `.env` or any client-side code. Only the public `anon` key is used in the frontend.

---

## Supabase SQL Setup & Seed Data

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`backend/supabase/schema.sql`](./backend/supabase/schema.sql). This creates:
   - `cities`, `categories`, `destinations`, `destination_nearby`, `profiles`, `submissions`
   - Foreign keys, indexes, and the `on_auth_user_created` profile trigger
   - Row Level Security policies (`public.is_admin()`) restricting write operations to admin users
   - The public `destination-photos` Storage bucket and admin-only upload policies
3. Run [`backend/supabase/seed.sql`](./backend/supabase/seed.sql) in the **SQL Editor** to seed sample cities, categories, destinations, and `destination_nearby` links.
4. Create an admin account in **Authentication → Users**, then grant admin role in the **SQL Editor**:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'your-admin@domain.com');
   ```
5. Restart `npm run dev`.

---

## Deployment Instructions

### Option A: Vercel
1. Push the repository to GitHub/GitLab.
2. Import the project in Vercel and set **Root Directory** to `frontend`.
3. Build Command: `npm run build` · Output Directory: `dist`.
4. Add Environment Variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Add a `frontend/vercel.json` SPA rewrite if deploying deep links (`{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`).

### Option B: Netlify
1. Set **Base directory** to `frontend`, **Build command** to `npm run build`, and **Publish directory** to `frontend/dist`.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Site Settings → Environment Variables.
3. Add a `_redirects` rule (`/* /index.html 200`) in `frontend/public/_redirects` for React Router deep links.
