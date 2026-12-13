/** Minimal SVG line chart. x = timestamps, y = values. */
export function LineChart(props: { points: { x: number; y: number }[]; format?: (y: number) => string }) {
  const pts = props.points;
  if (pts.length < 2) return <p class="muted chart-empty">Not enough data yet — log this exercise twice to see a chart.</p>;
  const W = 320, H = 160, P = 28;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  let [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  if (y0 === y1) { y0 -= 1; y1 += 1; }
  const sx = (x: number) => P + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * P);
  const sy = (y: number) => H - P - ((y - y0) / (y1 - y0)) * (H - 2 * P);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const f = props.format ?? ((y: number) => String(Math.round(y)));
  return (
    <svg class="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Progress chart">
      <text x={4} y={P} class="axis">{f(y1)}</text>
      <text x={4} y={H - P + 4} class="axis">{f(y0)}</text>
      <path d={d} class="line" fill="none" />
      {pts.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3} class="dot" />)}
    </svg>
  );
}
