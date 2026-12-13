import type { Exercise, MovementGroup } from '../model/types';
import { FAMILY_OF, TABLE, type Family } from './coefficients';

const NON_STRENGTH = new Set(['stretching', 'cardio', 'plyometrics']);

export function familyOf(group: MovementGroup): Family {
  return FAMILY_OF[group];
}

/** Which movement group an exercise belongs to. */
export function groupOf(ex: Exercise): MovementGroup {
  if (ex.group) return ex.group;
  const row = TABLE.get(ex.id);
  if (row) return row.group;
  if (NON_STRENGTH.has(ex.category)) return 'other';

  const n = ex.name.toLowerCase();
  const p = ex.primaryMuscles;
  const has = (re: RegExp) => re.test(n);

  if (has(/leg press/)) return 'leg-press';
  if (has(/hip thrust|glute bridge/)) return 'hip-thrust';
  if (has(/calf/)) return 'calf-raise';
  if (has(/shrug/)) return 'shrug';
  if (has(/\bcurl/)) {
    if (p.includes('hamstrings')) return 'knee-flexion';
    if (p.includes('biceps')) return 'biceps-curl';
  }
  if (has(/extension|pushdown|skull ?crusher|kickback/)) {
    if (p.includes('quadriceps')) return 'knee-extension';
    if (p.includes('triceps')) return 'triceps-extension';
  }
  if (has(/lateral raise|side raise/) && !has(/rear/)) return 'lateral-raise';
  if (has(/rear delt|reverse fl(y|ye)|face pull|rear lateral/)) return 'rear-delt';
  if (has(/\bfly|flye|crossover|butterfly/)) return 'chest-fly';
  if (has(/pulldown|pull-?up|pullup|chin-?up|\bchins?\b/)) return 'vertical-pull';
  if (has(/\brow/) && !has(/upright/)) return 'horizontal-row';
  if (has(/lunge|split squat|step-?ups?/)) return 'lunge';
  if (has(/squat/)) return 'squat';
  if (has(/deadlift|good morning|romanian|\brdl\b/)) return 'hinge';
  if (has(/\bdips?\b/)) return 'dip';
  if (has(/press|push-?up/)) {
    if (p.includes('shoulders')) return 'vertical-press';
    if (p.includes('chest') || p.includes('triceps')) {
      if (has(/incline/)) return 'incline-press';
      if (has(/decline/)) return 'decline-press';
      return 'horizontal-press';
    }
  }
  if (p.includes('abdominals') || p.includes('lower back')) return 'core';
  return 'other';
}
