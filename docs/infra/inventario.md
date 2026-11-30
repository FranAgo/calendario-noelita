# Inventario de infraestructura — Calendario de Adviento

Qué se despliega, dónde vive, cómo se despliega y se vuelve atrás, quién
puede hacerlo y qué vence. Lo mantiene Roy (`hroy-estado-infra`).

## 1. Piezas

| Pieza | Dónde vive | Cómo se despliega | Cómo se vuelve atrás | Quién |
|---|---|---|---|---|
| Sitio | GitHub Pages (cuenta y repo a definir, BL-001) | Action `publicar.yml`: en cada push a `main`, a las 00:07 y 00:41 hora de Argentina, y a mano | `git revert` del commit y push, o volver a correr una corrida anterior | Franco |
| Secreto `CALENDARIO_CLAVE` | Settings → Secrets del repo | `gh secret set CALENDARIO_CLAVE < .clave` | Volver a cargarlo | Franco |

## 2. Vencimientos

- El calendario termina el 30/12/2026. Después, la Action se puede apagar.
- GitHub desactiva las Actions programadas de un repo sin actividad por 60 días;
  no afecta mientras dure el calendario.
- Las acciones `actions/*` del workflow (checkout v4, setup-node v4,
  configure-pages v5, upload-pages-artifact v3, deploy-pages v4) se revisan si la
  Action avisa que alguna está deprecada.
