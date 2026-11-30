# Seguridad

Si encuentras un fallo de seguridad, **no abras un issue público**. Usa «Report a vulnerability» en la pestaña
Security de este repositorio: el informe nos llega solo a nosotros.

Esta herramienta son instrucciones (`AGENTS.md`) que sigue el asistente de cada persona, y un porfolio de ejemplo.
El código de `src/` solo monta la página de `docs/`, que no guarda ni envía nada. Lo que prometen, y que está escrito
como tests:

- El porfolio es un solo archivo que no carga nada de internet; el código QR lo genera el propio archivo.
- Lo que escribe la persona se pinta siempre como texto, nunca como HTML, y los enlaces solo pueden ser `http` o
  `https`.
- Las instrucciones solo leen lo que la persona autoriza, no nombran repositorios privados ni clientes que no sean
  públicos, y le enseñan la lista de todo lo que va a salir antes de publicar.
- El asistente no publica nada por su cuenta.

Si ves que un asistente, siguiendo `AGENTS.md`, publica algo que no debía o inventa un resultado, cuéntanoslo
igual: lo arreglamos en las instrucciones.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
