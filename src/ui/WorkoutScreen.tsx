import { useEffect, useState } from 'preact/hooks';
import type { Workout } from '../model/types';
import { DEFAULT_REST_SEC } from '../model/types';
import { previousSets, detectPRs } from '../logic/stats';
import { untickedFilled } from '../logic/activeWorkout';
import { formatWeight } from '../model/units';
import { useApp } from './store';
import { ExercisePicker, NumInput, WeightInput, shown, fmtDuration } from './common';
import { RestTimer } from './RestTimer';
import { SwapSheet } from './SwapSheet';
import type { Nav } from './App';

function Summary({ w, prs, onClose }: { w: Workout; prs: number; onClose: () => void }) {
  const { settings } = useApp();
  const volume = w.exercises.flatMap((x) => x.sets).reduce((v, s) => v + (s.weightKg ?? 0) * (s.reps ?? 0), 0);
  return (
    <section class="card summary">
      <h2>Workout saved 💪</h2>
      <p>{w.name} · {fmtDuration((w.finishedAt ?? w.startedAt) - w.startedAt)}</p>
      <p>{w.exercises.length} exercises · {formatWeight(volume, settings.unit)} total volume</p>
      {prs > 0 && <p class="pr">{prs} personal record{prs > 1 ? 's' : ''}!</p>}
      <button onClick={onClose}>Done</button>
    </section>
  );
}

export function WorkoutScreen({ nav }: { nav: Nav }) {
  const app = useApp();
  const { active, dispatch, byId, workouts, routines, settings, all } = app;
  const [picker, setPicker] = useState(false);
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [summary, setSummary] = useState<{ w: Workout; prs: number } | null>(null);
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  if (summary) return <Summary w={summary.w} prs={summary.prs} onClose={() => setSummary(null)} />;

  if (!active) {
    return (
      <section>
        <h1>Workout</h1>
        <button class="primary big" onClick={() => dispatch({ type: 'start', name: 'Workout', now: Date.now() })}>
          Start empty workout
        </button>
        {routines.length > 0 && <h2>From a routine</h2>}
        <ul class="list">
          {routines.map((r) => (
            <li key={r.id}>
              <button class="row" onClick={() => dispatch({ type: 'start', name: r.name, routine: r, now: Date.now() })}>
                <span>Start {r.name}</span>
                <small>{r.exercises.map((x) => byId.get(x.exerciseId)?.name ?? '?').join(', ')}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const prs = detectPRs(workouts, active);
  const isPR = (ei: number, si: number) => prs.some((p) => p.exIndex === ei && p.setIndex === si);

  const finish = async () => {
    const n = untickedFilled(active);
    if (n > 0) {
      if (!confirm(`${n} set${n > 1 ? 's are' : ' is'} not ticked. Mark ${n > 1 ? 'them' : 'it'} done and finish?`)) return;
      dispatch({ type: 'markFilledDone' });
    } else if (!active.exercises.some((x) => x.sets.some((st) => st.done))) {
      if (confirm('Nothing is logged. Discard this workout?')) { dispatch({ type: 'discard' }); setRestEnd(null); }
      return;
    }
    const count = detectPRs(workouts, app.active ?? active).length;
    const saved = await app.finishActive();
    setRestEnd(null);
    if (saved) setSummary({ w: saved, prs: count });
  };

  return (
    <section>
      <header class="workout-head">
        <input class="title-input" aria-label="Workout name" value={active.name}
          onInput={(e) => dispatch({ type: 'rename', name: (e.target as HTMLInputElement).value })} />
        <span class="muted">{fmtDuration(Date.now() - active.startedAt)}</span>
      </header>

      {active.exercises.map((x, ei) => {
        const ex = byId.get(x.exerciseId);
        const prev = previousSets(workouts, x.exerciseId);
        const rest = settings.restSec[x.exerciseId] ?? DEFAULT_REST_SEC;
        return (
          <article class="card" key={`${ei}-${x.exerciseId}`}>
            <header class="card-head">
              <button class="link" onClick={() => nav.openExercise(x.exerciseId)}>{ex?.name ?? x.exerciseId}</button>
              <span>
                <button class="ghost small" onClick={() => setSwapIndex(ei)}>Swap</button>
                <button class="ghost small" aria-label={`Remove ${ex?.name ?? ''}`}
                  onClick={() => dispatch({ type: 'removeExercise', index: ei })}>✕</button>
              </span>
            </header>
            <table class="sets">
              <thead><tr><th>#</th><th>Previous</th><th>{settings.unit}</th><th>Reps</th><th>✓</th></tr></thead>
              <tbody>
                {x.sets.map((s, si) => {
                  const p = prev[si];
                  const n = si + 1;
                  return (
                    <tr key={si} class={s.done ? 'done' : ''}>
                      <td>
                        <button class="ghost small" aria-label={`Delete set ${n}`}
                          onClick={() => dispatch({ type: 'removeSet', exIndex: ei, setIndex: si })}>{n}</button>
                      </td>
                      <td class="prev">{p ? `${shown(p.weightKg, settings.unit) || '0'} × ${p.reps ?? 0}` : '—'}</td>
                      <td><WeightInput label={`Set ${n} weight`} kg={s.weightKg} unit={settings.unit}
                        onKg={(kg) => dispatch({ type: 'updateSet', exIndex: ei, setIndex: si, patch: { weightKg: kg } })} /></td>
                      <td><NumInput label={`Set ${n} reps`} value={s.reps}
                        onValue={(r) => dispatch({ type: 'updateSet', exIndex: ei, setIndex: si, patch: { reps: r === null ? null : Math.round(r) } })} /></td>
                      <td>
                        <input type="checkbox" aria-label={`Set ${n} done`} checked={s.done}
                          onChange={() => {
                            const done = !s.done;
                            const patch = done && s.weightKg === null && s.reps === null && p
                              ? { done, weightKg: p.weightKg, reps: p.reps } : { done };
                            dispatch({ type: 'updateSet', exIndex: ei, setIndex: si, patch });
                            setRestEnd(done ? Date.now() + rest * 1000 : null);
                          }} />
                        {isPR(ei, si) && <span class="pr-badge">PR</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <button class="ghost" onClick={() => dispatch({ type: 'addSet', exIndex: ei })}>+ Add set</button>
          </article>
        );
      })}

      <button class="big" onClick={() => setPicker(true)}>Add exercise</button>
      <div class="row-buttons">
        <button class="primary" onClick={finish}>Finish</button>
        <button class="danger" onClick={() => { if (confirm('Discard this workout?')) { dispatch({ type: 'discard' }); setRestEnd(null); } }}>
          Discard
        </button>
      </div>

      {restEnd !== null && <RestTimer endAt={restEnd} onChange={setRestEnd} />}

      {picker && (
        <ExercisePicker all={all} onClose={() => setPicker(false)}
          onPick={(e) => { dispatch({ type: 'addExercise', exerciseId: e.id }); setPicker(false); }} />
      )}
      {swapIndex !== null && byId.get(active.exercises[swapIndex]?.exerciseId) && (
        <SwapSheet from={byId.get(active.exercises[swapIndex].exerciseId)!} onClose={() => setSwapIndex(null)}
          onPick={(sg) => {
            dispatch({ type: 'swapExercise', index: swapIndex, exerciseId: sg.exercise.id, weightKg: sg.weightKg, reps: sg.reps });
            setSwapIndex(null);
          }} />
      )}
    </section>
  );
}
