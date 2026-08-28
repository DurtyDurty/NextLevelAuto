# Prompt: white paper for Otis

Self-contained brief for a fresh agent — it assumes no knowledge of the shop,
the build, or this repo. One blank to fill before running: the commercial terms
in section 7.

---

Write a short white paper aimed at one reader: Otis, the owner of Next Level Auto,
an independent performance shop in North Plainfield, NJ.

GOAL
Persuade Otis to adopt a booking-and-parts website that has already been built for
his shop, and make clear what he needs to supply to switch it on.

WHO YOU ARE WRITING FOR
Otis is a working mechanic who runs the shop himself. He is not a software person.
He is on Instagram (@v12eatr) and his customers find him there. Assume he is
skeptical of software that promises to fix his business, protective of how he
prices work, and short on time — he reads this between cars. He cares about:
cars sitting on a lift waiting for parts, phone calls that interrupt work,
no-shows, quoting the same job over and over, and filling slow days.
Write to him directly as "you". Never talk down to him.

THE SHOP (facts — do not invent others)
- Next Level Auto, North Plainfield, NJ. Owner: Otis. Instagram @v12eatr.
- Specializes in Lexus F cars: IS F, RC F, GS F, IS500, LC500, and Lexus F Sport.
  Also services all other makes.
- Work happens in the shop or mobile (a $75 mobile fee is on the site).
- Hours: Mon-Fri 7am-5pm, Sat 7am-1pm, closed Sunday.

THE BUSINESS MODEL THE SITE IMPLEMENTS
Customers book a service online and pay a deposit that holds the date. They can
also buy upgrade parts through the site that ship to the shop, so the parts are
waiting when the car arrives. The shop never buys or stocks the parts — the
customer owns them. Customer-supplied parts are welcome for labor-only bookings.
This is the core idea worth explaining clearly: it removes the shop's inventory
risk and removes the "car is here but the part isn't" problem at the same time.

WHAT IS ACTUALLY BUILT AND WORKING TODAY
- A website with a page per vehicle platform, showing service packages and the
  upgrade parts that fit that car.
- Bundled service packages (e.g. "Major refresh") bookable in one click, plus two
  build-your-own tiles: "Service package" for a la carte maintenance (transmission
  service, oil and filter, spark plugs, valve cover gaskets, valley plate and
  gaskets) and "Installs" for labor-only work (brakes, headers, exhaust/intake,
  suspension, cosmetic and trim). A customer ticks what they need and it all lands
  on one work order for one appointment.
- A real booking calendar that knows the shop's hours, blocks Sundays, blocks
  holidays, and stops a time slot being double-booked (2 cars per arrival time).
- A work order that prices itself as the customer builds it, including the deposit
  and what is due today.
- On submit: the shop gets an emailed work order with a calendar invite attached,
  and the customer gets a confirmation with a work order number, the shop's phone
  number, and — if they bought parts to be held — the address to ship them to.
- A parts store with a vehicle filter and brand tabs (Suckerpunch, ZenCarbonFiber,
  PPE, JDM Culture), where each part can be shipped to the customer or held at
  the shop.
- An admin page listing bookings with a "mark confirmed" toggle.
- It is deployed and live on the web behind a password, viewable on a phone.

WHAT IS NOT DONE YET — BE HONEST ABOUT ALL OF THIS
- No payments. Deposits are recorded on the work order, not charged. Money is
  settled with the shop directly. Card payments are a next step, not a feature.
- Every price, deposit and time estimate on the site is a placeholder written by
  the developer, not by Otis. This is the single biggest thing he must fix.
- The site is currently a preview: bookings are not saved and no email is
  actually sent to the shop, so nobody can accidentally book a real appointment
  while he is still reviewing it.
- Text-message confirmations are not built. The shop calls to confirm.
- The Instagram feed on the homepage is placeholder cards, not a live feed.
- The admin page has no proper login yet.

WHAT OTIS MUST SUPPLY TO GO LIVE
- Real prices, deposits, and time estimates for every service.
- What each package actually includes.
- The street address parts should ship to.
- Days he is closed.
- The parts he actually recommends, by name.
- Optionally, one short phone video per service package — the site already has a
  slot for it on every service card.

STRUCTURE
Use plain headed sections. A reasonable shape:
1. What this is, in one paragraph.
2. The problem it removes (parts waiting on cars, phone tag, no-shows, requoting).
3. How a booking actually works, walked through from the customer's side.
4. What changes about your week.
5. What is real today and what is still a placeholder — a straight table.
6. What I need from you to switch it on.
7. What happens next. [FILL IN: the commercial terms — what this costs Otis, who
   maintains it, what the arrangement is. Do not invent this; if it is left blank,
   write the section as an explicit open question for the two of them to settle.]

TONE AND LENGTH
- Plain English. No software jargon: no "platform", "solution", "seamless",
  "leverage", "streamline", "digital transformation".
- Short sentences. Concrete nouns. Cars, parts, dates, phone calls.
- Confident but not salesy. Understate rather than oversell — this reader
  distrusts hype, and the honest limitations are more persuasive than claims.
- 900-1400 words. Three pages maximum. He will not read more.

HARD GUARDRAILS
- Invent NO statistics. No ROI percentages, no "shops with online booking see X%
  more bookings", no market sizing, no industry benchmarks. You have no data and
  a made-up number will destroy your credibility with this reader on sight.
- Do not state or imply the site takes payments today. It does not.
- Do not present the sample prices as real or as recommendations.
- Do not promise delivery dates or timelines that are not given above.
- Do not claim any customer has used it. Nobody has.
- If you need a fact that is not above, mark it [TK] rather than inventing it.

DELIVERABLE
Markdown, with headings, ready to print or paste into an email.
