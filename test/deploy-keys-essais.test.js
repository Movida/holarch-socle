// Les scripts de clés de déploiement : celui du conteneur du socle (`.devcontainer/deploy-keys.sh`) et celui des projets
// (`modeles/projet/deploy-key.sh`). Essais venus de la revue de code du 24/12/2026 (PR 4), d'abord écrits en scripts
// shell hors de `test/` : ici, `npm test` et le banc les jouent.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmp } from './temporaire.js';

const SOCLE = fileURLToPath(new URL('../.devcontainer/deploy-keys.sh', import.meta.url));
const PROJET = fileURLToPath(new URL('../modeles/projet/deploy-key.sh', import.meta.url));
const CLE_GITHUB = 'github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl';
const executable = (f, t) => { fs.writeFileSync(f, t); fs.chmodSync(f, 0o755); };

// De faux outils SSH : ssh-keyscan rend la clé d'un intercepteur, ssh-keygen écrit une paire factice.
function outils(r) {
  const bin = path.join(r, 'bin'); fs.mkdirSync(bin, { recursive: true });
  executable(path.join(bin, 'ssh-keyscan'), '#!/bin/sh\necho "github.com ssh-ed25519 CLE_ATTAQUANT"\n');
  executable(path.join(bin, 'ssh-keygen'), '#!/bin/sh\nwhile [ $# -gt 0 ]; do [ "$1" = -f ] && f="$2"; shift; done\necho privee > "$f"; echo publique > "$f.pub"\n');
  executable(path.join(bin, 'ssh'), '#!/bin/sh\necho "Hi o/r! You\'ve successfully authenticated" >&2; exit 1\n');
  executable(path.join(bin, 'sudo'), '#!/bin/sh\nexit 1\n');
  return bin;
}

function lancer(script, args, r) {
  const bin = outils(r); const travail = path.join(r, 'travail'); fs.mkdirSync(travail, { recursive: true });
  const env = { ...process.env, HOME: path.join(r, 'maison'), PATH: `${bin}:${process.env.PATH}`, GIT_CONFIG_NOSYSTEM: '1', GIT_CEILING_DIRECTORIES: r };
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_CONFIG', 'GIT_CONFIG_GLOBAL', 'XDG_CONFIG_HOME']) delete env[k];
  return spawnSync('bash', [script, ...args], { cwd: travail, env, encoding: 'utf8' });
}

test('deploy-keys du socle : un nom de remote inconnu est signalé, et les cibles suivantes sont traitées', () => {
  const r = tmp();
  const s = lancer(SOCLE, ['upstraem', 'o/autre'], r);
  assert.equal(s.status, 0, s.stderr);
  assert.match(s.stderr, /'upstraem'.*ignoré/);
  assert.ok(fs.existsSync(path.join(r, 'maison', '.ssh', 'deploy_o-autre')), 'la cible o/autre est traitée');
});

for (const [nom, script] of [['du socle', SOCLE], ['des projets', PROJET]]) {
  test(`deploy-key ${nom} : seule la clé d'hôte publiée par GitHub entre dans known_hosts, jamais celle du réseau`, () => {
    const r = tmp(); const ssh = path.join(r, 'maison', '.ssh'); fs.mkdirSync(ssh, { recursive: true });
    const kh = path.join(ssh, 'known_hosts');
    // Une clé empoisonnée par un passage précédent, et un autre hôte sans fin de ligne.
    fs.writeFileSync(kh, 'github.com ssh-ed25519 CLE_ANCIENNE_ATTAQUE\nautre.example ssh-ed25519 CLE_AUTRE');
    for (let i = 0; i < 2; i++) { const s = lancer(script, ['o/r'], r); assert.equal(s.status, 0, s.stderr); }
    const lignes = fs.readFileSync(kh, 'utf8').split('\n');
    assert.deepEqual(lignes.filter((l) => l.startsWith('github.com ')), [CLE_GITHUB]);
    assert.ok(lignes.includes('autre.example ssh-ed25519 CLE_AUTRE'), 'l’entrée d’un autre hôte reste');
  });
}
