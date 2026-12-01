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
