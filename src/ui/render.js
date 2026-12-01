import { toCSV } from '../data/file-reader.js';
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmt = value => typeof value === 'number' ? (Number.isFinite(value) ? (value === 0 ? '0' : Math.abs(value) < 1e-4 || Math.abs(value) >= 1e7 ? value.toExponential(6) : Number(value.toPrecision(8)).toString()) : '—') : value ?? '—';
export function table(headers, rows, limit = 300) {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Tabla de resultados desplazable"><table class="data-table"><thead><tr>${headers.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, limit).map(row => `<tr>${row.map(v => `<td>${esc(fmt(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length > limit ? `<p class="hint">Se muestran ${limit} de ${rows.length} filas.</p>` : ''}`;
}
export function download(name, headers, rows) {
  const url = URL.createObjectURL(new Blob([toCSV(headers, rows)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const colors = ['#790e2b', '#b38a33', '#227b83', '#65769e', '#6d934c'];
export function chart(series, { title = 'Resultados calculados', xLabel = 'x', yLabel = 'y', area = false, overlays = [] } = {}) {
  const valid = series.flatMap(s => s.points).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (!valid.length) return '<p class="notice">No hay puntos finitos para dibujar.</p>';
  let xmin = Infinity, xmax = -Infinity, ymin = area ? 0 : Infinity, ymax = area ? 0 : -Infinity;
  valid.forEach(p => { xmin = Math.min(xmin, p.x); xmax = Math.max(xmax, p.x); ymin = Math.min(ymin, p.y); ymax = Math.max(ymax, p.y); });
  if (xmin === xmax) { xmin -= 1; xmax += 1; }
  const pad = (ymax - ymin || 1) * 0.08; ymin -= pad; ymax += pad;
  const sx = x => 76 + (x - xmin) / (xmax - xmin) * 630, sy = y => 285 - (y - ymin) / (ymax - ymin) * 245;
  const coord = p => `${sx(p.x).toFixed(2)},${sy(p.y).toFixed(2)}`;
  const ticks = Array.from({ length: 5 }, (_, i) => i / 4);
  const grid = ticks.map(v => {
    const x = xmin + v * (xmax - xmin), y = ymin + v * (ymax - ymin);
    return `<path d="M76 ${sy(y)}H706" stroke="#e7e9ef"/><text x="66" y="${sy(y) + 4}" text-anchor="end">${esc(Number(y.toPrecision(4)))}</text><text x="${sx(x)}" y="308" text-anchor="middle">${esc(Number(x.toPrecision(4)))}</text>`;
  }).join('');
  const paths = series.map((s, i) => {
    const color = colors[i % colors.length];
    const stride = Math.max(1, Math.ceil(s.points.length / 1000));
    const pts = s.points.filter((_, j) => j % stride === 0 || j === s.points.length - 1);
    let d = '', connected = false;
    pts.forEach(p => { if (!Number.isFinite(p.y)) { connected = false; return; } d += `${connected ? 'L' : 'M'}${coord(p)} `; connected = true; });
    const circles = pts.filter(p => Number.isFinite(p.y)).filter((_, j) => s.dots || j % Math.max(1, Math.ceil(pts.length / 30)) === 0).map(p => `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="${s.dots ? 3.5 : 2}" fill="${color}"><title>${esc(s.name)}: ${esc(fmt(p.x))}, ${esc(fmt(p.y))}</title></circle>`).join('');
    return `${s.dots ? '' : `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.3" ${s.dashed ? 'stroke-dasharray="6 4"' : ''}/>`}${circles}`;
  }).join('');
  const fill = overlays.map(pts => `<polygon points="${pts.filter(p => Number.isFinite(p.y)).map(coord).join(' ')}" fill="#b38a3325" stroke="#b38a3370" stroke-width="0.8"/>`).join('');
  return `<figure class="plot"><figcaption>${esc(title)}</figcaption><svg viewBox="0 0 750 350" role="img" aria-label="${esc(title)}"><title>${esc(title)}. Eje horizontal: ${esc(xLabel)}. Eje vertical: ${esc(yLabel)}.</title>${grid}<path d="M76 35V285H706" fill="none" stroke="#aab3be"/>${fill}${paths}<text x="395" y="340" text-anchor="middle">${esc(xLabel)}</text><text x="16" y="160" text-anchor="middle" transform="rotate(-90 16 160)">${esc(yLabel)}</text></svg><div class="legend">${series.map((s, i) => `<span><i class="swatch" style="background:${colors[i % colors.length]}"></i>${esc(s.name)}</span>`).join('')}</div></figure>`;
}
export function field(name, label, value, type = 'number', extra = '') {
  return `<label>${esc(label)}<input name="${esc(name)}" type="${type}" value="${esc(value)}" ${type === 'number' ? 'step="any"' : ''} required ${extra}></label>`;
}
export function message(text, error = false) { return `<div class="notice ${error ? 'error' : ''}" role="${error ? 'alert' : 'status'}">${esc(text)}</div>`; }
export function stats(items) { return `<div class="metrics-grid">${items.map(([label, value]) => `<div><small>${esc(label)}</small><strong>${esc(fmt(value))}</strong></div>`).join('')}</div>`; }
