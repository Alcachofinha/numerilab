import { finite } from '../data/validation.js';
export function metrics(reference, predicted) {
  if (!reference.length || reference.length !== predicted.length) throw new Error('Las series de referencia deben tener la misma longitud.');
  const errors = reference.map((v, i) => Math.abs(finite(v) - finite(predicted[i])));
  return { mae: finite(errors.reduce((s, v) => s + v / errors.length, 0)), rmse: finite(Math.sqrt(errors.reduce((s, v) => s + v * v / errors.length, 0))), max: Math.max(...errors) };
}
export function sample(f, a, b, n = 180) {
  return Array.from({ length: n + 1 }, (_, i) => { const x = i === n ? b : a + (b - a) * i / n; try { return { x, y: f(x) }; } catch { return { x, y: null }; } });
}
