import { readFile, mappedPoints } from '../data/file-reader.js';
import { compareData, compareODE } from '../analysis/comparison.js';
import { expression } from '../expression.js';
import { table, chart, message, esc, download } from './render.js';
export const exampleData = { headers: ['x', 'y'], rows: [[0, 1], [0.5, 1.25], [1, 2], [1.5, 3.25], [2, 5], [2.5, 7.25], [3, 10], [3.5, 13.25], [4, 17]] };
export const thermalData = { headers: ['tiempo_s', 'temperatura_C'], rows: Array.from({ length: 11 }, (_, i) => [i * 5, 20 + 70 * Math.exp(-0.08 * i * 5)]) };
export function initFiles() {
  const $ = s => document.querySelector(s), output = $('#comparison-output'), form = $('#comparison-form');
  let book = null, current = null, loadId = 0;
  function clearResult() { output.innerHTML = '<p class="hint">Ejecuta la comparación con la configuración actual.</p>'; }
  function getData() {
    if (!current) throw new Error('Carga primero un archivo o selecciona un ejemplo en CSV / Excel.');
    return mappedPoints(current, Number($('#column-x').value), Number($('#column-y').value));
  }
  function refresh() {
    document.dispatchEvent(new Event('numerilab:data-changed'));
    clearResult(); $('#compare-button').disabled = true;
    try {
      const { data, sorted } = getData(), validation = $('#holdout').checked;
      const trainCount = data.length - (validation ? data.filter((_, i) => i > 0 && i < data.length - 1 && i % 3 === 1).length : 0);
      const lagrange = form.querySelector('[value="Lagrange"]');
      lagrange.disabled = trainCount > 30;
      if (lagrange.disabled) lagrange.checked = false;
      $('#lagrange-limit').textContent = lagrange.disabled ? `Lagrange no es compatible: ${trainCount} nodos de construcción superan el límite de 30.` : `Lagrange disponible: ${trainCount} nodos de construcción (máximo 30).`;
      $('#data-summary').innerHTML = message(`${data.length} pares numéricos válidos.${sorted ? ' Se ordenaron por x para el análisis.' : ' Orden creciente de x.'}`);
      $('#compare-button').disabled = false;
    } catch (error) { $('#data-summary').innerHTML = message(error.message, true); }
  }
  function selectSheet() {
    current = null; clearResult(); $('#compare-button').disabled = true; $('#file-preview').innerHTML = '';
    try {
      const sheet = book.sheets[Number($('#sheet-select').value)];
      current = sheet.table || sheet.load();
      const options = current.headers.map((name, i) => `<option value="${i}">${esc(name)}</option>`).join('');
      $('#column-x').innerHTML = options; $('#column-y').innerHTML = options; $('#column-y').value = '1';
      $('#file-preview').innerHTML = table(current.headers, current.rows.slice(0, 8));
      const firstY = Number(current.rows[0][1]); if (Number.isFinite(firstY)) form.elements.y0.value = firstY;
      refresh();
    } catch (error) { $('#data-summary').innerHTML = message(error.message, true); }
  }
  function setBook(next, name, navigate = true) {
    book = next; $('#mapping').hidden = false; $('#file-error').innerHTML = '';
    document.querySelectorAll('.file-status').forEach(el => { el.textContent = name; });
    $('#sheet-select').innerHTML = book.sheets.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join('');
    selectSheet(); if (navigate) location.hash = 'archivos';
  }
  async function load(file) {
    if (!file) return;
    const request = ++loadId; current = null; book = null;
    document.dispatchEvent(new Event('numerilab:data-changed'));
    $('#mapping').hidden = true; $('#compare-button').disabled = true; clearResult();
    $('#file-error').innerHTML = message('Leyendo archivo…'); location.hash = 'archivos';
    document.querySelectorAll('.file-status').forEach(el => { el.textContent = `Leyendo ${file.name}…`; });
    try { const next = await readFile(file); if (request === loadId) setBook(next, file.name); }
    catch (error) { if (request === loadId) { $('#file-error').innerHTML = message(error.message, true); document.querySelectorAll('.file-status').forEach(el => { el.textContent = 'No hay un archivo válido cargado.'; }); } }
  }
  function useExample(thermal = false, navigate = true) {
    loadId++; setBook({ sheets: [{ name: 'Ejemplo', table: thermal ? thermalData : exampleData }] }, thermal ? 'Ejemplo térmico sintético · T(t)=20+70·exp(−0.08t), sin ruido' : 'Ejemplo de datos · y=1+x²', navigate);
  }
  document.querySelectorAll('[data-file-zone]').forEach(zone => {
    const input = zone.querySelector('input');
    input.onchange = () => { load(input.files[0]); input.value = ''; };
    zone.ondragover = ev => { ev.preventDefault(); zone.classList.add('is-dragover'); };
    zone.ondragleave = () => zone.classList.remove('is-dragover');
    zone.ondrop = ev => { ev.preventDefault(); zone.classList.remove('is-dragover'); load(ev.dataTransfer.files[0]); };
    zone.onkeydown = ev => { if (ev.target === zone && ['Enter', ' '].includes(ev.key)) { ev.preventDefault(); input.click(); } };
  });
  $('#example-data').onclick = () => useExample(); $('#example-thermal').onclick = () => useExample(true);
  $('#sheet-select').onchange = selectSheet;
  $('#column-x').onchange = refresh; $('#column-y').onchange = refresh;
  $('#holdout').onchange = () => { if (current) refresh(); };
  $('#comparison-group').onchange = () => {
    const ode = $('#comparison-group').value === 'ode';
    $('#data-options').hidden = ode; $('#ode-options').hidden = !ode;
    $('#ode-options').querySelectorAll('input').forEach(el => { el.disabled = !ode; el.required = ode && el.type !== 'checkbox'; });
    clearResult();
  };
  $('#comparison-group').onchange();
  form.addEventListener('input', clearResult);
  form.onsubmit = event => {
    event.preventDefault(); output.innerHTML = '';
    try {
      const { data } = getData(); let results, intro, curveSeries, headers, rows;
      const ode = $('#comparison-group').value === 'ode';
      if (!ode) {
        const names = [...form.querySelectorAll('[name="data-method"]:checked:not(:disabled)')].map(el => el.value);
        const comparison = compareData(data, names, $('#holdout').checked); results = comparison.results;
        intro = comparison.validation ? `${comparison.training.length} puntos de construcción y ${comparison.held.length} de validación. MAE y RMSE se calculan únicamente sobre los puntos reservados. La partición es determinista, no una prueba exhaustiva de generalización.` : 'Sin reserva: MAE y RMSE son residuos sobre los mismos datos usados para construir el modelo. El residuo nulo de un interpolador no demuestra precisión en datos nuevos.';
        curveSeries = [...results.map(r => ({ name: r.name, points: r.curve })), { name: 'Construcción', points: comparison.training, dots: true }, ...(comparison.validation ? [{ name: 'Validación', points: comparison.held, dots: true }] : [])];
        headers = ['Método', 'MAE', 'RMSE', 'Máx. |residuo|', 'Tiempo (ms)', 'Costo de construcción'];
        rows = results.map(r => [r.name, r.mae, r.rmse, r.max, r.elapsed, r.name === 'Lagrange' ? 'O(n²)' : 'O(n)']);
      } else {
        const compiled = expression(form.elements.model.value, ['t', 'y']), f = (t, y) => compiled({ t, y });
        const names = [...form.querySelectorAll('[name="ode-method"]:checked')].map(el => el.value), h = Number(form.elements.h.value), y0 = Number(form.elements.y0.value);
        results = compareODE(data, f, y0, h, names);
        const finer = compareODE(data, f, y0, h / 2, names);
        intro = 'Errores frente a mediciones, que pueden contener ruido o discrepar del modelo. No son errores frente a una solución exacta. Reducir h no elimina el error del modelo. La condición inicial se aplica al primer tiempo del archivo.';
        curveSeries = [...results.map(r => ({ name: r.name, points: r.curve })), { name: 'Mediciones', points: data, dots: true }];
        headers = ['Método', 'MAE (h)', 'RMSE (h)', 'RMSE (h/2)', 'Tiempo h (ms)', 'Pasos h', 'Orden global*', 'Costo'];
        rows = results.map((r, i) => [r.name, r.mae, r.rmse, finer[i].rmse, r.elapsed, r.steps, r.name === 'Euler' ? 'O(h)' : 'O(h⁴)', 'O(N) pasos']);
      }
      output.innerHTML = message(intro) + chart(curveSeries, { title: ode ? 'Soluciones EDO y mediciones' : 'Comparación de aproximaciones', xLabel: current.headers[Number($('#column-x').value)], yLabel: current.headers[Number($('#column-y').value)] }) + '<h3>Métricas del grupo seleccionado</h3>' + table(headers, rows) + '<p class="hint">Tiempo: una ejecución de construcción y evaluación, sin dibujar gráficos; varía con el navegador. Las microdiferencias no establecen superioridad. El costo excluye la ordenación común O(n log n). *Orden global bajo condiciones de regularidad y estabilidad; no es complejidad computacional.</p>' + '<button class="secondary-button" id="export-comparison">Descargar métricas CSV</button>' + chart(results.map(r => ({ name: r.name, points: r.residuals.map(row => ({ x: row[0], y: row[3] })), dots: true })), { title: 'Residuos: referencia − aproximación', yLabel: 'Residuo' }) + '<h3>Valores de comprobación</h3>' + table(['Método', 'x / t', 'Referencia', 'Aproximación', 'Residuo'], results.flatMap(r => r.residuals.map(row => [r.name, ...row])));
      $('#export-comparison').onclick = () => download('numerilab-comparacion.csv', headers, rows);
    } catch (error) { output.innerHTML = message(error.message, true); }
  };
  return { getData, useExample };
}
