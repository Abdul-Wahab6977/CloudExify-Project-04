# Aurelia — Restaurant Full Stack Application

**CloudExify Summer Internship 2026 — Full Stack Web Development, Month 2, Project 4**

> Fill in the fields below before submitting.

| | |
|---|---|
| **Name** | _your name_ |
| **Registration Number** | _CX-2026-XXXX_ |
| **Restaurant Concept** | Fine Dining — dark, elegant, gold-accented, serif headings |
| **Admin Login (for PM testing)** | `admin@aurelia.com` / `Admin@123` *(create this account, then promote it — see Step 4 below)* |
| **Live Vercel Link** | _https://your-project.vercel.app_ |
| **GitHub Repo** | _https://github.com/your-username/cloudexify-web-p4-yourname_ |

---

## 1. What this is

A full stack restaurant ordering platform with two completely separate experiences:

- **Customer Panel** (`index.html`) — browse the live menu, search & filter by category, build a cart, place an order, and watch its status update in real time (Pending → Preparing → Ready).
- **Admin Panel** (`admin.html`) — a role-gated dashboard with live stats, a real-time orders table with one-click status changes, and full CRUD menu management.

Every order is written straight to Supabase and streams into the admin dashboard immediately via **Supabase Realtime** — no polling, no manual refresh.

## 2. Tech Stack

- **Bootstrap 5** (CDN) — layout & components
- **Vanilla JavaScript** (ES6+, no build step, no framework)
- **Supabase** — Postgres database, Auth, Row Level Security, Realtime
- **Google Fonts** — Cormorant Garamond / Jost / Space Mono
- **Bootstrap Icons**
- Deployed as a static site on **Vercel**

## 3. Folder Structure

```
restaurant-app/
├── index.html              # Customer panel — menu, cart, checkout, order history
├── admin.html               # Admin panel — dashboard, orders, menu management
├── login.html                # Shared login (routes to admin.html or index.html by role)
├── register.html             # Customer registration
├── css/
│   └── style.css              # Full design system (tokens, components, responsive rules)
├── js/
│   ├── supabase.js             # Supabase client init — put your URL/key here
│   ├── ui.js                    # Shared helpers: toasts, currency/date formatting
│   ├── auth.js                   # Register, login, logout, role guards
│   ├── menu.js                    # Fetch + render menu, category filter, live search
│   ├── cart.js                     # Cart logic, sessionStorage persistence
│   ├── orders.js                    # Place order, order history, realtime status sync
│   └── admin.js                      # Admin guard, live stats, orders table, menu CRUD
├── supabase/
│   └── schema.sql                     # Full DB schema + RLS policies + seed menu data
└── README.md
```

## 4. Setup — do this before anything works

### Step 1 — Create your Supabase project
Go to [supabase.com](https://supabase.com), create a free project, and grab your **Project URL** and **anon public key** from *Settings → API*.

### Step 2 — Run the schema
Open *SQL Editor* in your Supabase dashboard, paste in the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it. This creates all three tables (`profiles`, `menu_items`, `orders`), every Row Level Security policy, a **trigger that auto-creates a `profiles` row the instant someone signs up** (this is what makes checkout reliable — see the comments in the file), Realtime on `orders`, and seeds 14 sample dishes so the menu isn't empty on first load.

### Step 3 — Enable Email Auth
In *Authentication → Providers*, confirm **Email** is enabled. You can leave "Confirm email" ON or OFF — either way, the profile row is created immediately by the trigger, so it no longer affects checkout. Turning it **off** just makes local testing faster, since a new user is logged in immediately after registering instead of needing to click a confirmation link.

### Step 4 — Connect the app to your project
Open `js/supabase.js` and replace the two placeholder values:

```js
const SUPABASE_URL = 'https://your-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-public-key-here';
```

> Only ever use the **anon public** key in frontend code — never the `service_role` secret key.

### Step 5 — Create your admin account
Register a normal account through `register.html` (e.g. `admin@aurelia.com`). Then, back in the Supabase SQL Editor, promote it:

```sql
update profiles set role = 'admin' where email = 'admin@aurelia.com';
```

Log out and back in — you'll now be able to open `admin.html`.

## 5. Running locally

No build step, no npm install. Just serve the folder statically, for example:

```bash
npx serve .
# or
python3 -m http.server 5500
```

Opening `index.html` directly via `file://` will not work — Supabase's auth redirects and `fetch` calls require a real `http://` origin.

## 6. Deploying to Vercel

1. Push this folder to a GitHub repo named `cloudexify-web-p4-yourname`.
2. On [vercel.com](https://vercel.com), **Add New Project** → import the repo.
3. Framework preset: **Other** (static site — no build command, no output directory).
4. Deploy. You'll get a link like `yourname-restaurant.vercel.app`.
5. Back in Supabase → *Authentication → URL Configuration*, add that Vercel URL to both **Site URL** and **Redirect URLs**.
6. Test the live link in an incognito window: register a new customer, place an order, then sign in as admin and confirm it appears on the dashboard instantly.

## 7. Feature Checklist (maps to the 4 mandatory mechanics)

- [x] **Supabase Auth** — separate customer/admin sessions via `supabase.auth`
- [x] **Live database orders** — every order is inserted into Postgres and appears in the admin table via a Realtime subscription (`postgres_changes` on `INSERT`)
- [x] **Role-based access** — `requireAdmin()` in `auth.js` blocks non-admins from `admin.html`, enforced twice: once client-side (redirect) and again at the database level (RLS policies)
- [x] **Order status management** — admin status dropdown calls `.update()`; the customer's "My Orders" section subscribes to `UPDATE` events on their own orders and reflects the new status without a refresh

Plus: category filtering, live search, persistent cart (sessionStorage), order confirmation modal, full menu CRUD, 4 live-refreshing stat cards (30s interval + realtime), toast notifications, loading states, and a fully responsive layout down to mobile.

## 8. Notes on image assets

Menu photos use [picsum.photos](https://picsum.photos) placeholder images (free, no attribution required, no copyright restriction) so the app looks complete out of the box. Replace any dish's `image_url` from the admin panel with a real photo whenever you're ready.

## 9. Common gotchas

| Symptom | Fix |
|---|---|
| Blank menu / console error about `SUPABASE_URL` | You haven't edited `js/supabase.js` yet |
| **"Could not place your order. Please try again."** at checkout | Almost always **RLS infinite recursion** on `profiles` (Postgres error `42P17`) — check the browser console. `schema.sql` uses a `security definer` `is_admin()` helper specifically to avoid this; if you edited any admin policy to check `profiles.role` directly with an inline subquery, put it back to calling `is_admin()` instead. Less commonly: the account has no matching row in `profiles` at all — Section 6's backfill query fixes that. |
| Registered but menu still shows "Sign In" | Email confirmation is likely ON in Supabase — check your inbox and confirm, or turn it off for testing (Step 3) |
| Admin login redirects back to the customer menu | The account's `role` in the `profiles` table is still `customer` — run the promote-to-admin SQL (Step 5) |
| Auth works locally but not on Vercel | Add your Vercel URL to Supabase's Redirect URLs (Step 6.5) |
