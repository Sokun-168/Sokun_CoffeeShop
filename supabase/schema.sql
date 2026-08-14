-- ============================================================================
-- Artisan Roast — Admin Dashboard schema
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to re-run: uses "if not exists" / "or replace" everywhere.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PROFILES — one row per signed-up user, holds the is_admin flag.
--    A row is created automatically whenever someone registers.
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Safety net for databases where "profiles" already existed before this
-- column was added to the CREATE TABLE above (CREATE TABLE IF NOT EXISTS is
-- a no-op on an existing table, so this covers that case explicitly).
alter table public.profiles add column if not exists email text;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Admin check as a SECURITY DEFINER function rather than an inline subquery.
-- This matters specifically for policies ON the profiles table itself: an
-- inline "exists (select ... from profiles ...)" subquery would be subject
-- to RLS again, re-triggering the same policy — infinite recursion. A
-- SECURITY DEFINER function runs with its owner's privileges (bypassing RLS
-- internally), so the check resolves directly instead of recursing.
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = uid), false);
$$;

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

-- Auto-create a profile row whenever a new user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (new.id, new.raw_user_meta_data ->> 'display_name', new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profile rows for any accounts that registered before this script ran.
insert into public.profiles (id, display_name, email)
select id, raw_user_meta_data ->> 'display_name', email
from auth.users
on conflict (id) do update set email = excluded.email;

-- ----------------------------------------------------------------------------
-- 2. MENU ITEMS — coffee/food shown on the public Menu page.
--    Public can read. Only admins can add/edit/delete.
-- ----------------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null default 0,
  image_url text,
  category text not null default 'coffee', -- coffee | tea | bakery | desserts
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;

drop policy if exists "Anyone can view menu items" on public.menu_items;
create policy "Anyone can view menu items"
  on public.menu_items for select
  using (true);

drop policy if exists "Admins can insert menu items" on public.menu_items;
create policy "Admins can insert menu items"
  on public.menu_items for insert
  with check (public.is_admin());

drop policy if exists "Admins can update menu items" on public.menu_items;
create policy "Admins can update menu items"
  on public.menu_items for update
  using (public.is_admin());

drop policy if exists "Admins can delete menu items" on public.menu_items;
create policy "Admins can delete menu items"
  on public.menu_items for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. GALLERY ITEMS — photos shown on the public Gallery page.
--    Public can read. Only admins can add/edit/delete.
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  image_url text not null,
  tag text not null default 'coffee', -- coffee | space | treats
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;

drop policy if exists "Anyone can view gallery items" on public.gallery_items;
create policy "Anyone can view gallery items"
  on public.gallery_items for select
  using (true);

drop policy if exists "Admins can insert gallery items" on public.gallery_items;
create policy "Admins can insert gallery items"
  on public.gallery_items for insert
  with check (public.is_admin());

drop policy if exists "Admins can update gallery items" on public.gallery_items;
create policy "Admins can update gallery items"
  on public.gallery_items for update
  using (public.is_admin());

drop policy if exists "Admins can delete gallery items" on public.gallery_items;
create policy "Admins can delete gallery items"
  on public.gallery_items for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. SEED DATA — carries over the original hardcoded menu/gallery so the site
--    isn't empty after switching to the database. Safe to delete/edit freely
--    from the Admin Dashboard afterwards.
-- ----------------------------------------------------------------------------
insert into public.menu_items (name, description, price, image_url, category, sort_order)
select * from (values
  ('Espresso', 'Strong and rich coffee shot made from premium roasted beans.', 3.50, '/images/espresso.png', 'coffee', 1),
  ('Caramel Latte', 'Smooth espresso blended with steamed milk and caramel.', 4.50, '/images/latte.png', 'coffee', 2),
  ('Cappuccino', 'Classic Italian coffee topped with creamy milk foam.', 4.75, '/images/cappuccino.png', 'coffee', 3),
  ('Mocha', 'Espresso mixed with chocolate and steamed milk.', 5.00, '/images/mocha.png', 'coffee', 4),
  ('Americano', 'Espresso diluted with hot water for a smooth flavor.', 3.75, '/images/americano.png', 'coffee', 5),
  ('Cold Brew', 'Slow-steeped coffee served chilled and refreshing.', 4.25, '/images/coldbrew.png', 'coffee', 6),
  ('Green Tea', 'Fresh organic green tea with natural antioxidants.', 3.50, '/images/green-tea.png', 'tea', 7),
  ('Sea Salt Caramel Latte', 'Rich espresso with smooth micro-foam and a savory-sweet caramel drizzle.', 5.50, '/images/signature-latte.png', 'coffee', 8),
  ('Essiac Tea', 'A traditional herbal tea blend, caffeine-free.', 1.50, '/images/tea.png', 'tea', 9),
  ('Almond Praline Croissant', 'Flaky, buttery layers filled with sweet almond paste and topped with toasted flakes.', 4.25, '/images/signature-croissant.png', 'bakery', 10),
  ('Butter Croissant', 'Freshly baked every morning.', 2.50, '/images/croissant.png', 'bakery', 11),
  ('Beef Burger', 'Piled high with all your favorite toppings.', 2.50, '/images/burger.png', 'desserts', 12)
) as v(name, description, price, image_url, category, sort_order)
where not exists (select 1 from public.menu_items);

insert into public.gallery_items (title, caption, image_url, tag, sort_order)
select * from (values
  ('The Perfect Pour', 'Precision micro-extracted shots', '/images/Espresso_extraction.png', 'coffee', 1),
  ('Cozy Nooks', 'Your home away from home', '/images/Cozy_seating.png', 'space', 2),
  ('Barista Craft', 'Hand-poured with passion', '/images/Barista_creating.png', 'coffee', 3),
  ('Morning Bake', 'Oven-fresh artisan treats', '/images/Fresh_croissants.png', 'treats', 4),
  ('Slow Drip Brew', 'Highlighting single-origin profiles', '/images/V60_Pour.png', 'coffee', 5),
  ('Artisan Community', 'Where good conversations spark', '/images/People_gathering.png', 'space', 6)
) as v(title, caption, image_url, tag, sort_order)
where not exists (select 1 from public.gallery_items);

-- ============================================================================
-- 5. MAKE YOURSELF ADMIN — run this LAST, after you've registered an account
--    on the site at least once (so your profile row exists).
--
--    Find your user id in: Supabase Dashboard -> Authentication -> Users
--    (copy the "UID" column for your email), then run:
--
--    update public.profiles set is_admin = true where id = 'PASTE-YOUR-UID-HERE';
--
--    You can flag as many accounts as admin as you like the same way.
-- ============================================================================
