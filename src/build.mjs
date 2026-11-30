// Monta la página de la herramienta: un solo HTML, sin nada externo, a partir de las piezas de `src/app` y de las
// preguntas frecuentes del README. A su lado deja el porfolio de ejemplo, tal cual, para probarlo dentro de la página.
// `node src/build.mjs` regenera `docs/index.html`, `docs/ejemplo.html` y `docs/llms.txt`.
// Los archivos de `src/app/*.js` no son módulos: comparten ámbito.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(here, '..');
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8').replace(/\r\n/g, '\n');
const rdRaiz = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8').replace(/\r\n/g, '\n');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dataSvg = (txt) => `data:image/svg+xml;base64,${Buffer.from(txt).toString('base64')}`;

// La lógica, cargada igual que en la página: una sola fuente para Node y para el navegador.
export const logica = new Function(`${rd('logica.js')}
  return { NOMBRE, REPO, PAGINA, EJEMPLO, WEB, WEB_ES, FRASE, FRASE_TARJETA, ADVIENTO, ADVIENTO_VISIBLE, ADVIENTO_DURANTE, ADVIENTO_DESPUES,
    BUILDER_RECAP, PLATON, DIA, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS, TEMARIO, conUtm, enlaceTemario, lineaAdviento };`)();
const L = logica;

// El porfolio de ejemplo: va en `docs/ejemplo.html` sin tocar. El tamaño de la tarjeta sale de su propio código.
export const ejemplo = () => rdRaiz('ejemplo', 'porfolio.html');
export function tarjeta() {
  const m = /<canvas id="lienzo" width="(\d+)" height="(\d+)">/.exec(ejemplo());
  if (!m) throw new Error('El ejemplo ya no declara el lienzo de la tarjeta como se esperaba');
  return [Number(m[1]), Number(m[2])];
}

// --- Las preguntas frecuentes salen del README (una sola fuente): bloques «**¿Pregunta?**» + respuesta, en texto plano. ---
const seccion = (titulo) => (rdRaiz('README.md').split(new RegExp(`^## ${titulo}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
export function faq() {
  return seccion('Preguntas frecuentes').split(/\n\s*\n/).map((b) => b.trim().match(/^\*\*(¿[^*]+\?)\*\*\s*\n([\s\S]+)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: plano(q), a: plano(a) }));
}

// --- Para buscadores, asistentes y redes (GEO). Nada de esto carga nada: son textos y direcciones. ---
export const TITULO = 'Tu porfolio · Lo que has construido con IA, en una página';
export const DESCRIPCION = 'Haz con tu asistente de IA tu porfolio en una página: quién eres, qué buscas en 2027 y tus proyectos, '
  + 'con tu tarjeta de builder y su QR. Una herramienta abierta de Cardan School.';
// Las imágenes para redes (1200 × 630) y para la vista previa del repo (1280 × 640): `node src/og-image.mjs`.
export const OG = { url: `${L.PAGINA}og.png`, ancho: 1200, alto: 630,
  alt: 'Tu porfolio: lo que has construido con IA, en una página. La tarjeta de builder de ejemplo, con su código QR, de Cardan School.' };
const CALENDARIO = 'Calendario de adviento 2026 de Cardan School';
const BUILDER_RECAP_QUE = 'Tu año construyendo con IA, en tarjetas para compartir.';
const PLATON_QUE = 'Tu prioridad del trimestre, revisada cada viernes con tu asistente de IA.';
const ORG = { '@type': 'Organization', '@id': `${L.WEB}/#organizacion`, name: 'Cardan School', url: L.WEB_ES, slogan: 'YOUR AI-NATIVE SCHOOL' };

export function jsonLd() {
  const pkg = JSON.parse(rdRaiz('package.json'));
  const org = { '@id': ORG['@id'] };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: L.NOMBRE, alternateName: 'Tu tarjeta de builder', url: L.PAGINA, description: DESCRIPCION, image: OG.url, inLanguage: 'es',
      applicationCategory: 'DesignApplication', operatingSystem: 'Cualquiera: funciona con tu asistente de IA y un navegador',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org, sameAs: [L.REPO],
      isPartOf: { '@type': 'WebPage', name: CALENDARIO, url: L.ADVIENTO, publisher: org } },
    { '@type': 'SoftwareSourceCode', name: L.NOMBRE, codeRepository: L.REPO, license: `${L.REPO}/blob/main/LICENSE`,
      version: pkg.version, programmingLanguage: 'JavaScript', keywords: pkg.keywords.join(', '), author: org, description: pkg.description },
    ORG,
    { '@type': 'ItemList', name: 'Herramientas abiertas de Cardan School', itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.NOMBRE, url: L.REPO },
      { '@type': 'ListItem', position: 2, name: 'Builder Recap', description: BUILDER_RECAP_QUE, url: L.BUILDER_RECAP },
      { '@type': 'ListItem', position: 3, name: 'Platón', description: PLATON_QUE, url: L.PLATON },
    ] },
    { '@type': 'FAQPage', inLanguage: 'es', mainEntity: faq().map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
}

// `docs/llms.txt`: lo que un asistente necesita saber de la herramienta sin abrir la página.
export function llmsTxt() {
  const repo = L.REPO.replace('https://', ''), min = (s) => `${s[0].toLowerCase()}${s.slice(1)}`, [tw, th] = tarjeta();
  return `# Tu porfolio

> Tu porfolio es una herramienta de código abierto (MIT) de Cardan School para enseñar lo que una persona ha construido con IA, con el asistente que ya usa (Claude, ChatGPT, Gemini o un agente en su ordenador). El asistente pregunta, de una en una, cómo quiere aparecer, qué busca en 2027, sus proyectos y sus enlaces, y escribe un solo archivo, \`porfolio.html\`, que se abre con doble clic y no carga nada de internet: quién es, qué busca y de dos a seis proyectos, cada uno con el problema, qué hizo y el resultado. La persona lo publica en GitHub Pages y descarga su tarjeta de builder, una imagen con un código QR que lleva a su página. En español.

Para pedírselo a un asistente basta con una frase: «${L.FRASE}». Para hacer solo la tarjeta: «${L.FRASE_TARJETA}».

## Uso

- [Instrucciones para agentes](${L.REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan una de las frases, y el contrato del archivo.
- [README](${L.REPO}/blob/main/README.md): cómo funciona, lo que cumple y preguntas frecuentes.
- [Porfolio de ejemplo](${L.PAGINA}${L.EJEMPLO}): el archivo de referencia, con datos inventados, para verlo en el navegador. Su código: [ejemplo/porfolio.html](${L.REPO}/blob/main/ejemplo/porfolio.html).
- [La página](${L.PAGINA}): qué es, las frases para copiar y el ejemplo para probar.

## Datos clave

- Lo que puede leer antes de preguntar, solo con permiso y fuente por fuente: sus repositorios (solo el nombre, el README y la fecha), su CV o perfil exportado y las cifras de su Builder Recap.
- Las preguntas, de una en una: cómo quiere aparecer (nombre y una frase), qué busca en 2027, sus proyectos (entre dos y seis) y sus enlaces.
- Nada inventado ni engordado: un resultado con número dice de dónde sale; si no hay número, se cuenta sin él.
- Sin clientes ni su empresa salvo que sean públicos y lo pida; ningún repositorio privado. Correo o teléfono, solo si los pide, avisando de que la página es pública.
- Antes de publicar, el asistente enseña la lista de todo lo que va a salir en la página. Lo publica la persona, paso a paso, en un repositorio público \`<su-usuario>.github.io\`; el asistente solo si se lo pide, confirmando antes de crear el repositorio y antes de subir.
- La tarjeta de builder mide ${tw} × ${th} px: nombre, frase, lo que busca y un código QR (hasta 213 caracteres) a su página. El QR lo genera el propio archivo, sin internet.
- Lo que escribe la persona se pinta como texto, nunca como HTML; los enlaces, solo http o https. No hay nada que instalar.
- Tu porfolio es el día ${L.DIA} del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${L.ADVIENTO_VISIBLE}](${L.ADVIENTO}).
- Licencia: MIT (${repo}). Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1.

## Preguntas frecuentes

${faq().map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## In English

Tu porfolio is an open-source (MIT) tool by Cardan School that helps you build, with the AI assistant you already have (Claude, ChatGPT, Gemini or an agent on your computer), a one-page portfolio of what you've built with AI: who you are, what you're looking for in 2027 and your projects, each with the problem, what you did and the result. It is a single HTML file that works offline; you publish it yourself on GitHub Pages and download a builder card with a QR code to your page. Nothing is made up or inflated. To use it, tell your assistant: "${L.FRASE}". For now the instructions and the page are in Spanish.

## Más herramientas de Cardan School

- [Builder Recap](${L.BUILDER_RECAP}): ${min(BUILDER_RECAP_QUE)} Sus cifras del año pueden ir en el porfolio, con su origen.
- [Platón](${L.PLATON}): ${min(PLATON_QUE)}
- [Calendario de adviento de Cardan School](${L.ADVIENTO}): cada día, una herramienta nueva en ${L.ADVIENTO_VISIBLE}. Tu porfolio es el día ${L.DIA}.

## Quién lo hace

- [Cardan School](${L.WEB_ES}): YOUR AI-NATIVE SCHOOL. Enseña a construir y lanzar tu propio producto con Claude Code y agentes de IA, de la idea a producción.
`;
}

export function buildPage() {
  const A = {}; new Function('window', rd('assets.js'))({ set ASSETS(v) { Object.assign(A, v); } });
  const app = ["(() => {\n'use strict';", rd('logica.js'), rd('pagina.js'), '})();'].join('\n');
  const preguntas = faq().map(({ q, a }) => `    <div class="pregunta"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('\n');
  const [tw, th] = tarjeta();
  return rd('shell.html')
    .replaceAll('<!--TITULO-->', esc(TITULO))
    .replaceAll('<!--DESCRIPCION-->', esc(DESCRIPCION))
    .replaceAll('<!--OG_IMAGEN-->', OG.url)
    .replace('<!--OG_ANCHO-->', OG.ancho).replace('<!--OG_ALTO-->', OG.alto).replace('<!--OG_ALT-->', esc(OG.alt))
    .replace('<!--JSONLD-->', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
    .replace('<!--T_TARJETA-->', `${tw} × ${th} px`)
    .replace('<!--PREGUNTAS-->', () => preguntas)
    // Los enlaces que se pulsan hacia la web llevan de dónde vienen; canonical, og y datos estructurados, no.
    .replace('<!--ADVIENTO-->', esc(L.conUtm(L.ADVIENTO, 'pagina'))).replace('<!--ADVIENTO_DESPUES-->', esc(L.ADVIENTO_DESPUES))
    .replaceAll('<!--WEB_ES-->', esc(L.conUtm(L.WEB_ES, 'pagina')))
    .replaceAll('<!--PAGINA-->', L.PAGINA)
    .replaceAll('<!--EJEMPLO-->', L.EJEMPLO)
    .replaceAll('<!--REPO-->', L.REPO)
    .replaceAll('<!--REPO_CORTO-->', L.REPO.replace('https://', ''))
    .replace('<!--FRASE-->', esc(L.FRASE))
    .replace('<!--FRASE_TARJETA-->', esc(L.FRASE_TARJETA))
    .replace('<!--FAVICON-->', dataSvg(rd('favicon.svg')))
    .replace('<!--GIMBAL-->', dataSvg(rd('gimbal-fondo.svg')))
    .replace('<!--LOCKUP-->', A.lockupInk)
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css'))
    .replace('<!--SCRIPTS-->', () => script(app));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(raiz, 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const html = buildPage();
  fs.writeFileSync(path.join(docs, 'index.html'), html);
  console.log(`docs/index.html (${Math.round(html.length / 1024)} KB)`);
  fs.writeFileSync(path.join(docs, L.EJEMPLO), ejemplo());
  console.log(`docs/${L.EJEMPLO}`);
  fs.writeFileSync(path.join(docs, 'llms.txt'), llmsTxt());
  console.log('docs/llms.txt');
}
