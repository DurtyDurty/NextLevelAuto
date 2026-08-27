# Next Level Auto — MVP build prompt

Paste everything below this line into Claude Code / Copilot Chat in VS Code, in an empty folder that contains
`next-level-auto-logo.png` and `reference-prototype.html` (both included alongside this file).

---

## Context

You are building an MVP web app for **Next Level Auto**, an independent performance shop in North Plainfield, NJ
(owner: Otis, Instagram @v12eatr, phone (973) 960-2431, email Otis@nextlevelautonj.net,
hours Mon–Fri 7am–5pm, Sat 7am–1pm, Sun closed). The shop specializes in Lexus F models (IS F, RC F, GS F, IS500, LC500)
and Lexus F Sport, and also services other makes (Ford Focus ST/RS, Mercedes-AMG, BMW M, all makes). In-shop or mobile.

The business model: customers **book a service package online with a deposit**, and can **buy upgrade parts that
ship to the shop and are waiting at their appointment** (or ship to their home). The shop never buys the parts;
the customer does. Customer-supplied parts are allowed for labor-only bookings.

`reference-prototype.html` is a working single-file prototype of the look, copy, data shapes and flows. Match its
design language exactly (black/white monochrome, Barlow Condensed display type, Barlow body, JetBrains Mono for
part numbers, dark panels, dashed video placeholders). Reuse its copy and its `VEH`, `V8`, `V6`, `OTHER`, and
`CATALOG` data as the seed data. Do **not** include the brand RR Racing anywhere.

## Stack

- Next.js 14+ (App Router) + TypeScript + Tailwind. Single repo, `npm run dev` must work with zero config.
- Data in `/data/*.ts` (no database for the MVP). Structure it so a Shopify/Postgres swap later is one adapter.
- Deploy target: Vercel. Include `README.md` with run and deploy steps.
- No external UI kit. No auth. No payment processor yet — stub the deposit step behind a `PAYMENTS_ENABLED=false`
  flag with a clear TODO for Stripe.

## Must-haves (do these first, in order)

1. **Logo & brand.** Use `next-level-auto-logo.png` in the header (circular, 44px) and centered on the landing hero
   (~300px). Pull design tokens into `tailwind.config` from the `:root` block in the prototype.

2. **Landing page (`/`).** Logo, one-line description, three buttons: *Choose your car*, *Book a service*,
   *Parts store*. Below: an auto-scrolling horizontal strip of six placeholder Instagram-style cards
   (pauses on touch/hover, snap-scroll, respects `prefers-reduced-motion`). Wire it as a component that
   accepts an array so a real IG feed can be dropped in later.

3. **Vehicle hamburger (top-left).** Slide-in menu grouped: *Lexus F* (IS F, RC F, GS F, IS500, LC500),
   *Lexus F Sport* (IS/GS/RC F Sport), *Parts store*, *Everything else* (Other makes). Each opens
   `/vehicles/[slug]`.

4. **Vehicle pages (`/vehicles/[slug]`).** Header (name, years, engine, blurb, "known for" chips), then
   **Service packages** grid, then **Upgrade parts** grid filtered to that platform. Every service card has:
   badges, title, video placeholder, "includes" list, time estimate, deposit, price (or *Quoted*), Book button.
   Labor-only cards say *Book this install*. Other-makes page shows quote-based services and a
   "bring what you've got" card.

5. **Parts hamburger / Parts store (`/parts`).** A second slide-in (or a tab within the same drawer — your call,
   but the user must be able to pick parts *by vehicle type*). Brand tabs: Suckerpunch, ZenCarbonFiber, PPE,
   JDM Culture. A vehicle filter (same platform list) on top. Each part card: brand badge, name, fitment,
   price or *Quoted*, "Recommended with", a **Hold at shop / Ship to me** toggle, and *Add to order*.

6. **Booking calendar.** On *Book*, open a right-side **Work Order** drawer:
   - In shop / Mobile toggle (mobile adds a $75 line).
   - Vehicle (year, model — prefilled from the page you booked from), mileage, notes.
   - **Calendar** (use `react-day-picker`): disable Sundays, past dates, and any dates in
     `/data/blockedDates.ts`. Time slots come from `/data/hours.ts` (Mon–Fri 7:00–14:00 hourly start slots,
     Sat 7:00–11:00). Show a slot as unavailable if it appears in `/data/bookings.json`.
   - Line items: service, parts (with held-at-shop / ships-to-you label), mobile fee, estimated total,
     **Due today** = deposit + parts total.
   - Customer-supplied parts policy checkbox (required).
   - Submit → write the booking to `/data/bookings.json` via a Next.js route handler (`POST /api/bookings`),
     then show a confirmation with work-order number `NLA-#####`.

7. **"Links directly to the shop."** On successful booking, the route handler must do all three:
   - Send an email to `Otis@nextlevelautonj.net` with the full work order (use Resend or Nodemailer;
     stub with console.log if no API key, but leave the code in place and documented in `.env.example`).
   - Generate a **Google Calendar "add event" link** and an `.ics` file for the shop (title: `NLA-##### · <vehicle> · <service>`, location: shop address, description: line items + customer notes).
   - Show the customer a confirmation screen with the shop's phone number as a `tel:` link and
     the ship-to-shop address block for any parts marked *Hold at shop*.

## Nice-to-haves (only after all must-haves pass)

- `/admin` page (no auth, just obscure route) listing bookings from `bookings.json` with a "mark confirmed" toggle.
- Vehicle selector on the parts page that remembers the last vehicle chosen (localStorage is fine in the real app).
- Basic SEO: title/description per vehicle page, OpenGraph image using the logo.

## Rules

- Mobile-first. Test at 380px wide.
- No placeholder lorem ipsum: use the prototype's copy.
- Prices in seed data are samples; keep the "sample pricing" footnote on every service grid.
- Keep the footer: address, hours, customer-supplied parts policy, "MVP prototype" note.
- Commit after each must-have with a one-line message. When done, give me a short list of what's stubbed
  (payments, email key, IG feed) and exactly which file to edit for each.
