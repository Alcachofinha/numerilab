export function finite(value, name = 'Valor') {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${name}: se necesita un número finito.`);
  return value;
}
export function positive(value, name) {
  finite(value, name);
  if (value <= 0) throw new Error(`${name} debe ser mayor que cero.`);
  return value;
}
export function integer(value, name, max = 10000) {
  positive(value, name);
  if (!Number.isInteger(value) || value > max) throw new Error(`${name}: usa un entero entre 1 y ${max}.`);
  return value;
}
export function interval(a, b) {
  finite(a, 'Inicio'); finite(b, 'Fin');
  if (a >= b) throw new Error('El extremo inicial debe ser menor que el final.');
}
export function points(input, min = 2, max = 2000) {
  if (!Array.isArray(input) || input.length < min || input.length > max) throw new Error(`Se requieren entre ${min} y ${max} puntos.`);
  const data = input.map(p => ({ x: finite(p.x, 'x'), y: finite(p.y, 'y') })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < data.length; i++) {
    if (data[i].x === data[i - 1].x) throw new Error(`La coordenada x = ${data[i].x} está repetida.`);
  }
  return data;
}
export function numericCell(value, label) {
  if (typeof value === 'number') return finite(value, label);
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label}: celda vacía o no numérica.`);
  const normalized = value.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) throw new Error(`${label}: «${value}» no es un número.`);
  return finite(Number(normalized), label);
}
