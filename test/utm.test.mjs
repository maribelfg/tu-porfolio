// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen (utm_source, utm_medium y
// utm_campaign); los identificadores que leen buscadores y redes, no. Y la web nunca va a secas: acaba en inglés.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, jsonLd, llmsTxt, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const WEB = /https?:\/\/(?:www\.)?cardanschool\.com[^\s"'<>)\]»`]*/g;
const sinAmp = (u) => u.replace(/&amp;/g, '&');
// Un enlace a la web está bien si va a /es o a /adviento y lleva las tres etiquetas, con un medio de los previstos.
function revisar(url, medios, donde) {
  const u = new URL(url);
  assert.equal(u.origin, L.WEB, `${donde}: la web, con https y www: ${url}`);
  // La única excepción: el temario del curso, en «Proponer una mejora» de AGENTS.md
  const temario = donde === 'AGENTS.md' && url === L.enlaceTemario('asistente');
  assert.ok(temario || /^\/(es|adviento)$/.test(u.pathname), `${donde}: la web a secas acaba en inglés; usa /es o /adviento: ${url}`);
  assert.equal(u.searchParams.get('utm_source'), L.UTM_ORIGEN, `${donde}: falta utm_source en ${url}`);
  assert.equal(u.searchParams.get('utm_campaign'), L.UTM_CAMPANA, `${donde}: falta utm_campaign en ${url}`);
  assert.ok(medios.includes(u.searchParams.get('utm_medium')), `${donde}: utm_medium tiene que ser ${medios.join(' o ')} en ${url}`);
}
// Los enlaces que se pulsan en un HTML hacia la web (no la página de la herramienta, que vive en github.io).
const enlacesWeb = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => sinAmp(m[1])).filter((u) => /cardanschool\.com/.test(u));

test('conUtm añade las tres etiquetas, solo a /es y a /adviento, y solo con un medio conocido', () => {
  assert.equal(L.conUtm(L.WEB_ES, 'readme'), 'https://www.cardanschool.com/es?utm_source=tu-porfolio&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(L.conUtm(L.ADVIENTO, 'asistente'), 'https://www.cardanschool.com/adviento?utm_source=tu-porfolio&utm_medium=asistente&utm_campaign=adviento-2026');
  assert.deepEqual(L.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'porfolio']);
  assert.equal(L.UTM_ORIGEN, JSON.parse(rd('package.json')).name, 'el origen es el nombre del repo');
  assert.throws(() => L.conUtm(L.WEB_ES, 'correo'), /Medio desconocido/);
  assert.throws(() => L.conUtm(L.WEB, 'readme'), /no con/, 'la raíz acaba en la versión en inglés');
  assert.equal(L.WEB_ES, 'https://www.cardanschool.com/es');
  assert.equal(L.enlaceTemario('asistente'), 'https://www.cardanschool.com/es/full-path-landing?utm_source=tu-porfolio&utm_medium=asistente&utm_campaign=adviento-2026#temario');
  assert.equal(rd('AGENTS.md').split(`(${L.enlaceTemario('asistente')})`).length - 1, 2, 'AGENTS.md enlaza el temario dos veces: al final del porfolio y en «Proponer una mejora»');
});

test('en el README, en AGENTS.md y en SECURITY.md, cada enlace a la web lleva su etiqueta', () => {
  const medios = { 'README.md': ['readme'], 'AGENTS.md': ['asistente', 'porfolio'], 'SECURITY.md': ['readme'] };
  for (const [f, m] of Object.entries(medios)) for (const u of rd(f).match(WEB) || []) revisar(u, m, f);
  assert.equal((rd('README.md').match(WEB) || []).length, 3, 'el README enlaza la web tres veces: cabecera, créditos y el calendario');
  // Lo que escribe el asistente: la línea del último mensaje (medio «asistente») y el pie del porfolio (medio «porfolio»)
  const a = rd('AGENTS.md');
  assert.equal(a.split(`[${L.ADVIENTO_VISIBLE}](${L.conUtm(L.ADVIENTO, 'asistente')})`).length - 1, 2, 'la línea del último mensaje, con su enlace en las dos fechas');
  assert.equal(a.split(`\`${L.conUtm(L.WEB_ES, 'porfolio')}\``).length - 1, 1, 'el contrato dice a dónde enlaza el pie del porfolio');
  assert.ok(a.replace(/\s+/g, ' ').includes('Escribe los enlaces enteros, con lo que llevan detrás de `?`'), 'y pide escribir los enlaces enteros');
});

test('en los Markdown, la dirección escrita sin https no se queda como enlace suelto: GitHub la enlazaría sin etiqueta', () => {
  // GitHub convierte en enlace cualquier «www.…» suelto. Vale como texto de un enlace con etiqueta, o dentro de código.
  for (const f of ['README.md', 'AGENTS.md', 'SECURITY.md']) {
    const sinCodigo = rd(f).replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
    const sinEnlaces = sinCodigo.replace(/\[([^\]]*)\]\(([^)]*)\)/g, (m, texto, url) => { if (/cardanschool\.com/.test(texto)) revisar(url, L.UTM_MEDIOS, f); return ''; });
    assert.doesNotMatch(sinEnlaces, /cardanschool\.com/i, `${f}: la dirección de la web, suelta`);
  }
});

test('en la página, cada enlace que se pulsa hacia la web lleva utm_medium=pagina', () => {
  const html = buildPage(), enlaces = enlacesWeb(html);
  assert.equal(enlaces.length, 4, 'cuatro enlaces a la web: dos en la cabecera, el crédito del pie y el calendario');
  for (const u of enlaces) revisar(u, ['pagina'], 'docs/index.html');
  assert.equal(enlaces.filter((u) => u === L.conUtm(L.WEB_ES, 'pagina')).length, 3);
  assert.equal(enlaces.filter((u) => u === L.conUtm(L.ADVIENTO, 'pagina')).length, 1);
  assert.deepEqual(enlacesWeb(rd('docs', 'index.html')), enlaces, 'docs/index.html: npm run build');
  // El código de la página no escribe la web a mano (sale de las constantes) ni cambia la dirección de un enlace
  for (const f of ['pagina.js', 'shell.html']) assert.ok(!/https?:\/\/(www\.)?cardanschool\.com/.test(rd('src', 'app', f)), `${f} no lleva la dirección escrita`);
  assert.doesNotMatch(rd('src', 'app', 'pagina.js'), /\.href\b|setAttribute\(|location\b|window\.open/, 'pagina.js no toca a dónde lleva ningún enlace');
});

test('en el porfolio, el enlace del pie lleva utm_medium=porfolio, y la tarjeta no lleva ningún enlace a la web', () => {
  for (const f of [['ejemplo', 'porfolio.html'], ['docs', 'ejemplo.html']]) {
    const html = rd(...f), enlaces = enlacesWeb(html);
    assert.deepEqual(enlaces, [L.conUtm(L.WEB_ES, 'porfolio')], `${f.join('/')}: un solo enlace a la web, el del pie`);
    // Ninguna otra dirección de la web escrita con https: ni en el código ni en lo que se dibuja
    assert.deepEqual((html.match(WEB) || []).map(sinAmp), enlaces, `${f.join('/')}: la web solo está en el enlace del pie`);
    // La tarjeta lleva la dirección como texto dibujado (no se pulsa) y el QR, la página de la persona
    assert.ok(html.includes("'Hecho con Tu porfolio · Cardan School · www.cardanschool.com'"));
    assert.doesNotMatch(html.slice(html.indexOf('const PORFOLIO = {'), html.indexOf('// QR:inicio')), /cardanschool\.com/, 'el QR del ejemplo no lleva a la web');
  }
});

test('los identificadores no llevan etiquetas: canonical, og, datos estructurados y llms.txt', () => {
  const html = buildPage();
  const sinEtiqueta = (txt, donde) => assert.ok(!/utm_/.test(txt), `${donde} no lleva utm`);
  for (const [donde, re] of Object.entries({
    canonical: /<link rel="canonical"[^>]*>/, 'og:url': /<meta property="og:url"[^>]*>/, 'og:image': /<meta property="og:image"[^>]*>/,
    'twitter:image': /<meta name="twitter:image"[^>]*>/, 'JSON-LD': /<script type="application\/ld\+json">.+?<\/script>/s,
  })) { const m = re.exec(html); assert.ok(m, `falta ${donde}`); sinEtiqueta(m[0], donde); }
  sinEtiqueta(JSON.stringify(jsonLd()), 'jsonLd()');
  sinEtiqueta(llmsTxt(), 'llms.txt'); sinEtiqueta(rd('docs', 'llms.txt'), 'docs/llms.txt');
  sinEtiqueta(rd('package.json'), 'package.json');
  // Y tampoco van a secas: en llms.txt, /es o /adviento; en los datos estructurados, también el identificador de la escuela
  for (const u of llmsTxt().match(WEB) || []) assert.ok([L.WEB_ES, L.ADVIENTO].includes(u), `llms.txt: ${u}`);
  for (const u of JSON.stringify(jsonLd()).match(WEB) || []) assert.ok([L.WEB_ES, L.ADVIENTO, `${L.WEB}/#organizacion`].includes(u), `JSON-LD: ${u}`);
});
