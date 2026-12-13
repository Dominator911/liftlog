import type { Exercise } from '../model/types';
import { ALL_EQUIPMENT } from '../model/types';
import { suggestAlternatives, type Suggestion } from '../logic/equivalents';
import { formatWeight } from '../model/units';
import { useApp } from './store';
import { EQUIPMENT_LABEL, Sheet, fmtDate } from './common';

export function SuggestionLabels({ s }: { s: Suggestion }) {
  return (
    <span class="labels">
      {s.basis === 'logs' && <em class="tag good">From your logs</em>}
      {s.basis === 'estimate' && <em class="tag warn">Estimate, start light</em>}
      {s.variesByMachine && s.weightKg !== null && <em class="tag">Varies by machine</em>}
      {s.basedOnDate !== null && <em class="tag">Based on a lift from {fmtDate(s.basedOnDate)}</em>}
    </span>
  );
}

export function EquipmentChips() {
  const { settings, updateSettings } = useApp();
  return (
    <div class="chips" aria-label="This gym has">
      {ALL_EQUIPMENT.map((eq) => {
        const on = settings.gymEquipment.includes(eq);
        return (
          <button key={eq} class={`chip ${on ? 'on' : ''}`} aria-pressed={on}
            onClick={() => updateSettings({
              gymEquipment: on ? settings.gymEquipment.filter((x) => x !== eq) : [...settings.gymEquipment, eq],
            })}>
            {EQUIPMENT_LABEL[eq]}
          </button>
        );
      })}
    </div>
  );
}

export function SuggestionList(props: { from: Exercise; onPick: (s: Suggestion) => void }) {
  const { all, workouts, settings } = useApp();
  const list = suggestAlternatives({
    from: props.from, all, history: workouts, gymEquipment: settings.gymEquipment,
    unit: settings.unit, now: Date.now(), limit: 25,
  });
  if (!list.length) return <p class="muted">No alternatives for this exercise with the equipment selected.</p>;
  return (
    <ul class="list">
      {list.map((s) => (
        <li key={s.exercise.id}>
          <button class="row" aria-label={s.exercise.name} onClick={() => props.onPick(s)}>
            <span>{s.exercise.name}</span>
            <small>
              {EQUIPMENT_LABEL[s.exercise.equipment]} ·{' '}
              {s.weightKg === null ? '—' : `${formatWeight(s.weightKg, settings.unit)} × ${s.reps}`}
            </small>
            <SuggestionLabels s={s} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SwapSheet(props: { from: Exercise; onPick: (s: Suggestion) => void; onClose: () => void }) {
  return (
    <Sheet title={`Swap ${props.from.name}`} onClose={props.onClose}>
      <p class="muted">This gym has:</p>
      <EquipmentChips />
      <SuggestionList from={props.from} onPick={props.onPick} />
    </Sheet>
  );
}
