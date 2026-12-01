import { numericCell, points } from './validation.js';

export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const first = text.split('\n')[0];
  const counts = [',', ';', '\t'].map(delimiter => {
    let quoted = false, n = 0;
    for (const c of first) { if (c === '"') quoted = !quoted; if (!quoted && c === delimiter) n++; }
    return { delimiter, n };
  });
  const delimiter = counts.sort((a, b) => b.n - a.n)[0].delimiter;
  const rows = []; let row = [], cell = '', quoted = false, closed = false;
  const pushCell = () => { row.push(cell); cell = ''; closed = false; };
  const pushRow = () => { pushCell(); if (row.some(c => c.trim())) rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else cell += c;
    } else if (c === delimiter) pushCell();
    else if (c === '\n') pushRow();
    else if (c === '"' && !cell && !closed) quoted = true;
    else {
      if (c === '"' || (closed && c.trim())) throw new Error('CSV no válido: comillas mal cerradas.');
      if (!closed) cell += c;
    }
  }
  if (quoted) throw new Error('CSV no válido: falta cerrar comillas.');
  pushRow();
  return tableFromRows(rows);
}
export function tableFromRows(rows) {
  if (rows.length < 3 || rows.length > 2001) throw new Error('El archivo debe tener cabecera y entre 2 y 2000 filas de datos.');
  const headers = rows[0].map(v => String(v ?? '').trim());
  if (headers.length < 2 || headers.length > 100 || headers.some(h => !h) || new Set(headers).size !== headers.length) throw new Error('Usa de 2 a 100 columnas, con encabezados únicos y no vacíos.');
  const body = rows.slice(1).map((row, i) => {
    if (row.length > headers.length) throw new Error(`La fila ${i + 2} tiene más columnas que la cabecera.`);
    return headers.map((_, j) => row[j] ?? '');
  });
  return { headers, rows: body };
}
export async function readFile(file, xlsx = globalThis.XLSX) {
  if (file.size > 5 * 1024 * 1024) throw new Error('El archivo supera el límite de 5 MB.');
  if (/\.csv$/i.test(file.name)) return { sheets: [{ name: 'CSV', table: parseCSV(await file.text()) }] };
  if (!/\.xlsx$/i.test(file.name)) throw new Error('Selecciona un archivo .csv o .xlsx.');
  if (!xlsx) throw new Error('No se pudo cargar el lector Excel. Recarga la página.');
  let workbook;
  try { workbook = xlsx.read(await file.arrayBuffer(), { type: 'array', cellDates: false, sheetRows: 2002 }); }
  catch { throw new Error('No se pudo leer el Excel. Revisa que sea un XLSX válido y sin contraseña.'); }
  const sheets = workbook.SheetNames.map(name => ({ name, load() {
    const sheet = workbook.Sheets[name];
    if (!sheet['!ref']) throw new Error('La hoja está vacía.');
    const range = xlsx.utils.decode_range(sheet['!fullref'] || sheet['!ref']);
    if (range.e.c >= 100 || range.e.r >= 2001) throw new Error('La hoja supera 2000 filas de datos o 100 columnas.');
    return tableFromRows(xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '', blankrows: false, raw: true }));
  } }));
  if (!sheets.length) throw new Error('El libro no contiene hojas.');
  return { sheets };
}
export function mappedPoints(table, x, y) {
  if (x === y) throw new Error('Selecciona columnas distintas para x e y.');
  const input = table.rows.map((r, i) => ({ x: numericCell(r[x], `Fila ${i + 2}, ${table.headers[x]}`), y: numericCell(r[y], `Fila ${i + 2}, ${table.headers[y]}`) }));
  const sorted = input.some((p, i) => i && p.x < input[i - 1].x);
  return { data: points(input), sorted };
}
export function toCSV(headers, rows) {
  const escape = value => {
    let s = String(value ?? '');
    if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replaceAll('"', '""')}"`;
  };
  return '\uFEFF' + [headers, ...rows].map(r => r.map(escape).join(',')).join('\r\n');
}
