import { freshDb, mount, screen, fireEvent, waitFor } from './helpers';
import { render } from '@testing-library/preact';
import { LineChart } from '../../src/ui/LineChart';
import { s, wo } from '../fixtures';

const BENCH = 'Barbell_Bench_Press_-_Medium_Grip';
const tab = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

test('library search + filters, exercise page shows alternatives', async () => {
  await freshDb([wo('a', 10, [[BENCH, [s(90, 5)]]]), wo('b', 3, [[BENCH, [s(100, 5)]]])]);
  await mount();
  tab('Exercises');
  fireEvent.input(screen.getByPlaceholderText('Search exercises'), { target: { value: 'barbell bench press - medium' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Barbell Bench Press - Medium Grip' }));
  expect(await screen.findByRole('img', { name: 'Progress chart' })).toBeTruthy();
  expect(screen.getByText('Alternatives')).toBeTruthy();
  const db = await screen.findByRole('button', { name: 'Dumbbell Bench Press' });
  expect(db.textContent).toMatch(/34 kg × 5/);
});

test('custom exercise is saved and searchable', async () => {
  await freshDb();
  await mount();
  tab('Exercises');
  fireEvent.click(screen.getByRole('button', { name: '+ Custom exercise' }));
  fireEvent.input(screen.getByLabelText('Exercise name'), { target: { value: 'Hammer Strength Row' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save exercise' }));
  fireEvent.input(screen.getByPlaceholderText('Search exercises'), { target: { value: 'hammer strength' } });
  expect(await screen.findByRole('button', { name: 'Hammer Strength Row' })).toBeTruthy();
});

test('LineChart empty and filled states', () => {
  const a = render(<LineChart points={[{ x: 1, y: 1 }]} />);
  expect(a.getByText(/Not enough data/)).toBeTruthy();
  a.unmount();
  const b = render(<LineChart points={[{ x: 1, y: 1 }, { x: 2, y: 3 }]} />);
  expect(b.container.querySelector('path')).toBeTruthy();
});

test('routine creates a workout with the right sets', async () => {
  await freshDb();
  await mount();
  tab('Routines');
  fireEvent.click(screen.getByRole('button', { name: 'New routine' }));
  fireEvent.input(screen.getByLabelText('Routine name'), { target: { value: 'Push A' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add exercise' }));
  fireEvent.input(screen.getByPlaceholderText('Search exercises'), { target: { value: 'dumbbell bench press' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Dumbbell Bench Press' }));
  fireEvent.click(screen.getByRole('button', { name: 'More sets' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save routine' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Start' }));
  expect(await screen.findByLabelText('Set 4 weight')).toBeTruthy();
  expect(screen.queryByLabelText('Set 5 weight')).toBeNull();
});

test('history lists newest first', async () => {
  await freshDb([wo('Older', 10, [[BENCH, [s(90, 5)]]]), wo('Newer', 2, [[BENCH, [s(100, 5)]]])]);
  await mount();
  tab('History');
  const names = (await screen.findAllByText(/^(Older|Newer)$/)).map((e) => e.textContent);
  expect(names).toEqual(['Newer', 'Older']);
});

test('bad restore shows an error and keeps data', async () => {
  await freshDb([wo('Keep', 2, [[BENCH, [s(100, 5)]]])]);
  await mount();
  tab('Settings');
  globalThis.confirm = () => true;
  const file = new File(['{"app":"nope"}'], 'x.json', { type: 'application/json' });
  fireEvent.change(screen.getByLabelText('Restore backup file'), { target: { files: [file] } });
  expect((await screen.findByRole('status')).textContent).toMatch(/Not a LiftLog backup/);
  tab('History');
  expect(await screen.findByText('Keep')).toBeTruthy();
});
