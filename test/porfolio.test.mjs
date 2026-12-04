// El ejemplo cumple el contrato de AGENTS.md (paso 4): un archivo sin red, sus datos en un bloque al principio,
// texto como texto, solo enlaces http(s) y el pie tal cual.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const html = rd('ejemplo', 'porfolio.html');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
// El enlace del pie dice que la visita llega desde un porfolio (test/utm.test.mjs); en el HTML, con `&amp;`.
const ENLACE_PIE = L.conUtm(L.WEB_ES, 'porfolio');
const PIE = `Hecho con Tu porfolio · Cardan School · <a href="${ENLACE_PIE.replace(/&/g, '&amp;')}">www.cardanschool.com</a>`;
const datos = () => { const i = script.indexOf('const PORFOLIO = {'), j = script.indexOf('\n};', i) + 3; return new Function(`${script.slice(i, j)}\nreturn PORFOLIO;`)(); };

test('un solo archivo que no carga nada', () => {
  assert.ok(/<!doctype html>/i.test(html) && html.includes('name="viewport"'));
  assert.doesNotMatch(html, /<(link|img|iframe|video|audio)\b|\ssrc=/i, 'no carga nada');
  const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
  assert.doesNotMatch(css, /@import|url\(/i, 'el CSS no carga nada');
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/, 'sin red y texto como texto');
});

test('los únicos enlaces son el del pie y los de la persona (en el ejemplo, una dirección de muestra)', () => {
  const urls = [...new Set(html.match(/https?:\/\/[^\s"'<>)`]+/g) || [])].filter((u) => !u.startsWith('https://github.com/tu-usuario')).map((u) => u.replace(/&amp;/g, '&'));
  assert.deepEqual(urls.sort(), ['https://example.com/', ENLACE_PIE].sort());
  assert.ok(html.includes(PIE), 'el pie de la página, tal cual');
  assert.ok(script.includes("'Hecho con Tu porfolio · Cardan School · www.cardanschool.com'"), 'el pie de la tarjeta, tal cual');
});

test('sus datos van en el bloque PORFOLIO, al principio del script, con todos sus campos', () => {
  assert.ok(script.trimStart().startsWith('// ---') && script.indexOf('const PORFOLIO = {') < 600);
  const p = datos();
  for (const k of ['nombre', 'titular', 'busco', 'web', 'enlaces', 'proyectos', 'recap']) assert.ok(k in p, `falta ${k}`);
  assert.ok(p.proyectos.length >= 2 && p.proyectos.length <= 6);
  for (const pr of p.proyectos) for (const k of ['titulo', 'anio', 'problema', 'hice', 'resultado', 'enlace']) assert.ok(k in pr, `${pr.titulo}: falta ${k}`);
  assert.ok(['Explorando', 'Construyendo', 'Orquestando', 'AI-native'].includes(p.recap.nivel), 'nivel de Builder Recap con su nombre real');
  assert.ok(p.web.length <= 213, 'la dirección cabe en el QR');
});

test('los resultados con número dicen de dónde salen', () => {
  for (const pr of datos().proyectos) if (/\d/.test(pr.resultado)) assert.match(pr.resultado, /medido|probaron|según|lo usan|personas/i, `${pr.titulo}: «${pr.resultado}»`);
});

test('los enlaces que pinta la página se filtran: solo http(s)', () => {
  assert.match(script, /const seguro = \(u\) => \/\^https\?:\\\/\\\/\/i\.test/);
  for (const uso of script.match(/\.href = [^;]+/g)) assert.match(uso, /\.href = (e\.url|p\.enlace|URL\.createObjectURL)/, `href sin filtrar: ${uso}`);
});

// Una cifra de Builder Recap no se parte a media palabra («Orquest / ando»): su letra se ajusta a la casilla según
// cuántas letras tiene. Que de verdad cabe a cada ancho se comprobó en Chromium (ver el CLAUDE.md del repo).
test('las cifras de Builder Recap ajustan su letra a la casilla y no ensanchan la página', () => {
  const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
  assert.match(css, /\.cifra \{[^}]*container-type: inline-size/, 'cada casilla es un contenedor');
  assert.match(css, /\.cifra b \{[^}]*font-size: clamp\(14px, calc\(100cqi \/ \(var\(--letras, 6\) \* [\d.]+\)\), clamp\(24px, 6vw, 32px\)\)/, 'la letra baja según las letras y el ancho');
  assert.match(css, /\.cifra b \{[^}]*overflow-wrap: anywhere/, 'y, si nada de eso vale, no ensancha la página (arreglo del móvil)');
  assert.match(css, /\.cifras \{[^}]*minmax\(min\(100%, 150px\), 1fr\)/, 'la rejilla del arreglo del móvil, igual');
  assert.ok(script.includes("b.style.setProperty('--letras', texto.length)"), 'el script dice cuántas letras tiene cada cifra');
});

test('el aspecto: tres plantillas, cinco paletas y tres letras, las mismas en el archivo y en AGENTS.md', () => {
  const p = datos();
  assert.deepEqual(Object.keys(p.aspecto), ['plantilla', 'paleta', 'letra']);
  const m = /const ASPECTO = (\{[^\n]+\});/.exec(script);
  assert.ok(m, 'falta la lista ASPECTO');
  const A = new Function(`return ${m[1]}`)();
  assert.deepEqual(A, { plantilla: ['editorial', 'minimal', 'cuadricula'], paleta: ['azul', 'terracota', 'bosque', 'ciruela', 'noche'], letra: ['clasica', 'moderna', 'tecnica'] });
  for (const [k, v] of Object.entries(p.aspecto)) assert.ok(A[k].includes(v), `${k}: ${v}`);
  const agentes = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
  for (const lista of Object.values(A)) for (const o of lista) assert.ok(agentes.includes(`\`${o}\``), `AGENTS.md no nombra ${o}`);
  for (const lista of Object.values(A)) for (const o of lista.slice(1)) assert.ok(html.includes(`="${o}"]`), `el CSS no tiene ${o}`);
});

test('el aspecto se aplica con una lista cerrada: lo que no está en ella se queda en la primera opción', () => {
  assert.match(script, /dataset\[k\] = opciones\.includes\(v\) \? v : opciones\[0\]/);
});

test('su cuenta de GitHub la dice ella: si no la ha dado, se pregunta y no se deduce de la sesión ni de git', () => {
  const a = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8').replace(/\s+/g, ' ');
  for (const t of ['Su cuenta de GitHub, la que te diga.', 'pregúntaselo antes de mirar sus repositorios',
    'No lo deduzcas de la sesión de `gh`, de la configuración de git, de su correo ni del nombre de una carpeta',
    'pregúntale si es la suya antes de usarla', 'pídele su usuario de GitHub o la dirección de su perfil',
    'con el usuario que te dio ella'])
    assert.ok(a.includes(t), `falta «${t}»`);
  assert.ok(a.indexOf('Su cuenta de GitHub, la que te diga.') < a.indexOf('## 2. El porfolio'), 'va en «Lo que vale siempre»');
});
