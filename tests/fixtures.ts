import type { SetEntry, Workout } from '../src/model/types';

export const DAY = 86_400_000;
export const NOW = Date.UTC(2026, 11, 13);

export const s = (weightKg: number | null, reps: number | null, done = true): SetEntry => ({ weightKg, reps, done });

export function wo(id: string, daysAgo: number, exercises: [string, SetEntry[]][], finished = true): Workout {
  const startedAt = NOW - daysAgo * DAY;
  return {
    id, name: id, startedAt, finishedAt: finished ? startedAt + 3_600_000 : null,
    exercises: exercises.map(([exerciseId, sets]) => ({ exerciseId, sets })),
  };
}
