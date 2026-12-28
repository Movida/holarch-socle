import test from 'node:test';
import assert from 'node:assert/strict';
import { genererConteneur } from '../src/conteneur.js';

test('remoteUser root : le onCreateCommand des couches reste dans le devcontainer.json', () => {
  const onCreateCommand = { profil: 'echo pret' };
  const r = genererConteneur({ nom: 'essai', config: { conteneur: { devcontainer: { remoteUser: 'root', onCreateCommand } } } });
  assert.equal(r.erreur, undefined);
  assert.deepEqual(r.conteneur.onCreateCommand, onCreateCommand);
  const json = r.texte.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.deepEqual(JSON.parse(json).onCreateCommand, onCreateCommand);
  assert.doesNotMatch(r.texte, /un volume neuf appartient à root/);
});
