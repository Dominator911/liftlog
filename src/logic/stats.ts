import type { SetEntry, Workout } from '../model/types';
import { e1rm } from './oneRepMax';

const DAY = 86_400_000;

const finished = (h: Workout[]) =>
  h.filter((w) => w.finishedAt !== null).sort((a, b) => a.startedAt - b.startedAt);

const doneSets = (w: Workout, exerciseId: string): SetEntry[] =>
  w.exercises.filter((x) => x.exerciseId === exerciseId).flatMap((x) => x.sets.filter((st) => st.done));

/** Completed sets from the most recent finished workout that included the exercise. */
export function previousSets(history: Workout[], exerciseId: string): SetEntry[] {
  const ws = finished(history).reverse();
  for (const w of ws) {
    const sets = doneSets(w, exerciseId);
    if (sets.length) return sets;
  }
  return [];
}

export function exerciseSeries(history: Workout[], exerciseId: string) {
  return finished(history)
    .map((w) => ({ w, sets: doneSets(w, exerciseId) }))
    .filter(({ sets }) => sets.length)
    .map(({ w, sets }) => ({
      date: w.startedAt,
      e1rm: Math.max(0, ...sets.map((st) => e1rm(st.weightKg, st.reps))),
      heaviestKg: Math.max(0, ...sets.map((st) => st.weightKg ?? 0)),
      volumeKg: sets.reduce((v, st) => v + (st.weightKg ?? 0) * (st.reps ?? 0), 0),
    }));
}

/** Sets in `current` that beat the all-time best (strictly) on finished history. */
export function detectPRs(history: Workout[], current: Workout) {
  const out: { exIndex: number; setIndex: number; kinds: ('e1rm' | 'weight')[] }[] = [];
  current.exercises.forEach((ex, exIndex) => {
    const past = finished(history).filter((w) => w.id !== current.id).flatMap((w) => doneSets(w, ex.exerciseId));
    if (!past.length) return;
    let bestE = Math.max(0, ...past.map((st) => e1rm(st.weightKg, st.reps)));
    let bestW = Math.max(0, ...past.map((st) => st.weightKg ?? 0));
    ex.sets.forEach((st, setIndex) => {
      if (!st.done) return;
      const kinds: ('e1rm' | 'weight')[] = [];
      const e = e1rm(st.weightKg, st.reps);
      if (e > bestE) { kinds.push('e1rm'); bestE = e; }
      if ((st.weightKg ?? 0) > bestW) { kinds.push('weight'); bestW = st.weightKg ?? 0; }
      if (kinds.length) out.push({ exIndex, setIndex, kinds });
    });
  });
  return out;
}

/** Best estimated 1RM within the last `days` days (finished workouts, completed sets). */
export function bestRecentE1rm(history: Workout[], exerciseId: string, now: number, days = 84) {
  let best: { e1rm: number; date: number } | null = null;
  for (const w of finished(history)) {
    if (now - w.startedAt > days * DAY) continue;
    for (const st of doneSets(w, exerciseId)) {
      const e = e1rm(st.weightKg, st.reps);
      if (e > 0 && (!best || e > best.e1rm)) best = { e1rm: e, date: w.startedAt };
    }
  }
  return best;
}

/** Reps of the most recent completed set of this exercise. */
export function usualReps(history: Workout[], exerciseId: string): number | null {
  const sets = previousSets(history, exerciseId).filter((st) => (st.reps ?? 0) > 0);
  return sets.length ? sets[sets.length - 1].reps : null;
}
