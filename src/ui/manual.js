import { expression } from '../expression.js';
import { bisection, newton, secant } from '../methods/roots.js';
import { lagrange, spline } from '../methods/interpolation.js';
import { leastSquares } from '../methods/regression.js';
import { integrate } from '../methods/integration.js';
import { solveODE } from '../methods/ode.js';
import { parseCSV, mappedPoints } from '../data/file-reader.js';
import { sample } from '../analysis/metrics.js';
import { field, chart, table, stats, message, fmt, download, esc } from './render.js';
export const names = ['Bisección', 'Newton-Raphson', 'Secante', 'Lagrange', 'Splines cúbicos', 'Mínimos cuadrados', 'Trapecio', 'Simpson 1/3', 'Euler', 'Runge-Kutta 4'];
const rootHeaders = {
  'Bisección': ['i', 'a', 'b', 'Punto medio', 'f(x)', 'Semiancho (cota*)'],
  'Newton-Raphson': ['i', 'xᵢ', 'f(xᵢ)', "f′(xᵢ)", 'xᵢ₊₁', '|Δx|'],
  'Secante': ['i', 'xᵢ₋₁', 'xᵢ', 'xᵢ₊₁', 'f(xᵢ₊₁)', '|Δx|']
};
export function initManual() {
  const form = document.querySelector('#manual-form'), output = document.querySelector('#manual-output'); let selected = names[0];
  function select(name, navigate = false) {
    selected = name; document.querySelector('#selected-method-title').textContent = name;
    document.querySelectorAll('[data-method]').forEach(b => { b.classList.toggle('active', b.dataset.method === name); b.setAttribute('aria-pressed', String(b.dataset.method === name)); });
    const i = names.indexOf(name); let fields, hint;
    if (i < 3) {
      fields = field('f', 'Función f(x)', 'x^3-x-2', 'text') + (i === 1 ? field('df', 'Derivada f′(x)', '3*x^2-1', 'text') + field('x0', 'Aproximación inicial x₀', 1.5) : field('a', i === 0 ? 'Extremo a' : 'Aproximación x₀', 1) + field('b', i === 0 ? 'Extremo b' : 'Aproximación x₁', 2)) + field('tol', 'Tolerancia absoluta', '0.000001', 'number', 'min="1e-15"') + field('max', 'Máximo de iteraciones', 100, 'number', 'min="1" max="1000"');
      hint = i === 0 ? 'Se asume f continua en [a,b]. Parada: raíz exacta en aritmética o semiancho ≤ tolerancia; un cambio de signo no descarta discontinuidades.' : 'Parada: |Δx| y |f(x)| ≤ tolerancia, o f(x) = 0. La convergencia depende del punto inicial; |Δx| no es el error exacto.';
    } else if (i < 6) {
      fields = '<label class="full">Puntos x,y · una fila por punto<textarea name="points" rows="5" required>0,1\n1,3\n2,2\n3,5</textarea></label>' + field('target', 'Evaluar en x', 1.5);
      hint = i === 3 ? 'Lagrange en forma baricéntrica, hasta 30 nodos distintos. Muchos nodos pueden causar oscilaciones.' : i === 4 ? 'Spline cúbico natural: segunda derivada cero en ambos extremos. S(x)=a+b·Δx+c·Δx²+d·Δx³; Δx=x−inicio del tramo.' : 'Ajuste lineal y = intercepto + pendiente·x. Los residuos describen el ajuste a estos datos; no son error de validación.';
    } else if (i < 8) {
      fields = field('f', 'Función f(x)', 'x^2', 'text') + field('a', 'Límite a', 0) + field('b', 'Límite b', 1) + field('n', 'Subintervalos n', 10, 'number', 'min="1" max="10000"');
      hint = i === 7 ? 'Simpson compuesto: n debe ser par. Cada panel usa dos subintervalos y una parábola. Sin referencia no se reporta error exacto.' : 'Trapecio compuesto en subintervalos uniformes. El resultado es una integral con signo. Sin referencia no se reporta error exacto.';
    } else {
      fields = field('f', 'EDO: y′ = f(t,y)', '-0.08*(y-20)', 'text') + field('t0', 'Tiempo inicial t₀', 0) + field('y0', 'Valor inicial y₀', 90) + field('end', 'Tiempo final', 50) + field('h', 'Paso h', 0.5, 'number', 'min="0.000000001"');
      hint = `EDO escalar. ${i === 8 ? 'Euler: yᵢ₊₁=yᵢ+h·f(tᵢ,yᵢ), orden global O(h).' : 'RK4: combinación de cuatro pendientes k, sin multiplicar por h en la tabla; orden global O(h⁴).'} El último paso se acorta para llegar al tiempo final. Máximo 10 000 pasos.`;
    }
    form.innerHTML = `<div class="input-grid">${fields}</div><p class="hint">${esc(hint)}</p><p class="hint">Expresiones: + − * / ^, sin, cos, tan, exp, log/ln, sqrt, abs, pi, e. Usa punto decimal y multiplicación explícita.</p><div class="actions"><button class="primary-button" type="submit">Calcular →</button><button class="secondary-button" type="button" id="reset-method">Restablecer ejemplo</button></div>`;
    form.querySelector('#reset-method').onclick = () => select(selected);
    output.innerHTML = '<div class="empty-results"><span class="placeholder-icon">∑</span><h3>Explora el procedimiento</h3><p>Los valores de ejemplo están listos. Pulsa Calcular para obtener resultados y pasos reales.</p></div>';
    if (navigate) location.hash = 'metodos';
  }
  document.querySelectorAll('[data-method]').forEach(b => b.addEventListener('click', () => select(b.dataset.method, true)));
  form.addEventListener('input', () => { output.innerHTML = '<p class="hint">Entradas modificadas. Pulsa Calcular para actualizar los resultados.</p>'; });
  form.addEventListener('submit', event => {
    event.preventDefault(); output.innerHTML = '';
    try {
      const values = new FormData(form), num = key => Number(values.get(key));
      const i = names.indexOf(selected); let result, headers, visuals = '', summary = [], warnings = [], explanation = '';
      if (i < 3) {
        const compiled = expression(values.get('f')), f = x => compiled({ x });
        const derivative = i === 1 ? expression(values.get('df')) : null;
        result = i === 0 ? bisection(f, num('a'), num('b'), num('tol'), num('max')) : i === 1 ? newton(f, x => derivative({ x }), num('x0'), num('tol'), num('max')) : secant(f, num('a'), num('b'), num('tol'), num('max'));
        headers = rootHeaders[selected];
        summary = [['Aproximación', result.value], ['Residuo |f(x)|', result.residual], [i === 0 ? 'Cota del intervalo*' : 'Último |Δx|', result.error]];
        warnings.push(result.converged ? 'Se alcanzó el criterio de parada.' : 'No se alcanzó la tolerancia. La aproximación no se declara convergente.');
        if (i === 0) warnings.push('* La cota presupone continuidad y una raíz dentro del intervalo.');
        const xs = result.rows.flatMap(r => i === 0 ? [r[1], r[2]] : i === 1 ? [r[1], r[4]] : [r[1], r[2], r[3]]);
        xs.push(result.value); let a = Math.min(...xs), b = Math.max(...xs); const pad = (b - a || 1) * 0.15; a -= pad; b += pad;
        const series = [{ name: 'f(x)', points: sample(f, a, b) }, { name: 'y = 0', points: [{ x: a, y: 0 }, { x: b, y: 0 }], dashed: true }, { name: 'Aproximación', points: [{ x: result.value, y: f(result.value) }], dots: true }];
        if (i === 1 && result.rows.length) { const r = result.rows[0]; series.push({ name: 'Primera tangente', points: sample(x => r[2] + r[3] * (x - r[1]), a, b), dashed: true }); }
        visuals = chart(series, { title: 'Función y aproximación', yLabel: 'f(x)' }) + chart([{ name: i === 0 ? 'Semiancho' : '|Δx|', points: result.rows.map(r => ({ x: r[0], y: r.at(-1) })) }], { title: 'Evolución del criterio de parada', xLabel: 'Iteración', yLabel: 'Magnitud' });
      } else if (i < 6) {
        const data = mappedPoints(parseCSV('x,y\n' + values.get('points')), 0, 1).data, target = num('target');
        const model = [lagrange, spline, leastSquares][i - 3](data);
        result = { value: model.evaluate(target), rows: model.rows };
        if (i === 3) { const basis = model.basis(target); result.rows = data.map((p, j) => [j, p.x, p.y, basis[j], p.y * basis[j]]); }
        headers = i === 3 ? ['i', 'xᵢ', 'yᵢ', 'Lᵢ(x)', 'yᵢ·Lᵢ(x)'] : i === 4 ? ['Inicio', 'Fin', 'a', 'b', 'c', 'd'] : ['x', 'y observado', 'y ajustado', 'Residuo'];
        summary = [['Evaluación en x', target], ['Valor aproximado', result.value]];
        if (i === 5) { summary.push(['RMSE de ajuste', model.rmse]); explanation = `Recta: y = ${fmt(model.intercept)} + (${fmt(model.slope)})·x. R² = ${fmt(model.r2)}.`; }
        if (target < data[0].x || target > data.at(-1).x) warnings.push('Evaluación fuera del intervalo: es extrapolación y puede ser poco fiable.');
        if (i === 3 && data.length > 12) warnings.push('Polinomio de grado alto: revisa oscilaciones y sensibilidad al redondeo.');
        visuals = chart([{ name: selected, points: sample(model.evaluate, Math.min(data[0].x, target), Math.max(data.at(-1).x, target)) }, { name: 'Datos', points: data, dots: true }, { name: 'Evaluación', points: [{ x: target, y: result.value }], dots: true }], { title: 'Aproximación de datos' });
        if (i === 5) visuals += chart([{ name: 'Residuo observado − ajustado', points: model.rows.map(r => ({ x: r[0], y: r[3] })), dots: true }], { title: 'Residuos del ajuste', yLabel: 'Residuo' });
      } else if (i < 8) {
        const compiled = expression(values.get('f')), f = x => compiled({ x });
        result = integrate(f, num('a'), num('b'), num('n'), i === 6 ? 'trapezoid' : 'simpson');
        headers = i === 6 ? ['Tramo', 'aᵢ', 'bᵢ', 'f(aᵢ)', 'f(bᵢ)', 'Contribución', 'Acumulado'] : ['Panel', 'aᵢ', 'bᵢ', 'f(aᵢ)', 'f(mᵢ)', 'f(bᵢ)', 'Contribución', 'Acumulado'];
        summary = [['Integral aproximada', result.value], ['Paso h', result.h], ['Subintervalos', num('n')]];
        const overlays = [];
        if (num('n') <= 200) for (let j = 0; j < result.samples.length - 1; j += i === 6 ? 1 : 2) {
          const p = result.samples[j], q = result.samples[j + (i === 6 ? 1 : 2)];
          const curve = i === 6 ? [p, q] : sample(lagrange(result.samples.slice(j, j + 3)).evaluate, p.x, q.x, 12);
          overlays.push([{ x: p.x, y: 0 }, ...curve, { x: q.x, y: 0 }]);
        }
        else warnings.push('Para más de 200 subintervalos se omite el sombreado de paneles; los cálculos y la tabla son completos.');
        visuals = chart([{ name: 'f(x)', points: sample(f, num('a'), num('b')) }, { name: 'Nodos', points: result.samples, dots: true }], { title: 'Función y paneles de integración', yLabel: 'f(x)', area: true, overlays });
      } else {
        const compiled = expression(values.get('f'), ['t', 'y']);
        result = solveODE((t, y) => compiled({ t, y }), num('t0'), num('y0'), num('end'), num('h'), i === 8 ? 'euler' : 'rk4');
        headers = i === 8 ? ['Paso', 'tᵢ', 'h efectivo', 'yᵢ', 'k₁', 'tᵢ₊₁', 'yᵢ₊₁'] : ['Paso', 'tᵢ', 'h efectivo', 'yᵢ', 'k₁', 'k₂', 'k₃', 'k₄', 'tᵢ₊₁', 'yᵢ₊₁'];
        summary = [['Valor final', result.value], ['Tiempo final', num('end')], ['Pasos', result.rows.length]];
        warnings.push('No se especificó una solución de referencia: no se calcula error exacto.');
        visuals = chart([{ name: selected, points: result.samples }], { title: 'Trayectoria calculada', xLabel: 't', yLabel: 'y(t)' });
      }
      output.innerHTML = stats(summary) + warnings.map(w => message(w)).join('') + (explanation ? `<p class="formula">${esc(explanation)}</p>` : '') + visuals + '<div class="panel-head"><h3>Procedimiento y cálculos intermedios</h3><button class="secondary-button" id="export-manual">Descargar CSV</button></div>' + table(headers, result.rows);
      output.querySelector('#export-manual').onclick = () => download('numerilab-procedimiento.csv', headers, result.rows);
    } catch (error) { output.innerHTML = message(error.message, true); }
  });
  select(selected);
}
