import { points, finite } from '../data/validation.js';
export function lagrange(input) {
  const data = points(input, 2, 30);
  const center = data[0].x, scale = data.at(-1).x - center;
  const xs = data.map(p => (p.x - center) / scale);
  const weights = xs.map((x, i) => 1 / xs.reduce((acc, other, j) => i === j ? acc : acc * (x - other), 1));
  weights.forEach(w => finite(w, 'Peso de Lagrange (nodos demasiado cercanos)'));
  const basis = x => {
    finite(x);
    const hit = data.findIndex(p => p.x === x);
    if (hit !== -1) return data.map((_, i) => Number(i === hit));
    const z = (x - center) / scale;
    const terms = xs.map((v, i) => weights[i] / (z - v));
    const den = terms.reduce((a, b) => a + b, 0);
    return terms.map(t => finite(t / den, 'Base de Lagrange'));
  };
  return { data, basis, evaluate: x => finite(basis(x).reduce((sum, l, i) => sum + l * data[i].y, 0)), rows: data.map((p, i) => [i, p.x, p.y, weights[i]]) };
}
export function spline(input) {
  const data = points(input), n = data.length;
  const h = data.slice(1).map((p, i) => p.x - data[i].x);
  const l = Array(n).fill(1), mu = Array(n).fill(0), z = Array(n).fill(0), c = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const alpha = 3 * (data[i + 1].y - data[i].y) / h[i] - 3 * (data[i].y - data[i - 1].y) / h[i - 1];
    l[i] = 2 * (data[i + 1].x - data[i - 1].x) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i]; z[i] = (alpha - h[i - 1] * z[i - 1]) / l[i];
  }
  const segments = Array(n - 1);
  for (let i = n - 2; i >= 0; i--) {
    c[i] = z[i] - mu[i] * c[i + 1];
    const b = (data[i + 1].y - data[i].y) / h[i] - h[i] * (c[i + 1] + 2 * c[i]) / 3;
    const d = (c[i + 1] - c[i]) / (3 * h[i]);
    segments[i] = { x: data[i].x, end: data[i + 1].x, a: data[i].y, b, c: c[i], d };
    Object.values(segments[i]).forEach(v => finite(v, 'Coeficiente spline'));
  }
  return { data, segments, rows: segments.map(s => [s.x, s.end, s.a, s.b, s.c, s.d]), evaluate(x) {
    finite(x);
    if (x < data[0].x || x > data.at(-1).x) throw new Error('El spline solo se evalúa dentro del intervalo de los nodos.');
    let low = 0, high = segments.length - 1;
    while (low < high) { const mid = Math.floor((low + high) / 2); if (x > segments[mid].end) low = mid + 1; else high = mid; }
    const s = segments[low], dx = x - s.x;
    return finite(s.a + dx * (s.b + dx * (s.c + dx * s.d)));
  } };
}
