import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../src/web/public/app.js', import.meta.url), 'utf8');
const attendre = () => new Promise((ok) => setImmediate(ok));

// Le script du navigateur, exécuté avec un DOM réduit à ce qu'il touche.
async function ouvrir(statut) {
  const elements = new Map();
  const element = () => ({
    innerHTML: '', textContent: '', disabled: false,
    insertAdjacentHTML(position, html) { this.innerHTML = position === 'afterbegin' ? html + this.innerHTML : this.innerHTML + html; },
    remove() {},
  });
  const $ = (s) => { if (!elements.has(s)) elements.set(s, element()); return elements.get(s); };
  const fetch = async (p) => (p === '/api/rafraichir' ? { ok: false, status: statut, json: async () => ({}) } : { ok: true, status: 200, json: async () => [] });
  vm.runInNewContext(source, {
    document: { querySelector: $, querySelectorAll: () => [], addEventListener() {} },
    window: { addEventListener() {} },
    location: { hash: '#/arbre' },
    fetch, URLSearchParams,
  });
  await attendre();
  return $;
}

for (const statut of [500, 403]) {
  test(`un rafraîchissement refusé (${statut}) est signalé dans la page`, async () => {
    const $ = await ouvrir(statut);
    const bouton = $('#rafraichir');
    await bouton.onclick({ currentTarget: bouton }).catch(() => {});
    assert.match($('#vue').innerHTML, new RegExp(`/api/rafraichir : ${statut}`));
    assert.equal(bouton.disabled, false);
    assert.equal(bouton.textContent, 'Rafraîchir');
  });
}
