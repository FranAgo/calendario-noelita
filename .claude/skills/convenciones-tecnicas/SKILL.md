---
name: convenciones-tecnicas
description: >
  Catálogo de cuidados del Calendario de Adviento aprendidos de bugs
  reales, un archivo por tema. Activar si la tarea toca alguno de los
  temas listados acá, aunque no se lo nombre. Temas: interfaz (carta,
  recuadros con overflow, marcas de texto *...* y ~...~, SVG animado en
  img, verificar animaciones en el panel, convertir videos del celu y
  sacarles el GPS, capturas en tamaño celu, escenas armadas con íconos,
  ligaduras entre letras sueltas, ids de símbolos repetidos, panel del
  navegador oculto, rendimiento de animaciones con filter y del cielo, audio que
  arranca con un toque, textos personales fuera del código);
  publicación (cron de GitHub
  demorado, publicar a la medianoche, errores pasajeros de Pages, probar
  lo cifrado antes del push).
---

# Convenciones técnicas — cuidados que ya aprendimos

Catálogo por tema, no por sesión ni por fecha de sesión. Cada tema tiene
su propio archivo en este mismo directorio — leé SOLO el que aplica a la
tarea actual.

## Temas disponibles

- `interfaz.md`: carta del día, efectos de texto, dibujos SVG, videos y
  fotos del celu, y cómo verificar animaciones.
- `publicacion.md`: GitHub Actions, Pages y la publicación de cada día.

## Cómo mantenerlo

Si en una sesión se corrige un bug o se establece un cuidado que
aplicaría a futuros cambios similares (no específico de esa tarea
puntual):

1. Si el tema ya existe en la lista de arriba, agregar una sección nueva
   al archivo de ese tema con tres partes: qué cuidar, por qué (con
   referencia a dónde se aprendió) y dónde ya está bien hecho en el código
   real.
2. Si es un tema nuevo, crear su archivo en este directorio, sumarlo a la
   lista "Temas disponibles" de arriba, **y sumar el tema a la
   `description` del frontmatter** — esa descripción es lo único que se
   carga siempre en cada sesión. Un tema que no está en la `description`
   corre el riesgo de que una sesión futura ni se entere de que existe.
   - La `description` se mantiene como lista de palabras clave, no como
     explicación por tema.
   - Si la lista pasa de 8-10 entradas, reconsiderar la estructura
     (partir el skill por dominio) en vez de seguir agregando.
   - El listado de skills corta la `description` cerca de los 1.500
     caracteres: mantenerla por debajo de 1.400.

Todo esto antes de cerrar la sesión, mismo criterio que la bitácora y el
backlog.

No es uno de los 7 ingenieros ni un reemplazo del roll-call: es
referencia que cualquiera de ellos aplica al implementar. No es un manual
de estilo general: solo entra un cuidado que salió de un bug o un error
real de este proyecto.
