import test from 'node:test';
import assert from 'node:assert/strict';
import { creerPont } from '../src/pont.js';

const tourner = () => new Promise((r) => setImmediate(r));

// Passerelle fictive : relancée après l'initialisation, avec le 404 de l'appel B retenu jusqu'au moment choisi.
async function scenario(pendantLaReprise) {
  let ouvertes = 0; let valide = null; let lacher;
  const retenu = new Promise((r) => { lacher = r; });
  const recus = [];
  const fetchImpl = async (url, { headers, body }) => {
    const msg = JSON.parse(body);
    const json = (o, h = {}) => new Response(JSON.stringify(o), { status: 200, headers: { 'content-type': 'application/json', ...h } });
    if (msg.method === 'initialize') {
      if (ouvertes === 1 && pendantLaReprise) { lacher(); for (let i = 0; i < 5; i++) await tourner(); }
      valide = `s${++ouvertes}`;
      return json({ jsonrpc: '2.0', id: msg.id, result: {} }, { 'mcp-session-id': valide });
    }
    if (headers['mcp-session-id'] !== valide) {
      if (msg.id === 'B') await retenu;
      return new Response('inconnue', { status: 404 });
    }
    if (msg.id === undefined) return new Response(null, { status: 202 });
    return json({ jsonrpc: '2.0', id: msg.id, result: {} });
  };
  const pont = creerPont({ url: 'http://hub.test/mcp', ecrire: (m) => recus.push(m), fetchImpl });
  await pont.envoyer({ jsonrpc: '2.0', id: 0, method: 'initialize', params: {} });
  valide = null;
  const a = pont.envoyer({ jsonrpc: '2.0', id: 'A', method: 'ping' });
  const b = pont.envoyer({ jsonrpc: '2.0', id: 'B', method: 'ping' });
  await a;
  lacher();
  await b;
  assert.deepEqual(recus.find((m) => m.id === 'B'), { jsonrpc: '2.0', id: 'B', result: {} });
  assert.equal(ouvertes, 2, 'une seule session rouverte');
}

test('pont : un 404 reçu pendant la reprise attend celle-ci', () => scenario(true));
test('pont : un 404 reçu après la reprise ne rouvre pas de session', () => scenario(false));
