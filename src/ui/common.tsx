import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Equipment, Exercise, Unit } from '../model/types';
import { fromKg, toKg, formatNumber } from '../model/units';
import { searchExercises } from '../logic/exerciseDb';

/** Show kg as a number in the display unit ('' for null). */
export const shown = (kg: number | null, unit: Unit) => (kg === null ? '' : formatNumber(fromKg(kg, unit)));

/** Numeric text input that keeps what you type (e.g. "102.") while reporting parsed values. */
export function NumInput(props: {
  value: number | null;
  onValue: (v: number | null) => void;
  label: string;
  decimals?: boolean;
  format?: (v: number | null) => string;
}) {
  const fmt = props.format ?? ((v: number | null) => (v === null ? '' : String(v)));
  const [text, setText] = useState(fmt(props.value));
  useEffect(() => {
    const parsed = text.trim() === '' ? null : Number(text.replace(',', '.'));
    if (parsed !== props.value && !(parsed !== null && props.value !== null && Math.abs(parsed - Number(fmt(props.value))) < 1e-9)) {
      setText(fmt(props.value));
    }
  }, [props.value]);
  return (
    <input
      aria-label={props.label}
      inputMode={props.decimals ? 'decimal' : 'numeric'}
      value={text}
      onInput={(e) => {
        const t = (e.target as HTMLInputElement).value;
        setText(t);
        const n = t.trim() === '' ? null : Number(t.replace(',', '.'));
        if (n === null || (Number.isFinite(n) && n >= 0)) props.onValue(n);
      }}
    />
  );
}

export function WeightInput(props: { kg: number | null; unit: Unit; label: string; onKg: (kg: number | null) => void }) {
  return (
    <NumInput
      label={props.label}
      decimals
      value={props.kg === null ? null : fromKg(props.kg, props.unit)}
      format={(v) => (v === null ? '' : formatNumber(v))}
      onValue={(v) => props.onKg(v === null ? null : toKg(v, props.unit))}
    />
  );
}

export function Sheet(props: { title: string; onClose: () => void; children: ComponentChildren }) {
  return (
    <div class="sheet-backdrop" onClick={props.onClose}>
      <div class="sheet" role="dialog" aria-label={props.title} onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>{props.title}</h2>
          <button class="ghost" onClick={props.onClose}>Close</button>
        </header>
        <div class="sheet-body">{props.children}</div>
      </div>
    </div>
  );
}

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barbell: 'Barbell', dumbbell: 'Dumbbells', kettlebell: 'Kettlebells', machine: 'Machines',
  smith: 'Smith', cable: 'Cables', 'body only': 'Bodyweight', bands: 'Bands', other: 'Other',
};

export function ExercisePicker(props: { all: Exercise[]; onPick: (e: Exercise) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const results = searchExercises(props.all, q).slice(0, 60);
  return (
    <Sheet title="Add exercise" onClose={props.onClose}>
      <input ref={input} class="search" placeholder="Search exercises" value={q}
        onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      <ul class="list">
        {results.map((e) => (
          <li key={e.id}>
            <button class="row" aria-label={e.name} onClick={() => props.onPick(e)}>
              <span>{e.name}</span>
              <small>{EQUIPMENT_LABEL[e.equipment]} · {e.primaryMuscles.join(', ')}</small>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export const fmtDuration = (ms: number) => {
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
};
