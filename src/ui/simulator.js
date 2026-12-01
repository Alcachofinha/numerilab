import { cooling, fitCooling } from '../simulation/cooling.js';
import { lagrange, spline } from '../methods/interpolation.js';
import { sample } from '../analysis/metrics.js';
import { chart, table, stats, message, fmt, download, esc } from './render.js';
export function initSimulator(files) {
  const $ = s => document.querySelector(s), form = $('#simulation-form'), output = $('#simulation-output'), measured = $('#measurement-output');
  const parameters = () => Object.fromEntries(['initial', 'ambient', 'k', 'end', 'h'].map(k => [k, Number(form.elements[k].value)]));
  document.addEventListener('numerilab:data-changed', () => { measured.innerHTML = ''; });
  function run(event) {
    event?.preventDefault();
    try {
      const params = parameters(), result = cooling(params);
      const showEuler = form.elements['show-euler'].checked, showRK4 = form.elements['show-rk4'].checked;
      if (!showEuler && !showRK4) throw new Error('Selecciona al menos un método de solución.');
      const series = [{ name: 'Analítica', points: sample(result.exact, 0, params.end), dashed: true }, ...(showEuler ? [{ name: 'Euler', points: result.euler.samples }] : []), ...(showRK4 ? [{ name: 'RK4', points: result.rk4.samples }] : [])];
      const headers = ['t (s)', 'Analítica (°C)', ...(showEuler ? ['Euler (°C)', 'Error Euler (°C)'] : []), ...(showRK4 ? ['RK4 (°C)', 'Error RK4 (°C)'] : [])];
      const rows = result.euler.samples.map((p, i) => [p.x, result.exact(p.x), ...(showEuler ? [p.y, Math.abs(p.y - result.exact(p.x))] : []), ...(showRK4 ? [result.rk4.samples[i].y, Math.abs(result.rk4.samples[i].y - result.exact(p.x))] : [])]);
      const convergenceHeaders = ['h (s)', ...(showEuler ? ['Error final Euler (°C)', 'Orden observado Euler'] : []), ...(showRK4 ? ['Error final RK4 (°C)', 'Orden observado RK4'] : []), 'Pasos'];
      const order = (error, previous) => error > 1e-12 && previous > 1e-12 ? Math.log2(previous / error) : null;
      const convergenceRows = result.convergence.map((row, i, all) => [row[0], ...(showEuler ? [row[1], i ? order(row[1], all[i - 1][1]) : null] : []), ...(showRK4 ? [row[2], i ? order(row[2], all[i - 1][2]) : null] : []), row[3]]);
      output.innerHTML = `<p class="formula">T(t) = ${esc(fmt(params.ambient))} + (${esc(fmt(params.initial - params.ambient))})·exp(−${esc(fmt(params.k))}·t)</p>` + `<p class="hint">T₀=${esc(fmt(params.initial))} °C · Tₐ=${esc(fmt(params.ambient))} °C · k=${esc(fmt(params.k))} s⁻¹ · h=${esc(fmt(params.h))} s · final=${esc(fmt(params.end))} s</p>` + result.warnings.map(w => message(w)).join('') + stats([['Referencia final (°C)', result.exact(params.end)], ...(showEuler ? [['Error máximo Euler (°C)', result.eulerError.max]] : []), ...(showRK4 ? [['Error máximo RK4 (°C)', result.rk4Error.max]] : [])]) + chart(series, { title: 'Temperatura calculada en el tiempo', xLabel: 'Tiempo (s)', yLabel: 'Temperatura (°C)' }) + '<h3>Convergencia al reducir el paso</h3>' + table(convergenceHeaders, convergenceRows) + '<p class="hint">Error absoluto en el tiempo final frente a la solución analítica. Orden observado = log₂(error(h) / error(h/2)); se omite cerca del límite de redondeo. Órdenes teóricos: Euler 1 y RK4 4 en régimen estable y asintótico. Costo: O(N) pasos, con 1 y 4 evaluaciones por paso, respectivamente.</p>' + '<div class="panel-head"><h3>Tabla temporal</h3><button class="secondary-button" id="export-simulation">Descargar CSV</button></div>' + table(headers, rows);
      $('#export-simulation').onclick = () => download('numerilab-simulacion.csv', headers, rows);
    } catch (error) { output.innerHTML = message(error.message, true); }
  }
  form.onsubmit = run;
  form.oninput = () => { output.innerHTML = '<p class="hint">Parámetros modificados. Ejecuta la simulación para actualizar los resultados.</p>'; measured.innerHTML = ''; };
  function measurements() {
    measured.innerHTML = '';
    try {
      const { data } = files.getData(), ambient = Number(form.elements.ambient.value), fit = fitCooling(data, ambient), cubic = spline(data);
      const series = [{ name: 'Ajuste térmico', points: sample(fit.evaluate, data[0].x, data.at(-1).x) }, { name: 'Spline natural', points: sample(cubic.evaluate, data[0].x, data.at(-1).x) }];
      if (data.length <= 30) series.push({ name: 'Lagrange', points: sample(lagrange(data).evaluate, data[0].x, data.at(-1).x) });
      series.push({ name: 'Mediciones', points: data, dots: true });
      measured.innerHTML = message('Ajuste por mínimos cuadrados de ln|T−Tₐ| = a−kt. Se estima T₀=Tₐ±exp(a). Minimiza residuos logarítmicos; RMSE se informa en °C sobre los mismos datos (no validación).') + stats([['k ajustada (s⁻¹)', fit.k], ['T₀ ajustada (°C)', fit.initial], ['RMSE de ajuste (°C)', fit.rmse]]) + (data.length > 30 ? message('Lagrange omitido: más de 30 mediciones.') : '') + chart(series, { title: 'Mediciones, interpolación y modelo térmico', xLabel: 'Tiempo (s)', yLabel: 'Temperatura (°C)' }) + '<button class="secondary-button" id="apply-fit">Usar parámetros ajustados y simular</button>';
      $('#apply-fit').onclick = () => {
        form.elements.initial.value = fit.initial; form.elements.k.value = fit.k;
        form.elements.end.value = data.at(-1).x; run();
      };
    } catch (error) { measured.innerHTML = message(error.message, true); }
  }
  $('#use-measurements').onclick = measurements;
  $('#simulation-example').onclick = () => { files.useExample(true, false); measurements(); };
}
