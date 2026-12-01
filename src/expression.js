import { finite } from './data/validation.js';

// Restricted recursive-descent parser. Expressions never execute JavaScript.
const functions = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, ln: Math.log, sqrt: Math.sqrt, abs: Math.abs };
export function expression(source, variables = ['x']) {
  if (typeof source !== 'string' || !source.trim() || source.length > 500) throw new Error('Escribe una expresión de entre 1 y 500 caracteres.');
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[a-zA-Z_]+|\*\*|[^\s]/g) || [];
  let pos = 0;
  const peek = () => tokens[pos];
  const take = () => tokens[pos++];
  const node = (op, a, b) => scope => {
    const x = a(scope), y = b(scope);
    return op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x ** y;
  };
  function atom() {
    const token = take();
    if (token === '(') {
      const result = sum();
      if (take() !== ')') throw new Error('Falta cerrar un paréntesis.');
      return result;
    }
    if (token && /^(?:\d|\.)/.test(token) && Number.isFinite(Number(token))) return () => Number(token);
    if (token === 'pi' || token === 'e') return () => token === 'pi' ? Math.PI : Math.E;
    if (variables.includes(token)) return scope => finite(scope[token], token);
    if (Object.hasOwn(functions, token)) {
      if (take() !== '(') throw new Error(`Usa ${token}(expresión).`);
      const a = sum();
      if (take() !== ')') throw new Error('Falta cerrar un paréntesis.');
      return scope => functions[token](a(scope));
    }
    throw new Error(`Símbolo no permitido: ${token ?? 'fin de expresión'}.`);
  }
  function power() {
    const a = atom();
    if (peek() === '^' || peek() === '**') { take(); return node('^', a, unary()); }
    return a;
  }
  function unary() {
    if (peek() === '+' || peek() === '-') { const op = take(), a = unary(); return scope => (op === '-' ? -1 : 1) * a(scope); }
    return power();
  }
  function product() { let a = unary(); while (peek() === '*' || peek() === '/') { const op = take(); a = node(op, a, unary()); } return a; }
  function sum() { let a = product(); while (peek() === '+' || peek() === '-') { const op = take(); a = node(op, a, product()); } return a; }
  const parsed = sum();
  if (pos !== tokens.length) throw new Error(`Expresión no válida cerca de «${peek()}». Usa * para multiplicar.`);
  return scope => finite(parsed(scope), 'La función (revisa su dominio)');
}
