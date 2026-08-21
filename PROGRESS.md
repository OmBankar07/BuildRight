# BuildRight — Build Progress Log

This tracks what's been completed against the original feature request, so it's
clear at a glance what's real, what's stubbed, and what's intentionally out of
scope. Updated as work continues across sessions.

## ✅ Stage 1 — Backend Core (done)

All new, all syntax-checked (`node --check` + a static import/export
resolution pass — every local import verified to resolve to a real export).

- **Auth**: admin registration gated behind `ADMIN_INVITE_CODE`, remember-me
  (30-day token), login/register events written to the audit log.
- **Product**: public catalog (search/filter/sort/paginate), supplier CRUD,
  image upload (multer, 5MB/6 files), stock management, specifications.
- **Category**: public reads, admin-only writes.
- **Order**: cart → order (server-side price/stock validation, stock
  decrement), customer/supplier/admin views, status lifecycle with tracking
  history + notifications, PDF invoice download.
- **Review**: create/list/delete, auto-recalculates product + supplier
  ratings.
- **Notification**: list/read/mark-all-read/delete, plus an internal
  `notify()` helper other modules call.
- **Customer**: dashboard stats, wishlist, profile, change password,
  preferences.
- **Supplier**: dashboard stats (real sales chart, status breakdown), a
  customers-who've-ordered aggregation, profile.
- **Admin**: dashboard analytics, user management, supplier approval,
  product moderation, order oversight, contact messages, reviews, CSV
  export, and a **real** activity/audit log (backs "Activity/Security/Login
  Logs" with genuine data).
- **Seed script** (`npm run seed`): demo customer/supplier/admin accounts +
  6 categories + 8 sample products.

## ✅ Stage 2 — Supplier Dashboard frontend (done)

Wired to the Stage 1 APIs, matching the existing visual design exactly (same
`DashboardShell`, `StatCard`, navy/orange theme, Tailwind utility classes).

- Dashboard home (real stats + sales chart + top products), Products (full
  CRUD, image upload, specs editor, search/filter/pagination), Inventory
  (low-stock flagging, inline stock edit), Orders (accept/reject/dispatch/
  deliver with status tabs), Customers (derived from orders), Analytics
  (revenue trend + order-status pie chart), Notifications (shared feed
  component — reusable by Admin/Customer later), Profile, Settings
  (change password + email preference toggle).
- New shared UI: `Modal`, `ConfirmDialog`, `Skeleton`, `EmptyState`,
  `Pagination`, `NotificationsFeed` — reusable by the Admin dashboard next.
- Fixed along the way: Vite dev proxy was missing `/uploads` (product images
  would 404 in dev); multipart form fields (`address`, `specifications`)
  needed server-side JSON parsing since FormData always sends strings.

**Known minor gap:** an unapproved supplier can navigate directly to
`/supplier/products` (via URL or sidebar) before hitting the "pending
approval" screen that only guards the dashboard home. The backend still
correctly blocks product creation either way (403), so this is a UX polish
item, not a security gap.

## ✅ Stage 3 — Admin Dashboard frontend (done)

All 13 pages, wired to the Stage 1 admin APIs: Dashboard home (revenue area
chart + recent activity feed), Users (search/filter/block/delete), Suppliers
(pending-approval queue + approve/reject + full list with block toggle),
Products (moderation: status changes, delete), Orders (view all, cancel,
download invoice), Categories (full CRUD), Reviews (moderate/delete),
Messages (contact form submissions: resolve/delete), Revenue (dedicated
deep-dive: trend, order-status mix, top suppliers by revenue), Reports (CSV
export), Activity Log (the real audit trail), Notifications (shared feed,
reused from Supplier), Profile, Settings.

**Two real bugs were caught and fixed during review** (the frontend for these
was built assuming richer backend responses than the backend actually
returned):
- `admin/dashboard-stats` didn't return `orderStatusBreakdown` or
  `topSuppliersByRevenue`, which the Revenue page needed — added both as
  proper Mongo aggregations (order status counts; top-5 suppliers by
  delivered-order revenue with a populated company name).
- `admin/reviews` wasn't populating `product` or `supplier` on each review,
  so the Reviews page's "On" column always showed "—" — added
  `.populate('product', 'name')` and `.populate('supplier', ...)`.

Also removed `pages/DashboardPlaceholder.jsx` — a Phase 1 leftover no longer
referenced anywhere now that all three dashboards have real routers.

Every file (backend + frontend, all three dashboards) has been re-verified
end-to-end after these fixes: `node --check` on every server file, an
`esbuild` JSX compile on every client file, and a static import/export
resolution pass confirming every local import actually resolves to a real
export. Zero failures on the latest sweep.

## ✅ Stage 4 — Customer Dashboard rewiring + Auth pages + polish (done)

All customer-facing pages switched from Phase 1 mock data to the real
backend, plus the auth gaps from the original request are now closed.

- **Products**: real catalog with search/filter/sort/pagination, real
  wishlist toggling (heart icon reflects actual saved state).
- **Cart**: already backend-agnostic (localStorage-based) — fixed the
  delivery-fee display to match the backend's actual ₹150-under-₹5000-free
  logic instead of a hardcoded flat fee.
- **Checkout**: this was the biggest gap — it previously never called the
  backend at all (`setTimeout` + `clearCart()`, no order was ever created).
  Now posts a real order to `/api/orders`, added the missing "State" field
  the backend needs.
- **Orders**: real order history, real PDF invoice download, and a
  redesigned rating flow that handles multi-item/multi-supplier orders
  (the old mock only ever assumed one item per order).
- **Wishlist, Categories, Notifications**: wired to real APIs; Notifications
  now reuses the same shared feed component as Supplier/Admin.
- **Dashboard home**: real stats, recent orders, recommended products.
- **Profile**: real save, added avatar upload (matching the Supplier/Admin
  profile pattern).
- **Settings**: real password change, real email-notification and
  review-visibility preference toggles (added a `reviewVisibility` field
  since the mock UI referenced a concept the backend didn't have yet).
  Two-factor auth button now honestly says "coming soon" instead of doing
  nothing silently. **Fixed a real bug**: the Logout button here only
  showed a toast and never actually called `logout()` — the user stayed
  signed in.
- **AI Estimator dashboard**: found and fixed a severe pre-existing bug —
  `const [result, setResult] = watch([''], null)` is not valid
  react-hook-form usage; `setResult` was `undefined`, so clicking
  "Calculate" threw a runtime error every time. Replaced with real
  `useState`, and wired the "Recent Estimates" section to the real
  `/api/estimator/history` endpoint (was previously just a comment saying
  it wasn't wired up).
- Removed `dashboards/customer/mockProducts.js` — no longer referenced
  anywhere.

**Auth pages**:
- Login: added a User/Admin tab. Selecting a tab that doesn't match the
  account's actual role signs them back out with a clear error, so the
  tabs are a real guardrail and not just cosmetic. Added "Remember me"
  (30-day session).
- Register: added a third Admin option alongside Customer/Supplier,
  gated by the `ADMIN_INVITE_CODE` from Stage 1.
- Added the missing `ResetPassword.jsx` page (reads `?token=` from the
  URL, matches the backend's existing `/api/auth/reset-password`
  contract) and wired its route into `App.jsx`.

**Image compression** (previously unbuilt premium feature): added `sharp`
as a real dependency and wired it into the upload pipeline — product
images are resized to a max width of 1600px and product avatars to 500px,
with format-appropriate quality compression (mozjpeg for JPEG, palette
compression for PNG, quality for WebP). GIFs are deliberately skipped so
animated uploads aren't flattened to a single frame.

Full sweep re-run after all of the above: zero syntax failures, zero
unresolved imports, across both backend and frontend.



- **Supplier "Customer Messages"** — not started; this is a full messaging
  system (conversations, threads, possibly real-time), a substantial
  separate feature. Flagging it rather than building a half version.

## ❌ Explicitly out of scope (won't build a fake version of these)

- Backup & Restore, Database Monitoring, System Health, API Monitoring —
  these are hosting/observability concerns (MongoDB Atlas, your host,
  Sentry/Datadog), not app features. The real activity/audit log covers the
  legitimate part of "Security/Login Logs" honestly.
- Real email sending and real Razorpay payments — both need *your*
  credentials. Code is structured for a quick swap-in (see
  `server/.env.example` and `order.controller.js`).
- CMS features (homepage content mgmt, banners, blogs, newsletter, ads,
  media library) — would require rewiring the public marketing pages to
  pull from a CMS; a legitimate Phase 4 if wanted, not attempted here.
- Two-factor authentication — the Settings page is honest about this
  (button shows "coming soon" rather than pretending to enable it).

## ✅ Stage 5 — 13-item feature/bug batch + reapplied missing fixes (done)

This round started from a zip you uploaded that included full `node_modules`
for both client and server — meaning verification this round used **real
ESLint** (with a minimal working config added at `client/.eslintrc.json`)
across the entire frontend, not just syntax checking. Full sweep at the end
of this stage: zero ESLint errors or warnings across all of `client/src`,
zero backend syntax failures, zero unresolved imports.

**Reapplied fixes that were missing from this zip** (present in earlier
zips sent, but this upload predated or didn't include them): the email
case-sensitivity login bug, the review-rating ObjectId-casting bug, the
seed script's product images, and the ErrorBoundary. All four are back in
place now — worth double-checking your working copy has them if you've
been merging zips manually.

**The 13 requested items:**

1. Login — confirmed working, no action needed this round.
2. **Password show/hide toggle** — one reusable `PasswordInput` component,
   wired into Login, Register, and Reset Password (4 fields total) instead
   of duplicating toggle logic per field.
3. **Supplier inventory false "low stock"** — the threshold was `stock <=
   10` with no floor, so out-of-stock items (0) were being bucketed into
   the *same* "low stock" count as items that still had some stock, and 10
   was a fairly aggressive cutoff on top of that. Now only flags items
   with `0 < stock <= 5`; out-of-stock items show via their own status
   badge instead of double-counting.
4. **Hero background zoom effect** — a CSS "Ken Burns" animation (with a
   `prefers-reduced-motion` fallback) on a separate animatable background
   layer, applied to `PageHero` (shared by Products/Suppliers/Services/
   About/Contact) and Home's own hero — 6 pages at once.
5. **"View All Products" 404** — it linked to `/products/browse`, which
   had no route behind it at all. Built a real public product-browsing
   page (`ProductsBrowse.jsx`) wired to the live `/api/products` endpoint
   — search, filter, sort, pagination, add-to-cart and wishlist (wishlist
   prompts sign-in for guests; cart works without an account, matching
   normal storefront UX where only checkout requires login).
6. **Black & white theme toggle** — a real site-wide toggle (`ThemeContext`
   + `ThemeToggle`), implemented as a CSS grayscale filter on the root
   element so it works across the entire existing design system without
   rewriting every color utility class. In the navbar (desktop + mobile)
   and all three dashboard headers. Persists via localStorage.
7. **"View Supplier" 404** — same pattern as #5: `/suppliers/directory`
   was linked but didn't exist. Added a real public endpoint
   (`GET /api/supplier/directory` + `/directory/:id`) and two pages — a
   directory grid of every approved supplier, and an individual supplier
   profile page listing their real active products.
8. **Interactive map on Contact** — a Google Maps embed iframe (the
   `output=embed` query pattern needs no API key, unlike the JS Maps API).
   Zero new dependencies. Also fixed a real bug while in this file: the
   contact form's error handler was showing a *success* toast on failure,
   silently masking real submission errors.
9. **Landing page search bar** — was a decorative button with no handler.
   Now toggles an inline input (desktop) / a full row (mobile); submitting
   navigates to the new product-browse page with the query pre-filled.
10. **Admin notifications "not working"** — it wasn't actually broken; it
    was correctly wired to a real endpoint, but nothing in the codebase
    ever *created* a notification for an admin (every notification only
    ever targeted a customer or supplier). Now a new supplier registration
    and a new contact-form submission both notify every admin. Also made
    the notification bell's unread dot honest — it was hardcoded to always
    show regardless of real unread count; now fetches the real count.
11. **Admin register — phone field** — the field was already accepted and
    stored by the backend for every role; it just wasn't shown in the UI
    for the Admin tab specifically. One-line fix.
12. **First-visit animation** — a brief logo intro (`SplashIntro.jsx`)
    shown once per browser session (sessionStorage, not localStorage — a
    splash literally playable only once in a browser's entire lifetime
    isn't practically demonstrable or worth much as a first impression on
    return visits), respects `prefers-reduced-motion`.
13. **AI feature in Supplier Dashboard** — integrated the component you
    provided, but rebuilt its data layer: the original used a hardcoded
    4-product mock array with fabricated sales numbers. The new version
    (`GET /api/supplier/ai-insights`) computes real category-average price
    positioning (platform-wide, not just your own listings), real
    stockout projection from actual order velocity over the last 8 weeks,
    and real top-products-by-revenue ranking — all from your genuine
    product and order data. Framed honestly as rule-based analysis (same
    framing as the AI Cost Estimator elsewhere in the app), not a trained
    model. Dropped one thing from the original mock UI I couldn't build
    honestly: a "potential revenue if you change price to X" projection,
    since that would need real price-elasticity modeling I don't have —
    replaced with a straightforward category-average comparison instead.

Also fixed opportunistically while in these files: every remaining
`react/no-unescaped-entities` ESLint error across the whole codebase (7
files, pre-existing, unrelated to this batch), a few dead imports, and a
`features` prop that was defined in `Contact.jsx` but never actually
passed to `PageHero` — wired it in rather than deleting the unused variable.



1. `cd server && cp .env.example .env` — fill in `MONGO_URI`, `JWT_SECRET`,
   and `ADMIN_INVITE_CODE` (pick any secret string for the invite code).
2. `npm install` (in both `server/` and `client/`) — not run in this sandbox
   (no network access here), so this hasn't been execution-tested end-to-end,
   only syntax- and reference-checked. Please run `npm run dev` in both and
   sanity-check before relying on it.
3. `cd server && npm run seed` — creates demo logins:
   `customer@test.com` / `supplier@test.com` / `admin@test.com`, all with
   password `password123`.
4. `npm run dev` in both `server/` and `client/`.
