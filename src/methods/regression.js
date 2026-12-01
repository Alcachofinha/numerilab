import { points, finite } from '../data/validation.js';
export function leastSquares(input) {
  const data = points(input), n = data.length;
  const mx = data.reduce((s, p) => s + p.x / n, 0), my = data.reduce((s, p) => s + p.y / n, 0);
  const xx = data.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const slope = finite(data.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / xx, 'Pendiente');
  const intercept = finite(my - slope * mx);
  const evaluate = x => finite(my + slope * (finite(x) - mx));
  const rows = data.map(p => [p.x, p.y, evaluate(p.x), p.y - evaluate(p.x)]);
  const sse = rows.reduce((s, r) => s + r[3] ** 2, 0), sst = data.reduce((s, p) => s + (p.y - my) ** 2, 0);
  return { data, slope, intercept, evaluate, rows, rmse: Math.sqrt(sse / n), r2: sst === 0 ? null : 1 - sse / sst };
}
