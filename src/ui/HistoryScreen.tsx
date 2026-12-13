import { useState } from 'preact/hooks';
import { detectPRs } from '../logic/stats';
import { formatWeight } from '../model/units';
import { useApp } from './store';
import { fmtDate, fmtDuration, shown } from './common';
import type { Nav } from './App';

export function HistoryScreen({ nav }: { nav: Nav }) {
  const { workouts, byId, settings, deleteWorkout } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const done = workouts.filter((w) => w.finishedAt !== null).sort((a, b) => b.startedAt - a.startedAt);
  return (
    <section>
      <h1>History</h1>
      {done.length === 0 && <p class="muted">No workouts yet.</p>}
      <ul class="list">
        {done.map((w) => {
          const earlier = done.filter((x) => x.startedAt < w.startedAt);
          const prs = detectPRs(earlier, w).length;
          const volume = w.exercises.flatMap((x) => x.sets).reduce((v, s) => v + (s.weightKg ?? 0) * (s.reps ?? 0), 0);
          return (
            <li key={w.id} class="card history-item">
              <button class="row" onClick={() => setOpen(open === w.id ? null : w.id)}>
                <span>{w.name}</span>
                <small>
                  {fmtDate(w.startedAt)} · {fmtDuration(w.finishedAt! - w.startedAt)} · {formatWeight(volume, settings.unit)}
                  {prs > 0 ? ` · ${prs} PR` : ''}
                </small>
              </button>
              {open === w.id && (
                <div class="detail">
                  {w.exercises.map((x, i) => (
                    <p key={i}>
                      <button class="link" onClick={() => nav.openExercise(x.exerciseId)}>{byId.get(x.exerciseId)?.name ?? x.exerciseId}</button>
                      <br />
                      <small>{x.sets.map((s) => `${shown(s.weightKg, settings.unit) || 0}×${s.reps ?? 0}`).join(', ')}</small>
                    </p>
                  ))}
                  <button class="danger" onClick={() => confirm('Delete this workout?') && deleteWorkout(w.id)}>Delete workout</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
