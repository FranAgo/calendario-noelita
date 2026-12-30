'use strict';
// La guardia que frena a Claude antes de subir algo privado o de publicar.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { decidir, repoReal } = require('../.claude/hooks/guardia');

const RAIZ = path.resolve(__dirname, '..');
const repo = (rama = 'otra', enIndice = [], sinSubir = []) => ({
  rama: () => rama, enIndice: () => enIndice, sinSubir: () => sinSubir,
});
const decision = (comando, r = repo()) => (decidir(comando, r) || {}).decision;

test('bloquea agregar rutas privadas o forzar el .gitignore', () => {
  for (const c of ['git add contenido/', 'git add ./contenido/dia-07', 'git add .clave', 'git add "contenido"',
    'git add -f .', 'git add --force x', 'git add -Af', 'git status && git add .env', 'git -C . add .clave']) {
    assert.strictEqual(decision(c), 'deny', c);
  }
});

test('deja pasar lo normal, incluso si el nombre se parece', () => {
  for (const c of ['git add .', 'git add -A', 'git add scripts/lib/contenido.js cifrado/dia-07.bin', 'git status',
    'git commit -m "contenido del día 7"', 'git push -u origin claude/rama', 'git push origin HEAD:otra', 'git push', 'npm test']) {
    assert.strictEqual(decision(c), undefined, c);
  }
});

test('bloquea commit y push si ya hay algo privado en el índice, y push si está en un commit', () => {
  assert.strictEqual(decision('git commit -m x', repo('otra', ['.clave'])), 'deny');
  assert.strictEqual(decision('git push origin otra', repo('otra', ['.clave'])), 'deny');
  assert.strictEqual(decision('git push origin main', repo('main', [], ['contenido/a'])), 'deny');
});

test('pide confirmación para publicar', () => {
  for (const c of ['git push origin main', 'git push origin HEAD:main', 'git push origin +otra:refs/heads/main',
    'git push --all origin', 'git checkout main && git push', 'gh workflow run publicar.yml',
    'gh api -X PUT repos/a/b/pulls/1/merge']) {
    assert.strictEqual(decision(c), 'ask', c);
  }
  for (const c of ['git push', 'git push origin', 'git push -u origin HEAD', 'git push 2>&1']) {
    assert.strictEqual(decision(c, repo('main')), 'ask', c);
  }
});

test('contra un repo de verdad: ve lo privado en el índice y en un commit ya borrado', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guardia-'));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=x', '-c', 'user.email=x@x', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(dir, '.clave'), 'x');
  git('add', '.clave');
  assert.deepStrictEqual(repoReal(dir).enIndice(), ['.clave']);
  git('commit', '-qm', 'a');
  git('rm', '-q', '.clave');
  git('commit', '-qm', 'b');
  assert.deepStrictEqual(repoReal(dir).enIndice(), []);
  assert.ok(repoReal(dir).sinSubir().includes('.clave'));
  assert.strictEqual(repoReal(dir).rama(), 'main');
  // Lo que ya está en el remoto no vuelve a frenar cada push.
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.deepStrictEqual(repoReal(dir).sinSubir(), []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('este repo no tiene nada privado versionado', () => {
  assert.deepStrictEqual(repoReal(RAIZ).enIndice(), []);
});
