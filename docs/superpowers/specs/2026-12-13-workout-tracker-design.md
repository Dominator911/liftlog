# LiftLog: workout tracker (design)

Date: 2026-12-13 · Status: approved by owner ("that's good for now, keep it simple")

## Intent

A personal strength-training logger for one person's phone, used mid-workout at the gym.
It replaces the owner's use of Strong (free tier), whose paywall blocks features they want.
The owner should be able to bring their existing Strong history across and never lose data.
LiftLog is an original app: it does the same job but does not copy Strong's name, branding
or visual design.

## Goals

- Installable from a link onto the phone's home screen; works fully offline at the gym.
- Unlimited routines (templates). Start a workout from a routine or from empty.
- Fast set logging: weight × reps per set, tick to complete. Each set shows what was done
  last time for that exercise ("previous"), so there is a number to beat.
- Rest timer that starts automatically when a set is ticked; default length set per exercise.
- Progress per exercise: chart of estimated 1-rep max, best set, and volume over time;
  personal records (PRs) flagged the moment they happen; full workout history.
- Plate calculator (which plates per side for a target weight) and auto warm-up sets.
- Import of Strong's CSV export so past history, charts and PRs appear from day one.
- Export/backup of all data to a file, and restore from that file.

## Non-goals (for now)

Accounts, cloud sync, multiple devices, social/sharing, watch apps, cardio/GPS tracking,
nutrition, AI coaching.

## Anti-goals (failure even if it "works")

- Losing logged data (a refresh, an update or a crash must never drop a workout in progress).
- Slow or fiddly logging: more taps than Strong to log a set.
- Needing a network connection at the gym.

## Constraints

- Single user, data stored on the device (IndexedDB). No server.
- Must work on a phone browser (iOS Safari and Android Chrome) as an installed PWA.
- Static hosting only (GitHub Pages).
- Units: kg by default, lb as a setting; imported Strong data keeps its numbers.

## Approaches considered

1. **Installable web app (PWA): chosen.** One codebase, installs from a link, offline via a
   service worker, free static hosting, no app-store review. Trade-off: iOS limits some PWA
   features (e.g. background timers/notifications are unreliable), and browser storage can
   in rare cases be cleared, mitigated by export/backup and requesting persistent storage.
2. Native app (React Native / Expo). Best device integration (notifications, watch), but
   needs app-store builds or sideloading and a lot more setup. Overkill for "keep it simple".
3. Spreadsheet/Notion template. No build, but slow to log mid-set and no timer, charts or PRs.
   Fails the "fast logging" anti-goal.

## Decided "how" (builder's calls, stated to the owner)

- TypeScript + Preact + Vite; vite-plugin-pwa for the service worker and manifest.
- IndexedDB for storage (via the small `idb` wrapper). Workout-in-progress is saved after
  every change.
- Charts drawn as small hand-written SVG components (no chart library).
- Tests: Vitest for logic (1RM, PRs, plate math, warm-ups, CSV import, previous-set lookup),
  plus a browser check of the main flows.
- Hosting: GitHub Pages from a repository the owner chooses at ship time.
- Estimated 1RM uses the Epley formula: weight × (1 + reps / 30); 1-rep sets use the weight.

## Strong CSV import notes

Strong exports one row per set with columns such as: Date, Workout Name, Duration,
Exercise Name, Set Order, Weight, Reps, Distance, Seconds, Notes, Workout Notes, RPE.
Delimiter has varied (`,` or `;`); the parser must detect it, handle quoted fields, group
rows into workouts by Date + Workout Name, skip warm-up/empty rows sensibly, and create any
exercises it has not seen. Re-importing the same file must not duplicate workouts.

## Left to the builder

Exact screen layout and styling (clean, dark-friendly, big touch targets), the seed list of
common exercises, default rest times, plate set (default kg: 25, 20, 15, 10, 5, 2.5, 1.25;
bar 20 kg), warm-up scheme (e.g. 40/60/80% of the working weight), and file structure.
