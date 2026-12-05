# Publicación: GitHub Actions y Pages

## El cron programado no es puntual

- **Qué cuidar:** los `schedule` de GitHub Actions se demoran, a veces horas
  y hasta casi un día. Si un día tiene que abrir a la medianoche, no alcanza
  con el cron: hay que lanzar una corrida a mano (`gh workflow run
  publicar.yml`) poco después de las 00 o resolver BL-007.
- **Por qué:** la corrida de las 00:07 del 1/12 corrió a las 17:54 de ese día.
  El día 1 abrió a tiempo solo porque se lanzó a mano a las 00:00:30.
- **Dónde está bien:** `.github/workflows/publicar.yml` tiene dos crons y
  `workflow_dispatch`. Ver BL-004 y BL-007 en `docs/backlog.md`.

## Una corrida que falla en el deploy puede ser de GitHub

- **Qué cuidar:** "Fetching artifact metadata failed" / "No artifacts named
  github-pages" en `deploy-pages` es un error pasajero de GitHub: se vuelve a
  correr. Antes de tocar el workflow, mirar si la corrida siguiente salió bien.
- **Por qué:** pasó el 1/12 a las 17:54 y la corrida de la hora siguiente salió
  en verde sin cambios.
- **También:** "Deployment failed, try again later" es del mismo tipo. Para
  re-correr hace falta la cuenta de Franco (`GH_TOKEN=$(gh auth token --user
  FranAgo)`); con la de la empresa da "Must have admin rights". Si el re-run
  vuelve a fallar, una corrida nueva (`gh workflow run publicar.yml`) salió
  bien al primer intento (2026-12-05), con githubstatus.com sin incidentes.

## Probar lo cifrado antes de subirlo

- **Qué cuidar:** después de `npm run cifrar`, armar el sitio desde `cifrado/`
  con la fecha del día (`node scripts/construir.js --origen cifrado --fecha
  2026-12-NN --salida <carpeta temporal>`) y ver que salgan todos los
  archivos. Con la cuenta de GitHub, `gh` necesita `GH_TOKEN=$(gh auth token
  --user FranAgo)`, porque la cuenta activa es la de la empresa.
- **Por qué:** así se comprobó el día 1 antes del push (2026-11-30).

## La corrida del push también se puede demorar

- **Qué cuidar:** después de un push, si la corrida no aparece en
  `gh run list` en ~3 minutos, lanzar `gh workflow run publicar.yml` y
  verificar `indice.json` y los archivos del día con `curl`. Las dos corridas
  publican lo mismo; la segunda espera en la fila (`concurrency: pages`).
- **Por qué:** el 2026-12-03 la corrida del push de la pila tardó más de 5
  minutos en aparecer.
