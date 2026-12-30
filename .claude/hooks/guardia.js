'use strict';
// Hook PreToolUse de Claude Code (ver .claude/settings.json y DEC-009).
//  - Bloquea subir contenido/, .clave o .env: el repo es público.
//  - Pide confirmación antes de publicar: push a main o lanzar la Action.
// Solo cubre comandos que corre Claude, no los que se escriben en una terminal.
const { execFileSync } = require('child_process');

const PRIVADOS = ['contenido', '.clave', '.env'];
const RUTA_PRIVADA = /(^|[\s"'/\\:=])(contenido|\.clave|\.env)(?=$|[\s"'/\\*])/;

// Argumentos de cada `git <sub>` que aparece en el comando.
function llamadas(comando, sub) {
  const re = new RegExp(`\\bgit(?:\\.exe)?(?:\\s+(?:-[cC]\\s+\\S+|--?[\\w-]+(?:=\\S+)?))*\\s+${sub}(?=\\s|$)(.*)`);
  return comando
    .replace(/\\\r?\n/g, ' ')
    .split(/&&|\|\||[;|\n]/)
    .map((parte) => re.exec(parte))
    .filter(Boolean)
    .map((m) => m[1].trim());
}

function apuntaAMain(args, rama, comando) {
  const partes = args.split(/\s+/).filter(Boolean).map((p) => p.replace(/["']/g, ''));
  if (partes.some((p) => p === '--all' || p === '--mirror' || p === '--branches')) return true;
  const refs = partes.filter((p) => !p.startsWith('-') && !/^\d?>/.test(p)).slice(1);
  // Sin rama escrita va la actual, que el mismo comando puede haber cambiado.
  if (!refs.length) return rama === 'main' || /\b(checkout|switch)\s+main\b/.test(comando);
  return refs.some((r) => {
    const destino = r.replace(/^\+/, '').split(':').pop().replace(/^refs\/heads\//, '');
    return destino === 'main' || ((destino === 'HEAD' || destino === '@') && rama === 'main');
  });
}

// `repo` da el estado de git: rama(), enIndice() y sinSubir() (rutas privadas).
function decidir(comando, repo) {
  const adds = llamadas(comando, '(?:add|stage)');
  const commits = llamadas(comando, 'commit');
  const pushes = llamadas(comando, 'push');

  if (adds.some((a) => RUTA_PRIVADA.test(a) || /(^|\s)(--force|-[a-zA-Z]*f[a-zA-Z]*)(\s|$)/.test(a))) {
    return { decision: 'deny', motivo: 'El repo es público: no se agregan contenido/, .clave ni .env, y tampoco se usa "git add -f", que saltea el .gitignore.' };
  }
  if (commits.length || pushes.length) {
    const rutas = [...repo.enIndice(), ...(pushes.length ? repo.sinSubir() : [])];
    if (rutas.length) {
      return { decision: 'deny', motivo: `El repo es público y hay ${rutas.length} archivo(s) privados en el índice o en commits sin subir. Sacarlos antes de seguir.` };
    }
  }
  if (pushes.some((a) => apuntaAMain(a, repo.rama(), comando))) {
    return { decision: 'ask', motivo: 'Push a main: publica el sitio. ¿Lo aprobás?' };
  }
  if (/\bgh\s+workflow\s+run\b|\bgh\s+api\b.*(\/dispatches|\/merges?)\b/.test(comando)) {
    return { decision: 'ask', motivo: 'Esto publica el sitio (corrida de la Action o merge). ¿Lo aprobás?' };
  }
  return null;
}

function repoReal(dir) {
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).split('\n').filter(Boolean);
  return {
    rama: () => git('branch', '--show-current')[0] || '',
    enIndice: () => git('ls-files', '--', ...PRIVADOS),
    sinSubir: () => git('log', '--branches', 'HEAD', '--not', '--remotes', '--format=', '--name-only', '--', ...PRIVADOS),
  };
}

function principal() {
  let r;
  try {
    const entrada = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    const dir = process.env.CLAUDE_PROJECT_DIR || entrada.cwd;
    r = decidir((entrada.tool_input && entrada.tool_input.command) || '', repoReal(dir));
  } catch (e) {
    r = { decision: 'ask', motivo: `La guardia del repo no pudo revisar el comando (${e.message.split('\n')[0]}).` };
  }
  if (!r) return;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: r.decision, permissionDecisionReason: r.motivo },
  }));
}

module.exports = { decidir, repoReal };
if (require.main === module) principal();
