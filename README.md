# Next Level Auto — booking & parts MVP

A customer picks their car, picks a service package the shop already performs, locks a date, and
buys upgrade parts that ship to the shop so they're waiting at the appointment. The shop never buys
or stocks the parts; the customer does.

Built from `nla/reference-prototype.html` — same copy, same design language, same seed data, now a
real app with a working calendar and a work order that reaches the shop's inbox.

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. No configuration needed — with no environment variables set, the app
runs end to end and prints the work order to the console instead of emailing it.

```bash
npm run build && npm start   # production build
```

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) — the defaults are correct for Next.js.
3. Add environment variables from `.env.example` (at minimum `RESEND_API_KEY` and
   `NEXT_PUBLIC_SITE_URL`, so work orders actually send and OpenGraph images resolve).

### Set `DATABASE_URL` before real bookings

Storage picks itself from the environment:

| `DATABASE_URL` | Backend | Behaviour |
| --- | --- | --- |
| not set | `data/bookings.json` | Zero-config local dev. **On Vercel this silently loses bookings** — the filesystem is read-only and wiped each deploy, so work orders would email but never save and the calendar would never mark a slot taken. The app logs a loud warning if it detects this. |
| set | Postgres | Bookings persist, the calendar blocks taken slots, `/admin` shows real history. |

The `bookings` table is created automatically on first write — there's no migrate step to forget.

**With Supabase:** create a project, then **Project Settings → Database → Connection string →
Transaction pooler**, and paste that into Vercel as `DATABASE_URL`. Two details decide whether this
works:

- **Port 6543, not 5432.** The "Direct connection" string is IPv6-only; Vercel's functions are IPv4
  and will hang on it. The pooler is IPv4 and is what serverless wants anyway.
- **The username is `postgres.<project-ref>`**, not plain `postgres`. It's already correct in the
  string Supabase gives you — just don't hand-edit it.

Substitute your database password for `[YOUR-PASSWORD]` in the copied string. Nothing else needs
configuring: the driver already disables prepared statements and caps itself at one connection per
function, which is what the transaction pooler requires.

Backends live in [`src/lib/store/`](src/lib/store/) behind a three-method interface. Adding
Supabase or Airtable means one new file and one line in `index.ts`.

## What's where

```
data/                     Everything the shop edits. No database.
  shop.ts                 Address, phone, hours, mobile fee, parts lead time, policy text
  vehicles.ts             The vehicle menu — IS F, RC F, GS F, IS500, LC500, F Sport, other makes
  services.ts             Service packages per platform (V8 / V6 / OTHER) + the parts on each
  catalog.ts              The parts store — Suckerpunch, ZenCarbonFiber, PPE, JDM Culture
  hours.ts                Bookable arrival slots per weekday, slot capacity, lead time
  blockedDates.ts         Holidays and closures
  feed.ts                 Placeholder Instagram posts
  bookings.json           The MVP's database

src/app/                  Routes
  page.tsx                Landing: logo, three CTAs, auto-scrolling feed, how it works
  vehicles/[slug]/        Vehicle page: packages grid + parts grid for that platform
  parts/                  Parts store: vehicle filter + brand tabs
  admin/                  Bookings list with a "mark confirmed" toggle (no auth — see below)
  api/availability/       Which dates and times are actually free
  api/bookings/           POST a booking · GET all · PATCH status · GET .ics

src/lib/                  Logic
  availability.ts         hours + blocked dates + existing bookings -> bookable slots
  bookings.ts             What the app calls to read/write bookings
  store/                  The storage boundary: JSON file locally, Postgres in production
  workOrder.ts            The one place money is calculated, and the work-order text
  calendar.ts             .ics generation and the Google Calendar link
  email.ts                Resend / SMTP / console fallback
```

## The booking flow

1. Customer books from a vehicle page or the **Book** button. The work order opens as a right-side
   drawer and follows them across pages.
2. The calendar disables Sundays, past dates, dates in `blockedDates.ts`, and any slot already at
   capacity (`SLOT_CAPACITY`, currently 2 cars per arrival time).
3. On submit, `POST /api/bookings`:
   - **re-prices everything from `data/`** — the browser sends ids, never prices, so a tampered
     request can't book a $1,795 header install for $1;
   - re-checks the slot server-side and returns `409` if it was taken while they were typing;
   - emails the work order to the shop with an `.ics` attached;
   - writes the booking to `data/bookings.json`.
4. The customer gets a confirmation with the work order number, the shop's phone as a `tel:` link,
   an **Add to Google Calendar** button, an `.ics` download, and — if they bought parts to hold —
   the ship-to-shop address block.

## What's stubbed, and exactly where to fix it

| Stubbed | What happens now | File to edit |
| --- | --- | --- |
| **Payments** | Nothing is charged. The deposit and parts total are recorded on the work order and settled with the shop directly. The button says "Lock the date" instead of "Pay deposit". | [`src/app/api/bookings/route.ts`](src/app/api/bookings/route.ts) — see `TODO(Stripe)`. Flip `PAYMENTS_ENABLED` and `NEXT_PUBLIC_PAYMENTS_ENABLED` in `.env.local`. |
| **Work-order email** | With no mail credentials, the work order is printed to the server console and written to `data/outbox/NLA-#####.txt` and `.ics`. The confirmation screen tells the customer it wasn't emailed rather than pretending it was. | Set `RESEND_API_KEY` (or the `SMTP_*` block) in `.env.local`. Code is already in [`src/lib/email.ts`](src/lib/email.ts). |
| **Instagram feed** | Six placeholder cards with the shop's real captions. | [`data/feed.ts`](data/feed.ts) — replace the array with a Graph API fetch. `FeedStrip` already handles real images and permalinks. |
| **Package videos** | Every package shows the dashed "▶ OTIS EXPLAINS THIS SERVICE" placeholder. | Add a `videoUrl` to any package in [`data/services.ts`](data/services.ts) and it becomes a real player. |
| **Text confirmations** | Not sent. The confirmation screen says the shop will call. | Not built — Phase 1 item. |
| **Pricing** | Every price, deposit and time estimate is a placeholder from the prototype. The site carries a "sample pricing" footnote wherever they appear. | [`data/services.ts`](data/services.ts) and [`data/catalog.ts`](data/catalog.ts). |
| **`/admin` auth** | None. It's an unlinked route on a prototype, and so is `PATCH /api/bookings/[id]`. | Put both behind a login before this is public. |
| **Persistence** | Postgres when `DATABASE_URL` is set, JSON file otherwise. | [`src/lib/store/`](src/lib/store/) |
| **Shop street address** | `data/shop.ts` has the city and ZIP but not the street. It appears in the ship-to-shop block and the calendar invite. | [`data/shop.ts`](data/shop.ts) — see `TODO(Otis)`. |

## What the shop needs to supply

- Real package contents, times and deposits → `data/services.ts`
- One short video per package (phone quality is fine) → `videoUrl` in the same file
- Blocked dates and confirmed hours → `data/blockedDates.ts`, `data/hours.ts`
- The parts Otis actually recommends, by name → `data/catalog.ts`
- The street address parts should ship to → `data/shop.ts`

## Notes

- Mobile-first; tested down to 380px.
- Design tokens (`ink`, `panel`, `line`, `paper`, `brand`, fonts) live in
  [`tailwind.config.ts`](tailwind.config.ts), lifted from the prototype's `:root` block.
- The feed strip and all drawer transitions respect `prefers-reduced-motion`.
