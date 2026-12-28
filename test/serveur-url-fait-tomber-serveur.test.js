import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';

// Le serveur tourne dans un processus à part : sa chute se voit sans emporter l'essai.
test('une requête GET // reçoit 400 et le serveur reste debout', async () => {
  const module = new URL('../src/web/serveur.js', import.meta.url).href;
  const code = `import { creerServeur } from ${JSON.stringify(module)}; const s = creerServeur({}); s.listen(0, '127.0.0.1', () => console.log(s.address().port));`;
  const enfant = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    const port = await new Promise((ok, ko) => {
      enfant.stdout.once('data', (d) => ok(Number(String(d).trim())));
      enfant.once('exit', (c) => ko(new Error(`serveur non démarré (${c})`)));
    });
    const demander = (chemin) => new Promise((ok) => {
      const req = http.get({ host: '127.0.0.1', port, path: chemin, agent: false, timeout: 5000 }, (res) => { res.resume(); ok(res.statusCode); });
      req.on('timeout', () => req.destroy(new Error('délai dépassé')));
      req.on('error', (e) => ok(e.code || e.message));
    });
    assert.equal(await demander('//'), 400);
    assert.equal(await demander('/'), 200);
  } finally {
    enfant.kill();
  }
});
