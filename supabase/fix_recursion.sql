-- ============================================================================
-- Artisan Roast — Fix: "infinite recursion detected in policy for relation
-- profiles"
--
-- Cause: the "Admins can view all profiles" policy (added in
-- orders_schema.sql) checks admin status with a subquery ON THE PROFILES
-- TABLE ITSELF. Postgres re-applies every policy on "profiles" to that
-- subquery too, which re-triggers the same policy — infinite recursion.
--
-- Fix: check admin status through a SECURITY DEFINER function instead. Such
-- a function runs with the privileges of its owner (the table owner in the
-- SQL Editor), which bypasses RLS entirely, so the check no longer recurses.
--
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to re-run.
-- ============================================================================

create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select is_admin from public.profiles where id = uid),
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- Re-create every "Admins can ..." policy using public.is_admin() instead of
-- an inline subquery, so none of them can recurse.
-- ----------------------------------------------------------------------------

-- profiles
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

-- menu_items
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

-- gallery_items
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

-- orders (only if supabase/orders_schema.sql has been run — these no-op
-- harmlessly with a notice if the table doesn't exist yet)
do $$
begin
  if to_regclass('public.orders') is not null then
    drop policy if exists "Admins can view all orders" on public.orders;
    create policy "Admins can view all orders"
      on public.orders for select
      using (public.is_admin());

    drop policy if exists "Admins can update all orders" on public.orders;
    create policy "Admins can update all orders"
      on public.orders for update
      using (public.is_admin());

    drop policy if exists "Admins can delete all orders" on public.orders;
    create policy "Admins can delete all orders"
      on public.orders for delete
      using (public.is_admin());
  end if;

  if to_regclass('public.order_items') is not null then
    drop policy if exists "Admins can view all order items" on public.order_items;
    create policy "Admins can view all order items"
      on public.order_items for select
      using (public.is_admin());
  end if;
end $$;

-- ============================================================================
-- Done. Refresh the app — the "infinite recursion" error should be gone and
-- admin access to profiles/menu/gallery/orders should work as before.
-- ============================================================================
