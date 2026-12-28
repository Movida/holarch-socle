import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/holarch.js', import.meta.url));

// Accueil jetable et PATH vide : ni git, ni gh, ni systemctl, rien du poste n'est touché.
function lancer(t, args) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'holarch-revue-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const env = { HOME: d, USERPROFILE: d, HOLARCH_HOME: path.join(d, '.holarch'), PATH: '' };
  return spawnSync(process.execPath, [...process.execArgv.filter((a) => !a.startsWith('--test')), bin, ...args], { cwd: d, env, encoding: 'utf8', timeout: 30000 });
}

test('projet creer : --description sans valeur n’avale pas --a-blanc, la commande est refusée', (t) => {
  const r = lancer(t, ['projet', 'creer', 'x', '--description', '--a-blanc']);
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /--description attend une valeur/);
});

test('projet creer : une option à valeur en dernière position est refusée', (t) => {
  const r = lancer(t, ['projet', 'creer', 'x', '--a-blanc', '--contexte']);
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /--contexte attend une valeur/);
});
