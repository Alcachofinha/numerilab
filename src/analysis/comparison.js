import { lagrange, spline } from '../methods/interpolation.js';
import { leastSquares } from '../methods/regression.js';
import { solveODE } from '../methods/ode.js';
import { points, positive } from '../data/validation.js';
import { metrics, sample } from './metrics.js';
export const approximators = { Lagrange: lagrange, 'Splines cúbicos': spline, 'Mínimos cuadrados': leastSquares };
export function compareData(input, names, validation = true) {
  const data = points(input, validation ? 4 : 2);
  if (!names.length) throw new Error('Selecciona al menos un método compatible.');
  const held = validation ? data.filter((_, i) => i > 0 && i < data.length - 1 && i % 3 === 1) : [];
  const holdSet = new Set(held), training = data.filter(p => !holdSet.has(p));
  const reference = validation ? held : data;
  return { training, held, validation, results: names.map(name => {
    if (!approximators[name]) throw new Error('Método incompatible con aproximación de datos.');
    const start = performance.now(), model = approximators[name](training);
    const predictions = reference.map(p => model.evaluate(p.x));
    const elapsed = performance.now() - start;
    return { name, model, elapsed, ...metrics(reference.map(p => p.y), predictions), curve: sample(model.evaluate, data[0].x, data.at(-1).x), residuals: reference.map((p, i) => [p.x, p.y, predictions[i], p.y - predictions[i]]) };
  }) };
}
export function compareODE(input, f, y0, h, names = ['euler', 'rk4']) {
  const data = points(input); positive(h, 'Paso h');
  if (!names.length) throw new Error('Selecciona Euler o RK4.');
  const estimatedSteps = data.slice(1).reduce((s, p, i) => s + Math.ceil((p.x - data[i].x) / h), 0);
  if (estimatedSteps > 10000) throw new Error('La comparación excede 10 000 pasos. Aumenta h.');
  return names.map(name => {
    let y = y0; const predicted = [y0], curve = [{ x: data[0].x, y: y0 }];
    const start = performance.now();
    for (let i = 1; i < data.length; i++) {
      const solution = solveODE(f, data[i - 1].x, y, data[i].x, h, name);
      y = solution.value; predicted.push(y); curve.push(...solution.samples.slice(1));
    }
    const elapsed = performance.now() - start;
    return { name: name === 'euler' ? 'Euler' : 'RK4', elapsed, steps: curve.length - 1, curve, ...metrics(data.map(p => p.y), predicted), residuals: data.map((p, i) => [p.x, p.y, predicted[i], p.y - predicted[i]]) };
  });
}
