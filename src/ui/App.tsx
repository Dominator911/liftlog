import { useState } from 'preact/hooks';
import { AppProvider, useApp } from './store';
import { WorkoutScreen } from './WorkoutScreen';
import { LibraryScreen } from './LibraryScreen';
import { RoutinesScreen } from './RoutinesScreen';
import { HistoryScreen } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';
import { ExerciseScreen } from './ExerciseScreen';
import './styles.css';

export type Tab = 'workout' | 'exercises' | 'routines' | 'history' | 'settings';

const TABS: [Tab, string][] = [
  ['workout', 'Workout'], ['exercises', 'Exercises'], ['routines', 'Routines'],
  ['history', 'History'], ['settings', 'Settings'],
];

export interface Nav {
  tab: Tab;
  go: (t: Tab) => void;
  openExercise: (id: string) => void;
}

function Shell() {
  const { ready, saveError } = useApp();
  const [tab, setTab] = useState<Tab>('workout');
  const [exerciseId, setExerciseId] = useState<string | null>(null);
  const nav: Nav = { tab, go: (t) => { setExerciseId(null); setTab(t); }, openExercise: setExerciseId };

  if (!ready) return <p class="loading">Loading…</p>;

  return (
    <div class="app">
      {saveError && (
        <p class="save-error" role="alert">
          Not saved — your phone's storage refused the last change. Keep this screen open and export a backup from Settings.
        </p>
      )}
      <main>
        {exerciseId ? (
          <ExerciseScreen id={exerciseId} onBack={() => setExerciseId(null)} nav={nav} />
        ) : tab === 'workout' ? <WorkoutScreen nav={nav} />
          : tab === 'exercises' ? <LibraryScreen nav={nav} />
          : tab === 'routines' ? <RoutinesScreen nav={nav} />
          : tab === 'history' ? <HistoryScreen nav={nav} />
          : <SettingsScreen />}
      </main>
      <nav class="tabs">
        {TABS.map(([t, label]) => (
          <button key={t} class={t === tab && !exerciseId ? 'on' : ''} onClick={() => nav.go(t)}>{label}</button>
        ))}
      </nav>
    </div>
  );
}

export function App() {
  return <AppProvider><Shell /></AppProvider>;
}
