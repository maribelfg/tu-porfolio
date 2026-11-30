// La página publicada es la que sale de src/ y del README; no llama a nada de fuera; lleva las dos frases y el
// crédito; y el porfolio que se ve en ella es, byte a byte, el de ejemplo/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, ejemplo, tarjeta, logica as L } from '../src/build.mjs';
import { trozos } from '../src/og-image.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');

test('docs/index.html está al día con src/ y el README (si falla: npm run build)', () => {
  assert.equal(rd('docs', 'index.html'), buildPage());
});

test('el ejemplo que se ve en la página es el de ejemplo/porfolio.html, sin tocar', () => {
  assert.equal(L.EJEMPLO, 'ejemplo.html');
  assert.equal(rd('docs', L.EJEMPLO), rd('ejemplo', 'porfolio.html'), 'docs/ejemplo.html: npm run build');
  assert.equal(ejemplo(), rd('ejemplo', 'porfolio.html'));
  const html = buildPage();
  assert.match(html, /<iframe class="ejemplo" src="ejemplo\.html" title="[^"]+"><\/iframe>/, 'se ve dentro de la página');
  assert.ok(html.includes('<a href="ejemplo.html">Ábrelo a pantalla completa</a>'), 'y se puede abrir aparte');
  assert.equal((html.match(/<iframe/g) || []).length, 1);
});

test('la página no carga nada de fuera: solo el ejemplo, que está a su lado, y enlaces a la escuela y a sus repos', () => {
  const html = buildPage();
  assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/.test(html), 'sin llamadas de red');
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)="(https?:)?\/\//i.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'nada se carga desde fuera');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'el CSS no carga nada de fuera');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(html), 'no guarda nada');
  // Lo único que carga la página es su ejemplo; el resto de `src` son datos dentro del propio archivo.
  const cargas = [...html.matchAll(/<(?:script|img|iframe|link)[^>]*?\s(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'));
  assert.deepEqual(cargas, [L.PAGINA, L.EJEMPLO], 'el canonical (no se carga) y el ejemplo');
  // Además de la escuela y del repo: las otras dos herramientas abiertas y el vocabulario de los datos estructurados (no se carga).
  const permitidas = [L.PAGINA, L.REPO, L.WEB, L.BUILDER_RECAP, L.PLATON, 'https://schema.org'];
  for (const u of html.match(/https?:\/\/[^\s"'<>)`]+/g) || []) assert.ok(permitidas.some((p) => u.startsWith(p)), `dirección no prevista: ${u}`);
  for (const f of ['logica.js', 'pagina.js']) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(rd('src', 'app', f)), `${f} no usa HTML ni evalúa texto`);
  }
});

test('la página lleva las dos frases tal cual, cada una con su botón de copiar, y el crédito de la escuela', () => {
  const html = buildPage();
  for (const f of ['AGENTS.md', 'README.md']) for (const frase of [L.FRASE, L.FRASE_TARJETA]) assert.ok(rd(f).includes(frase), `${f} lleva «${frase}»`);
  assert.ok(html.includes(`<code id="frase-empezar">${L.FRASE}</code>`) && html.includes('data-copiar="frase-empezar"'));
  assert.ok(html.includes(`<code id="frase-tarjeta">${L.FRASE_TARJETA}</code>`) && html.includes('data-copiar="frase-tarjeta"'));
  const pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  // El mismo crédito que en el porfolio; cada enlace dice de dónde viene la visita (test/utm.test.mjs).
  const credito = (medio) => `Hecho con Tu porfolio · Cardan School · <a href="${L.conUtm(L.WEB_ES, medio).replace(/&/g, '&amp;')}">www.cardanschool.com</a>`;
  assert.ok(pie.includes(credito('pagina')) && rd('ejemplo', 'porfolio.html').includes(credito('porfolio')), 'el crédito, igual que en el porfolio');
  assert.ok(html.includes('alt="Cardan School · Your AI-native school"'), 'el lockup de la escuela en la cabecera');
  assert.ok(html.includes(`<a href="${L.REPO}">`), 'enlaza el repo');
});

test('la tarjeta que anuncia la página es la del ejemplo, y la imagen de los enlaces la dibuja su propio código', () => {
  assert.deepEqual(tarjeta(), [1080, 1350]);
  assert.ok(buildPage().includes('Tu tarjeta de builder</strong><span>1080 × 1350 px, con código QR a tu página'));
  assert.ok(rd('AGENTS.md').includes('una imagen de 1080 × 1350'));
  // og-image.mjs coge del ejemplo sus datos, el QR, `seguro` y de `partir` a `dibujarTarjeta`: si el ejemplo cambia, falla aquí.
  const t = trozos(rd('ejemplo', 'porfolio.html'));
  for (const s of ['const PORFOLIO = {', 'function qrMatriz(', 'const seguro =', 'function partir(', 'function dibujarTarjeta(']) assert.ok(t.includes(s), `falta ${s}`);
  assert.ok(!t.includes("$('nombre')") && !t.includes("$('descargar')"), 'nada que toque la página del ejemplo');
});
