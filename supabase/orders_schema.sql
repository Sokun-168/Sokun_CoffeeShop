-- ============================================================================
-- Artisan Roast — Orders schema (user "buy product" CRUD)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Requires supabase/schema.sql to have been run first (needs menu_items, profiles).
-- Safe to re-run.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ORDERS — one row per order placed by a logged-in user.
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  status text not null default 'pending', -- pending | cancelled | completed
  total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Users can only ever see/manage their OWN orders.
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own orders" on public.orders;
create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own orders" on public.orders;
create policy "Users can update own orders"
  on public.orders for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own orders" on public.orders;
create policy "Users can delete own orders"
  on public.orders for delete
  using (auth.uid() = user_id);

-- Admins can view every order (handy for a future "all orders" admin view).
drop policy if exists "Admins can view all orders" on public.orders;
create policy "Admins can view all orders"
  on public.orders for select
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. ORDER ITEMS — line items for each order. Name/price are snapshotted at
--    order time so historical orders stay accurate even if a menu item's
--    price changes or the item is deleted later.
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  menu_item_id uuid references public.menu_items on delete set null,
  name text not null,
  price numeric(10, 2) not null default 0,
  quantity int not null default 1,
  created_at timestamptz not null default now()
);

alter table public.order_items enable row level security;

drop policy if exists "Users can view own order items" on public.order_items;
create policy "Users can view own order items"
  on public.order_items for select
  using (exists (select 1 from public.orders where id = order_id and user_id = auth.uid()));

drop policy if exists "Users can insert own order items" on public.order_items;
create policy "Users can insert own order items"
  on public.order_items for insert
  with check (exists (select 1 from public.orders where id = order_id and user_id = auth.uid()));

drop policy if exists "Users can delete own order items" on public.order_items;
create policy "Users can delete own order items"
  on public.order_items for delete
  using (exists (select 1 from public.orders where id = order_id and user_id = auth.uid()));

drop policy if exists "Admins can view all order items" on public.order_items;
create policy "Admins can view all order items"
  on public.order_items for select
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. ADMIN ORDER MANAGEMENT — lets admins see every customer's order (with
--    who placed it), change its status, and delete it from the Admin
--    Dashboard's "Orders" tab.
--
--    NOTE: the profiles.email column, the public.is_admin() function, and
--    the "Admins can view all profiles" policy now live in schema.sql
--    (run that first — it's a prerequisite for this file). Re-running the
--    block below is still safe if schema.sql already created them.
-- ----------------------------------------------------------------------------

-- Admins can change order status (e.g. mark completed) and remove orders.
drop policy if exists "Admins can update all orders" on public.orders;
create policy "Admins can update all orders"
  on public.orders for update
  using (public.is_admin());

drop policy if exists "Admins can delete all orders" on public.orders;
create policy "Admins can delete all orders"
  on public.orders for delete
  using (public.is_admin());

-- ============================================================================
-- That's it. The app performs:
--   CREATE — placing an order inserts one "orders" row + its "order_items"
--   READ   — "My Orders" lists the signed-in user's own orders (and nobody
--            else's, thanks to the RLS policies above). Admins additionally
--            get an "Orders" tab in /admin listing EVERY customer's orders.
--   UPDATE — cancelling a pending order sets status = 'cancelled'. Admins can
--            set any status (pending / completed / cancelled) from /admin.
--   DELETE — deleting an order removes it (and its items, via cascade).
--            Admins can delete any customer's order from /admin.
-- ============================================================================
