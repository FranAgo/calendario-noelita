# Backlog — ideas sin formalizar

Datos del proyecto que mantiene la skill `hpaul-triage` (ahí están el
formato de cada ítem y cuándo agregar, priorizar o formalizar).

Organización: ítems agrupados bajo `## Sesión YYYY-MM-DD`, con ID `BL-00X`
global y secuencial.

---

## Sesión 2026-11-30

- **BL-001 — Cuenta y nombre del repo en GitHub.** `gh` está logueado con `gestion-sis` (la cuenta de la empresa). La dirección del sitio muestra la cuenta (`<cuenta>.github.io/<repo>`). Decidir con qué cuenta publicar antes del primer push. Estado: Formalizado (2026-11-30: cuenta personal `FranAgo`, repo `calendario-noelita`).
- **BL-002 — Achicar fotos automáticamente al cifrar.** Hoy queda en manos de Franco (ver `docs/como-cargar-un-dia.md`). Hacerlo sin dependencias en Node no es trivial. Estado: Propuesto.
- **BL-003 — Pieza que se junta cada día y arma un mensaje el día 30.** Idea de la investigación inicial: cada puerta suma una letra o un pedazo de foto. Estado: Formalizado (2026-11-30: lo resuelve la constelación de DEC-003, donde las líneas arman el corazón y el día 30 se enciende).
- **BL-005 — Probar en un celular real.** Tocar estrellas vecinas (quedan a ~30px), las animaciones y el modo de movimiento reducido. Antes del 1/12. Estado: Propuesto.
- **BL-004 — Probar la Action programada antes de la primera medianoche.** Correrla a mano una vez (workflow_dispatch) y confirmar que publica, antes del 1/12 00:07. Estado: En curso (2026-11-30: la corrida del push salió en verde y publicó. 2026-12-01: el día 1 salió con una corrida a mano a las 00:00:30. 2026-12-03: las corridas programadas andan, pero GitHub las demoró horas, a veces casi un día entero (la de las 00:07 del 1/12 corrió a las 17:54). Una falló por un error pasajero de GitHub al publicar y la siguiente salió bien. Ver BL-007).
- **BL-006 — Cargar el contenido real de la puerta 1 antes de la medianoche del 30/11.** Sin contenido, la estrella 1 queda "se está encendiendo". Estado: Formalizado (2026-12-01: publicado a las 00:00:44 con una corrida a mano; `dias:[1]`, día 2 da 404).

## Sesión 2026-12-03

- **BL-007 — Publicación a la medianoche que no dependa del cron de GitHub.** El cron programado de GitHub Actions se demora horas (ver BL-004). Con cada día cargado de antemano, la estrella puede abrir tarde. Opciones: lanzar la corrida a mano cerca de las 00 (lo que se hizo el 1/12), un disparador externo que llame a `workflow_dispatch` (necesita un token con permiso de Actions) o una tarea programada desde la PC. Estado: Propuesto.
- **BL-008 — Contenido de los días 2 y 3.** Ya pasaron y no tienen contenido. Sus estrellas dicen "se está encendiendo" hasta que se carguen. Estado: Formalizado (2026-12-03: días 2 y 3 cargados y publicados).
- **BL-009 — Botón para silenciar el sonido.** Hoy las campanitas suenan siempre que hay un toque. Decidir si hace falta un botón de silencio. Estado: Propuesto.
- **BL-010 — Pasar el video del día 2 a 720p si en el celu se sigue trabando.** Hoy pesa 18 MB en 1080x1920. En 720p quedaría en unos 6-7 MB y le costaría mucho menos al celu. Necesita ffmpeg (instalado el 2026-12-04 con winget, paquete Gyan.FFmpeg). Estado: Propuesto (2026-12-03: primero probar en el celu el arreglo de pausar las animaciones; 2026-12-04: ya se puede hacer, el video del día 4 se pasó así a 720p y quedó en 2,9 MB).

## Sesión 2026-12-08

- **BL-011 — Contenido de los días 7 y 8.** Ya pasaron (hoy es 8/12) y no tienen contenido: sus estrellas dicen "se está encendiendo". Estado: Propuesto. (2026-12-30: el día 7 está armado y cifrado, falta el OK para subirlo; siguen sin contenido los días 8 a 30. 2026-12-30, más tarde: el día 7 está publicado y el 8, armado. 2026-12-30, noche: 8 y 9 cargados; faltan 10 a 30.)
- **BL-012 — Ubicar las otras tres fotos del día 6.** Franco mandó 3 fotos más (mate gigante y caballo blanco) y dijo que después dice cómo van. Están achicadas y sin metadatos en `contenido/pendientes-dia-06/` (fuera del repo). La pila ya tiene `"marco": "deltarune"` probado. Estado: Formalizado (2026-12-08: van en una pila deltarune con el sonido de Franco y su texto en letra normal).
- **BL-013 — Probar la canción del día 7 en un iPhone real.** Que arranque al tocar la estrella y que se corte al abrir (el iPhone no deja bajar el volumen desde la página, así que se espera un corte seco). Estado: Propuesto (2026-12-30).
