import { useEffect, useState } from 'preact/hooks';

/** Countdown based on wall-clock end time, so it stays correct after the phone sleeps. */
export function RestTimer(props: { endAt: number; onChange: (endAt: number | null) => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.round((props.endAt - now) / 1000));
  useEffect(() => {
    if (left === 0) {
      try { navigator.vibrate?.([200, 100, 200]); } catch { /* unsupported */ }
    }
  }, [left === 0]);
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div class={`timer ${left === 0 ? 'done' : ''}`} role="timer" aria-label="Rest timer">
      <span class="time">{left === 0 ? 'Rest over' : `${mm}:${ss}`}</span>
      <button class="ghost" onClick={() => props.onChange(props.endAt - 15000)}>−15s</button>
      <button class="ghost" onClick={() => props.onChange(props.endAt + 15000)}>+15s</button>
      <button class="ghost" onClick={() => props.onChange(null)}>{left === 0 ? 'Close' : 'Skip'}</button>
    </div>
  );
}
