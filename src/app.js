import { initManual, names } from './ui/manual.js';
import { initFiles } from './ui/files.js';
import { initSimulator } from './ui/simulator.js';
import { cooling } from './simulation/cooling.js';
import { chart, esc } from './ui/render.js';
const views = ['inicio', 'metodos', 'archivos', 'simulador'];
function navigate() {
  const name = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'inicio';
  views.forEach(view => {
    const el = document.querySelector(`#view-${view}`); el.hidden = name !== view; el.classList.toggle('is-visible', name === view);
  });
  document.querySelectorAll('.nav-item').forEach(button => {
    const active = button.dataset.view === name; button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
}
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => { location.hash = button.dataset.view; }));
window.addEventListener('hashchange', () => { navigate(); document.querySelector(`#view-${views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'inicio'} h1`).focus({ preventScroll: true }); window.scrollTo(0, 0); });
document.querySelectorAll('.view h1').forEach(el => el.tabIndex = -1);
const methods = names.map(name => `<button class="method-button" data-method="${esc(name)}">${esc(name)}</button>`).join('');
document.querySelector('#home-methods').innerHTML = methods; document.querySelector('#detail-methods').innerHTML = methods;
initManual(); const files = initFiles(); initSimulator(files);
const preview = cooling({ initial: 90, ambient: 20, k: 0.08, end: 50, h: 2 });
document.querySelector('#home-thermal').innerHTML = chart([{ name: 'Euler', points: preview.euler.samples }, { name: 'RK4', points: preview.rk4.samples }], { title: 'Ejemplo calculado · k=0.08 s⁻¹, h=2 s', xLabel: 'Tiempo (s)', yLabel: 'T (°C)' });
navigate();
