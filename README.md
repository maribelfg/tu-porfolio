# Tu porfolio · Lo que has construido con IA, en una página

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es) · YOUR AI-NATIVE SCHOOL.**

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

**In English.** Tu porfolio helps you build, with your AI assistant, a one-page portfolio of what you've built with
AI and a shareable builder card with a QR code, in a single HTML file you publish for free. For now it works in
Spanish.

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md):

1. **Lo que puede leer**, solo si le dejas, fuente por fuente: tus repositorios (solo el nombre, el README y la
   fecha), tu CV o tu Builder Recap.
2. **Unas preguntas, de una en una:** cómo quieres aparecer, qué buscas en 2027, tus proyectos y tus enlaces.
3. **Te enseña los textos**, los ajustáis y escribe `porfolio.html`.
4. **Antes de publicar, la lista** de todo lo que va a salir en la página, para que confirmes que puede ser público.
5. **Lo publicas tú** en GitHub Pages, guiada paso a paso.
6. **Descargas tu tarjeta**, con el QR a tu página.

Hay uno completo, con datos inventados, en [`ejemplo/porfolio.html`](ejemplo/porfolio.html). Descárgalo y ábrelo
con doble clic.

## Lo que cumple

- **Nada inventado ni engordado.** Cada resultado con número dice de dónde sale. Si pides que ponga una cifra que
  no tienes, no la pondrá.
- **Sin clientes ni tu empresa**, salvo que sean públicos y lo pidas. Ningún repositorio privado.
- **Un solo archivo sin nada de internet**, también el código QR: lo genera el propio archivo.
- **Si tienes tu [Builder Recap](https://github.com/CardanSchool/builder-recap)**, tus cifras del año van en «Mi
  año construyendo con IA», con su origen.
- **Lo publicas tú.** Tu asistente no sube nada por su cuenta.

## Para desarrollar

No hay nada que instalar. `npm test` (Node 18 o superior, sin dependencias ni red) comprueba que el ejemplo cumple
el contrato del archivo y que el generador de QR hace códigos bien formados en sus diez versiones (tamaño,
localizadores, temporización e información de formato y de versión).

**Que el QR se lee de verdad** se comprueba a mano, con un decodificador independiente, cada vez que alguien toca
el bloque entre `QR:inicio` y `QR:fin`:

```
npm install --prefix <carpeta-temporal> jsqr@1.4.0 --ignore-scripts
node herramientas/leer-qr.cjs <carpeta-temporal>
```

Tiene que decir «Leídos bien: 22 de 22».

## Licencia

[MIT](LICENSE). Hecho por [Cardan School](https://www.cardanschool.com/es).
