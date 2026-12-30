# Reglas de trabajo — Calendario de Adviento

Metodología heredada de InSIS (`C:\0002-SIS-WEBS\0001-sis-web`), adaptada a
este proyecto el 2026-11-30 y achicada el 2026-12-30 (DEC-010). Lo
propio de InSIS (Firebase, staging/producción de InSIS, `public/sis/index.html`,
permisos `perm()`/`tienePermiso()`) no se trajo. Las reglas concretas de este proyecto están en "El proyecto", al final.

## Sincronización

- Al arrancar cualquier tarea, `git status` y `git pull` antes de tocar
  código; si hay cambios locales que no son de esta sesión, avisar antes de
  seguir.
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

## Controles automáticos

- `.claude/hooks/guardia.js` (hook de `.claude/settings.json`) revisa cada
  comando que corre Claude: bloquea subir `contenido/`, `.clave` o `.env`, y
  pide confirmación antes de un push a `main` o de lanzar la Action.
- Si bloquea algo, no se busca otra forma de correrlo: se avisa y se arregla
  la causa. No cubre los comandos que se escriben a mano en una terminal.
- Su aviso no reemplaza el resumen previo al deploy.

## Nivel de control según el tamaño del cambio

La decisión de en cuál cae cada tarea la hago yo al arrancarla; si dudo,
pregunto.

**Cambio de fondo:** feature nueva, cambio de la forma de los datos, algo que
toca varios módulos a la vez, o cualquier cosa con impacto de seguridad.
- Antes de programar: alcance, qué se puede romper y notas de prueba
  (`hduck-prueba-cambio`).
- Se usan los procedimientos de la tabla que correspondan, no todos.

**Ajuste puntual:** fix acotado, cambio visual o de texto, cargar un día con
estilos que ya existen, un valor o un caso borde.
- Tests relacionados; navegador solo si es visual o interactivo.
- Si en el medio aparece algo de fondo (cambia lo que reciben otros
  llamadores o lectores de un dato; ver `hbob-impacto-cambio`), pasa a
  cambio de fondo antes de seguir.

## Equipo de ingenieros — según lo que toca el cambio

No hay roll-call de los 7 ni saludos. Se usa el procedimiento de quien
corresponde al tema, y la ficha del ingeniero solo si Franco lo llama o si
hace falta su criterio:

| Si el cambio toca | Se usa |
|---|---|
| Alcance dudoso, decisión con opciones, algo que se posterga | Paul: `hpaul-decision-log`, `hpaul-triage` |
| Lógica de `scripts/` o de `sitio/app.js` que usan otras partes | Bob: `hbob-impacto-cambio` |
| Algo que se ve | Jay: `hjay-identidad-visual`, `hjay-verificacion-visual` |
| La Action, Pages o publicar | Roy: `hroy-deploy` |
| Código con tests, o un test en rojo | Duck: `hduck-prueba-cambio`, `hduck-test-en-rojo` |
| Cifrado, la clave o qué días se publican | Julia: `hjulia-revision-cambio` |
| El formato de `dia.json` o de `indice.json` | Gary: `hgary-cambio-datos` |

En la bitácora, cada cambio de fondo lleva una línea **Procedimientos:** con
los que se usaron de verdad y qué encontró cada uno. Si no se usó ninguno, se
dice.

### Skill complementario: hjay-identidad-visual

Criterio de diseño propio de Franco, de uso general. Aplicarla en cualquier
tarea que toque diseño visual, mockup o interfaz, aunque sea un ajuste
puntual.

### Skill complementario: convenciones-tecnicas

Catálogo por tema de cuidados de este proyecto aprendidos a los golpes.
Cuando se corrija un bug o se establezca un cuidado
reutilizable, sumarlo ahí antes de cerrar.

## El proyecto

- Calendario de 30 puertas (1 al 30 de diciembre de 2026) para Noelia, hasta el
  aniversario del 30/12. Página estática en `sitio/`, sin build ni dependencias.
- Publicación: GitHub Pages con la Action `.github/workflows/publicar.yml`, que
  corre a la medianoche de Argentina y publica solo los días que ya tocan
  (DEC-001).
- **Nunca subir `contenido/` ni `.clave`:** el repo es público y ahí está el
  contenido en claro. Al repo va solo `cifrado/`. Antes de cada commit, revisar
  que `git status` no muestre nada de esas dos rutas (además lo frena la
  guardia).
- Nunca leer ni mostrar el contenido de `contenido/` más allá de lo que pida la
  tarea: es personal de Franco y Noelia.
- Verificación: `npm test` y, si es visual, `npm run ejemplo` en el navegador (celu
  y escritorio).
