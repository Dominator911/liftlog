import type { Routine, SetEntry, Workout, WorkoutExercise } from '../model/types';
import { uid } from './uid';

export type Action =
  | { type: 'start'; name: string; routine?: Routine; now: number }
  | { type: 'addExercise'; exerciseId: string }
  | { type: 'removeExercise'; index: number }
  | { type: 'swapExercise'; index: number; exerciseId: string; weightKg: number | null; reps: number }
  | { type: 'addSet'; exIndex: number }
  | { type: 'updateSet'; exIndex: number; setIndex: number; patch: Partial<SetEntry> }
  | { type: 'removeSet'; exIndex: number; setIndex: number }
  | { type: 'rename'; name: string }
  | { type: 'markFilledDone' }
  | { type: 'finish'; now: number }
  | { type: 'discard' };

const empty = (): SetEntry => ({ weightKg: null, reps: null, done: false });

const mapEx = (w: Workout, i: number, f: (x: WorkoutExercise) => WorkoutExercise): Workout => ({
  ...w,
  exercises: w.exercises.map((x, j) => (j === i ? f(x) : x)),
});

export function reduce(state: Workout | null, a: Action): Workout | null {
  if (a.type === 'start') {
    return {
      id: uid(), name: a.name, startedAt: a.now, finishedAt: null,
      exercises: (a.routine?.exercises ?? []).map((r) => ({
        exerciseId: r.exerciseId,
        sets: Array.from({ length: Math.max(1, r.sets) }, empty),
      })),
    };
  }
  if (!state) return state;
  switch (a.type) {
    case 'addExercise':
      return { ...state, exercises: [...state.exercises, { exerciseId: a.exerciseId, sets: [empty()] }] };
    case 'removeExercise':
      return { ...state, exercises: state.exercises.filter((_, i) => i !== a.index) };
    case 'swapExercise': {
      const old = state.exercises[a.index];
      if (!old) return state;
      const done = old.sets.filter((st) => st.done);
      const count = Math.max(1, old.sets.length - done.length);
      const fresh: WorkoutExercise = {
        exerciseId: a.exerciseId,
        sets: Array.from({ length: count }, () => ({ weightKg: a.weightKg, reps: a.reps, done: false })),
      };
      const replacement = done.length ? [{ ...old, sets: done }, fresh] : [fresh];
      const exercises = [...state.exercises];
      exercises.splice(a.index, 1, ...replacement);
      return { ...state, exercises };
    }
    case 'addSet':
      return mapEx(state, a.exIndex, (x) => {
        const last = x.sets[x.sets.length - 1];
        return { ...x, sets: [...x.sets, last ? { weightKg: last.weightKg, reps: last.reps, done: false } : empty()] };
      });
    case 'updateSet':
      return mapEx(state, a.exIndex, (x) => ({
        ...x, sets: x.sets.map((st, j) => (j === a.setIndex ? { ...st, ...a.patch } : st)),
      }));
    case 'removeSet':
      return mapEx(state, a.exIndex, (x) => ({ ...x, sets: x.sets.filter((_, j) => j !== a.setIndex) }));
    case 'markFilledDone':
      return {
        ...state,
        exercises: state.exercises.map((x) => ({
          ...x, sets: x.sets.map((st) => (!st.done && (st.weightKg !== null || st.reps !== null) ? { ...st, done: true } : st)),
        })),
      };
    case 'rename':
      return { ...state, name: a.name };
    case 'finish':
      return {
        ...state,
        finishedAt: a.now,
        exercises: state.exercises
          .map((x) => ({ ...x, sets: x.sets.filter((st) => st.done) }))
          .filter((x) => x.sets.length),
      };
    case 'discard':
      return null;
  }
}

/** Sets with something entered but not ticked. */
export const untickedFilled = (w: Workout): number =>
  w.exercises.flatMap((x) => x.sets).filter((st) => !st.done && (st.weightKg !== null || st.reps !== null)).length;
