// Dibuja las dos imágenes que no salen de la página: `docs/og.png` (1200 × 630, la que enseñan las redes y los
// buscadores al enlazar la página) y `docs/img/repo.png` (1280 × 640, la vista previa del repo en GitHub, que se
// sube a mano en Ajustes). Las dos llevan la tarjeta de builder del porfolio de `ejemplo/`, dibujada por su propio
// código (sus datos, el generador de QR y `dibujarTarjeta`).
// Sin dependencias: monta una página con las tipografías y los logos del repo y la fotografía con el Chrome (o
// Edge) del equipo en modo headless. Solo hace falta volver a lanzarlo si cambia el texto, la marca o el ejemplo:
//   node src/og-image.mjs            (o CHROME=<ruta al navegador> node src/og-image.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8');
const docs = path.join(here, '..', 'docs');
const ASSETS = new Function('window', rd('assets.js') + '; return window.ASSETS;')({});
const b64 = (buf, tipo) => `data:${tipo};base64,${Buffer.from(buf).toString('base64')}`;
// Los colores de la página (`estilo.css`): papel, tinta y un solo acento.
const TINTA = '#1A1714', PAPEL = '#F2EDE6', APAGADO = '#6B6560', RAYA = '#DCD4C9', ACENTO = '#C4693A';
const gimbal = b64(rd('gimbal-fondo.svg').replace(/color="[^"]+"/, `color="${ACENTO}"`), 'image/svg+xml');

// Del ejemplo, solo lo que dibuja la tarjeta: sus datos, el QR, `seguro` y de `partir` a `dibujarTarjeta`.
const ejemplo = fs.readFileSync(path.join(here, '..', 'ejemplo', 'porfolio.html'), 'utf8').replace(/\r\n/g, '\n');
export function trozos(txt = ejemplo) {
  const entre = (desde, hasta, conHasta = false) => {
    const i = txt.indexOf(desde), j = txt.indexOf(hasta, i);
    if (i < 0 || j < 0) throw new Error(`El ejemplo ya no tiene «${desde}» … «${hasta}»: revisa qué parte dibuja la tarjeta.`);
    return txt.slice(i, conHasta ? j + hasta.length : j);
  };
  return [entre('const PORFOLIO = {', '\n};', true), entre('// QR:inicio', '// QR:fin'), entre('const seguro =', '\n', true),
    entre('function partir(', "$('descargar')")].join('\n');
}

// `k` escala todo desde el lienzo de 1200 × 630.
const html = (w, h) => { const k = w / 1200, px = (n) => `${Math.round(n * k)}px`; return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${rd('fonts.css')}
*{margin:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:${PAPEL}}
.c{position:relative;width:${w}px;height:${h}px;padding:${px(52)} ${px(72)};color:${TINTA};font-family:Inter,sans-serif;overflow:hidden;
  background-image:linear-gradient(rgba(26,23,20,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(26,23,20,.045) 1px,transparent 1px);background-size:${px(72)} ${px(72)}}
.bg{position:absolute;width:${px(760)};height:${px(760)};right:${px(-270)};top:${px(-40)};opacity:.07}
.mk{position:absolute;width:${px(34)};height:${px(34)};border-color:rgba(26,23,20,.35);border-style:solid;border-width:0}
.tl{top:${px(24)};left:${px(24)};border-top-width:1px;border-left-width:1px}.tr{top:${px(24)};right:${px(24)};border-top-width:1px;border-right-width:1px}
.bl{bottom:${px(24)};left:${px(24)};border-bottom-width:1px;border-left-width:1px}.br{bottom:${px(24)};right:${px(24)};border-bottom-width:1px;border-right-width:1px}
header img{position:relative;height:${px(34)}}
.mono{position:relative;margin-top:${px(58)};font-family:"Space Mono",monospace;font-size:${px(16)};letter-spacing:.18em;text-transform:uppercase;color:${APAGADO}}
h1{position:relative;margin-top:${px(18)};font-family:"Source Serif 4",serif;font-weight:700;font-size:${px(58)};line-height:1.06;letter-spacing:-.01em;max-width:${px(600)}}
h1 em{font-style:normal;color:${ACENTO}}
p.sub{position:relative;margin-top:${px(24)};font-size:${px(23)};line-height:1.4;color:${APAGADO};max-width:${px(580)}}
.url{position:absolute;left:${px(72)};bottom:${px(50)};font-family:"Space Mono",monospace;font-weight:700;font-size:${px(18)};letter-spacing:.06em;color:${ACENTO}}
canvas{position:absolute;right:${px(96)};top:${px(62)};width:${px(404)};height:${px(505)};border:1px solid ${RAYA}}
.inv{position:absolute;right:${px(96)};top:${px(578)};font-family:"Space Mono",monospace;font-size:${px(11)};letter-spacing:.06em;color:${APAGADO}}
</style></head><body><div class="c">
<img class="bg" src="${gimbal}" alt="">
<i class="mk tl"></i><i class="mk tr"></i><i class="mk bl"></i><i class="mk br"></i>
<header><img src="${ASSETS.lockupInk}" alt="Cardan School"></header>
<p class="mono">Tu porfolio · Una página</p>
<h1>Lo que has construido con IA, <em>en una página.</em></h1>
<p class="sub">Tu asistente lo escribe contigo, sin inventar nada. Lo publicas tú, con tu tarjeta de builder y su QR.</p>
<span class="url">www.cardanschool.com</span>
<canvas id="lienzo" width="1080" height="1350"></canvas>
<p class="inv">Ejemplo con datos inventados</p>
</div>
<script>
${trozos().replace(/<\/script/gi, '<\\/script')}
dibujarTarjeta(document.getElementById('lienzo'));
</script></body></html>`; };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const browsers = [process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const browser = browsers.find((b) => b && fs.existsSync(b));
  if (!browser) { console.error('No encuentro Chrome ni Edge: pásame la ruta con CHROME=<ruta>.'); process.exit(1); }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'porfolio-og-'));
  fs.mkdirSync(path.join(docs, 'img'), { recursive: true });
  for (const [w, h, out] of [[1200, 630, path.join(docs, 'og.png')], [1280, 640, path.join(docs, 'img', 'repo.png')]]) {
    const page = path.join(dir, `${w}.html`);
    fs.writeFileSync(page, html(w, h));
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--user-data-dir=${path.join(dir, 'perfil')}`,
      `--screenshot=${out}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
    console.log(`${w} × ${h} → ${path.relative(path.join(here, '..'), out)}`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
