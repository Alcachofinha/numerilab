import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile as readLocalFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parseCSV, readFile, mappedPoints, toCSV } from '../src/data/file-reader.js';
test('CSV: BOM, CRLF, campos citados, comillas escapadas y saltos internos', () => {
  const result = parseCSV('\uFEFFx,y,nota\r\n0,1,"hola, mundo"\r\n1,2,"dice ""sí""\notra línea"\r\n');
  assert.equal(result.rows[0][2], 'hola, mundo'); assert.equal(result.rows[1][2], 'dice "sí"\notra línea');
});
test('CSV: punto y coma, coma decimal, tabulación y ordenación', () => {
  const result = mappedPoints(parseCSV('tiempo;temperatura\n1,5;20,5\n0;30'), 0, 1);
  assert.equal(result.sorted, true); assert.deepEqual(result.data, [{ x: 0, y: 30 }, { x: 1.5, y: 20.5 }]);
  assert.equal(parseCSV('x\ty\n0\t1\n1\t2').headers.length, 2);
});
test('CSV: rechaza encabezados repetidos, columnas extra, vacíos, duplicados y números no válidos', () => {
  for (const csv of ['x,x\n0,1\n1,2', 'x,y\n0,1,2\n1,2', 'x,y\n0,"1\n1,2']) assert.throws(() => parseCSV(csv));
  for (const csv of ['x,y\n0,\n1,2', 'x,y\n0,1\n0,2', 'x,y\n0,abc\n1,2', 'x,y\n0,0xff\n1,2']) assert.throws(() => mappedPoints(parseCSV(csv), 0, 1));
});
test('Exportación conserva precisión y neutraliza fórmulas de texto', () => {
  const csv = toCSV(['x', 'nombre'], [[-1.234567891234, '=SUM(A1)'], [2, 'a"b']]);
  assert.ok(csv.includes('-1.234567891234')); assert.ok(csv.includes("'=SUM(A1)")); assert.ok(csv.includes('a""b'));
});
test('XLSX real: varias hojas, selección, celdas vacías, límites y archivos dañados', async () => {
  const context = vm.createContext({ console }); vm.runInContext(await readLocalFile(new URL('../vendor/xlsx.full.min.js', import.meta.url), 'utf8'), context);
  const xlsx = context.XLSX, workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([['t', 'T'], [0, 90], [1, 80]]), 'Temperaturas');
  xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([['x', 'y'], [0, null], [1, 2]]), 'Vacíos');
  const buffer = xlsx.write(workbook, { type: 'array', bookType: 'xlsx' });
  const file = { name: 'datos.xlsx', size: buffer.byteLength, arrayBuffer: async () => buffer };
  const loaded = await readFile(file, xlsx);
  assert.equal(loaded.sheets.length, 2); assert.equal(loaded.sheets[0].load().rows[0][1], 90);
  assert.throws(() => mappedPoints(loaded.sheets[1].load(), 0, 1));
  await assert.rejects(() => readFile({ ...file, size: 6e6 }, xlsx));
  await assert.rejects(() => readFile({ ...file, name: 'datos.exe' }, xlsx));
  await assert.rejects(() => readFile({ ...file, arrayBuffer: async () => new Uint8Array([0, 1, 2, 3]).buffer }, { read() { throw new Error('bad'); } }));
});
