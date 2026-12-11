# Wrenchwise project trace

Each entry logs the prompt, a summary of the response, code changes, and test results.

---

## Entry 1 — 2026-12-01 — Kickoff: architecture review and questions

**Prompt.** Lead-engineer brief: read the project document and flowchart as the spec, outline the architecture (input → processing → output), list questions before coding, propose a build plan, build one module at a time with a review pause after each, keep this trace, and test each module.

**Response summary.**
- Mapped every flowchart step to the module that handles it, and flagged the steps that are missing or only simulated (photo reading, readable check, invoice verification, data acquisition, metrics).
- Listed open questions about the spec.
- Proposed a 10-step build plan. Waiting for review before writing code.

**Code changes.** None.

**Baseline tests (current index.html, before any changes).**

| Test | Result |
|---|---|
| Sample brake job = High | Pass |
| Sample alternator = Fair | Pass |
| Sample timing belt = High | Pass |
| Exactly p75 ($200 on a $100/$150/$200 range) = Fair | Pass |
| Just above p75 ($200.01) = High | Pass |
| Exactly p75 + IQR ($300) = High | Pass |
| Just above p75 + IQR ($300.01) = Very high | Pass |
| Job with n = 4 invoices (CV axle) falls back to limited data | Pass |
| Out-of-pilot ZIP (75001) falls back to limited data | Pass |
| n = 7 gives "some" data; n = 32 gives "strong" | Pass |
| Union Square Auto shop score = 9.4 per formula | Pass |
| No console errors on load, map, shop page and logging flow | Pass |
| Live on Vercel (wrenchwise-phi.vercel.app) | Pass |

---

## Entry 2 — 2026-12-01 — Answers to kickoff questions, Vercel setup attempt, revised plan

**Prompt.** Answers: (1) class demo, but every feature must be testable and work; (2) real text recognition is needed; (3) Claude to propose data sources before implementing; (4) no payment screens; (5) yes to reviewer mode; (6) skip the metrics survey; (7) shop side is in scope; (8) use the phone's location, Boston only for the demo; (9) teammates are not a concern. Updated idea adds a third feature: shops post their quotes, rates and promotions. Also asked Claude to fetch https://vercel.com/get-started.md and follow it.

**Vercel agent setup (verified state).**

```text
▲ Vercel agent setup: blocked
CLI: blocked, not installed. This sandbox has no internet access (npm registry unreachable), and it resets between sessions, so a CLI install would not persist.
Guidance: blocked, same reason
MCP: blocked, claude.ai chat cannot add MCP servers itself
MCP config: none
Authenticated MCP check: not requested
Reload: not needed
```

The playbook is written for a coding agent running on the user's own computer (Claude Code, Cursor, Codex). The project is already deployed through the Vercel dashboard and GitHub, so no CLI is needed for deploys.

**Response summary.**
- Proposed architecture v2: index.html plus serverless functions (quote reading, shared data) and one shared database. Needs approval, because it changes the "single file, no backend" rule.
- Proposed data sources for prices, shops, map and location.
- Revised build plan into 11 steps. Waiting for approval before writing code.

**Code changes.** None.

**Tests.** No code changed; baseline from Entry 1 still holds.

---

## Entry 3 — 2026-12-01 — Handoff to Claude Code

**Prompt.** User installed Claude Code and asked how to move this chat's context there.

**Response summary.** Wrote CLAUDE.md (project context, rules, decisions, pending approvals, build plan, next step) and SPEC.md (the project document and flowcharts), to sit in the repo root next to this file. Claude Code reads CLAUDE.md automatically in every session.

**Code changes.** None to index.html. Added CLAUDE.md, SPEC.md and this entry.

**Tests.** Not applicable.

---

## Entry 4 — 2026-12-01 — Decisions approved, build step 1 (architecture switch)

**Prompt.** Answers to the four pending questions: approve architecture v2 (yes); text recognition = free in-browser OCR; promotions shown as "Posted by the shop" (yes); shops = real Boston shops, and when asked about the conflict with the "never present sample data as real" rule, real names with no seeded ratings. Then: copy the docs into the repo and start build step 1.

**Response summary.**
- Copied CLAUDE.md, SPEC.md and TRACE.md into the repo root. Recorded the approvals in CLAUDE.md and removed the fictional-shops proposal.
- No api/read-quote is needed, because OCR runs in the browser.
- Did not run the Vercel get-started playbook (it installs tooling; waiting for the user's go-ahead).

**Code changes.**
- `api/data.js`: dependency-free Vercel function. GET with no params is a health check; GET `?c=<collection>` reads a list; POST `{c,item}` appends one record. Collections are allowlisted (invoices, shops, ratings, promotions, claims), items are capped at 20 KB, lists at 5000. Uses Upstash REST via `KV_REST_API_*` or `UPSTASH_REDIS_REST_*`. It stores records only and never touches scoring, so payments and promotions cannot influence verdicts.
- `SETUP.md`: dashboard steps for the user to create and connect the Upstash database.
- `index.html` is unchanged.

**Tests.** NOT RUN. Node is not installed on this computer and the browser pane could not open local files, so `api/data.js` has not been executed. Review by reading only. It gets its first real test after the user connects the database and redeploys (see SETUP.md). The Entry 1 baseline still holds because index.html did not change.

---

## Entry 5 — 2026-12-01 — Step 1 verified; dataset decisions from the B1-B3 inputs/outputs doc

**Prompt.** User connected the Upstash database in Vercel (prefix KV), asked me to run the write/read test, then shared the B1-B3 solution overview (six inputs, five outputs) and asked whether it changes the dataset. Decisions: (1) unverified seed data does not count toward prices, but a seed record that comes with a verified receipt becomes verified; (2) replace the shop score with the Beli-style model; (3) shop invoice export is a placeholder.

**Response summary.** Listed what changes in the dataset (source and verified fields, new collections, checks log, posted rates kept separate) and which items conflicted with earlier decisions. Recorded the decisions in CLAUDE.md.

**Code changes.** CLAUDE.md and this file only. index.html and api/data.js unchanged.

**Tests (step 1, live site).**

| Test | Result |
|---|---|
| GET /api/data health check | Pass: {"ok":true,"configured":true} |
| POST invoices test record | Pass: {"ok":true,"count":1} |
| GET ?c=invoices returns the record with _at | Pass |
| Test record deleted from Upstash (ww:invoices) | Done (2026-12-04): the Upstash Data Browser shows an empty database |

---

## Entry 6 — 2026-12-04 — Bug fixes from a friend's QA report (17 cases)

**Prompt.** A friend's QA report: 3 passed, 14 failed (TC-01 to TC-17). User: "just fix it all in the actual files directly ... make note of every change you make and test it after."

**Response summary.** Read the report against index.html, confirmed the failures in code (matching, number parsing, storage), then fixed all of them in index.html. api/data.js is unchanged. The work stayed inside existing modules and only fixed bugs; no module was renamed, removed or rewritten, and no scoring rule changed.

**Code changes (index.html), by test case.**

| Case | Change | Why |
|---|---|---|
| TC-03 rear brakes matched to front | `matchJob` counts a keyword only as a whole word or phrase (`hasWord`, plural "s" allowed). New `DATA.sides` rule: a "rear" or "front" word in the line picks between the two brake jobs. Added keywords "brake job", "rear pad", "rear rotor", "rear disc". | The front job's generic keywords ("brake pad", "rotor", "pads") outscored "rear brake". |
| TC-04 "Fortune cookie" = spark plugs | Same whole-word matching. | "tune" matched inside "fortune". |
| (side effect of the above) | Keywords that were word stems are now full words: diagnostic, diagnostics, diagnosis, diagnose; shop supplies, shop supply, shop fees, miscellaneous. | Whole-word matching would otherwise stop "diagnostic" and "supplies" matching. |
| TC-05, TC-15 negative amounts | `num()` keeps a leading minus (and strips `$`, commas, spaces) instead of dropping it. `runCheck` rejects negative prices or hours. `submitInvoice` requires a positive amount. | The old regex deleted the minus sign. |
| (new limits) | `rules.maxMoney` 100000 and `rules.maxHours` 100: bigger entries are flagged as a likely typo. | Guard against typos and overflow. |
| TC-06 unpriced line dropped | `runCheck` no longer filters lines out silently. Fully blank rows are ignored. A line with a description but no price, or a price but no description, shows an error naming the line. | Line B vanished from the quote. |
| TC-07 fees-only quote | If no line matches a repair, fee lines become `kind:"unscored"` with a note, the verdict is "Not scored", and no shops are listed. | Fees were judged against a $0 allowance. |
| TC-08 unknown-only quote | Verdict screen shows "—" for Typical nearby and Fair up to when nothing was scored. | It showed $0 figures. |
| TC-09 suspiciously low price | New `rules.lowFlag` (0.4): a job line below 0.4 x the low end of its range is flagged `low`, gets an "Unusually low" tag, a reason, and a note under the headline. The verdict and scoring are unchanged. | A $2 alternator showed Fair with no warning. |
| TC-10 out-of-pilot ZIP | `checkQuote` returns no cheaper-shop list when the ZIP is outside the pilot or nothing was scored. | It listed Boston shops for 90210. |
| TC-02 year | Year input keeps digits only. `carNext` requires a 4-digit year from 1960 to next year, or blank, with an inline error. `carName` ignores a non-numeric year and tolerates a null car. | "abcd" was accepted and shown in the verdict. |
| TC-13 sample chip replaces car | New `S.carSample` flag. `useSample` fills the car only if year, make and model are all blank or the car came from an earlier sample. Editing the car or tapping Continue clears the flag. | It overwrote the user's car. |
| TC-14 invoice inherits earlier check | New `S.invResult`: only "Log the repair" from a verdict attaches that check. From a shop page the invoice has no car and no quote comparison. `carName(null)` and the History row handle an invoice with no car. | A $120 invoice was scored against the timing-belt range from an unrelated check. |
| TC-16 map with no matches | The map shows a "No shops match these filters" panel (new `.mapnone` CSS). | Empty map, no message. |
| TC-17 corrupt saved data | `load(key, validator)` always returns an array, drops invalid entries, and removes or rewrites the bad key. Validators for history, invoices, been and saved. | `ww_history = {}` crashed the app on load. |
| TC-12 (extra hardening) | `runCheck` returns immediately if a check is already running. | Several taps in the same tick saved duplicate history entries. |
| (UX) | `showErr` scrolls the error into view. | Errors could sit off screen. |

**Tests.** Run in the browser pane against a local static server (Python http.server; `.claude/launch.json`, not for deploy). The real browser pane was used for the logic and UI checks and for one click-through.

| Test | Result |
|---|---|
| Logic suite (54 checks): sample brake = High, alternator = Fair, timing belt = High; p75 and p75 + IQR boundaries (4); n < 5 and out-of-pilot ZIP limited; n = 7 some, n = 32 strong; Union Square score 9.4; 26 matching cases; number parsing; fees-only, unknown-only, low-price, out-of-pilot and fees-with-repair quotes | 54 of 54 pass |
| UI suite (35 checks): TC-01 four bad ZIPs, TC-02 year, TC-05/06 line validation, TC-11 HTML in car, line and error text, TC-13 sample chip, TC-14/15 logging a repair, TC-16 map and list empty states | 35 of 35 pass |
| TC-17 reload with `ww_history={}`, `ww_invoices="x"`, mixed bad `ww_been` and `ww_saved` | Pass: app loads, bad entries dropped, valid saved shop kept |
| Verdict pages for unknown-only, fees-only, low price and out-of-pilot quotes | 6 of 6 pass |
| TC-12 triple tap on Check this quote (after the guard) | Pass: one history entry |
| Real clicks: typed "abcd" into Year, ZIP, Alternator sample, Check | Pass: year stays empty, verdict Fair, $785 quote |
| Console errors | None |
| Deploys on Vercel | Not yet checked: nothing pushed |

**Not done / notes.**
- Not covered by the friend's report and untouched: photo reading (OCR) is still not connected.
- The shop pages still show sample ratings; they are replaced in later build steps.
- A shop-page invoice carries no car, so it does not feed price percentiles until the data layer links invoices to a job (step 2 and step 9).

---

## Entry 7 — 2026-12-04 — Build step 2: data layer (invoice table, live percentiles, RepairPal baseline)

**Prompt.** The team pulled RepairPal estimates (saved in REPAIRPAL_PULL.md). They are national, not ZIP 02139, with gaps (no timing belt, no CV axle, no Camry battery, pads-only brakes, no labor rate). Decisions asked and answered: (1) RepairPal enters as a labeled baseline table, not as invented invoices; (2) jobs RepairPal doesn't cover keep the old sample numbers, flagged; (3) keep the $135/$160/$185 labor rate, flagged unsourced.

**Response summary.** Replaced the hand-typed ranges and invoice counts with: an invoice table, percentiles and n computed live from verified invoices, then a labeled RepairPal national baseline, then the flagged sample ranges. Scoring rules are unchanged; only where the range comes from changed.

**Code changes (index.html).**
- `DATA.invoices` (starts empty) and `invoiceSources`. A record counts only if `verified === true`, its source is allowed, the job and car type exist, parts and labor are valid numbers, and it has a 5-digit ZIP. Unverified seed records never count; a Reddit or mystery-shopper record that the reviewer verifies does.
- `loadSharedInvoices()` fills the table from `/api/data?c=invoices` at startup. It never throws; offline, a non-200 response, or a bad payload leaves the table as it was (empty at first).
- `invoiceStats`, `quart` and `pctile`: p25, median and p75 of total, parts and labor for one job and car type, local (pilot) ZIPs only.
- `rangeFor` order: 5 or more verified local invoices (confidence "some" at 5-14, "strong" at 15 or more), else the RepairPal baseline, else the sample range. The baseline and sample ranges are "limited" and widened 15% as before. Out-of-pilot ZIPs always use the fallback.
- `DATA.baselines`: RepairPal national ranges for 8 jobs (brake fluid, alternator, starter, water pump, spark plugs, front struts, A/C recharge, diagnostic) from the 2016 Civic (compact) and 2018 Camry (midsize). Truck and luxury are derived from midsize with the existing multipliers. Assumption: RepairPal's low and high stand in for p25 and p75.
- Removed the invented per-job invoice counts (`n: 4` to `n: 40`) and the labor-rate `n: 48`. The labor rate is now flagged `sample: true` and is replaced by the invoice-derived rate once 5 or more exist (`laborRateNow`).
- Verdict screen: each line says where its range comes from ("National RepairPal estimate, not local prices", "Sample price, not real data", or "Strong/Some local data, N invoices"). The labor-rate reason says "sample range" until real invoices exist. `checkQuote` takes an optional invoice list for testing.
- `referenceOnly` notes RepairPal's pads-only brake figures ($277-$334 Civic, $294-$351 Camry) as a lower bound that is not used for scoring.
- Not changed: `api/data.js` (Node isn't installed here to test a server change), shops, the shop score, logging a repair.

**Sample verdicts after the change (ZIP 02143).**

| Sample | Quote | Typical | Fair up to | Verdict |
|---|---|---|---|---|
| Brake job (Civic) | $840 | $535 | $754 | High (front brakes: sample range; brake fluid: national) |
| Alternator (Camry) | $785 | $975 | $1,296 | Fair (all national) |
| Timing belt (Outback) | $2,220 | $2,023 | $2,690 | High (the total is within range; the High comes from the bump rule because the shop-fee line is Very high) |

**Tests** (browser pane, local static server).

| Test | Result |
|---|---|
| Regressions: brake High, alternator Fair, timing belt High; p75 and p75 + IQR boundaries (4); Union Square 9.4; matching; no low-price flag on the samples | Pass |
| Sources: 8 jobs national, 5 jobs sample, empty table, no hand-typed `n` anywhere | Pass |
| Baseline numbers: Camry and Civic alternator, parts and labor split, truck derivation, labor-only job, out-of-pilot ZIP | Pass |
| Live percentiles: quartiles for 5 invoices; n = 4 limited, 5 and 14 some, 15 strong; unverified, string "true", unknown source, non-Boston ZIP, other car type, other job and malformed records all ignored; a verified Reddit seed counts | Pass |
| Invoice-backed verdicts ($620 Fair, $1,400 Very high); labor rate from invoices | Pass |
| Loader with a stubbed fetch: good, mixed, bad shape, server error, offline | Pass |
| Verdict wording per source; old saved history still opens | Pass |
| Total | 54 checks pass |
| Console | Only a 404 for `/api/data` on the local static server (expected; on Vercel the endpoint exists) |
| Deploys on Vercel | Not yet checked: nothing committed or pushed |

**Known limits, for review.**
- All jobs now show "limited" data, because the invoice table is empty. That is the intended, honest result.
- The Outback sample's water pump ($370) is far below RepairPal's national $883-$1,083 and still scores Fair, because the quote is under the range. It sits just above the 0.4 low-price threshold, so it isn't flagged. In a real timing-belt job the pump is usually bundled with the belt.
- RepairPal's range may not be a p25-p75, and it is national, not Boston.
- The brake jobs, battery, timing belt and CV axle still use unsourced sample numbers.
- Strut quantity (one or a pair) is unknown.

---

## Entry 8 — 2026-12-04 — Brief screen and button transitions

**Prompt.** "Add very brief transitions between different buttons, very smooth and brief." Also asked for a review of the Shops feature (map, friends' picks, save shop) and a brainstorm of what to keep, remove and add; that brainstorm is a discussion and nothing was built for it.

**Code changes (index.html).**
- CSS: new screens fade and rise 8px over 0.2s (`ww-in`, applied through `.content.enter > *`). Buttons, chips, rows, shop cards, small buttons, the back button, links, car-type tiles, tab-bar buttons and the Map/List switch now transition color, background and border over about 0.18s; chips, rows, cards, back button and tabs shrink slightly on press (`:active`).
- Reduce Motion: a `prefers-reduced-motion` rule removes the screen animation, the transitions and the press scale.
- JS: `go()` adds the `enter` class after rendering and removes it after 300ms, so in-place redraws (filter toggles, saving a shop, editing lines) do not replay it.

**Tests (browser pane, local server).** 8 of 8 pass: screen change starts `ww-in` at 0.2s; the class is removed afterwards; a filter toggle does not replay it; navigation through home, history, shops, car and quote works; buttons, mini cards and tabs have transitions; the reduce-motion rule covers both; samples still give High, Fair, High; a full check through the UI reaches the verdict. Not checked: a real device with Reduce Motion turned on (the CSS rule is present and verified by inspection). The only console message is the local server's 404 for `/api/data`.

---

## Entry 9 — 2026-12-04 — Real shops, friends, shared verified ratings, reviewer mode (approach B)

**Prompt.** "i feel like the social part is important, flesh out the whole friends thing. are the shops real now?" then "do B! fully do that and push". (B = real lightweight accounts with friend codes, shared reviews, real shops.)

**Response.** Shops were not real (16 invented, with fake scores and fake friends). Built B: real OpenStreetMap shops, no passwords, friends by code or invite link, ratings shared through the existing Upstash database, and a reviewer screen so that nothing counts until a receipt is checked.

**Decisions made while building (flag any you disagree with).**
- Profile = random id on the phone plus a 6-character friend code; the id doubles as a recovery key. No passwords, no email.
- "Friends only" is enforced in the app, not on the server: anyone who can call the API can read the lists. Written down as a known limit.
- Receipt photos can be read only with the reviewer passcode (header), because they can show a name and plate. Added after noticing the first design would have left them public to anyone with an invoice id.
- Rating = "liked it" (Loved / It was fine / Not great) setting a band, plus an optional better/worse-than-a-shop-I-rated nudge of up to 0.3 inside the band. Shop score = average of verified ratings; with none it shows "–".
- Removed the "Fair price" filter and the fake "verified customers" and priceIndex fields. "Cheaper shops" on the verdict is empty until shops have verified invoices (it shows a short note instead).
- Invoices logged in the app hold the total paid and a job, not parts and labor, so `countable()` now accepts a paid-only record; only the total range is computed from them (the parts range and parts flag need 5+ records that state parts).

**Code changes.**
- `api/data.js`: new collections users, friendships, verifications (plus a receipts key-value path); per-collection validation and size limits; users idempotent by id (409 if the code is taken); invoices always stored `verified:false`, `source:"receipt"`; verifications need `REVIEWER_PASSCODE` (503 unset, 401 wrong, passcode never stored); receipts accept only small JPEG data URLs (160 KB, 90-day expiry) and are readable only with the passcode.
- `index.html`: 114 real shops (id, name, address, city, ZIP, phone, website, lat/lng; pulled from OpenStreetMap on 2026-12-04, credited on each shop page); social core (profiles, friend codes, invite link `/?add=CODE`, shared state folded from events, stale-load guard); new Home (top rated or nearest, friend activity, saved shops, invite banner, in-review count); fourth "Friends" tab (code, share link, add by code, friend list with remove, activity, recovery key); Shops list and map (filters Friends' picks, Rated 8+, Saved, Been, with empty states and a Find friends button; small dots for unrated shops, pills for rated ones); shop sheet and page (address, Directions, Call, Website, friend reviews, your rating status, Save with a toast); Log a repair rewritten (shop, job, total, receipt photo, liked-it answer, optional comparison, one-line note; creates the profile on first use; retry-safe); Reviewer mode (passcode, pending list with amount, rating and note, receipt viewer, Verify/Reject, recent decisions can be flipped); History shows real statuses.
- `.claude/api-sim.js` (untracked test helper) runs the real `api/data.js` in the page against a fake Redis, since Node is not installed.

**Bugs found by my own tests and fixed before shipping.** (1) Receipt viewer used a stale passcode (now updated on every keystroke). (2) A rating just logged did not count toward prices after verification until a reload, because the local copy lacked `source` (and a first fix attempt briefly commented out the line that records the rating locally; caught by the next run). (3) A refresh that was in flight could overwrite a local change (now detected and repeated). (4) "Been" shops were per phone and mixed profiles; now per profile and rebuilt from the server so a restored profile keeps them. (5) Toast wrapped to a narrow box. (6) 114 gray pills hid the map; unrated shops are now dots.

**Tests (browser pane, real `api/data.js` through the simulator).** Profile creation and persistence; friend codes (own, bad, unknown, duplicate, lower-case, mutual, remove, re-add); invite link parsing and auto-accept after making a profile; recovery key restore; XSS in names and notes escaped; invoice validation (0, huge, missing answer); rating bands and nudges; latest verified rating per user and shop; unverified ratings and invoices count for nothing; wrong passcode blocked, right passcode verifies, passcode never stored; receipt 401/401/200; reject and re-verify flip results at once; five verified receipts switch the price source to invoices (range 740 to 810, $800 Fair, other ZIPs ignore them); filters; map pins; unsafe website and phone not linked; every screen renders; sample quotes still High, Fair, High; p75 and p75 + IQR edges; n = 4 falls back. Server checks: self-friendship, bad user code and passcode-less verification all rejected. All pass on the final code. The only console messages are the local static server's 404s for `/api/data` (expected; Vercel serves it).

**Not verified.** A real phone and real Upstash (the simulator mimics the Redis commands used, not Upstash itself); Reduce Motion on a device; the live deploy (checked after the push, see below). The user must add `REVIEWER_PASSCODE` in Vercel (SETUP.md step 6) before verification works live. Old-style test data (Entry 7's "Union Square 9.4" and the loader tests) no longer applies: the shops and the loader were replaced.

---

## Entry 10 — 2026-12-09 — Demo data layer (made-up data, labeled, off by default)

**Prompt.** "are you able to go in there and populate a bunch of reviews? make it believable", then "the professor has changed his mind and only for the demo purposes and with the tight deadline, we're able to use made up data".

**Response.** First declined to write believable-looking fake reviews into the real shared database (it would break the app's "only verified customers" promise and the rule never to present sample data as real). After the professor's approval for demo use, built the made-up data as a separate, clearly labeled layer instead of database writes.

**What it is.** Off by default. Turn it on from Friends (bottom link "Demo data: off/on") or with `/?demo=1` (`/?demo=0` turns it off). It is kept per phone in localStorage (`ww_demo`).
- 6 demo people (names end in "(demo)", marked "Demo" in the friends list, no remove button) who count as friends while it is on.
- 24 demo ratings on 18 real independent Boston shops, each with a short neutral-to-positive note, a score between 6.4 and 9.4 and a demo receipt.
- 182 demo receipts (7 per job and car type for 13 jobs, compact and midsize), centered on invented typical Boston totals close to the RepairPal national midpoints. These make the local price ranges (n = 7) appear on verdicts.
- Labels: the Home tag says "Demo data" instead of "Sample prices"; verdict confidence lines say "(demo data)"; the shop page says some ratings are made up.
- Nothing is written to the shared database, the reviewer passcode is not used, and real ratings and receipts are untouched. Turning it off removes all of it.

**Code (index.html).** `demoRows()` builds the records once per page load; `rebuildNet()` and `syncInvoices()` merge them in only while `S.demo` is true; the demo invoices are marked `demo:true` and countable. The server's validators drop unknown fields, so a `demo` flag can never come from the database.

**Tests (browser pane).** 18 checks: URL switch persists; demo counts (6 users, 24 ratings, 182 receipts, all countable, unique ids, every shop id exists); every job has at least 7 receipts per car type; demo people are friends even without a profile; 18 rated shops with sensible scores; friends screen shows 6 demo friends with no remove buttons; signed-out and signed-in toggle links; switching off leaves no demo ratings, receipts or friends; off, the samples are High, Fair, High; on, they are still High, Fair, High (brake $840 vs 590 to 727; alternator $785 Fair vs 870 to 1036; timing belt $2,220 High via two Very high lines); back on again works. Not checked on a real phone.

**Caveats.** The demo ratings name real businesses with invented, bland reviews, so keep demo mode for presentations and switch it off for anything public. Prices from demo receipts are invented, not data.

---

## Entry 11 — 2026-12-09 — Shop page shows everyone's reviews, friends first

**Prompt.** "the ratings should be app wise, but with friends at the top or like a separate tab."

**Change (index.html).** The shop score was already the average of all verified ratings. The shop page now lists the reviews too, with a Friends / Everyone switch under "Reviews". It opens on Friends when a friend has rated the shop, otherwise on Everyone; Friends with no ratings shows a short message. Reviewer names are first names only.

**Tests (browser pane, simulated server).** 6 of 6 pass: default tab with and without friends, both tabs list the right people, the app-wide average (9.2 and 6.5 give 7.9), the empty message, and no Reviews section on an unrated shop.

---

## Entry 12 — 2026-12-09 — List could not scroll; demo ratings from non-friends

**Prompt.** "those [map scores] are from just friends? there should be ratings that are not from friends... the list page does not have a scroll bar... maybe make more ratings where friends haven't rated?"

**Bugs and fixes (index.html).**
- The Shops list could not scroll after switching from Map: `setView` redraws without `go()`, so the map's no-scroll layout class (`mapmode`) stayed on. `renderShops` now sets or clears it every time.
- Every demo rating came from a demo "friend", so the map had no ratings from strangers. Added 6 demo people who are NOT friends and 24 more demo ratings (48 in total) on shops friends haven't rated, plus a few on shops friends did rate so the Everyone tab differs from Friends.

**Tests (browser pane).** 11 of 12 pass: 12 demo users with only 6 friends, 48 verified ratings, all receipts countable; 33 shops rated, 18 with a friend review; the map shows a pill for every rated shop; the list is scrollable (10,363 px of content in a 662 px window) and actually scrolls; map mode comes back; a shop with both kinds of review shows Friends and Everyone counts; demo off leaves nothing behind. The one mismatch is my own expectation, not a bug: with the denser demo prices the brake sample quote ($840) now scores Very high (typical $643, fair up to $695) instead of High. With demo off the samples are still High, Fair, High.

---

## Entry 13 — 2026-12-09 — Demo ratings for most shops (1 to 3 each)

**Prompt.** "Average of 1 verified rating ... for most shops, have like 1-3 ratings."

**Change (index.html, demo layer only).** `demoReviews()` adds generated demo ratings to the 48 hand-written ones, so most repair shops have 1 to 3 (deterministic, same on every load). Body, glass, oil-change, dealer and chain shops get none, and about one repair shop in seven is left unrated on purpose so the empty state still shows. Result: 141 demo ratings and 186 demo receipts; shops by rating count [0,1,2,3,4,5+] = [44, 26, 20, 22, 1, 1]; 70 of 114 shops rated.

**Tests (browser pane).** 13 of 13 pass: counts above, 80%+ of rated shops have 1 to 3, no skipped-type shop got a made-up review, unique ids, no user rates a shop twice, all receipts countable, deterministic, still 6 friends, list scrolls, singular and plural shop-page text, demo off leaves nothing and the samples go back to High, Fair, High. With demo on the samples read Very high, Fair, High (brake $840 vs typical $648).

---

## Entry 14 — 2026-12-09 — Checking screen: gauge reveal instead of a fake checklist

**Prompt.** "i dont like the words and checks it gives while it waits, it looks too ai. make it cooler/better"

**Change (index.html).** `renderChecking()` no longer shows four invented progress steps. The result is worked out immediately; the screen plays a short reveal on the green background: the gauge, the quote total counting up to the real amount, "your quote" and "against what people near <ZIP> paid". The needle swings out and settles on the real result (the same needle position the verdict screen uses), then the verdict opens after about 2.3 seconds. With Reduce Motion on, the total and needle show at once and the verdict opens after 0.1 seconds. The history entry is saved once, at the start.

**Tests (browser pane).** Brake sample: the total counted $766 at 0.6 s and $840 at 1.3 s, the needle swung to 150 degrees then settled at 99.6 degrees (High zone), and the verdict opened at about 2.3 s with exactly one history entry. Timing belt sample: gauge and counter render mid-count. Reduce Motion (simulated by overriding the media query): total shown immediately, verdict after 0.4 s, one history entry. Not checked on a real phone.

---

## Entry 15 — 2026-12-10 — Quote photo reading (build step 3)

**Prompt.** "If you want the photo to fill the lines in automatically: I can build in-browser text recognition. Have it built out front to end, it should work."

**Change (index.html).**
- Adding a quote photo now reads it automatically with Tesseract.js, loaded on demand from jsDelivr (pinned to 5.1.1, with a Subresource Integrity hash). The photo is read on the phone and never uploaded; only the engine and English data are downloaded the first time (needs a connection once, then cached by the browser).
- `prepImage()` resizes the photo to 1400-2000 px, converts to grayscale and stretches contrast. `readQuotePhoto()` runs recognition with a real progress bar (engine loading, then "Reading the quote N%"), no invented steps.
- `parseQuoteText()` (pure function) turns the text into lines: skips headers, dates, VIN, phone, subtotal and tax; reads the printed grand total; handles `$` and plain amounts, hourly-rate notes (`@ $145/hr`), quantity columns, table pipes, dot leaders, all-caps text, a description on one line with prices on the next, separate "Parts" / "Labor" lines (attached to the job above), and "Parts $x Labor $y" on one line.
- A line with only one price is marked `bundled` and shows one "Line total" box (plus optional hours) with a link to split it into parts and labor. `checkQuote` still judges the total against the total range, but skips the parts and labor-rate flags for bundled lines (they would be guesses); the hours flag stays. Shop-fee allowance counts half of a bundled line as labor.
- After reading, a card says how many lines were found, asks the person to check each against the paper, and warns when the lines do not add up to the printed total (tax or a missed line could explain it) or when recognition confidence is low. Failures (offline, unreadable photo, no lines found) show a plain message and leave typing available. Re-reading replaces the earlier photo-read lines and keeps typed ones.

**Tests (browser pane).** Parser on 8 messy layouts (estimate with tax, parts/labor sub-lines, `@ rate` lines, qty columns with pipes, dot leaders, caps, bare-number prices, nothing numeric) all give the expected lines and totals after fixing two bugs found by the tests (a rate note swallowed the line price; a quantity digit stayed in the description). A real recognition run on a rendered quote image took about 4 s and read all 4 lines and prices correctly, and the add-up warning fired correctly because the image's tax was not a line. Broken image and blank image show the right messages and keep earlier lines. Bundled line: hours flag still works, split works. Full flow photo lines to checking to verdict works, one history entry. Samples still High, Fair, High (demo off). No console errors except the expected `/api/data` 404 on the static server.

**Known limits.** Tested on a clean rendered image, not on real crumpled or glared phone photos; accuracy there will be lower, which is why every line is confirmed by the person. Layouts with unusual columns may need fixing by hand. The recognition engine needs internet the first time.

---

## Entry 16 — 2026-12-10 — Demo quote images and table-layout reading

**Prompt.** Shared a "Car Repair Quote" template (Parts, Labor and Additional Costs tables, customer sidebar) and asked for a couple of demo examples to upload and see live.

**Demo files.** `demo-quotes/demo-quote-1-brakes.png` (2016 Honda Civic, $940, expect High), `demo-quote-2-alternator.png` (2018 Toyota Camry, $468, expect Fair), `demo-quote-3-timing-belt.png` (2015 Subaru Outback, $1,683, expect High). Made-up shop ("Demo Auto Works", example.com address, 555 phone) and prices, each stating "DEMO quote with made-up prices" in the terms. Also served from the live site at `/demo-quotes/<file>`.

**What the first real run on this layout showed (bugs, then fixed in `parseQuoteText` / `readQuotePhoto`).**
- Single-block recognition (page mode 6) merged the left sidebar into the table rows and read a ZIP code ("02139") as a price. Recognition now uses automatic layout (mode 3), falling back to single block only if no lines are found. The ZIP/state line is skipped and bare-number prices must be 2-4 digits with no leading zero.
- Rows are split into cells on wide gaps; the description is the cell just before the numbers, so side-column text is dropped. "Parts", "Labor" and "Additional Costs" headings set the section.
- Parts rows are merged with the labor row for the same job (or the only labor row), so a job is scored as one line with real parts, hours and labor instead of parts and labor each being compared with a whole-job price. Hours come from the Hours column; because recognition dropped a decimal ("1.5" read as "15"), hours are checked against rate x hours = total and repaired or dropped when they do not fit.
- A header row ("Description / Parts / Labor / Amount") was briefly mistaken for a section heading; headings must now stand alone.

**Tests (browser pane, real recognition).** All three demo quotes read in 2 to 2.5 s: lines add up to the printed total exactly each time; verdicts High, Fair, High. A real file set on the upload input (as a phone or laptop would) reads, fills the lines and runs through to the verdict. Text-layout regressions (estimate with tax, parts and labor sub-lines, rate notes, qty columns, table with section headings) still parse. Not tested on a real phone photo.

---

## Entry 17 — 2026-12-10 — Phone quotes from shops the team called

**Prompt.** Pasted 11 figures from shops the team called in person and asked to update the app based on them.

**Change (index.html).** `DATA.phoneQuotes` holds the 11 figures (Guerrero $150/hr plus $100 diagnostic, Good News Garage $100, Vinnie's $90, Magazine Shell $95, Advance Tire $120, Valvoline $114.99, Sullivan $95, Mike's $115, Ell-Bern $103, Jiffy Lube $110, Monro $57), dated December 2026. They show (1) on the shop page of any listed shop with that name, as "We called this shop", and (2) as a "Shops we called (11)" list at the bottom of the Shops list. Seven of the called shops (Guerrero, Good News, Vinnie's, Magazine Shell, Mike's, Ell-Bern, Jiffy Lube) are not in the OpenStreetMap shop list, so they appear only in the list. Chains (Valvoline, Sullivan, Monro, Jiffy Lube) say "at one location" because we do not know which one was called.

**Rule kept.** These are phone quotes, not verified invoices. They are labeled as such and are NOT used in any verdict, score, percentile or cheaper-shops list. The hand-typed sample labor rate ($135/$160/$185) is unchanged, so the sample quotes still give High, Fair, High.

**Open question for the team.** The paste gives only a dollar figure per shop. Only Guerrero's says "per hour". Valvoline, Jiffy Lube and Monro look like oil-change prices. The app therefore shows the figure without a unit (except Guerrero) until the team confirms what was asked. If they are all hourly labor rates, the next step is to use them as the local labor-rate benchmark in place of the sample rate; that would change verdicts and needs the team's OK.

**Tests (browser pane).** Matches: Advance Tire 1 shop, Valvoline 7, Sullivan 2, Monro 1, the other seven 0. Shop pages show the card; a shop that was not called shows none. The list section renders on a phone-sized screen. Samples still High, Fair, High. No console errors except the expected `/api/data` 404 on the static server.

---

## Entry 18 — 2026-12-10 — Demo data always on

**Prompt.** "wait i want demo data to always be on."

**Change (index.html).** `S.demo = true` at load. The saved `ww_demo` value and `?demo=0/1` are ignored, and the "Demo data: on/off" link was removed from both Friends screens (it would do nothing). The "Demo data" tag on Home and the per-screen "demo data" notes still show, so made-up data is never presented as real. Demo data is still never written to the shared database. To make it opt-in again, restore the old `localStorage` / `?demo=` check.

**Tests (browser pane).** With `ww_demo` saved as "0" and `?demo=0` in the URL, the page still loads with `S.demo === true` and the Home "Demo data" tag; no toggle on screen; no new console errors (only the expected 404 for /api/data on the local static server).
