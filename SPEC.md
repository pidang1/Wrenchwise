# Wrenchwise spec

Project document written by the team. Where it conflicts with CLAUDE.md, ask the user.

## Idea
Input a mechanic's quote and see:
1. How fair it is compared to what people nearby paid (same job, similar car).
2. See and post ratings, experiences and testimonials for mechanic shops (think: Beli).
3. Let shops post their quotes, rates and promotions.

## Business context: a blue ocean within a red one
The broad market for car-repair price information is a red ocean, but checking a specific quote against real local paid prices is currently difficult. Repair cost estimators (RepairPal, Kelley Blue Book's repair estimator, AutoMD) and booking marketplaces (Openbay, YourMechanic) already compete on generic price ranges and shop listings, which can vary substantially from individual quotes that people get. Those ranges come from labor-guide "book" rates, not from what a shop down the street actually charged.

This is a blue ocean strategy. Competing in the red ocean would be "estimate a general repair price", whereas Wrenchwise delivers trust and value by gathering individual, updated rates per shop, eventually incentivizing shops to run promotions.

MP1 (all customers are different) applies because every customer faces a different quote. MP3 (all competitors react) applies because competitors' resources are limited and money gets reallocated: shops that must match market rates bring the high end of the distribution down toward the average, saving customers money.

### MP1: all customers differ (STP)
- Segment: car owners split by car knowledge (low vs. high) and repair stakes (routine maintenance vs. a large, unexpected repair).
- Target: low-knowledge owners of out-of-warranty cars facing a non-routine quote of roughly $300 or more, for example students, first-time owners and people new to an area with no trusted mechanic. They feel the most risk and have the least ability to judge a quote.
- Position: "A 60-second second opinion on your repair quote, based on what your neighbors actually paid." Positioned as neutral: no shop can pay to change a verdict.

### MP3: all competitors react (sustainable competitive advantage)
Once the idea is proven, RepairPal, Google Maps or Yelp could add a "check my quote" button, and some shops may push back on public price comparisons. The defense is not the feature, which is easy to copy, but the local paid-price data behind it and the trust that comes from neutrality (see Moat).

## Problem statement (SCQ)
- Situation: car repair is a frequent, expensive purchase that most owners cannot evaluate themselves. Prices for the same job vary from shop to shop, and existing tools give only generic ranges based on book labor rates.
- Complication: the decision happens under pressure: the car is on the lift and the quote is in hand. Owners cannot tell whether that specific quote is fair, so they overpay out of uncertainty or delay needed repairs out of distrust. Fairly priced shops lose too, because they have no way to prove it.
- Question: how can we give a car owner a fast, trustworthy verdict on the exact quote in their hand, based on what people nearby actually paid, so they can approve it with confidence or negotiate and shop around?

## SMART goals: Greater Boston pilot, March–May 2027
Targets are team assumptions to test, not market data.

| Goal | Metric | Target | Deadline |
|---|---|---|---|
| Build the dataset | Receipt-verified paid invoices for the 20 most common repair jobs | 1,500 invoices | March 31, 2027 |
| Drive usage | Quotes checked during the pilot | 1,000 quotes | May 31, 2027 |
| Earn trust | Users rating the verdict "helpful in deciding" | 70% or more | May 31, 2027 |
| Create impact | Users told "high" who then negotiate or switch shops, and their median savings | 25% or more; median savings of $100 or more | May 31, 2027 |
| Bring shops on board | Independent shops claiming a "fair price" profile | 15 shops | May 31, 2027 |

Quote reading uses off-the-shelf text recognition, and invoices can be seeded through campus groups and local Reddit with small rewards.

## Moat: local paid-price data that can't be prompted
A copycat could rebuild the app in a weekend, but not the dataset of what real shops actually charged. An AI model can produce a book-rate estimate; it cannot know what a garage in Somerville charged for brakes on a 2016 Civic last month.
- Proprietary data: every check and invoice upload adds receipt-verified local prices that only Wrenchwise collects.
- Network effect: more users bring more invoices, which make local verdicts more accurate, which bring more users.
- Shops on board: fairly priced shops with claimed profiles promote Wrenchwise to their customers.
- Trusted, neutral brand: no shop can pay to change a verdict.
- Main risk: the cold start. Build density in one metro area quickly.

## Business Model Canvas
Two-sided platform: owners get a free or low-cost verdict; revenue comes mainly from owner subscriptions and from shops that want to prove they are fair.
- Customer segments: primary, low-knowledge owners of out-of-warranty cars with a $300+ non-routine quote; secondary, independent shops that price fairly; later, small-business and fleet owners.
- Value propositions (owners): line-by-line verdict in about 60 seconds; prices from what people nearby paid; nearby shops that did the job for less plus a negotiation script; simple photo upload. (Shops): "fair price" badge and leads.
- Channels: campus groups, local Reddit and Facebook, "did I get ripped off?" videos, search pages; first check free; in-app subscription; mobile web app; follow-up asking what the user paid, with invoice upload that feeds the dataset.
- Customer relationships: self-service checks; users upload invoices to earn free checks or small rewards; personal assistance for shops; trust rule: shop payments never change a verdict.
- Revenue: owner subscription about $5/month (first check free); about $3 per check; shop subscription for a claimed profile and lead alerts; later, licensing anonymized aggregated data. (Payment screens are out of scope for the demo.)
- Key activities: collecting and verifying invoices; reading quotes and matching lines to jobs; maintaining the pricing model; building density one metro at a time; onboarding shops.
- Key resources: the receipt-verified local price database; quote-reading and matching technology; a neutral brand; a small team; seed funds for invoice rewards.
- Key partners: labor-guide data providers (baseline when local data is thin); text recognition and cloud providers; independent shops; campus and local communities; later insurers, credit unions, auto clubs.
- Cost structure: value-driven; fixed costs for development, hosting and data licenses; variable costs for invoice rewards, text recognition per check and acquisition.

## Process flowchart
Input: owner's quote (photo, car, ZIP)
1. Read the quote (model): text recognition pulls parts, labor, total.
   Readable? No: retake the photo. Yes: continue.
2. Match the jobs (model): map each line to a standard repair job.
3. Local prices (rule): verified prices for the same job nearby, from the price database.
4. Score each line (rule): fair, high or very high vs the local range.
5. Write the verdict (model): plain-language verdict and a short negotiating script.
6. Cheaper shops (rule): nearby shops that did the same job for less.
Output: verdict report (line ratings, cheaper shops, script).
Repaired? Yes: 7. Final invoice (person, optional): owner uploads what they paid; the team verifies it; the final price joins the local price database.

### Data acquisition (feeds the price database)
- A. Seeded receipts: campus, Reddit, Facebook groups, for small rewards.
- B. Owner invoices: from step 7, earns free checks.
- C. Partner shops: fair-price profiles share invoices.
- D. Labor guides: licensed baseline when data is thin (fallback, skips receipt verification).
A, B and C go through "Verify receipts": the team confirms each is real and strips personal info before it enters the database.
