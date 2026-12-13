import data from '../data/exercises.json';
import type { Equipment, Exercise } from '../model/types';

export const BUNDLED: Exercise[] = data as Exercise[];

export function allExercises(custom: Exercise[]): Exercise[] {
  return [...BUNDLED, ...custom];
}

export function byId(list: Exercise[]): Map<string, Exercise> {
  return new Map(list.map((e) => [e.id, e]));
}

export function searchExercises(
  list: Exercise[],
  q: string,
  filters: { muscle?: string; equipment?: Equipment[] } = {},
): Exercise[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const query = words.join(' ');
  const hits = list.filter((e) => {
    const name = e.name.toLowerCase();
    if (!words.every((w) => name.includes(w))) return false;
    if (filters.muscle && !e.primaryMuscles.includes(filters.muscle)) return false;
    if (filters.equipment?.length && !filters.equipment.includes(e.equipment)) return false;
    return true;
  });
  const rank = (e: Exercise) => (query && e.name.toLowerCase().startsWith(query) ? 0 : 1);
  if (!query) return hits.sort((a, b) => a.name.localeCompare(b.name));
  return hits.sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length || a.name.localeCompare(b.name));
}

export const MUSCLES: string[] = [...new Set(BUNDLED.flatMap((e) => e.primaryMuscles))].sort();
