// El generador de QR del ejemplo, comprobado por su estructura (sin dependencias): tamaño por versión, localizadores,
// temporización, módulo oscuro, información de formato (BCH, nivel M) e información de versión desde la 7.
// Que se lee de verdad se comprueba a mano con un decodificador independiente: herramientas/leer-qr.cjs (README).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'ejemplo', 'porfolio.html'), 'utf8');
const bloque = html.slice(html.indexOf('// QR:inicio'), html.indexOf('// QR:fin'));
const qrMatriz = new Function(`${bloque}\nreturn qrMatriz;`)();

// Textos que recorren las diez versiones (capacidad en bytes con corrección M: 14, 26, 42, 62, 84, 106, 122, 152, 180, 213)
const CAP = [14, 26, 42, 62, 84, 106, 122, 152, 180, 213];
const textoDe = (bytes) => 'https://x.io/' + 'abcdefghij'.repeat(30).slice(0, bytes - 13);
const casos = CAP.flatMap((c, i) => [[i + 1, textoDe(Math.max(14, c))], ...(i < 9 ? [[i + 2, textoDe(c + 1)]] : [])]);

// Resto de dividir por el polinomio generador (0 = código BCH válido)
const bch = (valor, poly, grado) => { let r = valor; while (r && 31 - Math.clz32(r) >= grado) r ^= poly << (31 - Math.clz32(r) - grado); return r; };

function formatoLeido(m) {
  const n = m.length, b = [];
  for (let i = 0; i <= 5; i++) b[i] = m[i][8];
  b[6] = m[7][8]; b[7] = m[8][8]; b[8] = m[8][7];
  for (let i = 9; i < 15; i++) b[i] = m[8][14 - i];
  const otro = [];
  for (let i = 0; i < 8; i++) otro[i] = m[8][n - 1 - i];
  for (let i = 8; i < 15; i++) otro[i] = m[n - 15 + i][8];
  const num = (bits) => bits.reduce((acc, bit, i) => acc | ((bit ? 1 : 0) << i), 0);
  return [num(b), num(otro)];
}

for (const [version, texto] of casos) {
  test(`QR versión ${version} (${new TextEncoder().encode(texto).length} bytes)`, () => {
    const m = qrMatriz(texto), n = m.length;
    assert.equal(n, 17 + 4 * version, 'tamaño de la versión');
    assert.ok(m.every((fila) => fila.length === n));
    // Localizadores en tres esquinas, con su separador blanco
    for (const [x0, y0] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
        const x = x0 + dx, y = y0 + dy;
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const d = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        assert.equal(m[y][x], d !== 2 && d !== 4, `localizador en (${x}, ${y})`);
      }
    }
    // Temporización
    for (let i = 8; i < n - 8; i++) { assert.equal(m[6][i], i % 2 === 0); assert.equal(m[i][6], i % 2 === 0); }
    assert.equal(m[n - 8][8], true, 'módulo oscuro');
    // Formato: las dos copias iguales, BCH correcto y nivel M (00)
    const [f1, f2] = formatoLeido(m);
    assert.equal(f1, f2, 'las dos copias del formato coinciden');
    const f = f1 ^ 0x5412;
    assert.equal(bch(f, 0x537, 10), 0, 'BCH del formato');
    assert.equal(f >>> 13, 0, 'nivel de corrección M');
    // Versión (desde la 7): las dos copias iguales y BCH correcto
    if (version >= 7) {
      let a = 0, b = 0;
      for (let i = 0; i < 18; i++) { const x = n - 11 + (i % 3), y = Math.floor(i / 3); a |= (m[y][x] ? 1 : 0) << i; b |= (m[x][y] ? 1 : 0) << i; }
      assert.equal(a, b); assert.equal(a >>> 12, version); assert.equal(bch(a, 0x1F25, 12), 0, 'BCH de la versión');
    }
  });
}

test('un texto que no cabe avisa en lugar de dar un QR roto', () => {
  assert.throws(() => qrMatriz('x'.repeat(214)));
  assert.doesNotThrow(() => qrMatriz('é'.repeat(106))); // 212 bytes en UTF-8
});
