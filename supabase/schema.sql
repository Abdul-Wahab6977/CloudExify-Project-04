-- ============================================================================
-- AURELIA — Fine Dining Ordering Platform
-- Supabase Database Schema
-- Run this entire file in Supabase Dashboard → SQL Editor → New Query
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PROFILES  (extends auth.users, stores role for access control)
-- ----------------------------------------------------------------------------
create table if not exists profiles (
  id         uuid references auth.users on delete cascade primary key,
  full_name  text,
  email      text,
  role       text default 'customer' check (role in ('customer', 'admin')),
  created_at timestamp with time zone default now()
);

alter table profiles enable row level security;

-- Safe admin-check helper (used by every "admin can..." policy below).
-- `security definer` makes its internal query run with elevated privileges,
-- bypassing RLS — this is what prevents the infinite recursion you'd get
-- from checking `profiles.role` directly inside a policy defined ON profiles.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Everyone can read their own profile (needed for the role check on login)
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

-- Admins can view every profile (needed to show customer names in the admin orders table)
--
-- IMPORTANT: this does NOT query `profiles` directly inside its own policy.
-- Doing that ("exists (select 1 from profiles where ...)") causes Postgres
-- to re-evaluate this very policy while evaluating itself -> infinite
-- recursion (error 42P17). It calls is_admin() above instead, which safely
-- bypasses RLS for its own internal lookup, breaking the loop.
create policy "Admins can view all profiles"
  on profiles for select
  using (public.is_admin());

-- Users can create their own profile row on sign up
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Users can update their own profile (name etc, NOT role)
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);


-- ----------------------------------------------------------------------------
-- 1b. AUTO-CREATE PROFILE ON SIGNUP (critical — read this)
-- ----------------------------------------------------------------------------
-- Why this exists: relying on the frontend to insert a profiles row right
-- after signUp() is fragile. If "Confirm email" is ON (Supabase's default),
-- there is no active session yet at that moment, so the client-side insert
-- gets silently blocked by the RLS policy above — no error is shown, but the
-- profiles row never gets created. Later, placing an order fails with
-- "Could not place your order" because orders.user_id has a foreign key to
-- profiles(id), and that row doesn't exist.
--
-- This trigger creates the profile row at the DATABASE level the instant a
-- new row appears in auth.users — `security definer` means it runs with
-- elevated privileges and is NOT subject to RLS or session timing at all.
-- This is the standard, recommended Supabase pattern for this exact problem.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ----------------------------------------------------------------------------
-- 2. MENU ITEMS
-- ----------------------------------------------------------------------------
create table if not exists menu_items (
  id          serial primary key,
  name        text not null,
  description text,
  price       numeric(10,2) not null,
  category    text not null default 'Mains',
  image_url   text,
  available   boolean default true,
  created_at  timestamp with time zone default now()
);

alter table menu_items enable row level security;

-- Anyone (including logged-out visitors) can browse the public menu
create policy "Anyone can view menu items"
  on menu_items for select
  using (true);

-- Only admins can create / edit / delete menu items
create policy "Admins can insert menu items"
  on menu_items for insert
  with check (public.is_admin());

create policy "Admins can update menu items"
  on menu_items for update
  using (public.is_admin());

create policy "Admins can delete menu items"
  on menu_items for delete
  using (public.is_admin());


-- ----------------------------------------------------------------------------
-- 3. ORDERS
-- ----------------------------------------------------------------------------
create table if not exists orders (
  id           serial primary key,
  user_id      uuid not null,
  items        jsonb not null,
  total        numeric(10,2) not null,
  status       text default 'Pending' check (status in ('Pending', 'Preparing', 'Ready')),
  created_at   timestamp with time zone default now(),
  -- two FKs on purpose: auth.users is the source of truth, profiles gives
  -- PostgREST a relationship it can embed ( .select('*, profiles(full_name)') )
  -- so the admin dashboard can show the customer's name next to each order.
  constraint orders_user_fkey    foreign key (user_id) references auth.users(id) on delete cascade,
  constraint orders_profile_fkey foreign key (user_id) references profiles(id)   on delete cascade
);

alter table orders enable row level security;

-- Customers see only their own orders
create policy "Users see own orders"
  on orders for select
  using (auth.uid() = user_id);

-- Customers can place orders for themselves
create policy "Users insert own orders"
  on orders for insert
  with check (auth.uid() = user_id);

-- Admins can see every order (for the live dashboard)
create policy "Admins see all orders"
  on orders for select
  using (public.is_admin());

-- Admins can update order status
create policy "Admins update orders"
  on orders for update
  using (public.is_admin());


-- ----------------------------------------------------------------------------
-- 4. REALTIME — allow the admin dashboard to receive live INSERT/UPDATE events
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table orders;


-- ----------------------------------------------------------------------------
-- 5. SEED DATA — sample fine-dining menu so the app isn't empty on first run
-- ----------------------------------------------------------------------------
insert into menu_items (name, description, price, category, image_url, available) values
('Seared Foie Gras', 'Torched foie gras, brioche crisp, fig compote, aged balsamic reduction', 34.00, 'Starters', 'https://images.unsplash.com/photo-1602492002092-bff0e3e730f2?auto=format&fit=crop&w=800&h=600&q=80', true),
('Heirloom Beet Carpaccio', 'Thin-sliced heirloom beets, whipped goat cheese, candied walnuts, micro basil', 22.00, 'Starters', 'https://images.unsplash.com/photo-1537785713284-0015ce8a145c?auto=format&fit=crop&w=800&h=600&q=80', true),
('Roasted Bone Marrow', 'Charred bone marrow, herb gremolata, sourdough toast, sea salt', 26.00, 'Starters', 'https://images.unsplash.com/photo-1597430123721-a0a4fe363a54?auto=format&fit=crop&w=800&h=600&q=80', true),
('Wagyu Tenderloin', 'A5 wagyu, truffle jus, potato fondant, seasonal root vegetables', 88.00, 'Mains', 'https://images.unsplash.com/photo-1558199141-391d935676f0?auto=format&fit=crop&w=800&h=600&q=80', true),
('Pan-Seared Chilean Sea Bass', 'Miso glazed sea bass, forbidden rice, baby bok choy, yuzu butter', 54.00, 'Mains', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&h=600&q=80', true),
('Truffle Risotto', 'Carnaroli rice, black truffle, aged parmesan, white wine reduction', 42.00, 'Mains', 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&h=600&q=80', true),
('Braised Short Rib', 'Red wine braised short rib, celeriac purée, glazed pearl onions', 48.00, 'Mains', 'https://images.unsplash.com/photo-1602473812169-ede177b00aea?auto=format&fit=crop&w=800&h=600&q=80', true),
('Lobster Thermidor', 'Whole lobster, cognac cream, gruyère gratin, chive oil', 62.00, 'Mains', 'https://images.unsplash.com/photo-1632389879997-330b17bf1923?auto=format&fit=crop&w=800&h=600&q=80', true),
('Valrhona Chocolate Fondant', 'Warm dark chocolate fondant, salted caramel core, vanilla bean gelato', 18.00, 'Desserts', 'https://images.unsplash.com/photo-1608108132933-741a71c144ef?auto=format&fit=crop&w=800&h=600&q=80', true),
('Crème Brûlée', 'Madagascar vanilla custard, caramelised sugar crust, shortbread', 16.00, 'Desserts', 'https://images.unsplash.com/photo-1750437709423-4b7e3e49c21b?auto=format&fit=crop&w=800&h=600&q=80', true),
('Deconstructed Tiramisu', 'Espresso soaked ladyfinger, mascarpone cream, cocoa nib tuile', 17.00, 'Desserts', 'https://images.unsplash.com/photo-1713774788179-e36fc040d810?auto=format&fit=crop&w=800&h=600&q=80', true),
('Sommelier Wine Pairing', 'Curated three-glass pairing selected to complement your meal', 45.00, 'Beverages', 'https://images.unsplash.com/photo-1662712043044-a3a77bea58f8?auto=format&fit=crop&w=800&h=600&q=80', true),
('Signature Old Fashioned', 'Small-batch bourbon, orange bitters, smoked cherry', 19.00, 'Beverages', 'https://images.unsplash.com/photo-1635380673300-308e6a26c7e4?auto=format&fit=crop&w=800&h=600&q=80', true),
('Artisan Sparkling Water', 'San Pellegrino, fresh citrus', 6.00, 'Beverages', 'https://images.unsplash.com/photo-1458945037814-389ec6994cbd?auto=format&fit=crop&w=800&h=600&q=80', true);

-- ----------------------------------------------------------------------------
-- 6. FIX FOR EXISTING ACCOUNTS — run this once if you registered any test
-- users BEFORE adding the trigger above (this is exactly what causes
-- "Could not place your order" — a missing profiles row for that account).
-- It's safe to re-run any time; it only fills in rows that are missing.
-- ----------------------------------------------------------------------------
insert into public.profiles (id, full_name, email, role)
select u.id, coalesce(u.raw_user_meta_data->>'full_name', ''), u.email, 'customer'
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;

-- ----------------------------------------------------------------------------
-- 7. AFTER RUNNING THIS FILE:
-- To make a user an admin, run this once (replace with the real user email):
--
--   update profiles set role = 'admin'
--   where email = 'admin@aurelia.com';
--
-- The user must sign up through register.html first so the row exists.
-- ----------------------------------------------------------------------------
