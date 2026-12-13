export type Unit = 'kg' | 'lb';
export type Equipment =
  | 'barbell' | 'dumbbell' | 'kettlebell' | 'machine' | 'smith'
  | 'cable' | 'body only' | 'bands' | 'other';

export const ALL_EQUIPMENT: Equipment[] = [
  'barbell', 'dumbbell', 'kettlebell', 'machine', 'smith', 'cable', 'body only', 'bands', 'other',
];

export type MovementGroup =
  | 'horizontal-press' | 'incline-press' | 'decline-press' | 'vertical-press' | 'chest-fly' | 'dip'
  | 'horizontal-row' | 'vertical-pull' | 'squat' | 'hinge' | 'lunge' | 'leg-press'
  | 'knee-extension' | 'knee-flexion' | 'hip-thrust' | 'calf-raise' | 'biceps-curl'
  | 'triceps-extension' | 'lateral-raise' | 'rear-delt' | 'shrug' | 'core' | 'other';

export interface Exercise {
  id: string;
  name: string;
  equipment: Equipment;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  force: string | null;
  mechanic: string | null;
  category: string;
  instructions: string[];
  custom?: boolean;
  group?: MovementGroup;
}

export interface SetEntry { weightKg: number | null; reps: number | null; done: boolean }
export interface WorkoutExercise { exerciseId: string; sets: SetEntry[] }
export interface Workout {
  id: string;
  name: string;
  startedAt: number;
  finishedAt: number | null;
  exercises: WorkoutExercise[];
}
export interface Routine { id: string; name: string; exercises: { exerciseId: string; sets: number }[] }
export interface Settings { unit: Unit; gymEquipment: Equipment[]; restSec: Record<string, number> }

export const DEFAULT_REST_SEC = 120;
export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg',
  gymEquipment: ['barbell', 'dumbbell', 'kettlebell', 'machine', 'smith', 'cable', 'body only'],
  restSec: {},
};
