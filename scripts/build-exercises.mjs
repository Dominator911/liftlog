// Builds src/data/exercises.json from the public-domain Free Exercise DB (The Unlicense).
// Images are dropped: they are not covered by the dataset's licence.
// Usage: node scripts/build-exercises.mjs [path-or-url]
import { writeFileSync, readFileSync } from 'node:fs';

const SRC = process.argv[2] ?? 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

const raw = SRC.startsWith('http')
  ? await (await fetch(SRC)).json()
  : JSON.parse(readFileSync(SRC, 'utf8'));

const EQUIP = {
  'e-z curl bar': 'barbell',
  kettlebells: 'kettlebell',
  'medicine ball': 'other',
  'exercise ball': 'other',
  'foam roll': 'other',
};

const out = raw.map((e) => {
  let equipment = e.equipment ?? 'other';
  equipment = EQUIP[equipment] ?? equipment;
  if (/smith machine/i.test(e.name)) equipment = 'smith';
  if (!['barbell', 'dumbbell', 'kettlebell', 'machine', 'smith', 'cable', 'body only', 'bands', 'other'].includes(equipment)) equipment = 'other';
  return {
    id: e.id,
    name: e.name,
    equipment,
    primaryMuscles: e.primaryMuscles ?? [],
    secondaryMuscles: e.secondaryMuscles ?? [],
    force: e.force ?? null,
    mechanic: e.mechanic ?? null,
    category: e.category ?? 'strength',
    instructions: e.instructions ?? [],
  };
});

writeFileSync(new URL('../src/data/exercises.json', import.meta.url), JSON.stringify(out));
console.log(`wrote ${out.length} exercises`);
