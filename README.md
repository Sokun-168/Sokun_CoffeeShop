# Artisan Roast — React + Tailwind CSS

This is a React (Vite) + Tailwind CSS v4 rebuild of the original static Bootstrap/HTML
"Artisan Roast" coffee shop site.

## What changed
- **Framework:** plain HTML pages -> React components with client-side routing (react-router-dom)
- **Styling:** Bootstrap 5 -> Tailwind CSS v4 utility classes, with a custom coffee color
  palette and Fraunces/Poppins fonts defined in src/index.css
- **Icons:** Font Awesome CDN -> lucide-react (UI icons) + react-icons/fa (brand icons)
- **Interactivity:** Bootstrap JS tabs/collapse -> React state (menu filters, gallery filters,
  mobile nav, login/register tabs, forms)
- **Content:** all copy, pricing, and images were carried over from the original site;
  order.html (a raw script fragment in the original) is now a proper /order page with a
  working cart built on React state

## Project structure
```
src/
  components/   Navbar, Footer, Layout, StarRating, AdminRoute
  context/      AuthContext.jsx - user session + admin role
  lib/          menuApi.js, galleryApi.js, ordersApi.js - Supabase CRUD calls
  data/         siteData.js - static content not yet in the database (reviews, hours, etc.)
  pages/        Home, Menu, Gallery, Reviews, Reservation, Contact, Login,
                ResetPassword, About, Order
  pages/admin/  AdminDashboard, AdminMenuItems, AdminGalleryItems
public/images/  all original images, unchanged
supabase/       schema.sql (run first), orders_schema.sql (run second),
                services_forms_schema.sql (run third) —
                run all in the Supabase SQL Editor, in that order
```

## Getting started
```bash
npm install
npm run dev       # start the dev server
npm run build      # production build to dist/
npm run preview    # preview the production build
```

## Ordering (user "buy product" CRUD)
The `/order` page now reads live menu items from Supabase and lets a **logged-in** user place
a real order, backed by two tables (`orders` and `order_items` — see
`supabase/orders_schema.sql`, run once after `schema.sql`).

- **Create** — add items to the cart, click "Place Order" while logged in.
- **Read** — the "My Orders" tab lists that user's own past orders with their line items.
  Row Level Security means users can only ever see their own orders — not anyone else's.
- **Update** — a pending order can be cancelled (sets its status to `cancelled`).
- **Delete** — any order can be deleted permanently.

Prices and item names are snapshotted onto each order line at the time it's placed, so an
order's history stays accurate even if that menu item's price changes or it's later deleted
from the admin dashboard.

Admins additionally get an **Orders** tab in `/admin` (see below) showing every customer's
orders — not just their own — with the ability to change status or delete any order.

## Admin Dashboard (Menu + Gallery + Orders)
There's a protected `/admin` page where an admin can add, edit, and delete menu items and
gallery photos, and manage every customer's orders — changes to menu/gallery show up
immediately on the public `/menu` and `/gallery` pages, since both now read from Supabase
instead of hardcoded data.

1. **Run the schema once.** Open `supabase/schema.sql`, copy its contents, and run it in the
   Supabase Dashboard -> SQL Editor -> New query. This creates:
   - `profiles` (tracks who's an admin, auto-filled when someone registers)
   - `menu_items` and `gallery_items` (with Row Level Security: anyone can view, only admins
     can write)
   - seed rows so the site isn't empty on first load
2. **Run the orders schema too**, if you want the Orders tab: open
   `supabase/orders_schema.sql`, copy its contents, and run it the same way. This adds the
   `orders`/`order_items` tables plus the admin policies that let `/admin`'s Orders tab see and
   manage every customer's orders (a regular account still only ever sees its own, under
   "My Orders" on `/order`).
3. **Register a normal account** on `/login` if you haven't already (this creates your
   `profiles` row).
4. **Make yourself admin.** In Supabase Dashboard -> Authentication -> Users, copy your user's
   UID, then run in the SQL Editor:
   ```sql
   update public.profiles set is_admin = true where id = 'PASTE-YOUR-UID-HERE';
   ```
5. **Log out and back in** (or just refresh) — an "Admin" link now appears in the navbar, next
   to your account. It opens `/admin`, which is only reachable by admins (anyone else is
   redirected away), with three tabs: Menu Items, Gallery, and Orders.

You can flag as many accounts as admin as you like by repeating step 4.

**Already set this up and seeing `infinite recursion detected in policy for relation
"profiles"`?** An earlier version of `orders_schema.sql` had a policy that checked admin status
by querying `profiles` from within a policy *on* `profiles` — Postgres re-applies that same
policy to the check itself, looping forever. Run `supabase/fix_recursion.sql` once (SQL
Editor, same as the others) to patch it — it replaces the recursive check with a
`SECURITY DEFINER` function that resolves directly instead of recursing. Both `schema.sql` and
`orders_schema.sql` in this download already use the fixed pattern, so this is only needed if
you ran an earlier copy.

## Supabase Auth (Login page)
The `/login` page is wired up to Supabase Authentication (email/password) via
`src/supabase.js` and `src/context/AuthContext.jsx`. Credentials come from a `.env` file
(not committed to git) rather than being hardcoded.

1. In the [Supabase Dashboard](https://supabase.com/dashboard), create a project (or use an
   existing one).
2. Project Settings -> API -> copy the **Project URL** and the **anon / public key**.
3. Open the `.env` file in the project root and replace the placeholder values:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
   (A blank template also lives in `.env.example` in case `.env` ever gets deleted — copy it to
   `.env` and fill it in the same way.)
4. Authentication -> Providers -> **Email** is enabled by default on new Supabase projects, so
   no extra setup is usually needed. (Optional: under Authentication -> Settings, you can turn
   off "Confirm email" for faster local testing — otherwise new accounts must click a
   confirmation link emailed to them before their first login.)
5. **Restart the dev server** (`Ctrl+C` then `npm run dev`) — Vite only reads `.env` on startup,
   so changes won't take effect with hot-reload alone.
6. Register a new account on `/login`, then log in — the navbar will show the signed-in user's
   name/email with a logout button.

If the login page shows a raw Supabase error message (e.g. about an invalid API key) or the
browser console shows a `[supabase]` warning, it means `.env` still has placeholder values.

### Forgot password
The login page has a "Forgot password?" link that emails a reset link, and `/reset-password`
is the page that link opens to let the user set a new password.

- The emailed link redirects to `${your-site-url}/reset-password`. Supabase only allows
  redirecting to URLs you've explicitly approved:
  - Authentication -> URL Configuration -> **Redirect URLs** -> add
    `http://localhost:5173/reset-password` for local dev, and your deployed URL's version
    (e.g. `https://yourdomain.com/reset-password`) once it's live.
  - If a link redirects somewhere unexpected (or errors out) instead of landing on
    `/reset-password`, this allow-list is almost always why.
- **Open the link in the same browser you requested it from.** Supabase's reset links use a
  one-time code that's matched against a secret stored in that browser's local storage when you
  clicked "Send Reset Link" — opening the email in a different browser, a private/incognito
  window, or an in-app browser (e.g. Gmail's app) will fail the match.
- Each link **works only once** and **expires** after a while — request a fresh one if a link
  is old or was already used.
- `/reset-password` now shows *why* a link failed (expired, invalid, wrong browser) instead of
  hanging silently, with a button to request a new one — if you still see a generic failure,
  check Supabase Dashboard -> Authentication -> Logs for the exact rejection reason.

`.env` is listed in `.gitignore` so your real keys never get committed — always share
`.env.example` (no real values) if you push this project to a repo.

## Notes
- Contact, reservation, and review forms are now wired to Supabase — submissions land in
  `contact_messages`, `reservations`, and `reviews` (see `supabase/services_forms_schema.sql`)
  and can be viewed/managed from the admin dashboard's "Submissions" tab.
- Contact details, social links, opening hours still live in
  `src/data/siteData.js` — menu items, gallery photos, services, orders, and form
  submissions are the parts now backed by Supabase.
