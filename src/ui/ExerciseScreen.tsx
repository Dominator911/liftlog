import { useState } from 'preact/hooks';
import { DEFAULT_REST_SEC } from '../model/types';
import { exerciseSeries } from '../logic/stats';
import { formatWeight } from '../model/units';
import { useApp } from './store';
import { LineChart } from './LineChart';
import { EquipmentChips, SuggestionList } from './SwapSheet';
import { EQUIPMENT_LABEL, NumInput, fmtDate, shown } from './common';
import type { Nav } from './App';

type Metric = 'e1rm' | 'heaviestKg' | 'volumeKg';
const METRICS: [Metric, string][] = [['e1rm', 'Est. 1RM'], ['heaviestKg', 'Heaviest'], ['volumeKg', 'Volume']];

export function ExerciseScreen({ id, onBack, nav }: { id: string; onBack: () => void; nav: Nav }) {
  const { byId, workouts, settings, updateSettings } = useApp();
  const [metric, setMetric] = useState<Metric>('e1rm');
  const ex = byId.get(id);
  if (!ex) return <section><button class="ghost" onClick={onBack}>← Back</button><p>Exercise not found.</p></section>;

  const series = exerciseSeries(workouts, id);
  const best = (m: Metric) => Math.max(0, ...series.map((p) => p[m]));
  const rest = settings.restSec[id] ?? DEFAULT_REST_SEC;
  const past = workouts
    .filter((w) => w.finishedAt !== null)
    .flatMap((w) => w.exercises.filter((x) => x.exerciseId === id).map((x) => ({ w, sets: x.sets.filter((s) => s.done) })))
    .filter((r) => r.sets.length)
    .slice(0, 10);

  return (
    <section>
      <button class="ghost" onClick={onBack}>← Back</button>
      <h1>{ex.name}</h1>
      <p class="muted">{EQUIPMENT_LABEL[ex.equipment]} · {[...ex.primaryMuscles, ...ex.secondaryMuscles].join(', ')}</p>

      <div class="seg">
        {METRICS.map(([m, label]) => (
          <button key={m} class={m === metric ? 'on' : ''} onClick={() => setMetric(m)}>{label}</button>
        ))}
      </div>
      <LineChart points={series.map((p) => ({ x: p.date, y: p[metric] }))} format={(y) => formatWeight(y, settings.unit)} />

      {series.length > 0 && (
        <div class="records">
          <div><small>Best est. 1RM</small><b>{formatWeight(best('e1rm'), settings.unit)}</b></div>
          <div><small>Heaviest</small><b>{formatWeight(best('heaviestKg'), settings.unit)}</b></div>
          <div><small>Best volume</small><b>{formatWeight(best('volumeKg'), settings.unit)}</b></div>
        </div>
      )}

      <label class="inline">Rest timer (seconds)
        <NumInput label="Rest seconds" value={rest}
          onValue={(v) => v !== null && v > 0 && updateSettings({ restSec: { ...settings.restSec, [id]: Math.round(v) } })} />
      </label>

      <h2>Alternatives</h2>
      <EquipmentChips />
      <SuggestionList from={ex} onPick={(s) => nav.openExercise(s.exercise.id)} />

      {ex.instructions.length > 0 && (
        <>
          <h2>How to</h2>
          <ol class="howto">{ex.instructions.map((t, i) => <li key={i}>{t}</li>)}</ol>
        </>
      )}

      {past.length > 0 && (
        <>
          <h2>History</h2>
          <ul class="list plain">
            {past.map(({ w, sets }) => (
              <li key={w.id}>
                <small>{fmtDate(w.startedAt)}</small>{' '}
                {sets.map((s) => `${shown(s.weightKg, settings.unit) || 0}×${s.reps ?? 0}`).join(', ')}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
