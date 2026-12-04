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
