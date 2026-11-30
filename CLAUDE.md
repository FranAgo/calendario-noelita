# Reglas de trabajo — Calendario de Adviento

Metodología heredada de InSIS (`C:\0002-SIS-WEBS\0001-sis-web`), adaptada a
este proyecto el 2026-11-30. Lo propio de InSIS (Firebase, staging/producción
de InSIS, `public/sis/index.html`, permisos `perm()`/`tienePermiso()`) no se
trajo. Cuando se defina el stack y la infraestructura de este proyecto, sus
reglas concretas se suman acá.

## Sincronización

- El proyecto todavía no es un repo git. Cuando lo sea: al arrancar cualquier
  tarea, `git status` y `git pull` antes de tocar código; si hay cambios
  locales que no son de esta sesión, avisar antes de seguir.
- Al cerrar una tarea con cambios validados: proponer commit con mensaje
  descriptivo y push. No dejar cambios a medias de una sesión a otra.

## Deploy — siempre con aprobación explícita

- Cada deploy a un ambiente compartido sigue `hroy-deploy` (piezas, orden,
  vuelta atrás escrita antes, verificación de lo publicado).
- Antes de cada deploy: resumen corto de qué cambió y pregunta explícita.
  Si hay staging y producción, son dos confirmaciones separadas; nunca los
  dos en la misma tanda de aprobación implícita.
- Después de un deploy a prueba: parar y esperar a que el usuario confirme
  en texto que lo probó. "Tests en verde" no es "probado".
- Si la respuesta es ambigua ("dale" después de un mensaje con varios
  temas), pedir confirmación puntual de qué se aprueba.

## Bitácora de sesiones

- Cada sesión de trabajo real sobre código se resume al cierre en
  `docs/bitacora/YYYY-MM.md`, un archivo por mes calendario.
- Antes de escribir: verificar la fecha real del sistema. Si el archivo del
  mes no existe, crearlo con encabezado `# Bitácora — <Mes> <Año>`. No
  mezclar meses en un archivo.
- Al abrir un mes nuevo: repasar tests en cuarentena (`todo`) y proponer la
  sesión de salud de código (`hbob-salud-codigo`) si hay ítems "salud de
  código" en el backlog, y la revisión de infraestructura
  (`hroy-estado-infra`). Arrancan solo con el OK del usuario.
- Cada entrada: fecha, qué se hizo, qué se decidió, qué se verificó y qué
  quedó pendiente. Es una bitácora, no una transcripción.

## Registros del proyecto

- Sistema de diseño: `docs/DESIGN.md` (lo mantiene Jay).
- Backlog de ideas sin formalizar: `docs/backlog.md` (`hpaul-triage`).
- Decisiones en formato ADR: `docs/decisiones.md` (`hpaul-decision-log`).
- Mapa de datos: `docs/datos/modelo.md` (Gary). Inventario de
  infraestructura: `docs/infra/inventario.md` (Roy).
- Mejora de los skills del equipo: `docs/skills/METODOLOGIA.md` (proceso) y
  `docs/skills/INVENTARIO.md` (estado de cada skill).
- Las skills de `.claude/skills/` no guardan datos del proyecto: son
  procedimientos. Los datos van en `docs/`.

## Checklist de cierre de sesión

1. Backlog: anotar lo que se postergó y no quedó registrado (`hpaul-triage`).
2. Decisiones: registrar las que tuvieron opciones reales (`hpaul-decision-log`).
3. `convenciones-tecnicas`: sumar cualquier cuidado reutilizable aprendido.
   Si hubo cambios visuales, revisar que `docs/DESIGN.md` siga diciendo lo
   que hace el código.
4. Bitácora del mes.
5. Proponer commit y, con el OK, push.

## Nivel de control según el tamaño del cambio

La decisión de en cuál cae cada tarea la hago yo al arrancarla; si dudo,
pregunto.

**Cambio de fondo** (proceso completo): feature nueva, cambio de modelo de
datos, algo que toca varios módulos a la vez, o cualquier cosa con impacto
de seguridad.

**Ajuste puntual** (proceso liviano): fix acotado, cambio visual/copy, ajuste
de un valor o de un caso borde — algo que se explica en una o dos frases y
no cambia contratos.
- Roll-call liviano: una línea con qué rol(es) son relevantes y su aporte
  concreto, sin saludo de los 7.
- Verificación liviana: tests relacionados; verificación en el navegador
  solo si es visual/interactivo y no se confirma por test.
- Si en el medio aparece algo de fondo (cambia lo que reciben otros
  llamadores o lectores de un dato; ver `hbob-impacto-cambio`), escalar al
  proceso completo antes de seguir.

## Equipo de ingenieros (Agent Skills) — proceso completo

Los 7 ingenieros (Paul, Bob, Jay, Roy, Duck, Julia, Gary) están en
`.claude/skills/`, cada uno con su `SKILL.md`.

Al arrancar un **cambio de fondo**, invocar los 7 — paul-engineer-pm,
bob-engineer-backend, jay-engineer-frontend,
roy-engineer-devops-infraestructura, duck-engineer-qa-testing,
julia-engineer-appsec, gary-engineer-dba — en ese orden, cada uno con su
saludo de entrada.

**Invocarlos no alcanza: cada uno tiene que actuar.** Paul define alcance y
contrato con lo ya construido; Bob señala qué contratos técnicos no se
pueden romper; Jay implementa o da su opinión de diseño/UX; Roy marca
implicancias de infra/deploy; Duck verifica con evidencia propia (grep,
lectura de código, tests corridos); Julia revisa superficie de seguridad;
Gary confirma impacto (o no) en los datos guardados, nombrando quién lee lo
que cambia. En tareas de un solo dominio el aporte de los demás puede ser
breve, pero real. Los ajustes chicos siguientes dentro de la misma tarea no
re-invocan a los 7.

### Skill complementario: hjay-identidad-visual

Criterio de diseño propio de Franco, de uso general. Aplicarla en cualquier
tarea que toque diseño visual, mockup o interfaz, aunque sea un ajuste
puntual.

### Skill complementario: convenciones-tecnicas

Catálogo por tema de cuidados de este proyecto aprendidos a los golpes.
Arranca vacío. Cuando se corrija un bug o se establezca un cuidado
reutilizable, sumarlo ahí antes de cerrar.

## El proyecto

- Calendario de 30 puertas (1 al 30 de diciembre de 2026) para Noelia, hasta el
  aniversario del 30/12. Página estática en `sitio/`, sin build ni dependencias.
- Publicación: GitHub Pages con la Action `.github/workflows/publicar.yml`, que
  corre a la medianoche de Argentina y publica solo los días que ya tocan
  (DEC-001).
- **Nunca subir `contenido/` ni `.clave`:** el repo es público y ahí está el
  contenido en claro. Al repo va solo `cifrado/`. Antes de cada commit, revisar
  que `git status` no muestre nada de esas dos rutas.
- Nunca leer ni mostrar el contenido de `contenido/` más allá de lo que pida la
  tarea: es personal de Franco y Noelia.
- Verificación: `npm test` y, si es visual, `npm run ejemplo` en el navegador (celu
  y escritorio).
