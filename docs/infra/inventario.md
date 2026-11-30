# Inventario de infraestructura — Calendario de Adviento

Qué se despliega, dónde vive, cómo se despliega y se vuelve atrás, quién
puede hacerlo y qué vence. Lo mantiene Roy (`hroy-estado-infra`).

## 1. Piezas

| Pieza | Dónde vive | Cómo se despliega | Cómo se vuelve atrás | Quién |
|---|---|---|---|---|
| Sitio | GitHub Pages, repo público `FranAgo/calendario-noelita` (cuenta personal de Franco), https://franago.github.io/calendario-noelita/ | Action `publicar.yml`: en cada push a `main`, a las 00:07 y 00:41 hora de Argentina, y a mano | `git revert` del commit y push, o volver a correr una corrida anterior | Franco |
| Secreto `CALENDARIO_CLAVE` | Settings → Secrets del repo | `gh secret set CALENDARIO_CLAVE < .clave` | Volver a cargarlo | Franco |

## 2. Vencimientos

- El calendario termina el 30/12/2026. Después, la Action se puede apagar.
- GitHub desactiva las Actions programadas de un repo sin actividad por 60 días;
  no afecta mientras dure el calendario.
- Las acciones `actions/*` del workflow (checkout v4, setup-node v4,
  configure-pages v5, upload-pages-artifact v3, deploy-pages v4) apuntan a Node 20,
  que GitHub ya marca como deprecado. Hoy las fuerza a correr en Node 24 y
  funcionan (aviso en la primera corrida, 2026-11-30). No hace falta tocarlas
  mientras dure el calendario.

## 3. Cuentas y push

- En la PC de Franco, `gh` tiene dos cuentas: `gestion-sis` (activa, la de InSIS) y
  `FranAgo`. Este repo tiene un `credential.helper` local que siempre pide el token
  de `FranAgo` (`gh auth token --user FranAgo`), así el push anda sin cambiar la
  cuenta activa.
- Los commits de este repo firman con el email privado de GitHub
  (`…+FranAgo@users.noreply.github.com`), configurado solo en el repo.
