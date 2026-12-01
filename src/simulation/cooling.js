import { finite, positive, points } from '../data/validation.js';
import { solveODE } from '../methods/ode.js';
import { leastSquares } from '../methods/regression.js';
import { metrics } from '../analysis/metrics.js';
export function cooling({ initial, ambient, k, end, h }) {
  finite(initial); finite(ambient); positive(k, 'Constante k'); positive(end, 'Tiempo total'); positive(h, 'Paso h');
  const exact = t => finite(ambient + (initial - ambient) * Math.exp(-k * t));
  const f = (_, y) => -k * (y - ambient);
  const euler = solveODE(f, 0, initial, end, h, 'euler'), rk4 = solveODE(f, 0, initial, end, h, 'rk4');
  const convergence = [h, h / 2, h / 4].map(step => {
    const e = solveODE(f, 0, initial, end, step, 'euler'), r = solveODE(f, 0, initial, end, step, 'rk4');
    return [step, Math.abs(e.value - exact(end)), Math.abs(r.value - exact(end)), e.rows.length];
  });
  return { exact, euler, rk4, convergence, eulerError: metrics(euler.samples.map(p => exact(p.x)), euler.samples.map(p => p.y)), rk4Error: metrics(rk4.samples.map(p => exact(p.x)), rk4.samples.map(p => p.y)), warnings: [
    ...(k * h >= 2 ? ['Euler puede ser inestable: k·h ≥ 2. Reduce h.'] : k * h > 1 ? ['Euler puede oscilar alrededor del ambiente: k·h > 1.'] : []),
    ...(k * h >= 2.785 ? ['RK4 puede ser inestable para este paso: k·h ≥ 2.785.'] : [])
  ] };
}
export function fitCooling(input, ambient) {
  finite(ambient); const data = points(input, 3);
  if (data[0].x < 0) throw new Error('El tiempo de las mediciones debe ser no negativo.');
  const sign = Math.sign(data[0].y - ambient);
  if (!sign || data.some(p => Math.sign(p.y - ambient) !== sign)) throw new Error('Para el ajuste térmico, todas las temperaturas deben estar al mismo lado del ambiente y ser distintas de él.');
  const model = leastSquares(data.map(p => ({ x: p.x, y: Math.log(Math.abs(p.y - ambient)) })));
  const k = -model.slope;
  positive(k, 'k ajustada (los datos no muestran acercamiento al ambiente)');
  const initial = finite(ambient + sign * Math.exp(model.intercept));
  const evaluate = t => finite(ambient + (initial - ambient) * Math.exp(-k * t));
  return { k, initial, evaluate, model, ...metrics(data.map(p => p.y), data.map(p => evaluate(p.x))) };
}
