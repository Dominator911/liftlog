import { freshDb, mount, screen, fireEvent, waitFor, cleanup } from './helpers';
import { s, wo } from '../fixtures';

const BENCH = 'Barbell_Bench_Press_-_Medium_Grip';

async function startAndAddBench() {
  fireEvent.click(await screen.findByRole('button', { name: /start empty workout/i }));
  fireEvent.click(await screen.findByRole('button', { name: /add exercise/i }));
  fireEvent.input(await screen.findByPlaceholderText(/search exercises/i), { target: { value: 'barbell bench press - medium' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Barbell Bench Press - Medium Grip' }));
}

test('log a set, rest timer starts, previous shows, survives remount', async () => {
  await freshDb([wo('old', 3, [[BENCH, [s(100, 5)]]])]);
  await mount();
  await startAndAddBench();
  expect(await screen.findByText('100 × 5')).toBeTruthy();       // previous column
  fireEvent.input(screen.getByLabelText('Set 1 weight'), { target: { value: '102.5' } });
  fireEvent.input(screen.getByLabelText('Set 1 reps'), { target: { value: '5' } });
  fireEvent.click(screen.getByLabelText('Set 1 done'));
  expect(await screen.findByRole('timer')).toBeTruthy();
  expect(await screen.findByText(/PR/)).toBeTruthy();
  cleanup();
  await mount();
  await waitFor(() => expect((screen.getByLabelText('Set 1 weight') as HTMLInputElement).value).toBe('102.5'));
});

test('swap sheet suggests a labelled estimate and prefills it', async () => {
  await freshDb([wo('old', 3, [[BENCH, [s(100, 5)]]])]);
  await mount();
  await startAndAddBench();
  fireEvent.click(await screen.findByRole('button', { name: /swap/i }));
  const row = await screen.findByRole('button', { name: 'Dumbbell Bench Press' });
  expect(row.textContent).toMatch(/34 kg × 5/);
  expect(row.textContent).toMatch(/Estimate, start light/);
  fireEvent.click(row);
  await waitFor(() => expect(screen.getByText('Dumbbell Bench Press')).toBeTruthy());
  expect((screen.getByLabelText('Set 1 weight') as HTMLInputElement).value).toBe('34');
  expect((screen.getByLabelText('Set 1 reps') as HTMLInputElement).value).toBe('5');
});
