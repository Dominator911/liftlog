/** Estimated one-rep max (Epley). Invalid or empty input gives 0. */
export function e1rm(weightKg: number | null, reps: number | null): number {
  if (!weightKg || !reps || weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

/** Weight you could lift for `reps` given an estimated 1RM (inverse Epley). */
export function weightForReps(e1rmKg: number, reps: number): number {
  if (reps <= 1) return e1rmKg;
  return e1rmKg / (1 + reps / 30);
}
