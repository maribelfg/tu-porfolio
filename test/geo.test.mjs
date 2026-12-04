// Lo que leen buscadores, asistentes y redes: llms.txt, los datos estructurados y la imagen de los enlaces. Y los
// enlaces cruzados con el calendario de adviento y con las otras herramientas abiertas de la escuela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, faq, OG, TITULO, DESCRIPCION, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const f = (iso) => { const [a, m, d] = iso.split('-').map(Number); return { a, m, d }; };
// Ancho y alto de un PNG: están en la cabecera IHDR, sin decodificar nada.
const medidas = (...p) => { const b = fs.readFileSync(path.join(root, ...p)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const DIA = 11;

test('docs/llms.txt está al día (si falla: npm run build) y cuenta qué es, las frases y qué se cuida', () => {
  const txt = rd('docs', 'llms.txt');
  assert.equal(txt, llmsTxt());
  assert.ok(txt.startsWith('# Tu porfolio\n\n> Tu porfolio es una herramienta de código abierto (MIT) de Cardan School'));
  for (const t of [L.FRASE, L.FRASE_TARJETA, L.REPO, L.PAGINA, `${L.PAGINA}${L.EJEMPLO}`, 'porfolio.html', 'no carga nada de internet', 'entre dos y seis',
    'solo el nombre, el README y la fecha', 'fuente por fuente', 'ningún repositorio privado', '1080 × 1350', '213 caracteres',
    'confirmando antes de crear el repositorio y antes de subir', 'Licencia: MIT', 'YOUR AI-NATIVE SCHOOL', '## Preguntas frecuentes', '## In English']) {
    assert.ok(txt.includes(t), `llms.txt: falta «${t}»`);
  }
});

test('título, descripción y dirección canónica', () => {
  const html = buildPage();
  assert.ok(html.includes(`<title>${TITULO}</title>`) && TITULO.length <= 70);
  assert.ok(html.includes(`<meta name="description" content="${DESCRIPCION}">`) && DESCRIPCION.length >= 110 && DESCRIPCION.length <= 200, `la descripción mide ${DESCRIPCION.length}`);
  assert.ok(html.includes(`<link rel="canonical" href="${L.PAGINA}">`) && html.includes(`<meta property="og:url" content="${L.PAGINA}">`));
  assert.equal(L.PAGINA, 'https://cardanschool.github.io/tu-porfolio/');
  assert.ok(html.includes('<html lang="es">'));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, 'un solo titular');
});

test('los datos estructurados: aplicación, código, organización, lista de herramientas y preguntas frecuentes', () => {
  const html = buildPage();
  const m = /<script type="application\/ld\+json">(.+?)<\/script>/s.exec(html);
  assert.ok(m, 'la página lleva JSON-LD');
  const ld = JSON.parse(m[1]);
  assert.deepEqual(ld, JSON.parse(JSON.stringify(jsonLd())));
  const de = (tipo) => ld['@graph'].find((n) => n['@type'] === tipo);
  for (const tipo of ['WebApplication', 'SoftwareSourceCode', 'Organization', 'ItemList', 'FAQPage']) assert.ok(de(tipo), `falta ${tipo}`);
  assert.equal(de('WebApplication').url, L.PAGINA);
  assert.equal(de('WebApplication').image, OG.url);
  assert.equal(de('SoftwareSourceCode').codeRepository, L.REPO);
  assert.equal(de('SoftwareSourceCode').version, JSON.parse(rd('package.json')).version);
  assert.equal(de('Organization').name, 'Cardan School');
  assert.equal(de('Organization').url, L.WEB_ES);
  assert.equal(de('WebApplication').publisher['@id'], de('Organization')['@id']);
  const qs = faq();
  assert.ok(qs.length >= 5 && qs.length <= 8, `hay ${qs.length} preguntas y son de 5 a 8`);
  assert.deepEqual(de('FAQPage').mainEntity.map((q) => q.name), qs.map((q) => q.q));
  for (const { q, a } of qs) {
    assert.ok(/^¿.+\?$/.test(q) && a.length > 40 && !/\]\(|`|\*\*/.test(a), `respuesta en texto plano: ${q}`);
    // Lo que se marca como pregunta frecuente se lee también en la página
    assert.ok(html.includes(`<h3>${q}</h3>`), `la página no enseña «${q}»`);
  }
});

test('lo que dicen las preguntas frecuentes es lo que dicen AGENTS.md y el ejemplo', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' '), todo = faq().map((q) => `${q.q} ${q.a}`).join(' ');
  // Tal cual en los dos
  for (const t of ['porfolio.html', 'mi-porfolio', 'entre dos y seis', '1080 × 1350', 'solo el nombre, el README y la fecha', 'fuente por fuente',
    'confirmando antes de crear el repositorio y antes de subir', 'medido durante seis semanas', 'si no hay número, se cuenta sin él',
    'la encuentran los buscadores', 'los títulos de los proyectos, cada cifra, cada contacto y cada enlace', 'sale de ahí sin preguntar nada', 'Builder Recap']) {
    assert.ok(a.includes(t), `AGENTS.md ya no dice «${t}»`);
    assert.ok(todo.includes(t), `las preguntas frecuentes no dicen «${t}»`);
  }
  // Lo mismo, dicho al asistente («su») y a la persona («tu»)
  for (const [enAgents, enFaq] of [['propón tres a partir de sus proyectos', 'te propone tres a partir de tus proyectos'], ['Una pregunta cada vez', 'de una en una'],
    ['el archivo entero en un bloque de código, y cómo guardarlo', 'el archivo entero para copiar y cómo guardarlo'], ['su nombre y su frase', 'tu nombre y tu frase'],
    ['<su-usuario>.github.io', '<tu-usuario>.github.io'], ['Ningún repositorio privado', 'ningún repositorio privado'],
    ['Correo o teléfono, solo si los pide ella', 'Correo o teléfono, solo si los pides'],
    ['Dile que escanee el QR con el móvil antes de compartirla', 'escanea el QR de tu tarjeta con el móvil antes de compartirla']]) {
    assert.ok(a.includes(enAgents), `AGENTS.md ya no dice «${enAgents}»`);
    assert.ok(todo.includes(enFaq), `las preguntas frecuentes no dicen «${enFaq}»`);
  }
  // Y lo que hace el archivo de ejemplo: el lienzo de la tarjeta y el máximo del QR
  const ej = rd('ejemplo', 'porfolio.html');
  assert.ok(ej.includes('<canvas id="lienzo" width="1080" height="1350">') && ej.includes('máximo 213 bytes'));
  assert.ok(todo.includes(L.FRASE) && todo.includes(L.FRASE_TARJETA), 'las dos frases, tal cual');
  assert.doesNotMatch(todo, /gratis|descuento|oferta/i, 'no se vende por precio');
});

test('la imagen de los enlaces es horizontal, con sus medidas, su texto y su idioma', () => {
  const html = buildPage();
  for (const t of [`<meta property="og:image" content="${L.PAGINA}og.png">`, '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="', '<meta property="og:locale" content="es_ES">',
    `<meta name="twitter:image" content="${L.PAGINA}og.png">`, '<meta name="twitter:card" content="summary_large_image">']) assert.ok(html.includes(t), `falta ${t}`);
  assert.ok(!/<!--[A-Z_]+-->/.test(html), 'no queda ningún hueco sin rellenar');
  assert.deepEqual(medidas('docs', 'og.png'), [OG.ancho, OG.alto], 'docs/og.png: node src/og-image.mjs');
  assert.deepEqual(medidas('docs', 'img', 'repo.png'), [1280, 640], 'docs/img/repo.png: node src/og-image.mjs');
});

test(`el calendario de adviento: día ${DIA}; la línea del pie y la del último mensaje cambian después del 25/12/2026`, () => {
  // El pie de la página
  const durante = L.lineaAdviento(f('2026-12-25')), despues = L.lineaAdviento(f('2026-12-26'));
  assert.equal(L.DIA, DIA);
  assert.equal(`${durante.texto}${durante.enlace}`, `Día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en www.cardanschool.com/adviento`);
  assert.equal(`${despues.texto}${despues.enlace}`, 'Forma parte del calendario de adviento 2026 de Cardan School');
  assert.ok(L.lineaAdviento(f('2026-12-06')).durante && !L.lineaAdviento(f('2027-01-15')).durante);
  const html = buildPage(), pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.ok(pie.indexOf('Hecho con Tu porfolio') < pie.indexOf('id="adviento"'), 'la línea va debajo del crédito');
  assert.ok(pie.includes(`<a href="${L.conUtm(L.ADVIENTO, 'pagina').replace(/&/g, '&amp;')}">${L.ADVIENTO_DESPUES}</a>`), 'sin JavaScript queda el texto que no caduca');
  assert.equal(L.ADVIENTO, 'https://www.cardanschool.com/adviento');
  // El último mensaje del asistente (el de la tarjeta, por donde pasan las dos frases), una vez, y fuera del archivo
  const a = rd('AGENTS.md'), plano = a.replace(/\s+/g, ' ');
  const enlace = `[${L.ADVIENTO_VISIBLE}](${L.conUtm(L.ADVIENTO, 'asistente')})`;
  assert.ok(plano.includes(`Hasta el 25 de diciembre de 2026: «Tu porfolio es el día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en ${enlace}»`));
  assert.ok(plano.includes(`Desde el 26 de diciembre de 2026: «Tu porfolio forma parte del calendario de adviento 2026 de Cardan School: ${enlace}»`));
  assert.ok(plano.includes('nunca dentro del archivo, y una sola vez'));
  assert.equal(a.match(/calendario de adviento/g).length, 2, 'la línea del calendario solo está en el último mensaje');
  assert.equal(a.split(enlace).length - 1, 2, 'con su enlace, una vez por fecha');
  assert.ok(a.indexOf('calendario de adviento') > a.indexOf('### 2.5 La tarjeta') && a.lastIndexOf(L.ADVIENTO_VISIBLE) < a.indexOf('## 3. Solo la tarjeta'), 'va al final del 2.5');
  assert.ok(a.slice(a.indexOf('## 3. Solo la tarjeta'), a.indexOf('## 4. ')).includes('sigue como en el 2.5'), 'la tarjeta sola también acaba en el 2.5');
  // El porfolio no la lleva: su único enlace a la web sigue siendo el del pie
  const ej = rd('ejemplo', 'porfolio.html');
  assert.ok(!ej.includes('calendario de adviento') && !ej.includes(L.ADVIENTO_VISIBLE));
});

test('los enlaces cruzados: el calendario, Builder Recap y Platón, y ningún otro repo', () => {
  const readme = rd('README.md'), llms = rd('docs', 'llms.txt'), ld = jsonLd()['@graph'];
  const mas = readme.slice(readme.indexOf('## Más herramientas de Cardan School'));
  assert.ok(readme.trimEnd().endsWith(mas.trimEnd()) && mas.length > 40, 'el README acaba con «Más herramientas de Cardan School»');
  for (const txt of [mas, llms]) assert.ok(txt.includes(L.BUILDER_RECAP) && txt.includes(L.PLATON) && txt.includes(L.ADVIENTO_VISIBLE) && txt.includes(L.ADVIENTO));
  assert.ok(mas.replace(/\s+/g, ' ').includes(`Tu porfolio es el día ${DIA}`));
  assert.ok(llms.includes(`día ${DIA} del calendario de adviento 2026 de Cardan School`));
  assert.ok(readme.includes(L.PAGINA), 'el README enlaza la página');
  assert.equal(ld.find((n) => n['@type'] === 'WebApplication').isPartOf.url, L.ADVIENTO);
  const lista = ld.find((n) => n['@type'] === 'ItemList').itemListElement.map((i) => i.url);
  assert.deepEqual(lista, [L.REPO, L.BUILDER_RECAP, L.PLATON]);
  assert.deepEqual(ld.find((n) => n['@type'] === 'WebApplication').sameAs, [L.REPO], 'las otras herramientas no son «lo mismo» que esta');
  // Ningún otro repo de GitHub, y el calendario siempre con www
  const todo = { 'README.md': readme, 'docs/llms.txt': llms, 'AGENTS.md': rd('AGENTS.md'), 'docs/index.html': buildPage(), 'docs/ejemplo.html': rd('docs', 'ejemplo.html') };
  for (const [nombre, txt] of Object.entries(todo)) {
    for (const r of txt.match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) assert.ok([L.REPO, L.BUILDER_RECAP, L.PLATON].includes(`https://${r}`), `${nombre} enlaza otro repo: ${r}`);
    for (const u of txt.match(/[\w.]*cardanschool\.com\/adviento/g) || []) assert.equal(u, L.ADVIENTO_VISIBLE, `${nombre}: el calendario, con www`);
  }
  assert.ok(!rd('AGENTS.md').includes(L.PLATON), 'AGENTS.md no enlaza otras herramientas');
});
