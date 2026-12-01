import { finite, positive, integer, interval } from '../data/validation.js';
const check = (tol, max) => { positive(tol, 'Tolerancia'); integer(max, 'Máximo de iteraciones', 1000); };
export function bisection(f, a, b, tol = 1e-6, max = 100) {
  interval(a, b); check(tol, max);
  let fa = finite(f(a)), fb = finite(f(b)), rows = [], x, fx, error;
  if (fa === 0 || fb === 0) return { value: fa === 0 ? a : b, rows, converged: true, error: 0, residual: 0 };
  if (Math.sign(fa) === Math.sign(fb)) throw new Error('Bisección necesita signos opuestos en f(a) y f(b).');
  for (let i = 1; i <= max; i++) {
    x = a + (b - a) / 2; fx = finite(f(x)); error = (b - a) / 2;
    rows.push([i, a, b, x, fx, error]);
    if (fx === 0 || error <= tol) return { value: x, rows, converged: true, error: fx === 0 ? 0 : error, residual: Math.abs(fx) };
    if (x === a || x === b) break;
    if (Math.sign(fx) === Math.sign(fa)) { a = x; fa = fx; } else { b = x; fb = fx; }
  }
  return { value: x, rows, converged: false, error, residual: Math.abs(fx) };
}
export function newton(f, df, x, tol = 1e-6, max = 100) {
  finite(x); check(tol, max);
  const rows = []; let error = 0;
  for (let i = 1; i <= max; i++) {
    const fx = finite(f(x));
    if (fx === 0) return { value: x, rows, converged: true, error, residual: 0 };
    const d = finite(df(x));
    if (d === 0) throw new Error(`Derivada nula en x = ${x}. Prueba otro punto inicial.`);
    const next = finite(x - fx / d, 'Nueva aproximación');
    error = Math.abs(next - x); rows.push([i, x, fx, d, next, error]); x = next;
    if (error <= tol && Math.abs(f(x)) <= tol) return { value: x, rows, converged: true, error, residual: Math.abs(f(x)) };
  }
  return { value: x, rows, converged: false, error, residual: Math.abs(f(x)) };
}
export function secant(f, a, b, tol = 1e-6, max = 100) {
  finite(a); finite(b); check(tol, max);
  if (a === b) throw new Error('Los dos valores iniciales deben ser distintos.');
  let fa = finite(f(a)), fb = finite(f(b)), error = 0; const rows = [];
  if (fa === 0) return { value: a, rows, converged: true, error: 0, residual: 0 };
  for (let i = 1; i <= max; i++) {
    if (fb === 0) return { value: b, rows, converged: true, error, residual: 0 };
    if (fb === fa) throw new Error('La secante tiene denominador cero. Cambia los puntos iniciales.');
    const next = finite(b - fb * (b - a) / (fb - fa), 'Nueva aproximación');
    error = Math.abs(next - b); rows.push([i, a, b, next, finite(f(next)), error]);
    a = b; fa = fb; b = next; fb = finite(f(b));
    if (error <= tol && Math.abs(fb) <= tol) return { value: b, rows, converged: true, error, residual: Math.abs(fb) };
  }
  return { value: b, rows, converged: false, error, residual: Math.abs(fb) };
}
