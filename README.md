<div align="center">

# 🍽️ Aurelia

### Fine Dining, Reimagined — A Full Stack Restaurant Ordering Platform

*A production-style customer ordering experience and role-gated admin dashboard, built on a real-time Postgres backend.*

<br>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![Status](https://img.shields.io/badge/status-live-2EA44F?style=flat-square)
![No Build Step](https://img.shields.io/badge/build_step-none-informational?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

**[🔗 Live Demo](#)** &nbsp;·&nbsp; **[🐛 Report a Bug](../../issues)** &nbsp;·&nbsp; **[✨ Request a Feature](../../issues)**

</div>

<br>

> **CloudExify Summer Internship 2026** — Full Stack Web Development, Month 2, Project 4
>
> | | |
> |---|---|
> | 👤 **Name** | Abdul Wahab |
> | 🆔 **Registration No.** | CX-INT-2026-GEN-0191 |
> | 🎨 **Concept** | Fine Dining — dark, elegant theme with antique-gold accents |
> | 🔑 **Admin Demo Login** | `admin@aurelia.com` / `Admin@123` |
> | 🌍 **Live Link** | cloud-exify-project-04.vercel.app |

<br>

## 📖 About The Project

Most "restaurant website" tutorials are static menus with no real functionality behind them. **Aurelia is different.** It's a working ordering system with two fully separate, authenticated experiences — a customer-facing storefront and an owner-facing admin dashboard — backed by a real Postgres database with Row Level Security.

Every order a customer places is written straight into the database and appears **instantly** in the admin dashboard through a live Supabase Realtime subscription — no polling, no manual refresh, no fake data.

<br>

## ✨ Features

<table>
<tr>
<td valign="top" width="50%">

### 🍴 Customer Experience
- 🔐 Email/password registration & secure sessions
- 🍽️ Live menu pulled straight from the database
- 🏷️ Category filters (Starters, Mains, Desserts, Beverages)
- 🔍 Instant live search as you type
- 🛒 Persistent cart that survives a page refresh
- 📦 One-click checkout, saved straight to Postgres
- 📊 Order history with **live-updating** status badges
- 📱 Fully responsive, mobile-first layout

</td>
<td valign="top" width="50%">

### 👨‍💼 Admin Dashboard
- 🔒 Role-gated access — enforced client-side **and** at the database level
- 📈 Four live stat cards (orders, revenue, pending, menu size)
- 📋 Real-time orders table — new orders appear with zero refresh
- 🔁 One-click order status control (Pending → Preparing → Ready)
- 🍔 Full menu CRUD — create, edit, delete, toggle availability
- 🔔 Toast notifications on every action
- ⏱️ Stats auto-refresh every 30 seconds

</td>
</tr>
</table>

<br>

## 🛠️ Built With

| Layer | Technology | Why |
|---|---|---|
| Markup & Styling | **HTML5 / CSS3** | Custom design system — no CSS framework opinions baked in |
| UI Components | **Bootstrap 5** (CDN) | Grid, offcanvas, modals — responsive out of the box |
| Application Logic | **Vanilla JavaScript (ES6+)** | Zero build step, zero dependencies to install |
| Backend & Database | **Supabase** | Postgres, Auth, Row Level Security, and Realtime — all managed |
| Hosting | **Vercel** | Static deployment straight from GitHub |
| Type & Icons | **Google Fonts, Bootstrap Icons** | Cormorant Garamond, Jost, Space Mono |

> There is no separate backend server to deploy or manage — **Supabase *is* the backend.** The frontend talks to it directly over its REST/Realtime API.

<br>

## 📸 Screenshots

| Menu Page | Cart | Admin Dashboard |
|---|---|---|
| ![Menu](D:\Internships\CloudExify\Aurelia Restaurant\Screenshots\Menu.png) | ![Cart](D:\Internships\CloudExify\Aurelia Restaurant\Screenshots\Cart.png) | ![Admin](D:\Internships\CloudExify\Aurelia Restaurant\Screenshots\Admin Dashboard.png) |

<br>

## 🏗️ Architecture

```
┌─────────────────────┐        REST / Realtime API        ┌──────────────────────┐
│   Browser (Client)   │ ─────────────────────────────────▶ │       Supabase        │
│                      │                                     │                       │
│  index.html          │        HTTPS over anon key          │  • Postgres Database  │
│  admin.html          │ ◀───────────────────────────────── │  • Auth (JWT sessions)│
│  login / register    │        Live order updates           │  • Row Level Security │
│  Bootstrap + vanilla │ ◀═══════════════════════════════════│  • Realtime channels  │
│  JS (no build step)  │                                     │                       │
└─────────────────────┘                                     └──────────────────────┘
          │
          │  Static files served by
          ▼
┌─────────────────────┐
│        Vercel        │
└─────────────────────┘
```

<br>

## 📂 Project Structure

```
restaurant-app/
├── index.html              # Customer panel — menu, cart, checkout, order history
├── admin.html               # Admin panel — dashboard, orders, menu management
├── login.html                # Shared login (routes by role after auth)
├── register.html             # Customer registration
├── css/
│   └── style.css              # Full design system — tokens, components, responsive rules
├── js/
│   ├── supabase.js             # Supabase client init — your URL/key go here
│   ├── ui.js                    # Shared helpers: toasts, currency/date formatting
│   ├── auth.js                   # Register, login, logout, role guards
│   ├── menu.js                    # Fetch + render menu, category filter, live search
│   ├── cart.js                     # Cart logic, sessionStorage persistence
│   ├── orders.js                    # Place order, order history, realtime status sync
│   └── admin.js                      # Admin guard, live stats, orders table, menu CRUD
├── supabase/
│   └── schema.sql                     # Tables, RLS policies, triggers, seed data
└── README.md
```

<br>

## 🚀 Getting Started

### ✅ Prerequisites
- A free [Supabase](https://supabase.com) account
- A free [Vercel](https://vercel.com) account (for deployment)
- Any static file server for local testing — Node.js **or** Python both work

### 1️⃣ Create your Supabase project
Go to [supabase.com](https://supabase.com) → **New Project**. Once it's ready, grab your **Project URL** and **anon public key** from *Settings → API*.

### 2️⃣ Run the database schema
Open **SQL Editor** in your Supabase dashboard, paste in the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it. This single script creates:

- 🗂️ All three tables — `profiles`, `menu_items`, `orders`
- 🛡️ Every Row Level Security policy (customer vs. admin access)
- ⚙️ A `security definer` helper (`is_admin()`) so admin policy checks never hit RLS recursion
- 🪄 A trigger that auto-creates a `profiles` row the instant someone signs up
- 📡 Realtime enabled on the `orders` table
- 🌱 14 seeded sample dishes so the menu isn't empty on first load

### 3️⃣ Enable Email Auth
In *Authentication → Providers*, confirm **Email** is switched on. "Confirm email" can stay ON or OFF either way — the profiles trigger handles account setup regardless.

### 4️⃣ Connect the app to your project
Open `js/supabase.js` and swap in your own values:

```js
const SUPABASE_URL = 'https://mrlcwwfujyupmyupacib.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kI744zfVFAHkSIhZ8igD-Q_wrxgz_9m';
```

> ⚠️ Only ever use the **anon public** key here — never the `service_role` secret key. The anon key is safe to expose publicly; real protection comes from the RLS policies in `schema.sql`.

### 5️⃣ Create your admin account
Register a normal account through `register.html`, then promote it from the SQL Editor:

```sql
update profiles set role = 'admin' where email = 'admin@aurelia.com';
```

Log out and back in — `admin.html` is now accessible.

<br>

## ▶️ Running Locally

No `npm install`, no build step — just serve the folder over `http://`:

```bash
npx serve .
# — or —
python3 -m http.server 5500
```

> 🚫 Opening `index.html` directly via `file://` will **not** work — Supabase's auth and `fetch` calls require a real HTTP origin.

<br>

## 🌍 Deployment (Vercel)

| Step | Action |
|---|---|
| 1 | Push this repo to GitHub |
| 2 | On [vercel.com](https://vercel.com), **Add New Project** → import the repo |
| 3 | Framework Preset: **Other** — leave Build Command & Output Directory blank |
| 4 | Click **Deploy** |
| 5 | Copy your live `cloud-exify-project-04.vercel.app` link |
| 6 | In Supabase → *Authentication → URL Configuration*, add that link to **both** Site URL and Redirect URLs |
| 7 | Test the live link in an incognito window end-to-end |

<br>

## ✅ Feature Checklist

Maps directly to the four mandatory full stack mechanics:

- [x] **Supabase Auth** — separate, secure customer/admin sessions
- [x] **Live database orders** — every order streams into the admin table via Realtime, no polling
- [x] **Role-based access** — enforced twice: client-side redirect *and* database-level RLS
- [x] **Order status management** — admin updates flow live back to the customer's order history

Plus: category filters, live search, persistent cart, order confirmation modal, full menu CRUD, auto-refreshing stat cards, toast notifications, loading states, and a fully responsive layout.

<br>

## 🗺️ Roadmap

- [ ] ⭐ Wishlist / favorites saved to Supabase
- [ ] 📊 Export orders to CSV from the admin panel
- [ ] 🔃 Sort menu by price (low → high / high → low)
- [ ] 🚦 Admin toggle for live item availability
- [ ] 🏎️ Lighthouse performance pass (target 85+)

<br>

## 🩹 Troubleshooting

| Symptom | Fix |
|---|---|
| Blank menu / console error about `SUPABASE_URL` | `js/supabase.js` still has placeholder values |
| `infinite recursion detected in policy for relation "profiles"` | An admin RLS policy is querying `profiles` directly instead of through the `is_admin()` helper — see the comments in `schema.sql` |
| "Could not place your order" at checkout | Check the browser console for the real Postgres error — usually the recursion issue above, or a missing `profiles` row (re-run the backfill query in `schema.sql`) |
| Registered but menu still shows "Sign In" | Email confirmation is ON — check your inbox, or disable it in Supabase for faster local testing |
| Admin login redirects back to the customer menu | That account's `role` is still `customer` — run the promote-to-admin SQL above |
| Auth works locally but not on Vercel | Add your live Vercel URL to Supabase's Redirect URLs |

<br>

## 🖼️ Image Assets

Menu photos use [picsum.photos](https://picsum.photos) placeholders (free, no attribution required) so the app looks complete out of the box. Swap any dish's `image_url` from the admin panel for real photography whenever you're ready.

<br>

## 📄 License

Distributed under the MIT License. This is an educational project built for the CloudExify Summer Internship 2026.

<br>

## 🙏 Acknowledgments

- [CloudExify](https://cloudexify.site) — Summer Internship 2026 curriculum
- [Supabase](https://supabase.com) — the open source Firebase alternative
- [Bootstrap](https://getbootstrap.com) & [Bootstrap Icons](https://icons.getbootstrap.com)
- [Google Fonts](https://fonts.google.com) — Cormorant Garamond, Jost, Space Mono

<br>

<div align="center">

Built with 🖤 and a lot of gold accents.

</div>
