# RepairPal pull for seed prices (build step 2)

Pulled 2026-12-04 by the team from repairpal.com year-specific estimator pages
(`/estimator/<make>/<model>/<year>/<job>-cost`). Pages say "Estimates last updated September 3, 2026".

**These are RepairPal national averages, not ZIP 02139 prices.** Each page states the range "does
not factor in your unique location". The ZIP-based "Get an Estimate" flow now goes to appointment
booking and shows no price, so no 02139 figures and no RepairPal local labor rate could be pulled.
Anything built from this file must be labeled national, not local.

Numbers are copied exactly as pasted. "n/a" = RepairPal has no estimate for that job on that car.
"labor only" = the page gives no parts figure. "~" parts figures are as shown on the page.

## 2016 Honda Civic (compact)

| Wrenchwise job | RepairPal job | Total | Labor | Parts |
|---|---|---|---|---|
| brake_front | Brake Pad Replacement | $277 - $334 | $122 - $179 | ~$155 |
| brake_rear | Brake Pad Replacement (same page, axle not stated) | $277 - $334 | $122 - $179 | ~$155 |
| brake_fluid | Brake Bleed | $85 - $125 | $85 - $125 | labor only |
| alternator | Alternator Replacement | $890 - $1,211 | $220 - $322 | $670 - $888 |
| battery | Battery Replacement | $223 - $251 | $61 - $90 | ~$162 |
| starter | Starter Replacement | $652 - $1,106 | $195 - $286 | $456 - $819 |
| timing_belt | Timing Belt Replacement | n/a | n/a | n/a |
| water_pump | Water Pump Replacement | $641 - $772 | $281 - $412 | ~$361 |
| spark_plugs | Spark Plug Replacement | $318 - $380 | $134 - $197 | ~$183 |
| struts_front | Suspension Shock or Strut Replacement | $1,141 - $1,329 | $403 - $591 | ~$738 |
| ac_recharge | AC Recharge | $300 - $397 | $207 - $304 | ~$93 |
| cv_axle | (no CV axle page) | n/a | n/a | n/a |
| diagnostic | Check Engine Light Diagnosis & Testing | $122 - $179 | $122 - $179 | labor only |

## 2018 Toyota Camry (midsize)

| Wrenchwise job | RepairPal job | Total | Labor | Parts |
|---|---|---|---|---|
| brake_front | Brake Pad Replacement | $294 - $351 | $122 - $179 | ~$172 |
| brake_rear | Brake Pad Replacement (same page, axle not stated) | $294 - $351 | $122 - $179 | ~$172 |
| brake_fluid | Brake Bleed | $159 - $233 | $159 - $233 | labor only |
| alternator | Alternator Replacement | $686 - $911 | $256 - $376 | $430 - $535 |
| battery | Battery Replacement | n/a | n/a | n/a |
| starter | Starter Replacement | $560 - $793 | $232 - $340 | $328 - $453 |
| timing_belt | Timing Belt Replacement | n/a | n/a | n/a |
| water_pump | Water Pump Replacement | $883 - $1,083 | $427 - $627 | ~$456 |
| spark_plugs | Spark Plug Replacement | $208 - $265 | $122 - $179 | ~$86 |
| struts_front | Suspension Shock or Strut Replacement | $932 - $1,126 | $415 - $609 | ~$517 |
| ac_recharge | AC Recharge | $313 - $393 | $171 - $251 | ~$143 |
| cv_axle | (no CV axle page) | n/a | n/a | n/a |
| diagnostic | Check Engine Light Diagnosis & Testing | $122 - $179 | $122 - $179 | labor only |

General Diagnosis is also $122 - $179 (labor only) for both cars.

## Local labor rate
n/a. RepairPal shows its local rate only inside the ZIP estimate flow, which now requires booking.
Use a published Massachusetts labor-rate source instead (CLAUDE.md, data sources).

## Mismatches to handle in step 2
- **Pads vs. pads and rotors:** Wrenchwise's brake jobs are pads and rotors; RepairPal has a
  pads-only page and no rotor page for these cars. Treat these as a lower bound.
- **Front vs. rear:** RepairPal's brake pad page doesn't say which axle; the same figures are used
  for both.
- **Timing belt:** both cars have a timing chain, so RepairPal offers no timing-belt job. The
  Subaru Outback sample quote needs another source or a different reference car.
- **Struts:** RepairPal doesn't say whether the price is one strut or a pair.
- **Camry battery and both CV axles:** no RepairPal estimate page exists.
