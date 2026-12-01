import test from 'node:test';
import assert from 'node:assert/strict';
import { expression } from '../src/expression.js';
import { bisection, newton, secant } from '../src/methods/roots.js';
import { lagrange, spline } from '../src/methods/interpolation.js';
import { leastSquares } from '../src/methods/regression.js';
import { integrate } from '../src/methods/integration.js';
import { solveODE } from '../src/methods/ode.js';
import { cooling, fitCooling } from '../src/simulation/cooling.js';
import { compareData, compareODE } from '../src/analysis/comparison.js';
import { metrics } from '../src/analysis/metrics.js';
const near = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) <= tolerance, `${a} ≠ ${b} (tol=${tolerance})`);
test('Analizador: precedencia, potencia derecha, unarios, notación científica y funciones', () => {
  near(expression('-2^2 + 2^-2 + 2^3^2')({}), 508.25);
  near(expression('sin(pi/2)+log(e)+sqrt(9)+1e-3')({}), 5.001);
  near(expression('-0.08*(y-20)', ['t', 'y'])({ t: 0, y: 90 }), -5.6);
  near(expression('x**2')({ x: 3 }), 9);
});
test('Analizador rechaza código, asignaciones, identificadores y dominio inválido', () => {
  for (const value of ['alert(1)', 'x=2', 'globalThis', 'x.constructor', '2x', 'sin x', 'sin(', 'constructor(1)', 'x;1']) assert.throws(() => expression(value)({ x: 1 }));
  for (const value of ['sqrt(-1)', '1/0', 'exp(9999)']) assert.throws(() => expression(value)({}));
});
test('Tres métodos de raíces contrastados con sqrt(2)', () => {
  const f = x => x * x - 2;
  for (const result of [bisection(f, 1, 2, 1e-10), newton(f, x => 2 * x, 1, 1e-10), secant(f, 1, 2, 1e-10)]) { near(result.value, Math.SQRT2, 1e-9); assert.equal(result.converged, true); }
});
test('Raíces: extremos exactos, no convergencia, derivada cero y secante degenerada', () => {
  near(bisection(x => x, 0, 1).value, 0); near(secant(x => x, 0, 1).value, 0);
  assert.equal(bisection(x => x * x - 2, 1, 2, 1e-15, 1).converged, false);
  assert.equal(newton(x => x ** 3 - 2 * x + 2, x => 3 * x ** 2 - 2, 0, 1e-8, 5).converged, false);
  assert.throws(() => bisection(x => x * x + 1, -1, 1));
  assert.throws(() => newton(x => x * x + 1, x => 2 * x, 0));
  assert.throws(() => secant(x => x * x, -1, 1));
  assert.throws(() => bisection(x => x, -1, 1, 0));
});
test('Lagrange reproduce un polinomio y su partición de unidad', () => {
  const f = x => 2 * x ** 3 - x + 4, model = lagrange([-2, -1, 0, 2].map(x => ({ x, y: f(x) })));
  for (const x of [-2, -0.5, 0, 0.7, 2]) { near(model.evaluate(x), f(x)); near(model.basis(x).reduce((a, b) => a + b, 0), 1); }
  assert.throws(() => lagrange([{ x: 1, y: 2 }, { x: 1, y: 3 }]));
  assert.throws(() => lagrange(Array.from({ length: 31 }, (_, x) => ({ x, y: x }))));
});
test('Spline natural: nodos, continuidad C1/C2, condiciones de borde y valor manual', () => {
  const model = spline([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }]);
  near(model.evaluate(0.5), 0.6875);
  for (const p of model.data) near(model.evaluate(p.x), p.y);
  const [a, b] = model.segments, h = a.end - a.x;
  near(a.b + 2 * a.c * h + 3 * a.d * h ** 2, b.b);
  near(2 * a.c + 6 * a.d * h, 2 * b.c);
  near(a.c, 0); near(2 * b.c + 6 * b.d * (b.end - b.x), 0);
  assert.throws(() => model.evaluate(-1));
  near(spline([{ x: 0, y: 2 }, { x: 2, y: 6 }]).evaluate(1), 4);
});
test('Mínimos cuadrados: recta, residuos, desplazamiento grande y respuesta constante', () => {
  const model = leastSquares([0, 1, 2, 3].map(x => ({ x, y: 2 + 3 * x })));
  near(model.slope, 3); near(model.intercept, 2); near(model.rmse, 0); near(model.r2, 1);
  near(leastSquares([0, 1, 2].map(x => ({ x: 1e9 + x, y: 2 + 3 * x }))).evaluate(1e9 + 0.5), 3.5);
  assert.equal(leastSquares([{ x: 0, y: 2 }, { x: 1, y: 2 }]).r2, null);
});
test('Trapecio y Simpson contrastados con integrales conocidas', () => {
  near(integrate(x => 2 * x + 1, 0, 1, 8).value, 2);
  near(integrate(x => x ** 3, 0, 1, 10, 'simpson').value, 0.25);
  near(integrate(x => x ** 2, 0, 1, 10).value, 0.335);
  near(integrate(x => x ** 2, 0, 1, 10, 'simpson').value, 1 / 3);
  assert.throws(() => integrate(x => x, 0, 1, 3, 'simpson'));
  assert.throws(() => integrate(x => x, 0, 1, 0));
  assert.throws(() => integrate(x => 1 / x, 0, 1, 10));
});
test('EDO: un paso manual, solución exponencial y último paso acortado', () => {
  near(solveODE((t, y) => y, 0, 1, 0.1, 0.1, 'euler').value, 1.1);
  near(solveODE((t, y) => y, 0, 1, 0.1, 0.1, 'rk4').value, 1.1051708333333334);
  near(solveODE((t, y) => y, 0, 1, 1, 0.1, 'rk4').value, Math.E, 3e-6);
  const r = solveODE(() => 2, 0, 1, 1, 0.3); near(r.value, 3); near(r.samples.at(-1).x, 1); near(r.rows.at(-1)[2], 0.1);
  assert.throws(() => solveODE(() => 1, 0, 1, 1, -0.1));
  assert.throws(() => solveODE(() => 1, 0, 1, 1, 1e-10));
});
test('Simulador térmico: referencia, estabilidad y órdenes de convergencia', () => {
  const result = cooling({ initial: 90, ambient: 20, k: 0.08, end: 10, h: 0.5 });
  near(result.exact(0), 90); near(result.exact(10), 20 + 70 * Math.exp(-0.8));
  const [a, b] = result.convergence;
  assert.ok(a[1] / b[1] > 1.9 && a[1] / b[1] < 2.1);
  assert.ok(a[2] / b[2] > 15 && a[2] / b[2] < 17);
  assert.ok(cooling({ initial: 90, ambient: 20, k: 1, end: 4, h: 2 }).warnings.length);
  assert.throws(() => cooling({ initial: 90, ambient: 20, k: -1, end: 4, h: 1 }));
});
test('Ajuste térmico recupera k y T0 y rechaza mediciones incompatibles', () => {
  const data = [0, 5, 10, 20].map(x => ({ x, y: 20 + 70 * Math.exp(-0.08 * x) }));
  const fit = fitCooling(data, 20); near(fit.k, 0.08); near(fit.initial, 90); near(fit.rmse, 0);
  const warming = fitCooling([0, 5, 10].map(x => ({ x, y: 20 - 15 * Math.exp(-0.1 * x) })), 20);
  near(warming.k, 0.1); near(warming.initial, 5);
  assert.throws(() => fitCooling([{ x: 0, y: 30 }, { x: 1, y: 20 }, { x: 2, y: 19 }], 20));
});
test('Comparador reserva puntos fuera de los nodos y separa grupos', () => {
  const data = [0, 0.5, 1, 1.5, 2, 2.5, 3].map(x => ({ x, y: x ** 2 }));
  const compared = compareData(data, ['Lagrange', 'Splines cúbicos', 'Mínimos cuadrados']);
  assert.ok(compared.held.every(p => !compared.training.includes(p))); near(compared.results[0].rmse, 0);
  assert.ok(compared.results[2].rmse > 0.1); assert.throws(() => compareData(data, ['Euler']));
  assert.throws(() => compareData(data.slice(0, 3), ['Lagrange'], true));
  const ode = compareODE([0, 0.35, 1].map(x => ({ x, y: 1 + 2 * x })), () => 2, 1, 0.2);
  ode.forEach(r => near(r.rmse, 0));
  near(metrics([1, 2], [2, 4]).mae, 1.5); near(metrics([1, 2], [2, 4]).rmse, Math.sqrt(2.5));
});
