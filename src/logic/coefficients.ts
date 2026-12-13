import type { Equipment, Exercise, MovementGroup } from '../model/types';

/**
 * Strength coefficients: how heavy an exercise goes relative to its family's anchor lift
 * (anchor = 1.00), compared on estimated 1RM. Dumbbell and kettlebell values are PER HAND /
 * per implement, because LiftLog logs the number on the dumbbell.
 *
 * Sources: commonly cited strength-ratio rules of thumb (e.g. dumbbell bench ≈ 75–80% of
 * barbell bench split across two hands, incline ≈ 80–85% of flat, front squat ≈ 80–85% of
 * back squat, RDL ≈ 70–80% of deadlift, leg press ≈ 1.5–2× squat). Machine, cable and Smith
 * values vary a lot between brands and are always shown as "Varies by machine".
 * These are deliberately rough: the app multiplies table estimates by 0.9 and labels them.
 */

export type Family =
  | 'chest-press' | 'vertical-press' | 'chest-fly' | 'horizontal-row' | 'vertical-pull'
  | 'legs' | 'hinge' | 'hip-thrust' | 'knee-extension' | 'knee-flexion' | 'calf-raise'
  | 'biceps-curl' | 'triceps-extension' | 'lateral-raise' | 'rear-delt' | 'shrug'
  | 'dip' | 'core' | 'other';

export const FAMILY_OF: Record<MovementGroup, Family> = {
  'horizontal-press': 'chest-press', 'incline-press': 'chest-press', 'decline-press': 'chest-press',
  'vertical-press': 'vertical-press', 'chest-fly': 'chest-fly', dip: 'dip',
  'horizontal-row': 'horizontal-row', 'vertical-pull': 'vertical-pull',
  squat: 'legs', 'leg-press': 'legs', lunge: 'legs', hinge: 'hinge', 'hip-thrust': 'hip-thrust',
  'knee-extension': 'knee-extension', 'knee-flexion': 'knee-flexion', 'calf-raise': 'calf-raise',
  'biceps-curl': 'biceps-curl', 'triceps-extension': 'triceps-extension',
  'lateral-raise': 'lateral-raise', 'rear-delt': 'rear-delt', shrug: 'shrug', core: 'core', other: 'other',
};

/** Anchor equipment per family, used to scale equipment defaults. */
export const ANCHOR_EQUIPMENT: Partial<Record<Family, Equipment>> = {
  'chest-press': 'barbell', 'vertical-press': 'barbell', 'chest-fly': 'dumbbell',
  'horizontal-row': 'barbell', 'vertical-pull': 'cable', legs: 'barbell', hinge: 'barbell',
  'hip-thrust': 'barbell', 'knee-extension': 'machine', 'knee-flexion': 'machine',
  'calf-raise': 'machine', 'biceps-curl': 'barbell', 'triceps-extension': 'cable',
  'lateral-raise': 'dumbbell', 'rear-delt': 'dumbbell', shrug: 'barbell',
};

type Row = [id: string, group: MovementGroup, coef: number];

const ROWS: Row[] = [
  // chest-press family — anchor: barbell bench press
  ['Barbell_Bench_Press_-_Medium_Grip', 'horizontal-press', 1.0],
  ['Bench_Press_-_Powerlifting', 'horizontal-press', 1.0],
  ['Wide-Grip_Barbell_Bench_Press', 'horizontal-press', 0.97],
  ['Close-Grip_Barbell_Bench_Press', 'horizontal-press', 0.9],
  ['Dumbbell_Bench_Press', 'horizontal-press', 0.38],
  ['Dumbbell_Bench_Press_with_Neutral_Grip', 'horizontal-press', 0.36],
  ['One_Arm_Dumbbell_Bench_Press', 'horizontal-press', 0.36],
  ['Smith_Machine_Bench_Press', 'horizontal-press', 1.0],
  ['Smith_Machine_Close-Grip_Bench_Press', 'horizontal-press', 0.9],
  ['Machine_Bench_Press', 'horizontal-press', 0.9],
  ['Barbell_Incline_Bench_Press_-_Medium_Grip', 'incline-press', 0.82],
  ['Incline_Dumbbell_Press', 'incline-press', 0.32],
  ['Incline_Dumbbell_Bench_With_Palms_Facing_In', 'incline-press', 0.31],
  ['Hammer_Grip_Incline_DB_Bench_Press', 'incline-press', 0.31],
  ['Smith_Machine_Incline_Bench_Press', 'incline-press', 0.82],
  ['Leverage_Incline_Chest_Press', 'incline-press', 0.8],
  ['Incline_Cable_Chest_Press', 'incline-press', 0.5],
  ['Decline_Barbell_Bench_Press', 'decline-press', 1.05],
  ['Wide-Grip_Decline_Barbell_Bench_Press', 'decline-press', 1.0],
  ['Decline_Dumbbell_Bench_Press', 'decline-press', 0.4],
  ['Smith_Machine_Decline_Press', 'decline-press', 1.05],
  ['Decline_Smith_Press', 'decline-press', 1.05],
  ['Leverage_Decline_Chest_Press', 'decline-press', 0.95],
  // vertical press — anchor: standing barbell overhead press
  ['Standing_Military_Press', 'vertical-press', 1.0],
  ['Barbell_Shoulder_Press', 'vertical-press', 1.05],
  ['Seated_Barbell_Military_Press', 'vertical-press', 1.05],
  ['Dumbbell_Shoulder_Press', 'vertical-press', 0.4],
  ['Dumbbell_One-Arm_Shoulder_Press', 'vertical-press', 0.4],
  ['Arnold_Dumbbell_Press', 'vertical-press', 0.36],
  ['Two-Arm_Kettlebell_Military_Press', 'vertical-press', 0.38],
  ['Smith_Machine_Overhead_Shoulder_Press', 'vertical-press', 1.05],
  ['Machine_Shoulder_Military_Press', 'vertical-press', 1.0],
  ['Leverage_Shoulder_Press', 'vertical-press', 1.0],
  ['Cable_Shoulder_Press', 'vertical-press', 0.6],
  ['Seated_Cable_Shoulder_Press', 'vertical-press', 0.6],
  // chest fly — anchor: dumbbell fly (per hand)
  ['Dumbbell_Flyes', 'chest-fly', 1.0],
  ['Incline_Dumbbell_Flyes', 'chest-fly', 0.9],
  ['Decline_Dumbbell_Flyes', 'chest-fly', 1.0],
  ['Butterfly', 'chest-fly', 2.0],
  ['Cable_Crossover', 'chest-fly', 0.9],
  ['Flat_Bench_Cable_Flyes', 'chest-fly', 0.9],
  ['Incline_Cable_Flye', 'chest-fly', 0.85],
  ['Low_Cable_Crossover', 'chest-fly', 0.85],
  // rows — anchor: bent-over barbell row
  ['Bent_Over_Barbell_Row', 'horizontal-row', 1.0],
  ['Reverse_Grip_Bent-Over_Rows', 'horizontal-row', 1.0],
  ['Bent_Over_Two-Arm_Long_Bar_Row', 'horizontal-row', 0.9],
  ['One-Arm_Dumbbell_Row', 'horizontal-row', 0.45],
  ['Bent_Over_Two-Dumbbell_Row', 'horizontal-row', 0.4],
  ['Dumbbell_Incline_Row', 'horizontal-row', 0.35],
  ['One-Arm_Kettlebell_Row', 'horizontal-row', 0.4],
  ['Seated_Cable_Rows', 'horizontal-row', 0.9],
  ['Lying_T-Bar_Row', 'horizontal-row', 0.9],
  ['Leverage_Iso_Row', 'horizontal-row', 0.9],
  ['Leverage_High_Row', 'horizontal-row', 0.9],
  ['Smith_Machine_Bent_Over_Row', 'horizontal-row', 1.0],
  // vertical pull — anchor: wide-grip lat pulldown
  ['Wide-Grip_Lat_Pulldown', 'vertical-pull', 1.0],
  ['Close-Grip_Front_Lat_Pulldown', 'vertical-pull', 1.0],
  ['Underhand_Cable_Pulldowns', 'vertical-pull', 1.0],
  ['Full_Range-Of-Motion_Lat_Pulldown', 'vertical-pull', 0.95],
  ['One_Arm_Lat_Pulldown', 'vertical-pull', 0.5],
  // legs family — anchor: barbell back squat
  ['Barbell_Squat', 'squat', 1.0],
  ['Barbell_Full_Squat', 'squat', 1.0],
  ['Box_Squat', 'squat', 1.0],
  ['Front_Barbell_Squat', 'squat', 0.8],
  ['Smith_Machine_Squat', 'squat', 1.05],
  ['Hack_Squat', 'squat', 1.1],
  ['Barbell_Hack_Squat', 'squat', 0.7],
  ['Goblet_Squat', 'squat', 0.35],
  ['Dumbbell_Squat', 'squat', 0.3],
  ['Front_Squats_With_Two_Kettlebells', 'squat', 0.3],
  ['Leg_Press', 'leg-press', 1.8],
  ['Narrow_Stance_Leg_Press', 'leg-press', 1.7],
  ['Smith_Machine_Leg_Press', 'leg-press', 1.5],
  ['Barbell_Lunge', 'lunge', 0.5],
  ['Barbell_Walking_Lunge', 'lunge', 0.45],
  ['Dumbbell_Lunges', 'lunge', 0.22],
  ['Dumbbell_Rear_Lunge', 'lunge', 0.22],
  ['Split_Squat_with_Dumbbells', 'lunge', 0.24],
  ['Dumbbell_Step_Ups', 'lunge', 0.2],
  // hinge — anchor: conventional deadlift
  ['Barbell_Deadlift', 'hinge', 1.0],
  ['Sumo_Deadlift', 'hinge', 1.0],
  ['Trap_Bar_Deadlift', 'hinge', 1.05],
  ['Deficit_Deadlift', 'hinge', 0.92],
  ['Romanian_Deadlift', 'hinge', 0.75],
  ['Stiff-Legged_Barbell_Deadlift', 'hinge', 0.7],
  ['Stiff-Legged_Dumbbell_Deadlift', 'hinge', 0.3],
  ['Smith_Machine_Stiff-Legged_Deadlift', 'hinge', 0.7],
  ['Good_Morning', 'hinge', 0.45],
  ['Leverage_Deadlift', 'hinge', 0.95],
  ['Cable_Deadlifts', 'hinge', 0.5],
  ['Kettlebell_One-Legged_Deadlift', 'hinge', 0.2],
  // hip thrust
  ['Barbell_Hip_Thrust', 'hip-thrust', 1.0],
  ['Barbell_Glute_Bridge', 'hip-thrust', 1.0],
  // knee extension / flexion
  ['Leg_Extensions', 'knee-extension', 1.0],
  ['Single-Leg_Leg_Extension', 'knee-extension', 0.5],
  ['Lying_Leg_Curls', 'knee-flexion', 1.0],
  ['Seated_Leg_Curl', 'knee-flexion', 1.1],
  ['Standing_Leg_Curl', 'knee-flexion', 0.5],
  // calves — anchor: standing calf raise machine
  ['Standing_Calf_Raises', 'calf-raise', 1.0],
  ['Standing_Barbell_Calf_Raise', 'calf-raise', 0.8],
  ['Seated_Calf_Raise', 'calf-raise', 0.7],
  ['Barbell_Seated_Calf_Raise', 'calf-raise', 0.6],
  ['Smith_Machine_Calf_Raise', 'calf-raise', 0.9],
  ['Calf_Press_On_The_Leg_Press_Machine', 'calf-raise', 1.2],
  ['Calf_Press', 'calf-raise', 1.2],
  ['Standing_Dumbbell_Calf_Raise', 'calf-raise', 0.35],
  // biceps — anchor: barbell curl
  ['Barbell_Curl', 'biceps-curl', 1.0],
  ['EZ-Bar_Curl', 'biceps-curl', 1.0],
  ['Close-Grip_EZ_Bar_Curl', 'biceps-curl', 0.95],
  ['Reverse_Barbell_Curl', 'biceps-curl', 0.7],
  ['Preacher_Curl', 'biceps-curl', 0.85],
  ['Dumbbell_Bicep_Curl', 'biceps-curl', 0.45],
  ['Dumbbell_Alternate_Bicep_Curl', 'biceps-curl', 0.45],
  ['Hammer_Curls', 'biceps-curl', 0.48],
  ['Alternate_Hammer_Curl', 'biceps-curl', 0.48],
  ['Incline_Dumbbell_Curl', 'biceps-curl', 0.38],
  ['Concentration_Curls', 'biceps-curl', 0.38],
  ['Machine_Preacher_Curls', 'biceps-curl', 0.85],
  ['Machine_Bicep_Curl', 'biceps-curl', 0.85],
  ['Cable_Preacher_Curl', 'biceps-curl', 0.8],
  ['Cable_Hammer_Curls_-_Rope_Attachment', 'biceps-curl', 0.9],
  // triceps — anchor: cable pushdown
  ['Triceps_Pushdown', 'triceps-extension', 1.0],
  ['Reverse_Grip_Triceps_Pushdown', 'triceps-extension', 0.8],
  ['Triceps_Overhead_Extension_with_Rope', 'triceps-extension', 0.8],
  ['Cable_Rope_Overhead_Triceps_Extension', 'triceps-extension', 0.8],
  ['Cable_One_Arm_Tricep_Extension', 'triceps-extension', 0.45],
  ['EZ-Bar_Skullcrusher', 'triceps-extension', 0.8],
  ['Standing_Overhead_Barbell_Triceps_Extension', 'triceps-extension', 0.8],
  ['Lying_Dumbbell_Tricep_Extension', 'triceps-extension', 0.35],
  ['Standing_Dumbbell_Triceps_Extension', 'triceps-extension', 0.6],
  ['Tricep_Dumbbell_Kickback', 'triceps-extension', 0.2],
  ['Machine_Triceps_Extension', 'triceps-extension', 1.0],
  // lateral raise — anchor: dumbbell lateral raise (per hand)
  ['Side_Lateral_Raise', 'lateral-raise', 1.0],
  ['Seated_Side_Lateral_Raise', 'lateral-raise', 0.95],
  ['Cable_Seated_Lateral_Raise', 'lateral-raise', 0.8],
  ['Lying_One-Arm_Lateral_Raise', 'lateral-raise', 0.8],
  ['One-Arm_Incline_Lateral_Raise', 'lateral-raise', 0.8],
  // rear delt — anchor: dumbbell reverse fly (per hand)
  ['Reverse_Flyes', 'rear-delt', 1.0],
  ['Seated_Bent-Over_Rear_Delt_Raise', 'rear-delt', 1.0],
  ['Lying_Rear_Delt_Raise', 'rear-delt', 0.9],
  ['Cable_Rear_Delt_Fly', 'rear-delt', 1.0],
  ['Face_Pull', 'rear-delt', 2.5],
  ['Reverse_Machine_Flyes', 'rear-delt', 2.5],
  // shrug — anchor: barbell shrug
  ['Barbell_Shrug', 'shrug', 1.0],
  ['Barbell_Shrug_Behind_The_Back', 'shrug', 0.9],
  ['Dumbbell_Shrug', 'shrug', 0.45],
  ['Smith_Machine_Behind_the_Back_Shrug', 'shrug', 1.0],
  ['Leverage_Shrug', 'shrug', 1.0],
  ['Cable_Shrugs', 'shrug', 0.8],
];

export const TABLE: Map<string, { group: MovementGroup; coef: number }> = new Map(
  ROWS.map(([id, group, coef]) => [id, { group, coef }]),
);

/** Defaults by equipment, relative to a barbell anchor = 1. */
const EQUIPMENT_BASE: Partial<Record<Equipment, number>> = {
  barbell: 0.9, dumbbell: 0.38, kettlebell: 0.35, cable: 0.6, machine: 0.9, smith: 1.0,
};
/** What the anchor equipment itself counts as when scaling (barbell anchor = 1). */
const ANCHOR_BASE: Partial<Record<Equipment, number>> = {
  barbell: 1, dumbbell: 0.38, kettlebell: 0.35, cable: 0.6, machine: 0.9, smith: 1,
};

const VARIES: Equipment[] = ['machine', 'cable', 'smith'];

export function coefficientOf(
  ex: Exercise,
  group: MovementGroup,
): { value: number; fromTable: boolean; variesByMachine: boolean } | null {
  const variesByMachine = VARIES.includes(ex.equipment);
  const row = TABLE.get(ex.id);
  if (row) return { value: row.coef, fromTable: true, variesByMachine };
  const family = FAMILY_OF[group];
  const anchorEq = ANCHOR_EQUIPMENT[family];
  const base = EQUIPMENT_BASE[ex.equipment];
  if (!anchorEq || base === undefined) return null;
  return { value: base / (ANCHOR_BASE[anchorEq] ?? 1), fromTable: false, variesByMachine };
}
