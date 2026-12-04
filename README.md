# Tu porfolio · Lo que has construido con IA, en una página

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=tu-porfolio&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

Haz con tu asistente de IA tu porfolio: quién eres, qué buscas en 2027 y lo que has construido, cada proyecto con
el problema, qué hiciste y el resultado. Es **un solo archivo** que publicas gratis en GitHub Pages, y lleva tu
**tarjeta de builder**: una imagen para compartir con un código QR que lleva a tu página.

Pega esto en Claude, ChatGPT, Gemini o el agente que uses en tu ordenador:

```
Haz mi porfolio siguiendo github.com/CardanSchool/tu-porfolio
```

Si solo quieres la tarjeta:

```
Haz mi tarjeta de builder siguiendo github.com/CardanSchool/tu-porfolio
```

Mira antes el de ejemplo: [cardanschool.github.io/tu-porfolio](https://cardanschool.github.io/tu-porfolio/).

**In English.** Tu porfolio helps you build, with your AI assistant, a one-page portfolio of what you've built with
AI and a shareable builder card with a QR code, in a single HTML file you publish for free. For now it works in
Spanish.

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md):

1. **Lo que puede leer**, solo si le dejas, fuente por fuente: tus repositorios (solo el nombre, el README y la
   fecha), tu CV o tu Builder Recap.
2. **Unas preguntas, de una en una:** cómo quieres aparecer, qué buscas en 2027, tus proyectos, tus enlaces y el
   aspecto: tres plantillas (editorial, minimal y cuadrícula), cinco paletas (una con fondo oscuro) y tres letras
   para los títulos.
3. **Te enseña los textos**, los ajustáis y escribe `porfolio.html`.
4. **Antes de publicar, la lista** de todo lo que va a salir en la página, para que confirmes que puede ser público.
5. **Lo publicas tú** en GitHub Pages, guiada paso a paso.
6. **Descargas tu tarjeta**, con el QR a tu página.

Hay uno completo, con datos inventados, en [`ejemplo/porfolio.html`](ejemplo/porfolio.html). Descárgalo y ábrelo
con doble clic, o míralo en [la página](https://cardanschool.github.io/tu-porfolio/).

## Lo que cumple

- **Nada inventado ni engordado.** Cada resultado con número dice de dónde sale. Si pides que ponga una cifra que
  no tienes, no la pondrá.
- **Sin clientes ni tu empresa**, salvo que sean públicos y lo pidas. Ningún repositorio privado.
- **Un solo archivo sin nada de internet**, también el código QR: lo genera el propio archivo.
- **Si tienes tu [Builder Recap](https://github.com/CardanSchool/builder-recap)**, tus cifras del año van en «Mi
  año construyendo con IA», con su origen.
- **Lo publicas tú.** Tu asistente no sube nada por su cuenta.

## Preguntas frecuentes

**¿Qué es Tu porfolio?**
Una herramienta abierta de Cardan School para enseñar lo que has construido con IA. Con tu asistente haces un solo
archivo, `porfolio.html`: quién eres, qué buscas en 2027 y tus proyectos, cada uno con el problema, qué hiciste y
el resultado. Lo publicas en GitHub Pages y lleva tu tarjeta de builder, una imagen para compartir con un código QR
que lleva a tu página.

**¿Con qué asistentes funciona?**
Con el que ya uses: Claude, ChatGPT, Gemini o un agente que trabaje en tu ordenador. Le pegas la frase «Haz mi
porfolio siguiendo github.com/CardanSchool/tu-porfolio». Si puede escribir archivos, lo guarda en una carpeta
`mi-porfolio`; si es un chat, te da el archivo o, si no puede, el archivo entero para copiar y cómo guardarlo.

**¿Qué me pregunta?**
Pocas cosas, de una en una: cómo quieres aparecer (tu nombre y una frase de quién eres; si no la tienes, te propone
tres a partir de tus proyectos), qué buscas en 2027, tus proyectos (entre dos y seis), tus enlaces y el aspecto (plantilla, paleta y letra; si
prefieres, elige por ti). Antes, si le
dejas, puede leer tus repositorios (solo el nombre, el README y la fecha), tu CV o tu Builder Recap, fuente por
fuente.

**¿Y si solo quiero la tarjeta?**
Pega «Haz mi tarjeta de builder siguiendo github.com/CardanSchool/tu-porfolio». Si ya tienes tu `porfolio.html`,
sale de ahí sin preguntar nada. Si no, te pregunta cómo quieres aparecer, tu frase, qué buscas en 2027 y a dónde
lleva el QR, y te hace el mismo archivo sin proyectos. La tarjeta es una imagen de 1080 × 1350 con tu nombre, tu
frase, lo que buscas y el QR.

**¿Puede inventar o engordar mis resultados?**
No. Cada problema, cada cosa que hiciste y cada resultado salen de lo que le cuentas o de lo que le dejas leer. Un
resultado con número dice de dónde sale («medido durante seis semanas»); si no hay número, se cuenta sin él. Si le
pides que ponga una cifra que no tienes, no la pone.

**¿Qué sale en internet?**
Solo lo que confirmes. Antes de publicar, tu asistente te enseña en una lista todo lo que va a salir en la página:
tu nombre y tu frase, los títulos de los proyectos, cada cifra, cada contacto y cada enlace. Sin clientes ni tu
empresa salvo que sean públicos y lo pidas, y ningún repositorio privado. Correo o teléfono, solo si los pides: la
página es pública y la encuentran los buscadores.

**¿Quién lo publica?**
Tú. Tu asistente te da los pasos, de uno en uno: una cuenta en github.com, un repositorio público llamado
`<tu-usuario>.github.io`, subir el archivo como `index.html` y activar Pages. Solo si le pides que lo haga y puede,
lo hace, confirmando antes de crear el repositorio y antes de subir. Después, escanea el QR de tu tarjeta con el
móvil antes de compartirla.

**¿Cuánto cuesta?**
Nada. Es de código abierto, con licencia MIT, y no hay nada que instalar: funciona con el asistente que ya
tienes. Publicar una página pública en GitHub Pages tampoco cuesta nada.

## Para desarrollar

El producto es `AGENTS.md` y el porfolio de ejemplo: no hay nada que instalar ni que se ejecute en el equipo de
quien lo usa, más allá de abrir su archivo en el navegador.

```
npm run build   # regenera docs/ (la página, el ejemplo y llms.txt) desde src/, el README y ejemplo/
npm test        # sin dependencias ni red; Node 18 o superior
```

- `AGENTS.md`: lo que hace el asistente.
- `ejemplo/porfolio.html`: el porfolio de referencia. Los tests comprueban que cumple el contrato del archivo y que
  el generador de QR hace códigos bien formados en sus diez versiones (tamaño, localizadores, temporización e
  información de formato y de versión).
- `src/`: la página de `docs/` (un solo HTML, sin nada externo, con el ejemplo al lado para verlo). Las preguntas
  frecuentes de la página y de `docs/llms.txt` salen de este README. `node src/og-image.mjs` dibuja las imágenes
  de los enlaces con la tarjeta del ejemplo.
- `test/`: los tests, incluido que los textos siguen la marca, que la página no carga nada de fuera y que cada
  enlace a la web de la escuela dice de dónde viene.

**Que el QR se lee de verdad** se comprueba a mano, con un decodificador independiente, cada vez que alguien toca
el bloque entre `QR:inicio` y `QR:fin`:

```
npm install --prefix <carpeta-temporal> jsqr@1.4.0 --ignore-scripts
node herramientas/leer-qr.cjs <carpeta-temporal>
```

Tiene que decir «Leídos bien: 22 de 22».

Para proponer una mejora, pégale a tu asistente «Quiero proponer una mejora a Tu porfolio» y te acompaña paso a paso.
Qué se acepta, en [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licencia

Código con licencia [MIT](LICENSE). Hecho por
[Cardan School](https://www.cardanschool.com/es?utm_source=tu-porfolio&utm_medium=readme&utm_campaign=adviento-2026).
Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1
([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia.

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [Platón](https://github.com/CardanSchool/platon): tu prioridad del trimestre, revisada cada viernes con tu
  asistente de IA.
- El calendario de adviento de Cardan School: Tu porfolio es el día 11. Cada día, una herramienta nueva en
  [www.cardanschool.com/adviento](https://www.cardanschool.com/adviento?utm_source=tu-porfolio&utm_medium=readme&utm_campaign=adviento-2026).
