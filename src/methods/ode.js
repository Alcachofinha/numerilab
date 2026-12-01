import { interval, positive, finite } from '../data/validation.js';
export function solveODE(f, t0, y0, end, h, method = 'rk4') {
  interval(t0, end); positive(h, 'Paso h'); finite(y0, 'Valor inicial');
  if (!['euler', 'rk4'].includes(method)) throw new Error('Método EDO desconocido.');
  const count = Math.ceil((end - t0) / h);
  if (count > 10000) throw new Error('Máximo 10 000 pasos. Aumenta h o reduce el intervalo.');
  let t = t0, y = y0; const rows = [], samples = [{ x: t, y }];
  for (let i = 0; i < count; i++) {
    const nextT = i === count - 1 ? end : Math.min(end, t0 + (i + 1) * h), dt = nextT - t;
    if (!(dt > 0)) throw new Error('El paso es demasiado pequeño para la precisión disponible.');
    const k1 = finite(f(t, y)); let k2, k3, k4, next;
    if (method === 'euler') next = y + dt * k1;
    else {
      k2 = finite(f(t + dt / 2, y + dt * k1 / 2)); k3 = finite(f(t + dt / 2, y + dt * k2 / 2)); k4 = finite(f(nextT, y + dt * k3));
      next = y + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    finite(next, 'Solución EDO (reduce h o revisa el modelo)');
    rows.push(method === 'euler' ? [i + 1, t, dt, y, k1, nextT, next] : [i + 1, t, dt, y, k1, k2, k3, k4, nextT, next]);
    t = nextT; y = next; samples.push({ x: t, y });
  }
  return { value: y, rows, samples };
}
