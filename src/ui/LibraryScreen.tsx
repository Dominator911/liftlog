import { useState } from 'preact/hooks';
import type { Equipment, Exercise, MovementGroup } from '../model/types';
import { ALL_EQUIPMENT } from '../model/types';
import { MUSCLES, searchExercises } from '../logic/exerciseDb';
import { FAMILY_OF } from '../logic/coefficients';
import { uid } from '../logic/uid';
import { useApp } from './store';
import { EQUIPMENT_LABEL, Sheet } from './common';
import type { Nav } from './App';

const GROUPS = Object.keys(FAMILY_OF) as MovementGroup[];

function CustomForm({ onClose }: { onClose: () => void }) {
  const { addCustom } = useApp();
  const [name, setName] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('machine');
  const [muscle, setMuscle] = useState('chest');
  const [group, setGroup] = useState<MovementGroup>('horizontal-press');
  const save = async () => {
    if (!name.trim()) return;
    const e: Exercise = {
      id: `custom:${uid()}`, name: name.trim(), equipment, primaryMuscles: [muscle], secondaryMuscles: [],
      force: null, mechanic: null, category: 'strength', instructions: [], custom: true, group,
    };
    await addCustom(e);
    onClose();
  };
  return (
    <Sheet title="Custom exercise" onClose={onClose}>
      <label>Name <input aria-label="Exercise name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} /></label>
      <label>Equipment
        <select aria-label="Equipment" value={equipment} onChange={(e) => setEquipment((e.target as HTMLSelectElement).value as Equipment)}>
          {ALL_EQUIPMENT.map((q) => <option key={q} value={q}>{EQUIPMENT_LABEL[q]}</option>)}
        </select>
      </label>
      <label>Main muscle
        <select aria-label="Main muscle" value={muscle} onChange={(e) => setMuscle((e.target as HTMLSelectElement).value)}>
          {MUSCLES.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>
      <label>Movement (used for swaps)
        <select aria-label="Movement" value={group} onChange={(e) => setGroup((e.target as HTMLSelectElement).value as MovementGroup)}>
          {GROUPS.map((g) => <option key={g} value={g}>{g.replace(/-/g, ' ')}</option>)}
        </select>
      </label>
      <button class="primary" onClick={save}>Save exercise</button>
    </Sheet>
  );
}

export function LibraryScreen({ nav }: { nav: Nav }) {
  const { all } = useApp();
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState('');
  const [equipment, setEquipment] = useState<Equipment | ''>('');
  const [creating, setCreating] = useState(false);
  const results = searchExercises(all, q, { muscle: muscle || undefined, equipment: equipment ? [equipment] : undefined });
  return (
    <section>
      <h1>Exercises</h1>
      <input class="search" placeholder="Search exercises" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      <div class="filters">
        <select aria-label="Muscle" value={muscle} onChange={(e) => setMuscle((e.target as HTMLSelectElement).value)}>
          <option value="">All muscles</option>
          {MUSCLES.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select aria-label="Equipment filter" value={equipment} onChange={(e) => setEquipment((e.target as HTMLSelectElement).value as Equipment | '')}>
          <option value="">All equipment</option>
          {ALL_EQUIPMENT.map((q) => <option key={q} value={q}>{EQUIPMENT_LABEL[q]}</option>)}
        </select>
      </div>
      <button class="ghost" onClick={() => setCreating(true)}>+ Custom exercise</button>
      <p class="muted">{results.length} exercises</p>
      <ul class="list">
        {results.slice(0, 100).map((e) => (
          <li key={e.id}>
            <button class="row" aria-label={e.name} onClick={() => nav.openExercise(e.id)}>
              <span>{e.name}{e.custom ? ' ★' : ''}</span>
              <small>{EQUIPMENT_LABEL[e.equipment]} · {e.primaryMuscles.join(', ')}</small>
            </button>
          </li>
        ))}
      </ul>
      {results.length > 100 && <p class="muted">Showing the first 100 — refine your search.</p>}
      {creating && <CustomForm onClose={() => setCreating(false)} />}
    </section>
  );
}
