import { useState } from 'preact/hooks';
import type { Routine } from '../model/types';
import { uid } from '../logic/uid';
import { useApp } from './store';
import { ExercisePicker } from './common';
import type { Nav } from './App';

function Editor({ initial, onDone }: { initial: Routine; onDone: () => void }) {
  const { all, byId, saveRoutine } = useApp();
  const [r, setR] = useState<Routine>(initial);
  const [picker, setPicker] = useState(false);
  const setSets = (i: number, n: number) =>
    setR({ ...r, exercises: r.exercises.map((x, j) => (j === i ? { ...x, sets: Math.max(1, Math.min(20, n)) } : x)) });
  return (
    <section>
      <h1>{initial.name ? 'Edit routine' : 'New routine'}</h1>
      <input class="title-input" aria-label="Routine name" placeholder="Routine name" value={r.name}
        onInput={(e) => setR({ ...r, name: (e.target as HTMLInputElement).value })} />
      <ul class="list plain">
        {r.exercises.map((x, i) => (
          <li key={i} class="routine-row">
            <span>{byId.get(x.exerciseId)?.name ?? x.exerciseId}</span>
            <span class="stepper">
              <button class="ghost small" aria-label="Fewer sets" onClick={() => setSets(i, x.sets - 1)}>−</button>
              {x.sets} sets
              <button class="ghost small" aria-label="More sets" onClick={() => setSets(i, x.sets + 1)}>+</button>
              <button class="ghost small" aria-label="Remove" onClick={() => setR({ ...r, exercises: r.exercises.filter((_, j) => j !== i) })}>✕</button>
            </span>
          </li>
        ))}
      </ul>
      <button class="big" onClick={() => setPicker(true)}>Add exercise</button>
      <div class="row-buttons">
        <button class="primary" disabled={!r.name.trim()} onClick={async () => { await saveRoutine({ ...r, name: r.name.trim() }); onDone(); }}>Save routine</button>
        <button class="ghost" onClick={onDone}>Cancel</button>
      </div>
      {picker && (
        <ExercisePicker all={all} onClose={() => setPicker(false)}
          onPick={(e) => { setR({ ...r, exercises: [...r.exercises, { exerciseId: e.id, sets: 3 }] }); setPicker(false); }} />
      )}
    </section>
  );
}

export function RoutinesScreen({ nav }: { nav: Nav }) {
  const { routines, byId, dispatch, deleteRoutine, active } = useApp();
  const [editing, setEditing] = useState<Routine | null>(null);
  if (editing) return <Editor initial={editing} onDone={() => setEditing(null)} />;
  return (
    <section>
      <h1>Routines</h1>
      <button class="primary big" onClick={() => setEditing({ id: uid(), name: '', exercises: [] })}>New routine</button>
      {routines.length === 0 && <p class="muted">No routines yet.</p>}
      <ul class="list">
        {routines.map((r) => (
          <li key={r.id} class="card">
            <b>{r.name}</b>
            <small class="muted">{r.exercises.map((x) => `${byId.get(x.exerciseId)?.name ?? '?'} ×${x.sets}`).join(' · ')}</small>
            <div class="row-buttons">
              <button class="primary" disabled={!!active}
                onClick={() => { dispatch({ type: 'start', name: r.name, routine: r, now: Date.now() }); nav.go('workout'); }}>
                Start
              </button>
              <button class="ghost" onClick={() => setEditing(r)}>Edit</button>
              <button class="danger" onClick={() => confirm(`Delete routine "${r.name}"?`) && deleteRoutine(r.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {active && <p class="muted">Finish your current workout to start a routine.</p>}
    </section>
  );
}
