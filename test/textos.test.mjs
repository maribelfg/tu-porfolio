// Los textos que ve alguien de fuera: las frases y el repo, la voz de la marca y lo que no se sube.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const REPO = 'https://github.com/CardanSchool/tu-porfolio';
const FRASES = ['Haz mi porfolio siguiendo github.com/CardanSchool/tu-porfolio', 'Haz mi tarjeta de builder siguiendo github.com/CardanSchool/tu-porfolio'];
const PUBLICOS = ['README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE', 'ejemplo/porfolio.html', 'docs/llms.txt', 'docs/index.html',
  'src/app/shell.html', 'src/app/pagina.js', 'src/og-image.mjs'];
// De la página se mira el texto: las tipografías y los logos van dentro en base64 y no son palabras.
const sinDatos = (txt) => txt.replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, '');
const publicos = () => Object.fromEntries(PUBLICOS.map((f) => [f, sinDatos(rd(...f.split('/')))]));

function archivos(dir = root, rel = '') {
  const ignorados = rd('.gitignore').split('\n').map((l) => l.trim().replace(/\/$/, '')).filter(Boolean);
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.name === '.git' || ignorados.includes(r) || ignorados.includes(e.name)) return [];
    return e.isDirectory() ? archivos(path.join(dir, e.name), r) : [r];
  });
}

test('las dos frases son las mismas en el README y en AGENTS.md, y los repos son los de la escuela', () => {
  for (const f of FRASES) { assert.ok(rd('README.md').includes(f), `README: ${f}`); assert.ok(rd('AGENTS.md').includes(`«${f}»`), `AGENTS.md: ${f}`); }
  // Solo repos que ya son públicos: Builder Recap (sus cifras van en el porfolio) y Platón («Más herramientas»).
  const permitidos = [REPO, 'https://github.com/CardanSchool/builder-recap', 'https://github.com/CardanSchool/platon'];
  for (const f of [...PUBLICOS, 'package.json']) for (const r of sinDatos(rd(...f.split('/'))).match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) {
    if (r === 'github.com/tu-usuario') continue;
    assert.ok(permitidos.includes(`https://${r.replace(/\.git$/, '')}`), `${f}: ${r}`);
  }
  assert.equal(JSON.parse(rd('package.json')).repository.url, `git+${REPO}.git`);
});

test('lo interno no se sube, la licencia es MIT y el único código es el que monta la página (src/), los tests y la comprobación a mano del QR', () => {
  assert.ok(rd('.gitignore').split('\n').map((l) => l.trim()).includes('CLAUDE.md'));
  assert.equal(JSON.parse(rd('package.json')).license, 'MIT');
  assert.match(rd('LICENSE'), /^MIT License\n\nCopyright \(c\) 2026 Cardan School/);
  // Nada se ejecuta en el equipo de quien usa la herramienta: ni órdenes ni scripts fuera de src/, test/ y la comprobación del QR.
  assert.deepEqual(archivos().filter((f) => !/^(test|src)\//.test(f) && /\.(m?js|cjs|ts|sh|ps1|py|bat|cmd)$/.test(f)), ['herramientas/leer-qr.cjs']);
  assert.ok(!archivos().some((f) => f.startsWith('.github/workflows/')), 'los tests se pasan en local, no en GitHub');
  assert.doesNotMatch(rd('AGENTS.md'), /\bnpm |\bnode |src\/|docs\//, 'las instrucciones no mandan ejecutar nada del repo');
  const pkg = JSON.parse(rd('package.json'));
  assert.equal(pkg.dependencies, undefined); assert.equal(pkg.devDependencies, undefined);
  assert.ok(rd('README.md').includes('jsqr@1.4.0') && rd('README.md').includes('node herramientas/leer-qr.cjs'), 'el README dice cómo repetir la comprobación');
});

test('las instrucciones no inventan, no publican solas y cuidan lo que sale', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' ');
  for (const t of ['Nada inventado de sus proyectos', 'Nunca lo hagas más grande de lo que fue', 'fuente por fuente', 'Sin clientes ni su empresa',
    'Ningún repositorio privado', 'Correo o teléfono, solo si los pide ella', 'Antes de publicar, la lista', 'Lo publica ella',
    'confirmando antes de crear el repositorio y antes de subir', 'No publiques ni subas nada por tu cuenta', 'Una pregunta cada vez']) assert.ok(a.includes(t), `AGENTS.md: falta «${t}»`);
});

// «Mejóralo tú» (encargo del supervisor, 30/11): al final del uso, una sola pregunta para proponer una mejora, antes de
// la línea del calendario; y una sección para cuando dice que sí o pega la frase de entrada.
const PREGUNTA_MEJORA = 'Tu porfolio es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio ' +
  'en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ' +
  '¿Quieres hacerlo o lo dejamos aquí?';
test('al terminar, una pregunta para proponer una mejora, antes de la línea del calendario, y su sección', () => {
  const a = rd('AGENTS.md').replace(/\n> /g, '\n').replace(/\s+/g, ' ');
  const final = a.slice(a.indexOf('### 2.5 La tarjeta'), a.indexOf('## 3. Solo la tarjeta'));
  const pregunta = final.indexOf(PREGUNTA_MEJORA);
  assert.ok(pregunta > 0, 'la pregunta, tal cual, en el último mensaje (2.5, que también cierra «Solo la tarjeta»)');
  assert.equal(a.split(PREGUNTA_MEJORA).length, 2, 'una sola vez');
  assert.ok(pregunta < final.indexOf('Hasta el 25 de diciembre de 2026'), 'antes de la línea del calendario');
  assert.ok(final.includes('Si dice que no, no vuelvas a sacarlo.'));
  assert.ok(a.indexOf('«Quiero proponer una mejora a Tu porfolio»') < a.indexOf('## 1. Lo que vale siempre'), 'la frase de entrada, arriba');
  assert.ok(rd('AGENTS.md').split('\n## ').pop().startsWith('Proponer una mejora'), 'es la última sección');
  const seccion = a.slice(a.indexOf('## Proponer una mejora'));
  for (const t of ['Qué quiere cambiar, en una frase', '*fork*', '*pull request*', 'Antes de guardarlo, se lo enseñas entero',
    'Nunca pidas ni guardes claves, contraseñas ni tokens', 'Nada de su porfolio sale en la propuesta', 'nunca en `mi-porfolio`',
    'Si no puedes ejecutar nada', 'no lo vuelvas a sacar', 'CONTRIBUTING.md']) assert.ok(seccion.includes(t), `«Proponer una mejora»: falta «${t}»`);
  assert.equal(a.split('curso «Git, GitHub y Second Brain»').length, 2, 'el curso, una sola vez');
  assert.ok(a.includes('La única excepción es la copia de este repo para proponer una mejora') && a.includes('no le pidas que lo instale'));
});

test('CONTRIBUTING.md dice qué se acepta, qué no y quién lo revisa', () => {
  const c = rd('CONTRIBUTING.md').replace(/\s+/g, ' ');
  for (const t of ['## Qué se acepta', 'Arreglos', 'Textos más claros', 'Casos que faltan', '## Qué no', 'Dependencias',
    'Nada de tu porfolio', 'Lo revisa el equipo de Cardan School', '«Quiero proponer una mejora a Tu porfolio»']) assert.ok(c.includes(t), `CONTRIBUTING.md: falta «${t}»`);
  assert.ok(rd('README.md').includes('[`CONTRIBUTING.md`](CONTRIBUTING.md)'));
});

const VETADAS = /(?<![\p{L}])(fácil(es|mente)?|facilísim[oa]s?|trucos?|hacks?|secretos?|democratiz\p{L}*|disruptiv[oa]s?|revolucionari[oa]s?|atelier|oficios?)(?![\p{L}])/giu;
test('ningún texto público usa las palabras vetadas por la marca', () => {
  for (const [f, txt] of Object.entries(publicos())) { const m = txt.match(VETADAS); assert.equal(m, null, `${f}: ${m && [...new Set(m)].join(', ')}`); }
});

const NO_SE_NOMBRAN = ['Y2FyZGFuIGhvdXNl', 'Zm91bmRpbmdwcm9kdWN0ZW5naW5lZXI='].map((b) => Buffer.from(b, 'base64').toString());
test('se ve de quién es: Cardan School y su web, y ninguna otra marca ni dominio antiguo', () => {
  assert.ok(rd('README.md').includes('www.cardanschool.com') && rd('README.md').includes('YOUR AI-NATIVE SCHOOL'));
  for (const [f, txt] of Object.entries(publicos())) for (const n of NO_SE_NOMBRAN) assert.ok(!txt.toLowerCase().includes(n), `${f}: nombra algo que la marca no nombra`);
});

// Segundo añadido (encargo del supervisor, 30/11): el commit lleva su nombre y su correo de git a un repo público; la
// copia, en una carpeta temporal; las pruebas, con su OK; y sin Node, la propuesta lo dice.
test('su nombre y su correo: se los enseña antes y le ofrece el correo privado de GitHub', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' '), s = a.slice(a.indexOf('## Proponer una mejora'));
  for (const t of ['**Su nombre y su correo viajan en el commit.**', 'Antes de guardar el cambio, enséñaselos',
    'su correo privado de GitHub, el que acaba en `users.noreply.github.com`', 'Keep my email addresses private',
    'en una carpeta temporal nueva', 'Antes de pasar las pruebas del repo, avisa y pide su OK',
    'Si no tiene Node, no lo instales: la propuesta dice que no se pasaron las pruebas']) assert.ok(s.includes(t), `«Proponer una mejora»: falta «${t}»`);
  assert.ok(s.indexOf('**Su nombre y su correo viajan en el commit.**') < s.indexOf('3. **Nada de'), 'antes de enviar nada');
});
