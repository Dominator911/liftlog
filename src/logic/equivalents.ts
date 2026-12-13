import type { Equipment, Exercise, Unit, Workout } from '../model/types';
import { fromKg, toKg } from '../model/units';
import { coefficientOf } from './coefficients';
import { familyOf, groupOf } from './movementGroups';
import { weightForReps, e1rm as epley } from './oneRepMax';
import { bestRecentE1rm, usualReps } from './stats';

export interface Suggestion {
  exercise: Exercise;
  weightKg: number | null;
  reps: number;
  basis: 'logs' | 'estimate' | 'none';
  variesByMachine: boolean;
  basedOnDate: number | null;
}

const RECENT_DAYS = 84;
const TABLE_SAFETY = 0.9;
const DEFAULT_REPS = 8;

const STEP: Record<Unit, Partial<Record<Equipment, number>>> = {
  kg: { barbell: 2.5, dumbbell: 2, kettlebell: 4 },
  lb: { barbell: 5, dumbbell: 5, kettlebell: 5 },
};
const DEFAULT_STEP: Record<Unit, number> = { kg: 5, lb: 10 };

/** Round a weight down to what the equipment can actually load, in the display unit. Never 0. */
export function roundDown(kg: number, equipment: Equipment, unit: Unit): number {
  const step = STEP[unit][equipment] ?? DEFAULT_STEP[unit];
  const shown = Math.floor(fromKg(kg, unit) / step + 1e-9) * step;
  return toKg(Math.max(step, shown), unit);
}

/** The most recent logged lift in the same family as `from` (any exercise), as a source. */
function familySource(from: Exercise, all: Map<string, Exercise>, history: Workout[], now: number) {
  const fam = familyOf(groupOf(from));
  const done = history
    .filter((w) => w.finishedAt !== null)
    .sort((a, b) => b.startedAt - a.startedAt);
  for (const w of done) {
    for (const x of w.exercises) {
      const ex = all.get(x.exerciseId);
      if (!ex || familyOf(groupOf(ex)) !== fam) continue;
      if (!x.sets.some((st) => st.done && epley(st.weightKg, st.reps) > 0)) continue;
      const best = bestRecentE1rm(history, ex.id, now, Infinity);
      if (best) return { ex, ...best };
    }
  }
  return null;
}

export function suggestAlternatives(args: {
  from: Exercise;
  all: Exercise[];
  history: Workout[];
  gymEquipment: Equipment[];
  unit: Unit;
  now: number;
  limit?: number;
}): Suggestion[] {
  const { from, all, history, gymEquipment, unit, now, limit = 15 } = args;
  const byId = new Map(all.map((e) => [e.id, e]));
  const fromGroup = groupOf(from);
  const family = familyOf(fromGroup);
  if (family === 'other') return [];

  // Source lift: this exercise recently, else this exercise ever, else the latest lift in the family.
  let source: { ex: Exercise; e1rm: number; date: number } | null = null;
  const recent = bestRecentE1rm(history, from.id, now, RECENT_DAYS);
  if (recent) source = { ex: from, ...recent };
  else {
    const ever = bestRecentE1rm(history, from.id, now, Infinity);
    source = ever ? { ex: from, ...ever } : familySource(from, byId, history, now);
  }
  const sourceCoef = source ? coefficientOf(source.ex, groupOf(source.ex)) : null;
  const reps = (source && usualReps(history, source.ex.id)) ?? DEFAULT_REPS;
  const basedOnDate = source && now - source.date > RECENT_DAYS * 86_400_000 ? source.date : null;

  const logged = new Set(history.flatMap((w) => w.exercises.map((x) => x.exerciseId)));
  const mainMuscle = from.primaryMuscles[0];

  const candidates = all.filter(
    (e) => e.id !== from.id && gymEquipment.includes(e.equipment) && familyOf(groupOf(e)) === family,
  );

  const score = (e: Exercise) => [
    groupOf(e) === fromGroup ? 0 : 1,
    e.primaryMuscles[0] === mainMuscle ? 0 : 1,
    logged.has(e.id) ? 0 : 1,
    coefficientOf(e, groupOf(e))?.fromTable ? 0 : 1,
  ];
  candidates.sort((a, b) => {
    const sa = score(a), sb = score(b);
    for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sa[i] - sb[i];
    return a.name.localeCompare(b.name);
  });

  return candidates.slice(0, limit).map((e) => {
    const coef = coefficientOf(e, groupOf(e));
    const base = { exercise: e, reps, variesByMachine: coef?.variesByMachine ?? false };
    const own = bestRecentE1rm(history, e.id, now, RECENT_DAYS);
    if (own) {
      return { ...base, basis: 'logs' as const, basedOnDate: null,
        weightKg: roundDown(weightForReps(own.e1rm, reps), e.equipment, unit) };
    }
    if (source && sourceCoef && coef) {
      const target = source.e1rm * (coef.value / sourceCoef.value) * TABLE_SAFETY;
      return { ...base, basis: 'estimate' as const, basedOnDate,
        weightKg: roundDown(weightForReps(target, reps), e.equipment, unit) };
    }
    return { ...base, basis: 'none' as const, basedOnDate: null, weightKg: null };
  });
}
