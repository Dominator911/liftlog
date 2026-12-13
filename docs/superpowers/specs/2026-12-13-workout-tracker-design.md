# LiftLog: workout tracker (design)

Date: 2026-12-13 · Revision 2 (owner changed scope: no history import, no plate calculator;
added exercise database and equivalents) · Status: revision 2 approved by owner ("do your thing")

## Intent

A personal strength-training logger for one person's phone, used mid-workout. It replaces
Strong's free tier. Its distinguishing feature: when the owner is in a different gym (or a
machine is taken), they can find an alternative exercise and get a sensible starting weight
for it, worked out from their own lifts. LiftLog is an original app; it does not copy
Strong's name, branding or look.

## Goals

1. **Logging:** start a workout empty or from a routine; per set log weight × reps and tick
   it done; each set shows what was done last time ("previous").
2. **Routines:** unlimited, editable.
3. **Rest timer:** starts when a set is ticked; default length per exercise, adjustable.
4. **Progress:** per-exercise chart (estimated 1RM, heaviest weight, volume), personal
   records flagged when they happen, full history.
5. **Exercise database:** every exercise in the Free Exercise DB (887 entries; public-domain
   data) searchable by name, muscle and equipment, with instructions; the owner can add
   custom exercises and variations.
6. **Equivalents:** from any exercise (in a workout or in the database) show close
   alternatives and, for each, a suggested working weight for the owner's usual reps.
7. **Backup:** export all data to a file and restore it.

## Non-goals

Strong history import, plate calculator, warm-up generator, accounts, cloud sync, multiple
devices, social, watch apps, exercise photos (the dataset's images are not cleared for
reuse), equivalents for bodyweight / band / stretching / cardio exercises.

## Anti-goals

- Losing logged data (reload, update or crash mid-workout must not drop anything).
- Logging slower than Strong.
- Suggesting a weight with false confidence: a guess must look like a guess, and should err
  light rather than heavy (injury risk).

## Constraints

- Single user; all data on the device (IndexedDB); works without signal once loaded.
- Phone browsers (iOS Safari, Android Chrome), installable to the home screen.
- Static hosting (GitHub Pages). Exercise data bundled with the app, not fetched at runtime.
- Units: kg default, lb setting; stored internally in kg.

## Approaches considered (equivalents)

1. Built-in ratio table only: answers from day one, but only for exercises in the table, and
   machines vary by brand.
2. Personal ratios only: accurate for the owner but useless until both exercises are logged.
3. **Hybrid: chosen by owner.** Table gives a day-one estimate labelled "estimate, start
   light"; once the owner has logged both exercises, their own ratio replaces it, labelled
   "from your logs".

(App platform: an installable web app was chosen over a native app or a spreadsheet: one
codebase, no app store, free hosting.)

## How equivalents work

**Movement groups.** Every strength exercise belongs to one movement group, e.g. horizontal
press, incline press, vertical press, chest fly, horizontal row, vertical pull, squat, hip
hinge, lunge/split squat, leg press, knee extension, knee flexion, hip thrust/bridge, calf
raise, biceps curl, triceps extension, lateral raise, rear-delt, shrug, core. Groups come
from a hand-written mapping for the common exercises plus rules on the dataset's fields
(name keywords, primary muscle, force, mechanic) for the rest; anything unmatched is "other"
and gets no equivalents.

**Strength coefficients.** Within a group, each exercise has a coefficient relative to the
group's anchor lift (e.g. horizontal press anchor = barbell bench press = 1.00; dumbbell
bench press ≈ 0.38 *per dumbbell*; incline barbell ≈ 0.82). The table covers the common
exercises of each group. Exercises without a table entry get a default from their
equipment within the group (e.g. dumbbell per hand, cable, machine) and are marked lower
confidence. Machine and cable values are always marked "varies by machine".

**Estimate.** Using estimated 1RM (Epley: weight × (1 + reps / 30)):
- Source lift = the owner's best recent (last 12 weeks, completed sets) e1RM on the
  exercise they are swapping from; if they have none, their most recent logged lift in
  the same group.
- If the owner has logged both source and target in the last 12 weeks → use their own
  ratio between them ("from your logs").
- Otherwise → `target e1RM = source e1RM × coef(target) / coef(source)`, then multiply by
  0.9 to err light ("estimate, start light").
- Suggested working weight for the owner's usual rep count on the source exercise
  (default 8): `e1RM / (1 + reps / 30)`, rounded **down** to the equipment's step
  (barbell 2.5 kg, dumbbell 2 kg, machine/cable 5 kg; lb: 5, 5, 10).
- No source data in the group → list alternatives without weights.

**Alternatives list.** Same movement group, ranked: same primary muscle first, then
exercises the owner has logged, then table entries. Filter chips for equipment available
("This gym has: barbell, dumbbells, cables, machines, Smith, kettlebells"), remembered
between uses.

## Decided "how"

TypeScript + Preact + Vite; vite-plugin-pwa; IndexedDB via `idb`; hand-written SVG charts;
Vitest for logic (e1RM, records, previous sets, movement grouping, coefficients, equivalents)
plus a browser check of main flows; GitHub Pages hosting. Exercise data: Free Exercise DB
JSON (The Unlicense) bundled at build time, images excluded; attribution in the About
screen.

## Left to the builder

Screen layout and styling (clean, dark-friendly, large touch targets); exact coefficient
values (sourced from common strength-ratio references, documented in the table file);
default rest times; keyword rules for grouping; how custom exercises choose their group
(owner picks group and equipment when creating one).

## Calls made by the builder (owner may override)

- Dumbbell exercises are logged **per dumbbell** (the number on the dumbbell).
- "Usual reps" = the rep count of the owner's most recent completed working sets on the
  source exercise; 8 if unknown.
- Swapping an exercise mid-workout replaces it in **this workout only**; the routine is
  unchanged unless the owner edits it.
- Bodyweight exercises are logged with reps and optional added weight; they get
  alternatives but no suggested weights.
- "Recent" = last 12 weeks; older lifts are still used if nothing recent exists, with a
  note "based on a lift from <date>".
