import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
import { bisection, newton, secant } from '../src/methods/roots.js';
import { integrate } from '../src/methods/integration.js';
import { cooling, fitCooling } from '../src/simulation/cooling.js';
const f = x => x * x - 2;
const parameters = { initial: 90, ambient: 20, k: 0.08, end: 50, h: 0.5 };
const thermal = cooling(parameters);
const measured = Array.from({ length: 11 }, (_, i) => ({ x: i * 5, y: thermal.exact(i * 5) }));
const fit = fitCooling(measured, 20);
const report = {
  description: 'Casos sintéticos reproducibles. No son mediciones experimentales.',
  roots: Object.fromEntries(Object.entries({ bisection: bisection(f, 1, 2, 1e-10), newton: newton(f, x => 2 * x, 1, 1e-10), secant: secant(f, 1, 2, 1e-10) }).map(([name, r]) => [name, { value: r.value, reference: Math.SQRT2, absoluteError: Math.abs(r.value - Math.SQRT2), iterations: r.rows.length, converged: r.converged }])),
  integration: { reference: 1 / 3, trapezoid: integrate(x => x ** 2, 0, 1, 10).value, simpson: integrate(x => x ** 2, 0, 1, 10, 'simpson').value },
  thermal: { parameters, referenceFinal: thermal.exact(parameters.end), eulerError: thermal.eulerError, rk4Error: thermal.rk4Error, convergenceColumns: ['h', 'Euler final absolute error', 'RK4 final absolute error', 'steps'], convergence: thermal.convergence, fit: { k: fit.k, initial: fit.initial, rmse: fit.rmse } }
};
await writeFile(new URL('../docs/resultados-referencia.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
await writeFile(new URL('../examples/datos_temperatura.csv', import.meta.url), 'tiempo_s,temperatura_C\n' + measured.map(p => `${p.x},${p.y}`).join('\n') + '\n');
const context = vm.createContext({ console });
vm.runInContext(await readFile(new URL('../vendor/xlsx.full.min.js', import.meta.url), 'utf8'), context);
const xlsx = context.XLSX, workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([['tiempo_s', 'temperatura_C'], ...measured.map(p => [p.x, p.y])]), 'Temperatura');
xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([['x', 'y'], ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(x => [x, 1 + x * x])]), 'Interpolacion');
await writeFile(new URL('../examples/datos_ejemplo.xlsx', import.meta.url), new Uint8Array(xlsx.write(workbook, { type: 'array', bookType: 'xlsx' })));
console.log('Generados resultados de referencia y ejemplos térmicos CSV/XLSX.');
