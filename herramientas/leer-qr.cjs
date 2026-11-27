// Comprobación a mano del generador de QR con un decodificador independiente (jsqr). No es un test: necesita una
// dependencia que el repo no lleva. Se repite cada vez que alguien toca el bloque entre QR:inicio y QR:fin.
//
//   npm install --prefix <carpeta-temporal> jsqr@1.4.0 --ignore-scripts
//   node herramientas/leer-qr.cjs <carpeta-temporal>
//
// Genera códigos de las diez versiones (también con tildes y eñes), los dibuja en una imagen y los lee con jsqr.
const fs = require('fs');
const path = require('path');
if (!process.argv[2]) { console.error('Uso: node herramientas/leer-qr.cjs <carpeta donde está instalado jsqr>'); process.exit(1); }
const jsQR = require(path.join(path.resolve(process.argv[2]), 'node_modules', 'jsqr'));
const html = fs.readFileSync(path.join(__dirname, '..', 'ejemplo', 'porfolio.html'), 'utf8');
const qrMatriz = new Function(`${html.slice(html.indexOf('// QR:inicio'), html.indexOf('// QR:fin'))}\nreturn qrMatriz;`)();

function leer(m) {
  const borde = 4, esc = 6, n = m.length, lado = (n + 2 * borde) * esc, img = new Uint8ClampedArray(lado * lado * 4).fill(255);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) for (let dy = 0; dy < esc; dy++) for (let dx = 0; dx < esc; dx++) {
    const p = (((y + borde) * esc + dy) * lado + (x + borde) * esc + dx) * 4; img[p] = img[p + 1] = img[p + 2] = 0;
  }
  const r = jsQR(img, lado, lado, { inversionAttempts: 'dontInvert' });
  return r ? r.data : null;
}
const casos = ['https://ana.github.io', 'https://www.linkedin.com/in/maría-pérez-núñez-1234', 'https://example.com/'];
for (const largo of [14, 15, 26, 27, 42, 43, 62, 63, 84, 85, 106, 107, 122, 123, 152, 153, 180, 181, 213]) casos.push('https://x.io/' + 'abcdefghij'.repeat(30).slice(0, largo - 13));
let bien = 0;
for (const t of casos) { const ok = leer(qrMatriz(t)) === t; if (ok) bien++; else console.log('NO SE LEE:', t); }
console.log(`Leídos bien: ${bien} de ${casos.length}`);
process.exit(bien === casos.length ? 0 : 1);
