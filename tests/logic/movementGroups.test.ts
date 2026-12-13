import { BUNDLED } from '../../src/logic/exerciseDb';
import { groupOf, familyOf } from '../../src/logic/movementGroups';

const byName = (n: string) => {
  const e = BUNDLED.find((x) => x.name === n);
  if (!e) throw new Error('missing ' + n);
  return e;
};

test.each([
  ['Barbell Bench Press - Medium Grip', 'horizontal-press'],
  ['Dumbbell Bench Press', 'horizontal-press'],
  ['Barbell Incline Bench Press - Medium Grip', 'incline-press'],
  ['Smith Machine Bench Press', 'horizontal-press'],
  ['Leg Press', 'leg-press'],
  ['Barbell Squat', 'squat'],
  ['Romanian Deadlift', 'hinge'],
  ['Lying Leg Curls', 'knee-flexion'],
  ['Wide-Grip Lat Pulldown', 'vertical-pull'],
  ['Hammer Curls', 'biceps-curl'],
  ['Triceps Pushdown', 'triceps-extension'],
  ['Side Lateral Raise', 'lateral-raise'],
])('%s -> %s', (name, group) => {
  expect(groupOf(byName(name))).toBe(group);
});

test('stretching is other', () => {
  const s = BUNDLED.find((e) => e.category === 'stretching')!;
  expect(groupOf(s)).toBe('other');
});

test('custom exercise keeps its chosen group', () => {
  expect(groupOf({ ...byName('Barbell Squat'), id: 'custom:x', group: 'hinge' })).toBe('hinge');
});

test('families join related groups', () => {
  expect(familyOf('incline-press')).toBe(familyOf('horizontal-press'));
  expect(familyOf('leg-press')).toBe(familyOf('squat'));
  expect(familyOf('hinge')).not.toBe(familyOf('squat'));
});

test('rules cover most strength exercises', () => {
  const strength = BUNDLED.filter((e) => e.category === 'strength');
  const grouped = strength.filter((e) => groupOf(e) !== 'other');
  expect(grouped.length / strength.length).toBeGreaterThanOrEqual(0.7);
});

test('every coefficient-table id exists in the dataset', async () => {
  const { TABLE } = await import('../../src/logic/coefficients');
  const ids = new Set(BUNDLED.map((e) => e.id));
  expect([...TABLE.keys()].filter((id) => !ids.has(id))).toEqual([]);
});
