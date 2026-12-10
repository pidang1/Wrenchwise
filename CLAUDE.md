# Wrenchwise: context for Claude Code

Read this file, SPEC.md and TRACE.md in full before doing anything. They carry over the
planning done in a claude.ai chat. Continue from "Next step" at the bottom.

## What Wrenchwise is
Team class project at Northeastern (marketing + data science), built as a class demo where
every feature must actually work and be testable by the team. A mobile web app (iPhone-first)
with three features:
1. Check a mechanic's quote: photograph it and see, line by line, whether it's fair compared
   with what people nearby actually paid for the same job on a similar car.
2. See and post ratings and experiences for repair shops (Beli-inspired: scores, map, friends).
3. Shops claim a profile and post their rates and promotions.

Target user: low-knowledge owners of out-of-warranty cars with a non-routine quote of about
$300+. Pilot area: Greater Boston (demo is Boston only). Core promise: a neutral second opinion
that no shop can pay to influence. Full business context is in SPEC.md.

## Current state
- index.html is the whole app: HTML, CSS and vanilla JS, no framework, no build step.
- Repo github.com/pidang1/Wrenchwise, hosted on Vercel at wrenchwise-phi.vercel.app,
  auto-deploys on every push to main.
- Shops are REAL Greater Boston shops from OpenStreetMap (114 with a street address) with NO
  ratings or prices of their own. Friends, ratings and invoices live in the shared Upstash
  database (see "Social model" below). Sample price ranges are still labeled "Sample prices".
  Saved shops, history and the profile id live in localStorage on each phone.

## Existing modules (review before changing; don't rename, remove or rewrite without asking)
1. Data layer: jobs (parts p25/median/p75, book labor hours, invoice count n), local labor-rate
   range, car-type multipliers, shop-fee rule, shops, sample quotes.
2. Quote input: car (year, make, model, type), ZIP, photo upload (not read yet), editable line
   items (description, parts $, labor hours, labor $), three sample quotes.
3. Job matching: keyword rule mapping each line to a standard job or to shop fees.
4. Scoring engine:
   - Line verdict vs the local total range: Fair <= p75; High <= p75 + 1 x (p75 - p25);
     Very high above that.
   - Confidence: n >= 15 strong, 5-14 some, < 5 limited (fall back to labor-guide prices and
     widen the range 15%). ZIPs outside the pilot are limited.
   - Flags: labor hours > 125% of book hours; labor rate above local p75; parts above local p75.
   - Shop fees: fair up to 10% of labor, capped at $50.
   - Overall verdict from the quote total vs summed ranges; bump Fair to High if any line is
     Very high.
5. Verdict output: gauge, verdict word, totals, line range bars and reasons, cheaper nearby
   shops, negotiation script (template).
6. Shops: map and list, filters (friends' picks, fair price, 8+, saved, been), shop pages.
   Shop score = 10 x (0.5 x price fairness + 0.3 x work done right + 0.2 x explained clearly),
   price fairness = clamp(1 - (priceIndex - 0.85) x 1.6, 0, 1).
7. Log a repair: shop, amount paid, invoice photo, three questions (Yes 1, Mostly 0.6, No 0.2).
   Price part blends "matched the quote" with an automatic check of the amount paid vs local
   prices. Invoices stay "in review" (verification is simulated today).
8. Design system and opening animation: racing green #163D2E, concrete gray background, gauge
   zone colors (mint, amber, red) used only for meaning, Schibsted Grotesk, pill buttons,
   floating tab bar. Splash needle settles in green, then the green screen shrinks into the
   home card and the gauge lands on the card's gauge.

## Rules you must never break
- Shop payments, posted rates and promotions never change a verdict, a score, or which cheaper
  shops are listed. Ratings count only after the invoice is verified.
- Never present sample data as real; keep the "Sample prices" label until real data replaces it.
- Keep data separate from logic so real data can be swapped in.
- iPhone-first, light and dark mode, respects Reduce Motion, visible keyboard focus.
- Don't rename, remove or rewrite an existing module without asking.
- Architecture changes need the user's approval first (see pending decisions).

## Decisions already made by the user
- Class demo, but every feature must work and be testable.
- Real text recognition for quote photos is required.
- Claude proposes data sources; the user approves before implementation.
- No payment or subscription screens.
- Add a reviewer mode to verify invoices.
- Skip the helpful/what-will-you-do survey.
- Shop side (claim profile, post rates and promotions) is in scope.
- Distances use the phone's location; Boston only for the demo.

## Approved 2026-12-01
- Architecture v2 APPROVED: keep index.html, add an api/ folder with Vercel functions
  (api/data for shared reads and writes) plus one free shared database (Upstash Redis from
  Vercel's Storage tab). Scoring stays in the browser. No api/read-quote needed.
- Text recognition: free in-browser OCR (less reliable on quote layouts, so manual typing stays
  a first-class fallback and the "readable?" check matters more). No API key needed.
- Promotions: shown on shop pages labeled "Posted by the shop", never counted as paid prices.
- Shops: REAL Boston shops (OpenStreetMap), with NO seeded ratings. Scores appear only after a
  verified invoice is logged in-app. Sample prices stay labeled "Sample prices".

## Dataset decisions (2026-12-01, after the B1-B3 inputs/outputs doc)
- Seed data (Reddit posts, mystery-shopper quotes) is stored with verified:false and does NOT
  count toward percentiles or n. If a seed record comes with a receipt and the reviewer checks
  it, it becomes verified:true and counts.
- Shop score and reviews: REPLACE the 0.5/0.3/0.2 formula and Yes/Mostly/No questions with the
  Beli-style model ("liked it" rating plus "better than shop X" pairwise comparison, entered
  after a receipt is uploaded). Approved to change module 6/7; price fairness still comes from
  invoices. Ratings still count only after the invoice is verified.
- Shop invoice export (bulk CSV, source C): placeholder only, not built for the demo.
- Price records get: source (receipt, shop_export, reddit, mystery_shopper, labor_guide),
  verified flag, shop_id, car year/make/model/type, ZIP, parts, hours, labor, paid, date.
- New collections to come: checks (for the admin log), receipts (pending/verified), posted
  rates and promotions (display only, never in percentiles), reviews. Posted-price mismatch
  flag is an alert only and never changes a verdict or score.

## Data sources (approved direction)
- Data sources:
  - Prices: replace hand-typed ranges with a table of individual invoices (job, car type, ZIP,
    shop, parts, hours, labor, date, verified) and compute percentiles and n live.
  - Seed with sample invoices calibrated to published benchmarks (repair estimators like
    RepairPal for Boston job prices, published Massachusetts labor rates, parts retailer list
    prices); look up and cite figures at build time.
  - Add real receipts from the team (source A), verified in-app repairs (source B), partner
    shop invoices (source C); labor-guide hours stay as the fallback (source D).
- Map: real OpenStreetMap-based tiles (allowed on Vercel), phone geolocation, outside Greater
  Boston -> default Boston point with a note.
- Shop promotions shown on shop pages, labeled "Posted by the shop", never counted as paid prices.

## Build plan (pause for review after each step)
1. Architecture switch: api/ folder, database connection, dashboard setup steps for the user.
2. Data layer: invoice table, live percentiles, cited seed data.
3. Quote reading: photo -> line items, "readable?" check and retake prompt, typing as backup.
4. Job matching: AI match with keyword backup; user can fix a wrong match.
5. Scoring: same rules and tests on computed prices.
6. Verdict and cheaper shops: distances from real location.
7. Real map and location.
8. Shared shops and ratings, friends as demo accounts.
9. Log a repair + reviewer mode: verified invoices join the data, ratings start counting.
10. Shop side: claim a profile, post rates and promotions.
11. Seeded receipt upload (source A).

## How to work
- Build one module at a time; test it; stop and ask for review before the next.
- Log every step in TRACE.md: date, the user's prompt, a summary of your response, code changes
  and why, test results.
- Minimum tests each time: sample quotes give brake job = High, alternator = Fair,
  timing belt = High; thresholds behave at exactly p75 and exactly p75 + IQR; n < 5 and
  out-of-pilot ZIPs fall back with a limited-data note; shop scores match the formula; filters
  return the right shops; no console errors; still deploys on Vercel.

## Social model (built 2026-12-04, TRACE Entry 9)
- No passwords. A profile = random 16-hex id in localStorage (`ww_me`) + a 6-character friend
  code; the id doubles as a recovery key. Friends are added by code or by an invite link
  (`/?add=CODE`). Everything is append-only records in the shared DB (users, friendships, ratings,
  verifications, invoices); the browser folds them into current state (latest friendship event per
  pair wins, latest verified rating per user and shop wins).
- Rating = "liked it" band (Loved 8-10, Fine 5-7.9, Not great 1-4.9; midpoints 9.2 / 6.5 / 3.5) plus
  an optional better/worse-than-a-shop-you-rated nudge of +/-0.3 inside the band. Shop score = average
  of verified ratings; no verified rating = no score ("–").
- Ratings and invoices count, and friends see them, only after the reviewer verifies them in
  Reviewer mode (Friends tab, bottom). The server always stores invoices as unverified; a
  verification needs the `REVIEWER_PASSCODE` env var. Receipt photos (one key each, 90 days) can be
  read only with that passcode (header `x-reviewer-passcode`).
- Known limits (class demo): "friends only" is enforced in the app, not on the server, so anyone who
  calls the API can read the users, friendships and ratings lists. A profile is its id, so whoever
  has the recovery key is that person. The reviewer passcode is one shared secret.
- Test helper (not deployed, untracked): `.claude/api-sim.js` runs the real `api/data.js` inside the
  page against a fake Redis (Node isn't installed here): `await WWSim.install({REVIEWER_PASSCODE:"pw"})`.

## Next step
Build steps 1, 2 and 8/9 in simplified form are DONE: shared DB, live percentiles with labeled
fallbacks (TRACE Entry 7), real shops, friends, shared verified ratings, Log a repair and Reviewer
mode (TRACE Entry 9). The user must set `REVIEWER_PASSCODE` in Vercel and redeploy (SETUP.md step 6)
before verification works live. Prices still come from: live percentiles of verified invoices (5+
local, per job and car type), else the RepairPal NATIONAL baseline (labeled "national, not local"),
else the old sample ranges (flagged). Invoices logged in the app carry the total paid and a job, not
parts and labor, so only the total range comes from them. "Cheaper shops" on the verdict is empty
until shops have verified invoices (needs a per-shop price index from invoices; not built yet).
Step 3 is DONE (TRACE Entry 15): quote photos are read in the browser with Tesseract.js (pinned CDN, photo never uploaded); `parseQuoteText` fills the lines, one-price lines are `bundled`, the person confirms every line. Pending asks: the refined verdict line-card design (briefer text) once the user confirms it; the
list search box; step 7 (real map tiles and phone
location; the map is still the hand-drawn schematic and distances use a fixed Cambridge point).
