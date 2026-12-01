import { interval, integer, finite } from '../data/validation.js';
export function integrate(f, a, b, n, method = 'trapezoid') {
  interval(a, b); integer(n, 'Subintervalos');
  if (!['trapezoid', 'simpson'].includes(method)) throw new Error('Método de integración desconocido.');
  if (method === 'simpson' && n % 2 !== 0) throw new Error('Simpson 1/3 requiere un número par de subintervalos.');
  const h = (b - a) / n, samples = Array.from({ length: n + 1 }, (_, i) => ({ x: i === n ? b : a + i * h, y: finite(f(i === n ? b : a + i * h)) }));
  const rows = []; let value = 0;
  const step = method === 'simpson' ? 2 : 1;
  for (let i = 0; i < n; i += step) {
    const area = method === 'simpson' ? h / 3 * (samples[i].y + 4 * samples[i + 1].y + samples[i + 2].y) : h / 2 * (samples[i].y + samples[i + 1].y);
    value = finite(value + area, 'Integral');
    rows.push(method === 'simpson' ? [i / 2 + 1, samples[i].x, samples[i + 2].x, samples[i].y, samples[i + 1].y, samples[i + 2].y, area, value] : [i + 1, samples[i].x, samples[i + 1].x, samples[i].y, samples[i + 1].y, area, value]);
  }
  return { value, rows, samples, h };
}
