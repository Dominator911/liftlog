import { useState } from 'preact/hooks';
import { exportBackup, restoreBackup } from '../db/backup';
import { useApp } from './store';
import { EquipmentChips } from './SwapSheet';

export function SettingsScreen() {
  const { settings, updateSettings, reload } = useApp();
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);

  const doExport = async () => {
    const json = await exportBackup();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = `liftlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setMsg({ text: 'Backup downloaded.' });
  };

  const doRestore = async (file: File | undefined) => {
    if (!file) return;
    if (!confirm('Restoring replaces ALL current data with the backup. Continue?')) return;
    try {
      await restoreBackup(await file.text());
      await reload();
      setMsg({ text: 'Backup restored.' });
    } catch (e) {
      setMsg({ text: (e as Error).message, error: true });
    }
  };

  return (
    <section>
      <h1>Settings</h1>
      <h2>Units</h2>
      <div class="seg">
        {(['kg', 'lb'] as const).map((u) => (
          <button key={u} class={settings.unit === u ? 'on' : ''} onClick={() => updateSettings({ unit: u })}>{u}</button>
        ))}
      </div>

      <h2>Equipment at my gym</h2>
      <p class="muted">Used to filter swap suggestions. You can change it any time from the Swap screen.</p>
      <EquipmentChips />

      <h2>Backup</h2>
      <p class="muted">Your data lives only on this phone. Export a backup now and then.</p>
      <div class="row-buttons">
        <button onClick={doExport}>Export backup</button>
        <label class="button">
          Restore backup
          <input type="file" accept="application/json,.json" aria-label="Restore backup file" hidden
            onChange={(e) => doRestore((e.target as HTMLInputElement).files?.[0])} />
        </label>
      </div>
      {msg && <p class={msg.error ? 'error' : 'ok'} role="status">{msg.text}</p>}

      <h2>About</h2>
      <p class="muted">
        LiftLog — a personal workout tracker. Exercise data from the{' '}
        <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noreferrer">Free Exercise DB</a>{' '}
        (public domain, The Unlicense). Swap suggestions are estimates: start light and adjust.
      </p>
    </section>
  );
}
