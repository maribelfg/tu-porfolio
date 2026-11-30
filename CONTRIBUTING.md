# Proponer una mejora

Tu porfolio es de código abierto: cualquiera puede proponerle cambios con un *pull request*. Si no lo has hecho
nunca, pídeselo a tu asistente con esta frase y te acompaña paso a paso, sin enviar nada sin tu OK:

«Quiero proponer una mejora a Tu porfolio»

## Qué se acepta

- **Arreglos:** algo que no funciona como dice `AGENTS.md`, o que se ve mal en la página o en la tarjeta (en un móvil,
  en un navegador, con un nombre largo).
- **Textos más claros:** una instrucción que se puede leer de dos maneras, un paso que falta, una palabra que confunde.
- **Casos que faltan:** un tipo de proyecto o de perfil que las preguntas no recogen bien.

## Qué no

- Cambios que rompan el formato del archivo (el bloque `PORFOLIO`, un solo archivo sin nada de internet) o el
  generador del QR.
- Dependencias, scripts que se ejecuten en el equipo de quien la usa o cualquier cosa que cargue algo de internet.
- Cambios que hagan inventar o engordar proyectos, resultados o cifras.

## Antes de enviarlo

- **Nada de tu porfolio.** Ni tus proyectos, ni tus clientes, ni tus enlaces: un *pull request* es público. Si hace
  falta un caso, invéntalo, como el de [`ejemplo/porfolio.html`](ejemplo/porfolio.html).
- Si cambias `AGENTS.md`, cuenta en el *pull request* cómo lo has probado.
- `npm test` pasa (Node 18 o superior, sin instalar nada).

Lo revisa el equipo de Cardan School. Puede que te pidamos cambios o que no lo incorporemos; en los dos casos te
diremos por qué.
