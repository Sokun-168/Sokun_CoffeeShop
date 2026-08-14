-- ============================================================================
-- Artisan Roast — Services + form submissions schema
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Requires supabase/schema.sql to have been run first (needs public.is_admin()).
-- Safe to re-run.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. SERVICES — what the shop offers (catering, Wi-Fi, events, etc.).
--    Shown on the public /services page. Public can read; only admins can
--    add / edit / delete (full CRUD from the Admin Dashboard).
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon text not null default 'Coffee', -- lucide icon name
  price numeric(10, 2),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "Anyone can view services" on public.services;
create policy "Anyone can view services"
  on public.services for select
  using (true);

drop policy if exists "Admins can insert services" on public.services;
create policy "Admins can insert services"
  on public.services for insert
  with check (public.is_admin());

drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services"
  on public.services for update
  using (public.is_admin());

drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services"
  on public.services for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. CONTACT MESSAGES — submissions from the /contact form.
--    Public can insert; only admins can view / delete.
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "Admins can view contact messages" on public.contact_messages;
create policy "Admins can view contact messages"
  on public.contact_messages for select
  using (public.is_admin());

drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. RESERVATIONS — submissions from the /reservation form.
--    Public can insert; admins can view, change status, or delete.
-- ----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  reservation_date date not null,
  reservation_time time not null,
  guests int not null default 1,
  status text not null default 'pending', -- pending | confirmed | cancelled
  created_at timestamptz not null default now()
);

alter table public.reservations enable row level security;

drop policy if exists "Anyone can make a reservation" on public.reservations;
create policy "Anyone can make a reservation"
  on public.reservations for insert
  with check (true);

drop policy if exists "Admins can view reservations" on public.reservations;
create policy "Admins can view reservations"
  on public.reservations for select
  using (public.is_admin());

drop policy if exists "Admins can update reservations" on public.reservations;
create policy "Admins can update reservations"
  on public.reservations for update
  using (public.is_admin());

drop policy if exists "Admins can delete reservations" on public.reservations;
create policy "Admins can delete reservations"
  on public.reservations for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. REVIEWS — submissions from the /reviews form. Public can read (so new
--    reviews show up immediately) and insert; only admins can delete.
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating int not null default 5 check (rating between 1 and 5),
  text text not null,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "Anyone can view reviews" on public.reviews;
create policy "Anyone can view reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Anyone can submit a review" on public.reviews;
create policy "Anyone can submit a review"
  on public.reviews for insert
  with check (true);

drop policy if exists "Admins can delete reviews" on public.reviews;
create policy "Admins can delete reviews"
  on public.reviews for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. SEED SERVICES — a few defaults so /services isn't empty on first load.
-- ----------------------------------------------------------------------------
insert into public.services (name, description, icon, price, sort_order)
select * from (values
  ('Catering', 'Custom coffee and pastry catering for offices, weddings, and events.', 'UtensilsCrossed', 150.00, 1),
  ('Barista Training', 'Hands-on espresso and latte art workshops for small groups.', 'GraduationCap', 90.00, 2),
  ('Coffee Subscriptions', 'Weekly or monthly delivery of freshly roasted single-origin beans.', 'Package', 25.00, 3),
  ('Private Events', 'Book our space for meetings, celebrations, and community gatherings.', 'PartyPopper', 200.00, 4),
  ('Free Wi-Fi', 'Fast, free Wi-Fi available for all guests while you work or study.', 'Wifi', null, 5),
  ('Bean Retail', 'Purchase premium roasted beans by the bag to brew at home.', 'ShoppingBag', 12.00, 6)
) as v(name, description, icon, price, sort_order)
where not exists (select 1 from public.services);


drop table if exists public.reservations cascade;

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  reservation_date date not null,
  reservation_time time not null,
  guests int not null default 1,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.reservations enable row level security;

drop policy if exists "Anyone can make a reservation" on public.reservations;
create policy "Anyone can make a reservation"
  on public.reservations for insert
  with check (true);

select 'INSERT POLICIES: ' || count(*) from pg_policies
where tablename = 'reservations' and cmd = 'INSERT';

set role anon;
insert into public.reservations (name, email, reservation_date, reservation_time, guests)
values ('Test', 'test@test.com', '2026-08-14', '14:30', 2)
returning 'ANON INSERT OK: ' || id;
reset role;

alter table public.reservations disable row level security;
alter table public.contact_messages disable row level security;
alter table public.reviews disable row level security;