// Tests de l'étape 1, sur des données fictives construites dans un répertoire temporaire.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ulid, tempsDe } from '../src/ulid.js';
import { valider } from '../src/contrats/valider.js';
import { Journal } from '../src/stockage/journal.js';
import { Catalogue } from '../src/stockage/catalogue.js';
import inventaireClaudeCode from '../src/inventaire/claude-code.js';
import { trouverDepots } from '../src/inventaire/depots-git.js';
import importerTranscriptions from '../src/import/claude-code-transcriptions.js';
import { transcriptions } from '../src/transcription.js';
import { Socle } from '../src/socle.js';
import { prix } from '../src/tarifs.js';
import http from 'node:http';
import inventaireDocker from '../src/inventaire/docker.js';
import inventaireClaudeDesktop, { emplacementParDefaut, WSL } from '../src/inventaire/claude-desktop.js';
import { SourceAbsente } from '../src/inventaire/source.js';

import { stat } from '../src/commun.js';
import { tmp } from './temporaire.js';
const ecrire = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const vieillir = (f) => { const t = new Date(Date.now() - 3600e3); fs.utimesSync(f, t, t); };
const ev = (extra = {}) => ({ id: ulid(Date.parse('2026-10-01T10:00:00Z'), JSON.stringify(extra)), at: '2026-10-01T10:00:00Z', kind: 'session.started', actor: 'agent:claude-code/m', data: {}, ...extra });

test('ulid : 26 caractères, triable, déterministe avec une graine', () => {
  const a = ulid(1000, 'x'); const b = ulid(1000, 'x'); const c = ulid(2000, 'x');
  assert.equal(a.length, 26); assert.equal(a, b); assert.ok(c > a); assert.equal(tempsDe(a), 1000);
  assert.notEqual(ulid(1000), ulid(1000));
});

// Relecture du lot 2 de Chiffres (point 11) : sans graine, l'identifiant prenait l'heure et un hasard. L'horloge du poste a
// reculé (2,6 s toutes les 30 s) : un `rule.resolved` émis après son `rule.violated` prenait un identifiant plus petit, et
// `ecartsOuverts`, qui suit l'ordre des identifiants, laissait l'écart ouvert. Dans un processus, l'identifiant croît.
test('ulid : sans graine, croissant dans un processus, à la même milliseconde comme après un recul de l’horloge', () => {
  const t = Date.parse('2026-10-16T18:00:00Z');
  const ids = [ulid(t), ulid(t), ulid(t - 2600), ulid(t - 2600), ulid(t + 1)];
  assert.deepEqual([...ids].sort(), ids, 'dans l’ordre d’émission');
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ulid(1000, 'x'), ulid(1000, 'x'), 'avec une graine, rien ne change');
  // Un écart vu, puis résolu après un recul : il ne reste pas ouvert.
  const donnees = tmp(); const s = new Socle({ site: 'local', donnees, web: {}, tarifs: {}, inventaire: {}, import: {} });
  const ecart = (kind, ms) => ({ id: ulid(ms), at: new Date(ms).toISOString(), kind, actor: 'system:audit', subject: 'holarch:project:p', data: { regle: 'r', controle: 'c', cle: 'k' }, classification: 'internal' });
  s.journal.ajouter([ecart('rule.violated', t + 10), ecart('rule.resolved', t + 10 - 2600)]); s.indexer();
  assert.deepEqual(s.ecartsOuverts(), []);
});

test('contrat événement : site obligatoire, acteur typé', () => {
  assert.equal(valider('evenement', { ...ev(), site: 'local' }), null);
  assert.match(valider('evenement', ev()), /site/);
  assert.match(valider('evenement', { ...ev(), site: 'local', actor: 'quelqu-un' }), /actor/);
});

test('journal : ajout seul, idempotent, refuse l’invalide', () => {
  const j = new Journal(tmp(), 'local');
  const e = ev();
  assert.equal(j.ajouter([e]).ajoutes, 1);
  assert.equal(j.ajouter([e]).ignores, 1);
  assert.equal(j.ajouter([{ ...ev({ data: { a: 1 } }), kind: 'invalide' }]).refuses.length, 1);
  assert.equal([...j.lire()].length, 1);
  assert.equal([...new Journal(j.racine.replace(/\/journal$/, ''), 'local').lire()][0].site, 'local');
});

// Revue de code du 2026-12-24 (PR 4) : chaque processus lisait les identifiants du journal une fois, à sa première
// écriture ; ce qu'un autre ajoutait ensuite lui restait inconnu, et le même événement s'écrivait deux fois.
test('journal : un événement écrit par un autre processus après la première lecture n’est pas réécrit', () => {
  const donnees = tmp(); const a = new Journal(donnees, 'local'); const b = new Journal(donnees, 'local');
  const e = (n) => ev({ id: ulid(Date.parse('2026-10-01T10:00:00Z') + n, `c${n}`) });
  a.ajouter([e(0)]); b.ajouter([e(1)]); // les deux ont lu le journal
  a.ajouter([e(2)]);
  assert.deepEqual([b.ajouter([e(2), e(3)]).ignores, a.ajouter([e(3)]).ignores], [1, 1]);
  assert.equal([...a.lire()].length, 4);
  // Un fichier de mois né entre-temps, et un même événement deux fois dans le même appel.
  const nov = { ...ev({ id: ulid(Date.parse('2026-11-01T10:00:00Z'), 'nov') }), at: '2026-11-01T10:00:00Z' };
  assert.equal(a.ajouter([nov, nov]).ajoutes, 1); assert.equal(b.ajouter([nov]).ignores, 1);
});

test('journal : des processus simultanés qui écrivent les mêmes événements ne les écrivent qu’une fois', async () => {
  const { spawn } = await import('node:child_process');
  const donnees = tmp(); const n = 40;
  const code = `import { Journal } from ${JSON.stringify(new URL('../src/stockage/journal.js', import.meta.url).href)};
    import { ulid } from ${JSON.stringify(new URL('../src/ulid.js', import.meta.url).href)};
    const j = new Journal(${JSON.stringify(donnees)}, 'local'); const T = Date.parse('2026-10-01T10:00:00Z');
    j.ajouter([{ id: ulid(T - 1, String(process.pid)), at: '2026-10-01T09:59:59Z', kind: 'session.started', actor: 'system:test', classification: 'internal', data: {} }]);
    while (Date.now() < +process.argv[1]) ; // départ commun, chacun ayant lu le journal
    for (let k = 0; k < ${n}; k++) j.ajouter([{ id: ulid(T + k, 'commun' + k), at: '2026-10-01T10:00:00Z', kind: 'session.started', actor: 'system:test', classification: 'internal', data: {} }]);`;
  const depart = Date.now() + 1500;
  const res = await Promise.all([1, 2, 3, 4].map(() => new Promise((fin) => {
    const p = spawn(process.execPath, ['--no-warnings', '--input-type=module', '-e', code, String(depart)], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', (b) => { err += b; }); p.on('close', (c) => fin({ c, err }));
  })));
  for (const r of res) assert.equal(r.c, 0, r.err.slice(0, 500));
  const ids = [...new Journal(donnees, 'local').lire()].map((e) => e.id);
  assert.equal(new Set(ids).size, n + 4); assert.equal(ids.length, n + 4, 'aucun doublon');
  assert.ok(!fs.existsSync(path.join(donnees, 'journal.verrou')), 'verrou rendu');
});

test('journal : le verrou d’un processus mort se reprend ; celui d’un vivant borne l’attente, et l’événement non écrit peut se redire', () => {
  const donnees = tmp(); const verrou = path.join(donnees, 'journal.verrou'); const j = new Journal(donnees, 'local', { attente: 150 });
  ecrire(verrou, JSON.stringify({ pid: process.pid, debut: '0', at: '2026-10-01T10:00:00Z' })); // même numéro, autre processus
  assert.equal(j.ajouter([ev()]).ajoutes, 1); assert.ok(!fs.existsSync(verrou));
  const tenu = JSON.stringify({ pid: process.pid, debut: stat(process.pid)?.debut ?? null, at: '2026-10-01T10:00:00Z' });
  ecrire(verrou, tenu); const autre = ev({ id: ulid(Date.parse('2026-10-01T11:00:00Z'), 'autre') });
  assert.throws(() => j.ajouter([autre]), new RegExp(`journal tenu par le processus ${process.pid}.*rien n’est écrit`));
  assert.equal(fs.readFileSync(verrou, 'utf8'), tenu, 'le verrou d’un autre reste');
  assert.equal([...j.lire()].length, 1);
  assert.deepEqual([j.ajouter([]).ajoutes, j.ajouter([{ ...autre, kind: 'invalide' }]).refuses.length], [0, 1], 'rien à écrire : pas d’attente');
  fs.rmSync(verrou); assert.equal(j.ajouter([autre]).ajoutes, 1);
});

test('catalogue : instantané par site, apparitions et disparitions', () => {
  const c = new Catalogue(tmp(), 'local');
  const f = (id) => ({ id: `holarch:skill:${id}`, kind: 'skill', name: id, status: 'active', provenance: { source: 't' } });
  assert.deepEqual(c.remplacer([f('a'), f('b')]).apparues.length, 2);
  const r = c.remplacer([f('b'), { id: 'mauvais' }]);
  assert.deepEqual(r.disparues, ['holarch:skill:a']); assert.equal(r.refusees.length, 1); assert.equal(c.lire().length, 1);
});

test('catalogue : un instantané coupé ne bloque ni la lecture ni l’inventaire suivant, qui le remplace sans fausse apparition', () => {
  const donnees = tmp(); const c = new Catalogue(donnees, 'local');
  const f = (id) => ({ id: `holarch:skill:${id}`, kind: 'skill', name: id, status: 'active', provenance: { source: 't' } });
  c.remplacer([f('a')]);
  const fichier = path.join(donnees, 'catalogue', 'local.json');
  fs.writeFileSync(fichier, fs.readFileSync(fichier, 'utf8').slice(0, 40)); // une écriture coupée (défaut A3)
  assert.deepEqual([c.lire(), c.date()], [[], null], 'illisible : vide et sans date, donc refait');
  const r = c.remplacer([f('a'), f('b')]);
  assert.deepEqual([r.apparues, r.disparues, r.precedent_illisible], [[], [], true], 'rien d’inventé contre un instantané illisible');
  assert.equal(c.lire().length, 2);
  assert.deepEqual(fs.readdirSync(path.join(donnees, 'catalogue')), ['local.json'], 'aucun temporaire laissé');
});

test('inventaire Claude Code : skills, hooks, MCP sans arguments ni secrets, mémoires', async () => {
  const home = tmp(); const cfg = path.join(home, '..', `${path.basename(home)}.json`);
  ecrire(path.join(home, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: Une skill fictive.\n---\n');
  ecrire(path.join(home, 'settings.json'), JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: 'node "/x/garde.js" --secret=abc' }] }] } }));
  ecrire(path.join(home, 'projects', '-p', 'memory', 'note.md'), '---\nname: note\ndescription: Une note.\nmetadata:\n  type: feedback\n---\ncontenu privé');
  fs.mkdirSync(path.join(home, 'projects', '-ancien')); fs.symlinkSync('../-p/memory', path.join(home, 'projects', '-ancien', 'memory'));
  ecrire(cfg, JSON.stringify({ mcpServers: { api: { command: '/usr/bin/serveur', args: ['--token', 'SECRET'], env: { K: 'SECRET' } } }, oauthAccount: { email: 'x@y' } }));
  const fiches = inventaireClaudeCode({ home, config: cfg }, { site: 'local', depots: [] });
  const par = (k) => fiches.filter((f) => f.kind === k);
  assert.equal(par('skill')[0].description, 'Une skill fictive.');
  assert.equal(par('hook')[0].description, 'command : garde.js');
  const { premiereLigne } = await import('../src/inventaire/outils.js');
  assert.equal(premiereLigne('la clé vit seulement ici', 16), 'la clé vit…');
  assert.equal(par('memory')[0].attributes.type, 'feedback');
  assert.equal(par('memory').length, 1, 'un dossier de mémoire en lien n’est pas compté deux fois');
  assert.ok(!JSON.stringify(fiches).includes('SECRET') && !JSON.stringify(fiches).includes('abc') && !JSON.stringify(fiches).includes('contenu privé') && !JSON.stringify(fiches).includes('x@y'));
  for (const f of fiches) assert.equal(valider('fiche', f), null, f.id);
});

test('dépôts Git : trouvés sous les racines, ~ non cité compris comme le répertoire personnel', () => {
  const r = tmp(); fs.mkdirSync(path.join(r, 'a', '.git'), { recursive: true }); fs.mkdirSync(path.join(r, 'b', 'c', '.git'), { recursive: true });
  assert.deepEqual(trouverDepots({ racines: [r], profondeur: 3 }).map((d) => path.relative(r, d)), ['a', 'b/c']);
  assert.doesNotThrow(() => trouverDepots({ racines: [null], profondeur: 0 }));
});

test('dépôts Git : identifiés par leur premier commit, stables quand ils changent de chemin ; clones départagés', async () => {
  const { default: inventaireDepots } = await import('../src/inventaire/depots-git.js');
  const { spawnSync } = await import('node:child_process');
  const g = (d, ...a) => spawnSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@exemple.test', ...a], { encoding: 'utf8' });
  const r = tmp(); const a = path.join(r, 'a'); fs.mkdirSync(a);
  g(a, 'init', '-q'); g(a, 'commit', '-q', '--allow-empty', '-m', 'premier');
  fs.mkdirSync(path.join(r, 'vide')); g(path.join(r, 'vide'), 'init', '-q');
  const id = (fiches, nom) => fiches.find((f) => f.name === nom).id;
  const f1 = inventaireDepots({ racines: [r], profondeur: 2 }, { site: 'local' });
  assert.match(id(f1, 'a'), /^holarch:project:[0-9a-f]{12}$/);
  assert.match(id(f1, 'vide'), /vide$/);
  assert.deepEqual(f1.find((f) => f.name === 'a').attributes.integration_continue, [], 'sans configuration : aucune');
  fs.mkdirSync(path.join(a, '.github', 'workflows'), { recursive: true }); fs.writeFileSync(path.join(a, '.github', 'workflows', 'tests.yml'), 'on: push\n');
  assert.deepEqual(inventaireDepots({ racines: [r], profondeur: 2 }, { site: 'local' }).find((f) => f.name === 'a').attributes.integration_continue, ['GitHub Actions']);
  fs.renameSync(a, path.join(r, 'a-deplace'));
  assert.equal(id(inventaireDepots({ racines: [r], profondeur: 2 }, { site: 'local' }), 'a-deplace'), id(f1, 'a'));
  spawnSync('git', ['clone', '-q', path.join(r, 'a-deplace'), path.join(r, 'clone')]);
  const f3 = inventaireDepots({ racines: [r], profondeur: 2 }, { site: 'local' });
  assert.notEqual(id(f3, 'clone'), id(f3, 'a-deplace')); assert.ok(id(f3, 'clone').startsWith(id(f1, 'a')));
});

test('catalogue : déplacement et ré-identification deviennent element.moved, pas une disparition', () => {
  const c = new Catalogue(tmp(), 'local');
  const f = (id, location) => ({ id, kind: 'project', name: 'p', status: 'active', provenance: { source: 't' }, location });
  c.remplacer([f('holarch:project:/ancien/chemin', '/ancien/chemin'), f('holarch:project:abc', '/x')]);
  const r = c.remplacer([f('holarch:project:123', '/ancien/chemin'), f('holarch:project:abc', '/y')]);
  assert.deepEqual([r.apparues, r.disparues], [[], []]);
  assert.deepEqual(r.deplacees.map((d) => [d.de.id, d.id, d.de.location, d.vers.location]).sort(), [
    ['holarch:project:/ancien/chemin', 'holarch:project:123', '/ancien/chemin', '/ancien/chemin'], ['holarch:project:abc', 'holarch:project:abc', '/x', '/y']]);
});

test('import des transcriptions : sessions et tokens, dédoublonnage des messages, deltas rejouables', () => {
  const home = tmp(); const donnees = tmp();
  const f = path.join(home, 'projects', '-ws-demo', 's1.jsonl');
  const msg = (id, out, ts) => JSON.stringify({ type: 'assistant', sessionId: 's1', cwd: '/ws/demo', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', usage: { input_tokens: 1, cache_read_input_tokens: 100, cache_creation_input_tokens: 10, output_tokens: out } } });
  ecrire(f, [JSON.stringify({ type: 'user', sessionId: 's1', cwd: '/ws/demo', timestamp: '2026-10-01T10:00:00Z', message: { content: 'bonjour' } }), msg(1, 5, '2026-10-01T10:00:05Z'), msg(1, 5, '2026-10-01T10:00:05Z'), msg(2, 7, '2026-10-01T10:01:00Z')].join('\n') + '\n');
  vieillir(f);
  const journal = new Journal(donnees, 'local');
  const opts = { home, calme_minutes: 10 };
  const r1 = importerTranscriptions(opts, { journal, donnees });
  assert.equal(r1.ajoutes, 3);
  const cout = [...journal.lire()].find((e) => e.kind === 'cost.recorded');
  assert.equal(cout.cost.tokens.out, 12); assert.equal(cout.cost.usd_list, null);
  assert.equal(importerTranscriptions(opts, { journal, donnees }).fichiers_lus, 0);
  fs.appendFileSync(f, msg(3, 4, '2026-10-01T11:00:00Z') + '\n'); vieillir(f);
  const r3 = importerTranscriptions(opts, { journal, donnees });
  assert.equal(r3.ajoutes, 2);
  const couts = [...journal.lire()].filter((e) => e.kind === 'cost.recorded');
  assert.equal(couts.reduce((a, e) => a + e.cost.tokens.out, 0), 16);
  assert.equal([...journal.lire()].filter((e) => e.kind === 'session.started').length, 1);
});

test('import : le même répertoire lu depuis deux points de montage ne compte qu’une fois, état ancien compris', () => {
  const donnees = tmp(); const a = tmp(); const b = tmp();
  const rel = path.join('projects', '-ws-demo', 's3.jsonl');
  const ligne = (id, out) => JSON.stringify({ type: 'assistant', sessionId: 's3', cwd: '/ws/demo', timestamp: `2026-10-01T10:0${id}:00Z`, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', usage: { input_tokens: 1, output_tokens: out } } });
  for (const h of [a, b]) { ecrire(path.join(h, rel), ligne(1, 5) + '\n'); vieillir(path.join(h, rel)); }
  const journal = new Journal(donnees, 'local');
  assert.equal(importerTranscriptions({ home: a, calme_minutes: 10 }, { journal, donnees }).ajoutes, 3);
  assert.equal(importerTranscriptions({ home: b, calme_minutes: 10 }, { journal, donnees }).fichiers_lus, 0);
  // État d'une version qui notait le chemin absolu, vu depuis l'autre montage : repris, seul l'ajout devient un événement.
  const etatF = path.join(donnees, 'import', 'claude-code-transcriptions.json');
  const etat = JSON.parse(fs.readFileSync(etatF, 'utf8'));
  fs.writeFileSync(etatF, JSON.stringify({ [path.join(a, rel)]: etat[rel.split(path.sep).join('/')] }));
  fs.appendFileSync(path.join(b, rel), ligne(2, 7) + '\n'); vieillir(path.join(b, rel));
  const r = importerTranscriptions({ home: b, calme_minutes: 10 }, { journal, donnees });
  assert.equal(r.ajoutes, 2);
  const ev = [...journal.lire()];
  assert.equal(ev.filter((e) => e.kind === 'session.started').length, 1);
  assert.equal(ev.filter((e) => e.kind === 'cost.recorded').reduce((x, e) => x + e.cost.tokens.out, 0), 12);
});

test('import : les agents d’un workflow se lisent comme les sous-agents ; ni le journal du workflow ni les mémoires', () => {
  const home = tmp(); const donnees = tmp(); const d = path.join(home, 'projects', '-ws-demo');
  const tour = (id, out) => JSON.stringify({ type: 'assistant', sessionId: 's1', cwd: '/ws/demo', timestamp: '2026-10-01T10:00:05Z', requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', usage: { input_tokens: 1, output_tokens: out } } }) + '\n';
  const principal = path.join(d, 's1.jsonl'); const direct = path.join(d, 's1', 'subagents', 'agent-a1.jsonl');
  const wf = path.join(d, 's1', 'subagents', 'workflows', 'wf_abc-123', 'agent-b2.jsonl'); const etapes = path.join(path.dirname(wf), 'journal.jsonl');
  ecrire(principal, tour(1, 5)); ecrire(direct, tour(2, 7)); ecrire(wf, tour(3, 11)); ecrire(path.join(d, 'memory', 'notes.jsonl'), tour(4, 13));
  ecrire(etapes, '{"type":"launched"}\n{"type":"started","agentId":"b2","label":"x"}\n');
  for (const f of [principal, direct, wf, etapes]) vieillir(f);
  assert.deepEqual(transcriptions(home).map((f) => path.relative(d, f).split(path.sep).join('/')).sort(), ['s1.jsonl', 's1/subagents/agent-a1.jsonl', 's1/subagents/workflows/wf_abc-123/agent-b2.jsonl']);
  const journal = new Journal(donnees, 'local');
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  assert.deepEqual([...journal.lire()].filter((e) => e.kind === 'cost.recorded').map((e) => e.cost.tokens.out).sort((a, b) => a - b), [5, 7, 11]);
  const agent = [...journal.lire()].find((e) => e.kind === 'session.started' && e.correlation === 's1:agent-b2');
  assert.deepEqual([agent?.data.sous_agent, agent?.data.parent], [true, 's1'], 'l’agent du workflow se rattache à sa session');
});

test('configuration : commune, puis propre au site, le site venant de HOLARCH_SITE ou du fichier commun', async () => {
  const { chargerConfig } = await import('../src/config.js');
  const d = tmp(); const f = path.join(d, 'config.yaml');
  ecrire(f, 'site: local\ntarifs: { releve: 2026-10-03 }\n');
  ecrire(path.join(d, 'config.hote.yaml'), 'inventaire:\n  claude-code: { actif: false }\n  docker: { hote: unix:///run/docker.sock }\n');
  const local = chargerConfig(f, undefined); const hote = chargerConfig(f, 'hote');
  assert.equal(local.site, 'local'); assert.equal(local.inventaire['claude-code'].actif, true);
  assert.equal(hote.site, 'hote'); assert.equal(hote.inventaire['claude-code'].actif, false);
  assert.equal(hote.inventaire.docker.hote, 'unix:///run/docker.sock'); assert.equal(hote.inventaire.docker.actif, true);
  assert.equal(hote.tarifs.releve, '2026-10-03');
});

test('tarifs : coût liste linéaire, écriture de cache à une heure, modèle sans tarif inconnu', () => {
  const grille = { modeles: { m: { entree: 4, cache_ecrit: 5, cache_ecrit_1h: 8, cache_lu: 0.2, sortie: 20 } } };
  assert.equal(prix(grille, 'm', { in: 1e6, cache_write: 3e6, cache_write_1h: 2e6, cache_read: 1e7, out: 1e5 }), 4 + 5 + 16 + 2 + 2);
  const a = { in: 10, cache_write: 1000, cache_write_1h: 0, out: 7 }; const b = { cache_write: 0, cache_write_1h: 1000 };
  assert.equal(prix(grille, 'm', a) + prix(grille, 'm', b), prix(grille, 'm', { in: 10, cache_write: 1000, cache_write_1h: 1000, out: 7 }));
  assert.equal(prix(grille, 'autre', a), null); assert.equal(prix({}, 'm', a), null);
  const g2 = { modeles: { 'claude-x-1': { sortie: 10 } } };
  assert.equal(prix(g2, 'anthropic/claude-x-1', { out: 1e6 }), 10);
  assert.equal(prix(g2, 'autre/claude-x-1', { out: 1e6 }), null); assert.equal(prix(g2, 'x', { out: 1e6 }), null);
});

test('import : cache à une heure ventilé, mode rapide à part, complément pour un fichier lu par une version antérieure', () => {
  const home = tmp(); const donnees = tmp();
  const f = path.join(home, 'projects', '-ws-demo', 's2.jsonl');
  const msg = (id, speed) => JSON.stringify({ type: 'assistant', sessionId: 's2', cwd: '/ws/demo', timestamp: `2026-10-01T10:0${id}:00Z`, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', usage: { input_tokens: 1, cache_creation_input_tokens: 30, cache_creation: { ephemeral_5m_input_tokens: 10, ephemeral_1h_input_tokens: 20 }, output_tokens: 5, speed } } });
  ecrire(f, [msg(1, 'standard'), msg(2, 'fast')].join('\n') + '\n'); vieillir(f);
  const journal = new Journal(donnees, 'local'); const opts = { home, calme_minutes: 10 };
  // État laissé par la version 1 de l'import : cumuls sans `cache_write_1h`, sans numéro de version.
  ecrire(path.join(donnees, 'import', 'claude-code-transcriptions.json'), JSON.stringify({ [f]: { taille: fs.statSync(f).size, session: true,
    cumuls: { 'modele-x': { in: 1, cache_write: 30, cache_read: 0, out: 5 }, 'modele-x:rapide': { in: 1, cache_write: 30, cache_read: 0, out: 5 } } } }));
  importerTranscriptions(opts, { journal, donnees });
  const couts = [...journal.lire()].filter((e) => e.kind === 'cost.recorded');
  assert.deepEqual(couts.map((e) => e.cost.model).sort(), ['modele-x', 'modele-x:rapide']);
  for (const e of couts) assert.deepEqual(e.cost.tokens, { in: 0, cache_write: 0, cache_write_1h: 20, cache_read: 0, out: 0 });
  assert.equal(importerTranscriptions(opts, { journal, donnees }).fichiers_lus, 0);
});

test('inventaire Docker : conteneurs et volumes par l’API en lecture, rattachés au projet, sans secrets', async () => {
  const socket = path.join(tmp(), 'docker.sock'); const vus = [];
  const api = { '/containers/json?all=1': [
    { Id: 'a'.repeat(64), Names: ['/boring_yalow'], Image: 'vsc-demo-123', State: 'running', Status: 'Up 2 hours', Created: 1790000000,
      Labels: { 'devcontainer.local_folder': '/home/quelquun/demo', secret: 'SECRET' }, Mounts: [{ Type: 'volume', Name: 'demo-ssh' }, { Type: 'bind', Source: '/x' }] },
    { Id: 'b'.repeat(64), Names: ['/vieux'], Image: 'alpine', State: 'exited', Status: 'Exited (0)', Labels: {}, Mounts: [] }],
  '/volumes': { Volumes: [{ Name: 'demo-ssh', Driver: 'local' }, { Name: 'oublie', Driver: 'local', Labels: null },
    { Name: 'cles', Driver: 'local', Options: { type: 'none', o: 'bind', device: '/home/quelquun/.ssh' } }] },
  // Seul un conteneur rattaché à un projet est inspecté : ses montages de l'hôte et ses privilèges, jamais son environnement.
  [`/containers/${'a'.repeat(64)}/json`]: { Config: { Env: ['JETON=SECRET'] }, HostConfig: { Privileged: true, CapAdd: ['SYS_ADMIN'], NetworkMode: 'host', PidMode: 'container:jolly', IpcMode: 'container:jolly', UTSMode: 'host', Devices: [{ PathOnHost: '/dev/kvm' }] },
    Mounts: [{ Type: 'volume', Name: 'demo-ssh', Destination: '/s', RW: true }, { Type: 'volume', Name: 'cles', Destination: '/k', RW: false },
      { Type: 'bind', Source: '/run/desktop/mnt/host/c/Users/quelquun', Destination: '/w', RW: true }] } };
  const srv = http.createServer((req, res) => { vus.push(`${req.method} ${req.url}`); res.end(JSON.stringify(api[req.url])); });
  await new Promise((ok) => srv.listen(socket, ok));
  try {
    // Le dossier du devcontainer est vu de l'hôte ; le projet, inventorié ailleurs, se retrouve par son nom.
    const depot = path.join(tmp(), 'demo'); fs.mkdirSync(depot);
    const { localiserProjet } = await import('../src/projets.js');
    const fiches = await inventaireDocker({ hote: `unix://${socket}` }, { site: 'local', projetDe: localiserProjet([{ id: 'holarch:project:demo', nom: 'demo', location: depot }]) });
    const par = (n) => fiches.find((f) => f.name === n);
    assert.deepEqual(par('boring_yalow').links, { project: ['holarch:project:demo'] }); assert.equal(par('boring_yalow').status, 'active');
    assert.deepEqual(par('demo-ssh').links, { project: ['holarch:project:demo'] }, 'un volume prend le projet du conteneur qui l’utilise');
    assert.equal(par('vieux').links, undefined);
    assert.equal(par('vieux').status, 'suspended');
    assert.deepEqual(par('demo-ssh').attributes.conteneurs, ['boring_yalow']); assert.equal(par('oublie').attributes.orphelin, true);
    assert.ok(!JSON.stringify(fiches).includes('SECRET'));
    assert.ok(vus.every((v) => v.startsWith('GET ')));
    assert.deepEqual(par('boring_yalow').attributes.isolement, { montages: [{ source: '/home/quelquun/.ssh', cible: '/k', lecture: true }, { source: '/mnt/c/Users/quelquun', cible: '/w', lecture: false }],
      privilegie: true, capacites: ['SYS_ADMIN'], peripheriques: ['/dev/kvm'], espaces: ['NetworkMode', 'UTSMode'],
      espaces_de: [{ espace: 'PidMode', conteneur: 'jolly' }, { espace: 'IpcMode', conteneur: 'jolly' }], protections: [], volumes_de: [] });
    assert.equal(par('vieux').attributes.isolement, undefined, 'un conteneur sans projet n’est pas inspecté');
    assert.ok(!vus.includes(`GET /containers/${'b'.repeat(64)}/json`));
    for (const f of fiches) assert.equal(valider('fiche', f), null, f.id);
  } finally { srv.close(); }
  await assert.rejects(inventaireDocker({ hote: `unix://${path.join(tmp(), 'absent.sock')}` }, { site: 'local' }), SourceAbsente);
});

test('inventaire Claude Desktop : serveurs MCP sans arguments ni secrets ; absente là où rien n’est documenté', () => {
  const f = path.join(tmp(), 'claude_desktop_config.json');
  ecrire(f, JSON.stringify({ mcpServers: { fichiers: { command: '/usr/bin/npx', args: ['--token', 'SECRET'], env: { K: 'SECRET' } }, distant: { type: 'http', url: 'https://u:SECRET@mcp.exemple.test/x?cle=SECRET' } } }));
  const fiches = inventaireClaudeDesktop({ config: f }, { site: 'local' });
  assert.deepEqual(fiches.map((x) => x.name).sort(), ['distant', 'fichiers']);
  assert.ok(!JSON.stringify(fiches).includes('SECRET'));
  assert.ok(fiches.every((x) => x.provenance.source === 'inventaire:claude-desktop' && valider('fiche', x) === null));
  assert.throws(() => inventaireClaudeDesktop({ config: path.join(tmp(), 'absent.json') }, { site: 'local' }), SourceAbsente);
  const horsWsl = { ...WSL, interop: path.join(tmp(), 'absent') };
  assert.equal(emplacementParDefaut('linux', {}, horsWsl), null);
  assert.match(emplacementParDefaut('win32', { APPDATA: 'C:/Users/x/AppData/Roaming' }), /Claude.claude_desktop_config\.json$/);
  const w = tmp(); const msix = path.join(w, 'Local', 'Packages', 'Claude_abc123', 'LocalCache', 'Roaming', 'Claude', 'claude_desktop_config.json');
  ecrire(msix, '{}');
  assert.equal(emplacementParDefaut('win32', { APPDATA: path.join(w, 'Roaming'), LOCALAPPDATA: path.join(w, 'Local') }), msix, 'installation en paquet MSIX');
  assert.equal(emplacementParDefaut('linux', { WSL_DISTRO_NAME: undefined }, horsWsl), null, 'hors WSL, rien');
});

// Poste personnel (2026-10-24) : Desktop a sorti ses données du paquet MSIX (seul y reste `.user-data-left.<paquet>`)
// vers `%LOCALAPPDATA%\Claude-Data\<paquet en minuscules>\` ; l'inventaire disait la configuration introuvable.
test('inventaire Claude Desktop : les données sorties du paquet vers Claude-Data sont trouvées avant l’ancien emplacement', () => {
  const w = tmp(); const env = { APPDATA: path.join(w, 'Roaming'), LOCALAPPDATA: path.join(w, 'Local') };
  ecrire(path.join(w, 'Local', 'Packages', 'Claude_abc123', 'LocalCache', 'Roaming', 'Claude', '.user-data-left.claude_abc123'), '');
  const f = path.join(w, 'Local', 'Claude-Data', 'claude_abc123', 'claude_desktop_config.json'); ecrire(f, '{}');
  assert.equal(emplacementParDefaut('win32', env), f);
  ecrire(path.join(w, 'Roaming', 'Claude', 'claude_desktop_config.json'), '{}');
  assert.equal(emplacementParDefaut('win32', env), f, 'Claude-Data passe avant un ancien fichier resté dans Roaming');
});

// Essai du site de travail (2026-10-15) : lancé par systemd, l'inventaire ne recevait ni `WSL_DISTRO_NAME` ni le `PATH`
// Windows, et disait la configuration de Claude Desktop introuvable alors qu'elle était là.
test('inventaire Claude Desktop : depuis un service de WSL, sans WSL_DISTRO_NAME ni cmd.exe au PATH, la configuration est trouvée', () => {
  const d = tmp(); const f = path.join(d, 'Roaming', 'Claude', 'claude_desktop_config.json'); ecrire(f, '{}');
  const interop = path.join(d, 'WSLInterop'); ecrire(interop, 'enabled\n');
  const script = (nom, corps) => { const s = path.join(d, nom); fs.writeFileSync(s, `#!/bin/sh\n${corps}\n`, { mode: 0o755 }); return s; };
  const cmd = script('cmd.exe', 'case "$2" in "echo %APPDATA%") echo \'C:\\R\' ;; "echo %LOCALAPPDATA%") echo \'C:\\L\' ;; esac');
  const wslpath = script('wslpath', `case "$2" in 'C:\\R') echo ${JSON.stringify(path.join(d, 'Roaming'))} ;; 'C:\\L') echo ${JSON.stringify(path.join(d, 'Local'))} ;; *) exit 1 ;; esac`);
  assert.equal(emplacementParDefaut('linux', {}, { interop, cmd: [path.join(d, 'absent', 'cmd.exe'), cmd], wslpath }), f);
});

test('import : refus d’outil repérés par leur message en tête, origine et outil, jamais le contenu', () => {
  const home = tmp(); const donnees = tmp();
  const f = path.join(home, 'projects', '-ws-demo', 's3.jsonl');
  const appel = (id, name, ts) => JSON.stringify({ type: 'assistant', sessionId: 's3', cwd: '/ws/demo', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', content: [{ type: 'tool_use', id: `t${id}`, name }], usage: { output_tokens: 1 } } });
  const resultat = (id, contenu, ts, erreur = true) => JSON.stringify({ type: 'user', sessionId: 's3', timestamp: ts, message: { content: [{ type: 'tool_result', tool_use_id: `t${id}`, is_error: erreur, content: contenu }] } });
  ecrire(f, [
    appel(1, 'Bash', '2026-10-01T10:00:00Z'), resultat(1, 'Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Unauthorized Persistence]. rm -rf /secret', '2026-10-01T10:00:01Z'),
    appel(2, 'Edit', '2026-10-01T10:01:00Z'), resultat(2, [{ type: 'text', text: "The user doesn't want to proceed with this tool use. /chemin/prive" }], '2026-10-01T10:01:01Z'),
    appel(3, 'Bash', '2026-10-01T10:02:00Z'), resultat(3, 'PreToolUse:Bash hook error: [garde] non', '2026-10-01T10:02:01Z'),
    appel(4, 'Bash', '2026-10-01T10:03:00Z'), resultat(4, '80 Permission for this action was denied by the Claude Code auto mode classifier', '2026-10-01T10:03:01Z'),
    appel(5, 'Bash', '2026-10-01T10:04:00Z'), resultat(5, 'Permission to use Bash has been denied.', '2026-10-01T10:04:01Z', false),
  ].join('\n') + '\n'); vieillir(f);
  const journal = new Journal(donnees, 'local');
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  const refus = [...journal.lire()].filter((e) => e.kind === 'tool.denied');
  assert.deepEqual(refus.map((e) => [e.data.outil, e.data.origine, e.data.categorie]), [['Bash', 'classifieur', 'Unauthorized Persistence'], ['Edit', 'humain', null], ['Bash', 'hook', null]]);
  assert.ok(!JSON.stringify(refus).includes('secret') && !JSON.stringify(refus).includes('prive'));
  assert.equal(importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees }).fichiers_lus, 0);
});

// Formes d'approbation non listées (revue des limites, 2026-10-14 : 19 messages encore comptés comme échecs `autre`) :
// reconnues dans une transcription lue pour la première fois depuis. Une transcription déjà lue garde sa lecture, même
// quand elle grandit : un échec déjà au journal ne se double pas d'un refus.
test('import : trois formes d’approbation reconnues dans une transcription nouvelle ; une déjà lue garde sa lecture, sans double', () => {
  const home = tmp(); const donnees = tmp();
  const MESSAGES = ['<tool_use_error>Blocked: sleep 60 followed by: cat /tmp/x. To wait for a condition, use Monitor with an until-loop',
    'This command uses the `&` background operator, which defers execution past approval-time safety checks. Approve only if you trust it.',
    "Output redirection to '/tmp/a.log' was blocked. For security, Claude Code may only write to files in the allowed working directories for this session: '/ws'.",
    "Output redirection to '/tmp/b.log' needs approval. The path is outside the working directories for this session ('/ws')."];
  const lignes = (s, messages, depuis = 0) => messages.flatMap((m, i) => { const id = depuis + i; const ts = `2026-10-01T10:0${id}:00Z`; return [
    JSON.stringify({ type: 'assistant', sessionId: s, cwd: '/ws', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', content: [{ type: 'tool_use', id: `t${id}`, name: 'Bash', input: { command: 'x' } }], usage: { output_tokens: 1 } } }),
    JSON.stringify({ type: 'user', sessionId: s, timestamp: ts, message: { content: [{ type: 'tool_result', tool_use_id: `t${id}`, is_error: true, content: m }] } })]; }).join('\n') + '\n';
  const nouvelle = path.join(home, 'projects', '-ws', 'neuve.jsonl'); ecrire(nouvelle, lignes('neuve', MESSAGES)); vieillir(nouvelle);
  // Déjà lue avant ces formes : son état ne porte pas de lecture, et son échec est au journal.
  const ancienne = path.join(home, 'projects', '-ws', 'ancienne.jsonl'); ecrire(ancienne, lignes('ancienne', MESSAGES.slice(1, 2)));
  const cle = 'projects/-ws/ancienne.jsonl'; const at = '2026-10-01T10:00:00Z';
  ecrire(path.join(donnees, 'import', 'claude-code-transcriptions.json'), JSON.stringify({ [cle]: { v: 6, taille: fs.statSync(ancienne).size, session: true, cumuls: { 'modele-x': { in: 0, cache_write: 0, cache_write_1h: 0, cache_read: 0, out: 1 } } } }));
  const journal = new Journal(donnees, 'local');
  journal.ajouter([{ id: ulid(Date.parse(at), `${cle}:echec:t0`), at, kind: 'tool.failed', actor: 'agent:claude-code/modele-x', correlation: 'ancienne', classification: 'internal', data: { projet: 'ws', sous_agent: false, outil: 'Bash', motif: 'autre', code: null, programme: 'x' } }]);
  fs.appendFileSync(ancienne, lignes('ancienne', MESSAGES.slice(3), 1)); vieillir(ancienne);
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  const evs = [...journal.lire()]; const de = (s, kind) => evs.filter((e) => e.correlation === s && e.kind === kind);
  assert.deepEqual([de('neuve', 'tool.denied').map((e) => e.data.origine), de('neuve', 'tool.failed')], [['approbation', 'approbation', 'approbation', 'approbation'], []]);
  assert.deepEqual([de('ancienne', 'tool.denied'), de('ancienne', 'tool.failed').map((e) => e.data.motif)], [[], ['autre', 'autre']], 'l’ancienne lecture, sans double');
  // La nouvelle reste à la nouvelle lecture quand elle grandit.
  fs.appendFileSync(nouvelle, lignes('neuve', MESSAGES.slice(0, 1), 4)); vieillir(nouvelle);
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  assert.deepEqual([[...journal.lire()].filter((e) => e.correlation === 'neuve' && e.kind === 'tool.denied').length, [...journal.lire()].filter((e) => e.kind === 'tool.failed').length], [5, 2]);
});

test('import : échecs d’outil par motif, tests rouges derrière un tube, refus d’approbation ; jamais la commande ni la sortie', () => {
  const home = tmp(); const donnees = tmp();
  const f = path.join(home, 'projects', '-ws-demo', 's4.jsonl');
  const appel = (id, name, input, ts) => JSON.stringify({ type: 'assistant', sessionId: 's4', cwd: '/ws/demo', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', content: [{ type: 'tool_use', id: `t${id}`, name, input }], usage: { output_tokens: 1 } } });
  const resultat = (id, contenu, ts, erreur = true) => JSON.stringify({ type: 'user', sessionId: 's4', timestamp: ts, message: { content: [{ type: 'tool_result', tool_use_id: `t${id}`, is_error: erreur, content: contenu }] } });
  const lignes = [
    [1, 'Bash', { command: 'cd /ws/demo && npm test 2>&1 | tail -3' }, 'ℹ tests 4\nℹ pass 3\nℹ fail 1\n/ws/demo/secret.js', false],
    [2, 'Bash', { command: 'npm test' }, 'ℹ fail 0', false],
    [3, 'Bash', { command: 'FOO=1 /usr/bin/git status --secret' }, 'Exit code 128\nfatal: /chemin/prive', true],
    [4, 'Edit', { file_path: '/ws/demo/a.js' }, '<tool_use_error>File has been modified since read, either by the user', true],
    [5, 'Bash', { command: 'a; b' }, 'This Bash command contains multiple operations. The following parts require approval: rm /secret', true],
    [6, 'Bash', { command: 'x' }, 'Contains simple_expansion', true],
    [7, 'Bash', { command: 'git add . && git commit -m x' }, 'Exit code 1\n M note.md\nHOLARCH : commit refusé par la règle rien-de-personnel — …', true],
    [8, 'Bash', { command: 'grep -n "commit refusé" bin/holarch.js' }, 'Exit code 1\nHOLARCH : commit refusé par la règle x', true],
    [9, 'Read', { file_path: '/x' }, 'pdftoppm is not installed', true],
  ];
  ecrire(f, lignes.flatMap(([id, n, input, texte, erreur]) => [appel(id, n, input, `2026-10-01T10:0${id}:00Z`), resultat(id, texte, `2026-10-01T10:0${id}:01Z`, erreur)]).join('\n') + '\n'); vieillir(f);
  const journal = new Journal(donnees, 'local');
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  const evs = [...journal.lire()];
  assert.deepEqual(evs.filter((e) => e.kind === 'tool.failed').map((e) => [e.data.outil, e.data.motif, e.data.code, e.data.programme]),
    [['Bash', 'tests', null, 'npm'], ['Bash', 'sortie', 128, 'git'], ['Edit', 'edition-perimee', undefined, undefined], ['Bash', 'garde', 1, 'git'], ['Bash', 'sortie', 1, 'grep'], ['Read', 'autre', undefined, undefined]]);
  assert.deepEqual(evs.filter((e) => e.kind === 'tool.denied').map((e) => e.data.origine), ['approbation', 'approbation']);
  assert.deepEqual(evs.find((e) => e.kind === 'session.finished').data.tests, { lances: 2, rouges: 1 });
  const tout = JSON.stringify(evs);
  assert.ok(!/secret|prive|status|tail|note\.md/.test(tout), 'ni commande, ni chemin, ni sortie');

  // Transcription importée par la version 5 : ses échecs, ses nouveaux refus et ses tests arrivent en complément, une fois.
  const donnees2 = tmp(); const journal2 = new Journal(donnees2, 'local');
  const cle = 'projects/-ws-demo/s4.jsonl';
  ecrire(path.join(donnees2, 'import', 'claude-code-transcriptions.json'), JSON.stringify({ [cle]: { v: 5, taille: fs.statSync(f).size, session: true, cumuls: { 'modele-x': { in: 0, cache_write: 0, cache_write_1h: 0, cache_read: 0, out: 9 } } } }));
  importerTranscriptions({ home, calme_minutes: 10 }, { journal: journal2, donnees: donnees2 });
  const c = [...journal2.lire()];
  assert.deepEqual(c.map((e) => e.kind).sort(), ['session.finished', 'tool.denied', 'tool.denied', ...Array(6).fill('tool.failed')]);
  assert.deepEqual([c.find((e) => e.kind === 'session.finished').data.complement, c.find((e) => e.kind === 'session.finished').data.cwd], ['tests', '/ws/demo']);
  assert.equal(importerTranscriptions({ home, calme_minutes: 10 }, { journal: journal2, donnees: donnees2 }).fichiers_lus, 0);
});

test('import et inventaire : appels MCP au journal sans arguments, usage porté par les fiches des connecteurs', async () => {
  const home = tmp(); const donnees = tmp();
  const f = path.join(home, 'projects', '-ws-demo', 's4.jsonl');
  const appel = (id, name, ts) => JSON.stringify({ type: 'assistant', sessionId: 's4', cwd: '/ws/demo', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', content: [{ type: 'tool_use', id: `t${id}`, name, input: { q: 'SECRET' } }], usage: { output_tokens: 1 } } });
  const resultat = (id, contenu, erreur, ts) => JSON.stringify({ type: 'user', sessionId: 's4', timestamp: ts, message: { content: [{ type: 'tool_result', tool_use_id: `t${id}`, is_error: erreur, content: contenu }] } });
  ecrire(f, [
    appel(1, 'mcp__claude_ai_Gmail__search_threads', '2026-10-01T10:00:00Z'), resultat(1, 'réponse PRIVEE', false, '2026-10-01T10:00:01Z'),
    appel(2, 'mcp__serveur_local__lire', '2026-10-01T10:01:00Z'), resultat(2, 'échec', true, '2026-10-01T10:01:01Z'),
    appel(3, 'Bash', '2026-10-01T10:02:00Z'),
  ].join('\n') + '\n'); vieillir(f);
  const journal = new Journal(donnees, 'local');
  importerTranscriptions({ home, calme_minutes: 10 }, { journal, donnees });
  const appels = [...journal.lire()].filter((e) => e.kind === 'tool.called');
  assert.deepEqual(appels.map((e) => [e.data.serveur, e.data.outil, e.data.statut]), [['claude_ai_Gmail', 'search_threads', 'ok'], ['serveur_local', 'lire', 'erreur']]);
  assert.ok(!JSON.stringify(appels).includes('SECRET') && !JSON.stringify(appels).includes('PRIVEE'));
  const cfg = path.join(home, 'config.json');
  ecrire(cfg, JSON.stringify({ claudeAiMcpEverConnected: ['claude.ai Gmail', 'claude.ai Drive'] }));
  const appelsMcp = new Map([['claude_ai_Gmail', { count: 3, last_used: '2026-10-01T10:00:00Z' }], ['serveur_local', { count: 1, last_used: '2026-10-01T10:01:00Z' }]]);
  const fiches = inventaireClaudeCode({ home, config: cfg }, { site: 'local', depots: [], appelsMcp }).filter((x) => x.kind === 'connector');
  const par = (n) => fiches.find((x) => x.name === n);
  assert.equal(par('claude.ai Gmail').usage.count, 3); assert.equal(par('claude.ai Drive').usage, undefined);
  assert.equal(par('serveur_local').attributes.portee, 'vu');
  for (const x of fiches) assert.equal(valider('fiche', x), null, x.id);
});

test('socle : chaîne complète vers les lectures de l’interface, sources absentes signalées à part', async () => {
  const donnees = tmp(); const home = tmp();
  const s = new Socle({ site: 'local', donnees, web: {}, tarifs: {}, inventaire: { 'claude-code': { home, config: path.join(home, 'absent.json') }, 'depots-git': { racines: [], profondeur: 1 }, arbre: { depots: [] },
    docker: { hote: `unix://${path.join(home, 'absent.sock')}` }, 'claude-desktop': { config: path.join(home, 'absent-desktop.json') } }, import: { 'claude-code-transcriptions': { home, calme_minutes: 0 } } });
  const r = await s.rafraichir();
  assert.equal(r.inventaire.erreurs.length, 0);
  assert.deepEqual(r.inventaire.absentes.map((a) => a.split(' : ')[0]), ['docker', 'claude-desktop']);
  const e = s.etat();
  assert.equal(e.site, 'local'); assert.ok(e.evenements >= 1);
  assert.deepEqual(s.sessions(), []);
});

// Défaut N2 (revue des limites) : deux inventaires, ou deux imports, lancés ensemble (le minuteur horaire et `voir` au
// démarrage du poste) lisaient le même état et doublaient leurs événements. Un verrou par écrivain : qui le trouve tenu
// par un processus vivant passe son tour et le dit ; un verrou laissé par un processus mort se reprend.
test('verrou : un inventaire ou un import qui trouve le verrou tenu passe son tour et le dit, sans rien écrire ; laissé par un processus mort, il se reprend', async () => {
  const { spawnSync } = await import('node:child_process');
  const { stat } = await import('../src/commun.js');
  const donnees = tmp(); const home = tmp();
  ecrire(path.join(home, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: Une skill fictive.\n---\n');
  const config = { site: 'local', donnees, web: {}, tarifs: {}, inventaire: { 'claude-code': { home, config: path.join(home, 'absent.json') }, 'depots-git': { actif: false }, arbre: { actif: false },
    docker: { actif: false }, 'claude-desktop': { actif: false } }, import: { 'claude-code-transcriptions': { home, calme_minutes: 0 } } };
  const s = new Socle(config);
  // Tenus par un processus vivant : celui du test (même numéro, même début).
  const tenu = { pid: process.pid, debut: stat(process.pid).debut, at: new Date().toISOString() };
  const verrou = (nom) => path.join(donnees, `${nom}.verrou`);
  for (const nom of ['inventaire', 'import']) ecrire(verrou(nom), JSON.stringify(tenu));
  // `voir` rafraîchit au démarrage : il passe par les mêmes verrous.
  const r = await s.rafraichir();
  assert.match(r.inventaire.passe, new RegExp(`^inventaire déjà en cours \\(processus ${process.pid}, depuis \\d\\d:\\d\\d\\) : celui-ci passe son tour$`));
  assert.match(r.imports.passe, /^import déjà en cours \(processus \d+, depuis \d\d:\d\d\) : celui-ci passe son tour$/);
  // Pas d'audit non plus : lancé pendant celui de l'inventaire en cours, il doublerait un écart apparu (`rule.violated`).
  assert.equal(r.audit, null);
  assert.deepEqual([...s.journal.lire()].filter((e) => /^(element\.|inventory\.|session\.)/.test(e.kind)), [], 'rien n’est écrit au journal');
  assert.deepEqual(s.catalogue.lire(), []);
  // La ligne de commande le dit, sans échouer.
  ecrire(path.join(donnees, 'config.yaml'), `site: local\ninventaire: { claude-code: { home: ${JSON.stringify(home)} }, depots-git: { actif: false }, arbre: { actif: false }, docker: { actif: false }, claude-desktop: { actif: false } }\nimport: { claude-code-transcriptions: { home: ${JSON.stringify(home)}, calme_minutes: 0 } }\n`);
  for (const [cmd, nom] of [['inventaire', 'inventaire'], ['importer', 'import']]) {
    const c = spawnSync(process.execPath, ['--no-warnings', path.resolve('bin/holarch.js'), cmd], { encoding: 'utf8', env: { ...process.env, HOLARCH_HOME: donnees } });
    assert.equal(c.status, 0, c.stderr); assert.match(c.stdout, new RegExp(`^${nom} déjà en cours .* passe son tour\\n$`));
  }
  assert.deepEqual(s.catalogue.lire(), []);
  // Laissé par un processus mort (son numéro repris par un autre : autre début) : repris, puis rendu en fin de travail.
  for (const nom of ['inventaire', 'import']) ecrire(verrou(nom), JSON.stringify({ ...tenu, debut: '0' }));
  const r2 = await s.inventaire();
  assert.equal(r2.passe, undefined); assert.equal(r2.apparues.length, 1);
  assert.equal(s.importer().passe, undefined);
  assert.ok(!fs.existsSync(verrou('inventaire')) && !fs.existsSync(verrou('import')), 'rendus');
  // Illisible (le premier ne l'a pas fini d'écrire) : tenu une minute, repris après.
  fs.writeFileSync(verrou('inventaire'), '');
  assert.match((await s.inventaire()).passe, /^inventaire déjà en cours \(processus inconnu\) : celui-ci passe son tour$/);
  const t = new Date(Date.now() - 2 * 60e3); fs.utimesSync(verrou('inventaire'), t, t);
  assert.equal((await s.inventaire()).passe, undefined);
});

// Défaut E4 (revue des limites) : un adaptateur en erreur, ou dont la source ne répond pas (Docker absent au démarrage du
// poste : 137 des 217 `element.retired` réels), effaçait ses fiches et journalisait de faux retraits ; les dépôts en
// erreur laissaient en plus les adaptateurs suivants sans dépôts ni projets à rattacher.
test('inventaire : un adaptateur en erreur, ou dont la source ne répond pas, garde ses fiches sans faux retrait ; les suivants gardent dépôts et liens', async () => {
  const { inventorier, ADAPTATEURS } = await import('../src/inventaire/index.js');
  const { spawnSync } = await import('node:child_process');
  const donnees = tmp(); const racine = tmp(); const depot = path.join(racine, 'demo');
  const g = (...a) => spawnSync('git', ['-C', depot, '-c', 'user.name=t', '-c', 'user.email=t@exemple.test', ...a], { encoding: 'utf8' });
  fs.mkdirSync(depot); g('init', '-q'); g('commit', '-q', '--allow-empty', '-m', 'a');
  const socket = path.join(tmp(), 'docker.sock'); const id = 'a'.repeat(64);
  const api = { '/containers/json?all=1': [{ Id: id, Names: ['/dev'], Image: 'img', State: 'running', Status: 'Up', Labels: { 'devcontainer.local_folder': depot }, Mounts: [] }],
    '/volumes': { Volumes: [] }, [`/containers/${id}/json`]: { HostConfig: {}, Mounts: [] } };
  const srv = http.createServer((req, res) => res.end(JSON.stringify(api[req.url])));
  await new Promise((ok) => srv.listen(socket, ok));
  const config = (docker) => ({ site: 'local', donnees, inventaire: { 'depots-git': { racines: [racine], profondeur: 1 }, 'claude-code': { actif: false }, arbre: { actif: false }, docker, 'claude-desktop': { actif: false } } });
  const catalogue = new Catalogue(donnees, 'local'); const journal = new Journal(donnees, 'local');
  const retraits = () => [...journal.lire()].filter((e) => e.kind === 'element.retired');
  const conteneur = () => catalogue.lire().find((f) => f.kind === 'container');
  try {
    const r1 = await inventorier(config({ hote: `unix://${socket}` }), { catalogue, journal });
    const projet = catalogue.lire().find((f) => f.kind === 'project'); const avant = conteneur();
    assert.equal(r1.fiches, 2); assert.deepEqual(avant.links, { project: [projet.id] });
    // Docker injoignable : l'adaptateur le dit (source absente) ; ses fiches restent, rien ne se retire.
    const r2 = await inventorier(config({ hote: `unix://${path.join(tmp(), 'absent.sock')}` }), { catalogue, journal });
    assert.deepEqual([r2.disparues, r2.erreurs, r2.absentes], [[], [], ['docker : API Docker inaccessible (ENOENT) ; 1 fiche(s) de l’inventaire précédent gardée(s)']]);
    assert.deepEqual(conteneur(), avant); assert.deepEqual(retraits(), []);
    // Les dépôts en erreur : leurs fiches restent, et Docker, qui passe après, rattache encore le conteneur au projet.
    const depots = ADAPTATEURS['depots-git'];
    ADAPTATEURS['depots-git'] = () => { throw new Error('panne'); };
    let r3; try { r3 = await inventorier(config({ hote: `unix://${socket}` }), { catalogue, journal }); } finally { ADAPTATEURS['depots-git'] = depots; }
    assert.deepEqual([r3.disparues, r3.erreurs], [[], ['depots-git : panne ; 1 fiche(s) de l’inventaire précédent gardée(s)']]);
    assert.deepEqual(catalogue.lire().find((f) => f.kind === 'project'), projet); assert.deepEqual(conteneur().links, avant.links);
    assert.deepEqual(retraits(), []);
  } finally { srv.close(); }
});

test('socle : le coût se calcule à l’indexation depuis la grille, sans réécrire le journal', () => {
  const donnees = tmp();
  const at = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const cout = (model, tokens) => ({ id: ulid(Date.parse(at), model), at, kind: 'cost.recorded', actor: 'agent:claude-code/m', correlation: 's', data: {}, cost: { provider: 'anthropic', model, usd_list: null, tokens } });
  const tarifs = { source: 'https://exemple.test/tarifs', releve: '2026-10-03', modeles: { m: { entree: 0, cache_ecrit: 0, cache_ecrit_1h: 0, cache_lu: 0, sortie: 10 } } };
  const s = new Socle({ site: 'local', donnees, web: {}, tarifs, inventaire: {}, import: {} });
  s.journal.ajouter([cout('m', { out: 2e5 }), cout('inconnu', { out: 1 })]);
  s.indexer();
  const e = s.etat();
  assert.equal(e.tokens.find((t) => t.jours === 30).usd, 2);
  assert.equal(e.tarifs.releve, '2026-10-03');
  assert.deepEqual(e.periode.sans_tarif.map((m) => m.model), ['inconnu']);
  assert.equal(e.periode.tokens.usd, 2); assert.equal(s.etat({ jours: 7 }).periode.jours, 7);
  assert.equal(s.noterVue({ page: 'sessions' }).ajoute, 1); assert.equal(s.noterVue({ page: '../x' }).ajoute, 0);
  assert.deepEqual([s.etat().periode.ui.jours_actifs, s.etat().periode.ui.pages[0].cle], [1, 'sessions']);
  assert.equal([...s.journal.lire()].find((x) => x.kind === 'ui.viewed').actor, 'human:local');
  assert.ok([...s.journal.lire()].filter((x) => x.kind === 'cost.recorded').every((x) => x.cost.usd_list === null));
});

test('serveur MCP : outils en lecture, réponses du socle, par le client officiel sur stdio', async () => {
  const { Client } = await import('@modelcontextprotocol/client');
  const { StdioClientTransport } = await import('@modelcontextprotocol/client/stdio');
  const accueil = tmp();
  const s = new Socle({ site: 'local', donnees: accueil, web: {}, tarifs: {}, inventaire: {}, import: {} });
  s.catalogue.remplacer([{ id: 'holarch:skill:demo', kind: 'skill', name: 'demo', description: 'Une skill fictive.', status: 'active', provenance: { source: 't' } }]);
  ecrire(path.join(accueil, 'config.yaml'), `site: local\ninventaire: { claude-code: { actif: false }, depots-git: { actif: false }, arbre: { actif: false }, docker: { actif: false }, claude-desktop: { actif: false } }\n`);
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['--no-warnings', path.resolve('bin/holarch.js'), 'mcp'], env: { ...process.env, HOLARCH_HOME: accueil } }));
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ['arbre', 'catalogue', 'consommation', 'etat', 'fiche', 'journal', 'projets', 'regles', 'sessions']);
    assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true), 'tous en lecture');
    const r = await client.callTool({ name: 'catalogue', arguments: { kind: 'skill' } });
    assert.deepEqual(JSON.parse(r.content[0].text).fiches.map((f) => f.name), ['demo']);
    const e = JSON.parse((await client.callTool({ name: 'etat', arguments: { jours: 7 } })).content[0].text);
    assert.equal(e.periode.jours, 7);
  } finally { await client.close(); }
});

test('serveur web : refuse le DNS rebinding et les écritures venues d’un autre site', async () => {
  const { creerServeur } = await import('../src/web/serveur.js');
  const http = await import('node:http');
  const s = new Socle({ site: 'local', donnees: tmp(), web: { hote: '127.0.0.1', hotes_admis: ['poste.reseau-prive.example'] }, tarifs: {}, inventaire: {}, import: {} });
  s.indexer();
  const srv = creerServeur(s); await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const port = srv.address().port;
  const req = (method, chemin, entetes = {}) => new Promise((ok) => { const r = http.request({ host: '127.0.0.1', port, method, path: chemin, headers: entetes }, (res) => { res.resume(); ok(res.statusCode); }); r.end(); });
  try {
    assert.equal(await req('GET', '/api/etat'), 200);
    assert.equal(await req('GET', '/api/etat', { Host: `localhost:${port}` }), 200);
    assert.equal(await req('GET', '/api/etat', { Host: 'evil.example' }), 403, 'DNS rebinding');
    assert.equal(await req('GET', '/api/etat', { Host: `evil.example:${port}` }), 403);
    assert.equal(await req('POST', '/api/vue?page=test', { Origin: 'http://evil.example' }), 403, 'écriture depuis un autre site');
    assert.equal(await req('POST', '/api/vue?page=test', { 'Sec-Fetch-Site': 'cross-site' }), 403);
    assert.equal(await req('POST', '/api/vue?page=test', { Origin: `http://127.0.0.1:${port}` }), 200);
    // Relais d'un réseau privé, déclaré nommément : admis, et lui seul.
    assert.equal(await req('GET', '/api/etat', { Host: 'poste.reseau-prive.example' }), 200);
    assert.equal(await req('GET', '/api/etat', { Host: 'autre.reseau-prive.example' }), 403);
    assert.equal(await req('POST', '/api/vue?page=test', { Host: 'poste.reseau-prive.example', Origin: 'https://poste.reseau-prive.example' }), 200);
    assert.equal(await req('POST', '/api/vue?page=test', { Host: 'poste.reseau-prive.example', Origin: 'http://poste.reseau-prive.example' }), 403, 'le relais est en HTTPS');
  } finally { srv.close(); }
});

// Revue de code du 2026-12-24 (PR 4) : la commande se coupait aux espaces sans lire les guillemets ; un mot d'un secret
// entre guillemets passait pour le programme et entrait au journal.
test('programme d’une commande : ni un mot entre guillemets ni une affectation coupée ne passent pour lui', async () => {
  const { programmeDe } = await import('../src/import/claude-code-transcriptions.js');
  for (const [commande, attendu] of [
    // Ce qui fuyait : un mot de la valeur.
    ['PHRASE="alpha bravo charlie" npm run x', 'npm'], ["PHRASE='alpha bravo charlie' npm run x", 'npm'], ['PHRASE="alpha; bravo charlie" node x.js', 'node'],
    ['PHRASE=alpha\\ bravo node x.js', 'node'], ['PHRASE="alpha \\" bravo charlie" node x.js', 'node'], ['PHRASE="alpha\nbravo charlie"\nnode x.js', 'node'],
    ['cd "/ws/a; bravo charlie" && node x.js', 'node'],
    // Ce qui ne se lit pas sûrement : rien.
    ['PHRASE="alpha bravo charlie', null], ['x"alpha bravo', null], ["PHRASE='alpha bravo", null], ['PHRASE=(alpha bravo charlie) node x', null], ["PHRASE=$'alpha\\'bravo charlie d\\'' node x", null],
    ['PHRASE="${X:-"alpha bravo charlie"}" node x', null], ['PHRASE=$(echo "alpha bravo charlie" node x', null], ['PHRASE=$(echo $(echo $(echo $(echo alpha bravo)))) node x', null], [`PHRASE="${'alpha bravo '.repeat(1e5)}" node x`, null],
    // Une substitution se lit entière, ses guillemets et ses imbrications compris.
    ['PHRASE="$(echo "alpha bravo charlie")" node x', 'node'], ['PHRASE=$(echo "alpha bravo charlie") node x', 'node'], ['PHRASE="`echo "alpha bravo charlie"`" node x', 'node'],
    ['cd "$(dirname "$0")" && node x', 'node'], ['D="$(cd "$(dirname "$0")" && pwd)"; node x', 'node'],
    // Affectations entières et courantes : le programme se trouve toujours.
    ['OUT=$(mktemp)\nnode x.js', 'node'], ['PATH="${HOME}/bin:$PATH" npm run x', 'npm'], ['REV=$(git rev-parse HEAD) && node x.js', 'node'], ['A=1 B="$C" D=${E} F="$(date +%s)" G=`date` node x.js', 'node'], ['A= node x.js', 'node'],
    // Le reste, comme avant.
    ['npm test 2>&1 | tail -5', 'npm'], ['cd /ws/demo && /usr/local/bin/node x.js', 'node'], ['cd x 2>&1 && node y', 'node'], ['cd x >/dev/null; ls', 'ls'], ['cd /ws/demo', null], ['node;ls', 'node'], ['cd x || exit 1', 'exit'],
    ['A=1 \\\n  node x.js', 'node'], ['  \n node x', 'node'], ['$HOME/bin/outil x', 'outil'], ['"/ws/mon outil/x" y', null], ['(cd x; node y)', null], ['f() { node x; }', null], ['# note\nnode x', null], ['', null], [null, null],
  ]) assert.equal(programmeDe(commande), attendu, String(commande));
});

test('import de la passerelle : appels d’outil au format JSON réel, reprise incrémentale, sans doublon avec les transcriptions', async () => {
  const { default: importerPasserelle, evenementsDe } = await import('../src/import/agentgateway.js');
  const ligne = (t, cible, outil, http, extra = {}) => JSON.stringify({ level: 'info', time: t, scope: 'request', 'http.method': 'POST', 'http.path': '/mcp', 'http.status': http, protocol: 'mcp', 'mcp.method.name': 'tools/call', 'mcp.target': cible, 'mcp.resource.type': 'tool', 'gen_ai.tool.name': outil, 'mcp.session.id': 'sess-1', duration: '6ms', ...extra });
  const ev = evenementsDe([ligne('2026-10-01T10:00:00.123456Z', 'demo', 'echo', 200), ligne('2026-10-01T10:00:01Z', 'demo', 'lire', 403),
    JSON.stringify({ time: '2026-10-01T10:00:02Z', 'mcp.method.name': 'tools/list', 'mcp.target': 'demo' }), 'pas du JSON'], 'hub');
  assert.deepEqual(ev.map((e) => [e.data.serveur, e.data.outil, e.data.statut, e.data.duree_ms]), [['demo', 'echo', null, 6], ['demo', 'lire', 'refuse', 6]]);
  for (const e of ev) assert.equal(valider('evenement', { ...e, site: 'local' }), null);

  const donnees = tmp(); const f = path.join(tmp(), 'passerelle.jsonl'); const journal = new Journal(donnees, 'local');
  fs.writeFileSync(f, `${ligne('2026-10-01T10:00:00Z', 'demo', 'echo', 200)}\n${ligne('2026-10-01T10:00:05Z', 'demo', 'echo', 200).slice(0, 40)}`);
  assert.equal(importerPasserelle({ fichier: f, nom: 'hub' }, { journal, donnees }).ajoutes, 1, 'la ligne incomplète attend');
  fs.writeFileSync(f, `${ligne('2026-10-01T10:00:00Z', 'demo', 'echo', 200)}\n${ligne('2026-10-01T10:00:05Z', 'demo', 'echo', 200)}\n`);
  assert.equal(importerPasserelle({ fichier: f, nom: 'hub' }, { journal, donnees }).ajoutes, 1, 'reprise après la dernière ligne lue');
  assert.equal(importerPasserelle({ fichier: f, nom: 'hub' }, { journal, donnees }).ajoutes, 0);
  fs.writeFileSync(f, `${ligne('2026-10-01T11:00:00Z', 'demo', 'echo', 200)}\n`); // rotation : fichier neuf, plus court
  assert.equal(importerPasserelle({ fichier: f, nom: 'hub' }, { journal, donnees }).ajoutes, 1);

  // Côté transcriptions : un appel au serveur « hub » (la passerelle) n'est pas repris, les autres si.
  const home = tmp(); const t = path.join(home, 'projects', '-ws-demo', 's5.jsonl');
  const appel = (id, name, ts) => JSON.stringify({ type: 'assistant', sessionId: 's5', cwd: '/ws/demo', timestamp: ts, requestId: `r${id}`, message: { id: `m${id}`, model: 'modele-x', content: [{ type: 'tool_use', id: `t${id}`, name, input: {} }], usage: { output_tokens: 1 } } });
  ecrire(t, [appel(1, 'mcp__hub__demo_echo', '2026-10-01T10:00:00Z'), appel(2, 'mcp__autre__lire', '2026-10-01T10:01:00Z')].join('\n') + '\n'); vieillir(t);
  const j2 = new Journal(tmp(), 'local'); const d2 = tmp();
  importerTranscriptions({ home, calme_minutes: 10 }, { journal: j2, donnees: d2, passerelles: ['hub'] });
  assert.deepEqual([...j2.lire()].filter((e) => e.kind === 'tool.called').map((e) => e.data.serveur), ['autre']);
});

// Revue de code du 2026-12-24 (PR 4) : même fichier (même inode), vidé sur place puis regrossi au-delà de la position
// lue ; la reprise sautait tout ce qui précède cette position, sans le dire.
test('import de la passerelle : un journal vidé sur place puis regrossi se relit depuis le début, et le fichier se referme toujours', async () => {
  const { default: importerPasserelle } = await import('../src/import/agentgateway.js');
  const ligne = (t, outil = 'echo') => `${JSON.stringify({ level: 'info', time: t, 'http.status': 200, 'mcp.method.name': 'tools/call', 'mcp.target': 'demo', 'gen_ai.tool.name': outil, 'mcp.session.id': 'sess-1', duration: '6ms' })}\n`;
  const donnees = tmp(); const f = path.join(tmp(), 'passerelle.jsonl'); const journal = new Journal(donnees, 'local');
  const importer = (j = journal) => importerPasserelle({ fichier: f, nom: 'hub' }, { journal: j, donnees });
  fs.writeFileSync(f, ligne('2026-10-01T10:00:00Z') + ligne('2026-10-01T10:00:01Z'));
  assert.equal(importer().ajoutes, 2);
  const ino = fs.statSync(f).ino;
  fs.truncateSync(f, 0); for (const s of ['00', '01', '02', '03']) fs.appendFileSync(f, ligne(`2026-10-01T11:00:${s}Z`));
  assert.equal(fs.statSync(f).ino, ino);
  assert.equal(importer().ajoutes, 4, 'les quatre appels d’après la troncature');
  fs.appendFileSync(f, ligne('2026-10-01T11:00:04Z'));
  const r = importer(); assert.deepEqual([r.ajoutes, r.ignores], [1, 0], 'grandi normalement : la suite seulement');
  // Un état écrit avant l'empreinte : la position vaut encore, et l'empreinte s'ajoute.
  const etatF = path.join(donnees, 'import', 'agentgateway.json'); const etat = JSON.parse(fs.readFileSync(etatF, 'utf8'));
  assert.match(etat[f].empreinte, /^[0-9a-f]{16}$/); delete etat[f].empreinte; fs.writeFileSync(etatF, JSON.stringify(etat));
  fs.appendFileSync(f, ligne('2026-10-01T11:00:05Z'));
  const r2 = importer(); assert.deepEqual([r2.ajoutes, r2.ignores], [1, 0]);
  assert.match(JSON.parse(fs.readFileSync(etatF, 'utf8'))[f].empreinte, /^[0-9a-f]{16}$/);
  // Le journal en échec : l'erreur passe, l'état n'avance pas, aucun descripteur ne reste ouvert.
  fs.appendFileSync(f, ligne('2026-10-01T11:00:06Z'));
  const ouverts = () => fs.readdirSync('/proc/self/fd').filter((n) => { try { return fs.readlinkSync(`/proc/self/fd/${n}`) === f; } catch { return false; } }).length;
  assert.throws(() => importer({ ajouter() { throw new Error('disque plein'); } }), /disque plein/);
  if (fs.existsSync('/proc/self/fd')) assert.equal(ouverts(), 0);
  assert.equal(importer().ajoutes, 1);
});

test('index : plusieurs processus le reconstruisent ensemble sans échouer (un serveur MCP par session d’un hub)', async () => {
  const { spawn } = await import('node:child_process');
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'holarch-index-'));
  const module = new URL('../src/stockage/index.js', import.meta.url).href;
  const code = `import { Index } from ${JSON.stringify(module)};
    const i = new Index(${JSON.stringify(dossier)});
    for (let k = 0; k < 20; k++) i.reconstruire({ evenements: [], fiches: [], tarifs: {} });`;
  const lancer = () => new Promise((fin) => {
    const p = spawn(process.execPath, ['--no-warnings', '--input-type=module', '-e', code], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (b) => { err += b; });
    p.on('close', (c) => fin({ c, err }));
  });
  const res = await Promise.all([lancer(), lancer(), lancer(), lancer()]);
  for (const r of res) assert.equal(r.c, 0, r.err.slice(0, 300));
  fs.rmSync(dossier, { recursive: true, force: true });
});

test('plusieurs comptes Claude Code : fiches et événements distingués par compte, compte non lu signalé', async () => {
  const { comptesClaudeCode, comptesNonLus } = await import('../src/config.js');
  const racine = tmp();
  const pro = path.join(racine, '.claude-pro'); const perso = path.join(racine, '.claude-perso'); const oublie = path.join(racine, '.claude-autre');
  for (const h of [pro, perso]) {
    ecrire(path.join(h, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: La même skill dans chaque compte.\n---\n');
    ecrire(path.join(h, 'projects', '-ws-demo', 'memory', 'note.md'), '---\nname: note\ndescription: Même projet, même note.\n---\n');
    ecrire(path.join(h, '.claude.json'), JSON.stringify({ claudeAiMcpEverConnected: ['claude.ai Demo'] }));
    const f = path.join(h, 'projects', '-ws-demo', `${path.basename(h)}.jsonl`);
    ecrire(f, JSON.stringify({ type: 'assistant', sessionId: path.basename(h), cwd: '/ws/demo', timestamp: '2026-10-01T10:00:00Z', requestId: 'r', message: { id: 'm', model: 'modele-x', usage: { input_tokens: 1, output_tokens: 2 } } }) + '\n');
    vieillir(f);
  }
  ecrire(path.join(oublie, 'projects', '-x', 'a.jsonl'), '');
  const config = { comptes_claude_code: [{ nom: 'pro', home: pro }, { nom: 'perso', home: perso }] };
  const comptes = comptesClaudeCode(config);
  assert.deepEqual(comptes.map((c) => [c.nom, c.config]), [['pro', path.join(pro, '.claude.json')], ['perso', path.join(perso, '.claude.json')]]);
  assert.deepEqual(comptesClaudeCode({}, { home: '/h', config: '/c' }), [{ nom: null, home: '/h', config: '/c' }], 'sans comptes : un seul, sans nom');
  assert.deepEqual(comptesNonLus(comptes, racine), [oublie]);

  const fiches = inventaireClaudeCode({}, { site: 'local', depots: [], comptes });
  const ids = fiches.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length, 'aucune collision d’identifiant entre comptes');
  assert.deepEqual(fiches.filter((f) => f.kind === 'skill').map((f) => f.attributes.compte).sort(), ['perso', 'pro']);
  assert.equal(fiches.filter((f) => f.kind === 'memory').length, 2);
  assert.equal(fiches.filter((f) => f.kind === 'connector').length, 2);
  for (const f of fiches) assert.equal(valider('fiche', f), null, f.id);

  const donnees = tmp(); const journal = new Journal(donnees, 'local');
  importerTranscriptions({ calme_minutes: 10 }, { journal, donnees, comptes });
  const sessions = [...journal.lire()].filter((e) => e.kind === 'session.finished');
  assert.deepEqual(sessions.map((e) => e.data.compte).sort(), ['perso', 'pro']);
  assert.ok([...journal.lire()].filter((e) => e.kind === 'cost.recorded').every((e) => e.data.compte));
});

test('passerelle : une cible ignorée (failOpen) devient system.degraded, sans le détail de l’erreur', async () => {
  const { evenementsDe } = await import('../src/import/agentgateway.js');
  const l = (message) => JSON.stringify({ level: 'warn', time: '2026-10-05T10:00:00.1Z', scope: 'agentgateway::mcp::upstream', message });
  const evs = evenementsDe([
    l("failed to initialize target 'demo', skipping (failure_mode=FailOpen): failed to start stdio server: No such file or directory /chemin/SECRET"),
    l("upstream 'base' failed during fanout, skipping: upstream closed on receive"),
    l('upstream stream ended unexpectedly, skipping (failure_mode=FailOpen)'),
    'texte libre d’un serveur stdio',
  ], 'hub');
  assert.deepEqual(evs.map((e) => [e.kind, e.data.serveur, e.data.phase]), [['system.degraded', 'demo', 'demarrage'], ['system.degraded', 'base', 'requete']]);
  assert.ok(!JSON.stringify(evs).includes('SECRET') && !JSON.stringify(evs).includes('/chemin'));
  for (const e of evs) assert.equal(valider('evenement', { ...e, site: 'local' }), null);
});

test('catalogue : remplacer une fiche par une autre dans le même fichier n’est pas un déplacement (Q12)', () => {
  const c = new Catalogue(tmp(), 'local');
  const f = (id, name) => ({ id: `holarch:connector:${id}`, kind: 'connector', name, status: 'active', provenance: { source: 't' }, location: '/config.json' });
  c.remplacer([f('mcp/a', 'a'), f('mcp/b', 'b')]);
  const r = c.remplacer([f('mcp/a', 'a'), f('mcp/hub', 'hub')]);
  assert.deepEqual([r.apparues, r.disparues, r.deplacees.length], [['holarch:connector:mcp/hub'], ['holarch:connector:mcp/b'], 0]);
  const r2 = c.remplacer([f('compte/mcp/a', 'a'), f('mcp/hub', 'hub')]);
  assert.deepEqual([r2.apparues, r2.disparues, r2.deplacees.map((d) => [d.de.id, d.id])], [[], [], [['holarch:connector:mcp/a', 'holarch:connector:compte/mcp/a']]], 'même nom, même fichier : ré-identification');
});

test('pont stdio → hub : réponses JSON et SSE, reprise d’une session expirée, fermeture de la session (Q8)', async () => {
  const { creerPont, messagesDe } = await import('../src/pont.js');
  assert.deepEqual(messagesDe('text/event-stream', 'event: message\ndata: {"id":1}\n\n: ping\n\ndata: {"id":2}\n\n').map((m) => m.id), [1, 2]);
  // Faux hub : une session par initialize, qu'on peut faire expirer ; DELETE noté.
  let n = 0; const vivantes = new Set(); const vus = []; const fermees = [];
  const hub = async (url, { method, headers, body }) => {
    const reponse = (status, obj, h = {}) => new Response(obj === null ? null : JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', ...h } });
    if (headers.authorization !== 'Bearer k') return reponse(401, { error: 'cle' });
    if (method === 'DELETE') { fermees.push(headers['mcp-session-id']); vivantes.delete(headers['mcp-session-id']); return reponse(200, null); }
    const m = JSON.parse(body); vus.push(m.method);
    if (m.method === 'initialize' && headers['mcp-protocol-version'] && headers['mcp-protocol-version'] !== m.params?.protocolVersion) return reponse(400, { error: 'version mismatch' });
    if (m.method === 'initialize') { await new Promise((r) => setTimeout(r, 20)); const s = `s${++n}`; vivantes.add(s); return reponse(200, { jsonrpc: '2.0', id: m.id, result: { protocolVersion: '2025-06-18' } }, { 'mcp-session-id': s }); }
    if (!vivantes.has(headers['mcp-session-id'])) return reponse(404, { error: 'Session not found' });
    if (!('id' in m)) return reponse(202, null);
    return new Response(`data: ${JSON.stringify({ jsonrpc: '2.0', id: m.id, result: { ok: headers['mcp-session-id'] } })}\n\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  };
  const recus = [];
  const pont = creerPont({ url: 'http://hub/mcp', cle: 'k', ecrire: (m) => recus.push(m), fetchImpl: hub });
  // Envoyés sans attendre, comme les lignes successives de stdin : la suite attend la réponse d'initialize.
  await Promise.all([
    pont.envoyer({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } }),
    pont.envoyer({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    pont.envoyer({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: {} }),
  ]);
  vivantes.clear(); // la passerelle oublie la session (durée de vie dépassée)
  await pont.envoyer({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: {} });
  assert.deepEqual(recus.map((m) => [m.id ?? m.method, m.result?.ok ?? m.result?.protocolVersion]),
    [[1, '2025-06-18'], [2, 's1'], ['notifications/tools/list_changed', undefined], ['notifications/prompts/list_changed', undefined],
      ['notifications/resources/list_changed', undefined], [3, 's2']],
    'la réponse de reprise ne remonte pas au client ; il est invité à relire ses listes (serveur revenu après son premier tools/list)');
  assert.equal(pont.session, 's2');
  await pont.fermer();
  assert.deepEqual(fermees, ['s2']);
});

test('pont stdio → hub : l’initialisation n’est rendue qu’avec les outils des serveurs attendus, sinon le modèle en est averti', async () => {
  const { creerPont, serveursAbsents } = await import('../src/pont.js');
  assert.deepEqual(serveursAbsents(['a', 'kb'], [{ result: { tools: [{ name: 'a_lire' }, { name: 'kbx_lire' }] } }]), ['kb'], 'préfixe du serveur, pas un début de nom');
  // Faux hub : une session par initialize ; le serveur `kb` n'est servi qu'à partir de la session `complete`.
  const fauxHub = (complete) => {
    let n = 0; const vus = []; const fermees = [];
    const hub = async (url, { method, headers, body }) => {
      const reponse = (obj, h = {}) => new Response(obj === null ? null : JSON.stringify(obj), { status: obj === null ? 202 : 200, headers: { 'content-type': 'application/json', ...h } });
      if (method === 'DELETE') { fermees.push(headers['mcp-session-id']); return reponse(null); }
      const m = JSON.parse(body); vus.push(`${headers['mcp-session-id'] || '-'} ${m.method}`);
      if (m.method === 'initialize') { h.avancer(800); return reponse({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: '2025-06-18', instructions: 'du hub' } }, { 'mcp-session-id': `s${++n}` }); }
      if (!('id' in m)) return reponse(null);
      const tools = [{ name: 'a_lire' }, ...(n >= complete ? [{ name: 'kb_chercher' }] : [])];
      return reponse({ jsonrpc: '2.0', id: m.id, result: { tools } });
    };
    const h = { hub, vus, fermees, avancer: () => {} };
    return h;
  };
  const lancer = async (h, surEcrire = () => {}) => {
    let t = 0; const recus = []; h.avancer = (ms) => { t += ms; };
    const pont = creerPont({ url: 'http://hub/mcp', ecrire: (m) => { recus.push(m); surEcrire(m); }, fetchImpl: h.hub, attendus: ['a', 'kb'], delai: 5000, pause: 1000,
      horloge: () => t, dormir: async (ms) => { t += ms; } });
    await Promise.all([
      pont.envoyer({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } }),
      pont.envoyer({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      pont.envoyer({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    ]);
    return { pont, recus, duree: t };
  };

  // Serveur revenu à la troisième session : le client ne voit que la liste complète, sur la dernière session.
  const h1 = fauxHub(3); const { pont: p1, recus: r1 } = await lancer(h1);
  assert.deepEqual(r1.map((m) => m.id), [1, 2], 'le client ne reçoit que ses propres réponses');
  assert.equal(r1[0].result.instructions, 'du hub', 'liste complète : instructions intactes');
  assert.deepEqual(r1[1].result.tools.map((x) => x.name), ['a_lire', 'kb_chercher']);
  assert.equal(p1.session, 's3');
  assert.deepEqual(h1.fermees, ['s1', 's2'], 'les sessions incomplètes sont fermées');
  assert.equal(h1.vus.filter((v) => v.startsWith('s3 notifications/initialized')).length, 1, 'notifications/initialized une seule fois par session');

  // Jamais servi : rendu au délai, et les instructions le disent au modèle.
  const h2 = fauxHub(Infinity); const { recus: r2, duree } = await lancer(h2);
  assert.deepEqual(r2.map((m) => m.id), [1, 2]);
  assert.match(r2[0].result.instructions, /^\[holarch pont\] Serveurs absents au démarrage de cette session : kb\..*relance du client.*\n\ndu hub$/s);
  assert.ok(duree <= 800 + 5000, `délai tenu, durée d'un essai comprise (${duree} ms)`);
  assert.equal(h2.fermees.length, 2, 'essais bornés par le délai');

  // Passerelle en relance pendant toute la vérification : rendue sans session, le message suivant en rouvre une.
  const h3 = fauxHub(Infinity); const brut = h3.hub; let inits = 0; let panne = true;
  h3.hub = async (u, o) => {
    if (o.method === 'POST' && JSON.parse(o.body).method === 'initialize' && ++inits > 1 && panne) throw new Error('ECONNREFUSED');
    return brut(u, o);
  };
  const { pont: p3, recus: r3 } = await lancer(h3, (m) => { if (m.id === 1) panne = false; });
  assert.deepEqual(r3.map((m) => m.id ?? m.method).filter((x) => typeof x === 'number'), [1, 2]);
  assert.match(r3[0].result.instructions, /absents au démarrage de cette session : kb\./);
  assert.ok(r3.at(-1).result.tools.length, 'tools/list servi sur une session rouverte');
  assert.ok(p3.session, 'session rouverte');
});

test('pont stdio → hub : un serveur absent au démarrage est rendu d’après la mémoire des outils, puis rattrapé à son appel', async () => {
  const { creerPont } = await import('../src/pont.js');
  const fichier = path.join(tmp(), 'outils.json');
  // Faux hub : `kb` n'est servi qu'aux sessions ouvertes quand il est prêt ; un appel répond le nom de la session qui le sert.
  let n = 0; let kbPret = true; const servies = new Map(); const fermees = []; const appels = [];
  const hub = async (url, { method, headers, body }) => {
    const reponse = (obj, h = {}) => new Response(obj === null ? null : JSON.stringify(obj), { status: obj === null ? 202 : 200, headers: { 'content-type': 'application/json', ...h } });
    const s = headers['mcp-session-id'];
    if (method === 'DELETE') { fermees.push(s); return reponse(null); }
    const m = JSON.parse(body);
    if (m.method === 'initialize') { const id = `s${++n}`; servies.set(id, kbPret); return reponse({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: '2025-06-18', instructions: 'du hub' } }, { 'mcp-session-id': id }); }
    if (!('id' in m)) return reponse(null);
    if (m.method === 'tools/list') return reponse({ jsonrpc: '2.0', id: m.id, result: { tools: [{ name: 'a_lire' }, ...(servies.get(s) ? [{ name: 'kb_chercher', description: 'v1' }] : [])] } });
    appels.push(`${s} ${m.params.name}`);
    return reponse({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: s }] } });
  };
  const lancer = async () => {
    const recus = []; let t = 0;
    const pont = creerPont({ url: 'http://hub/mcp', ecrire: (m) => recus.push(m), fetchImpl: hub, attendus: ['a', 'kb'], fichierMemoire: fichier,
      delai: 5000, pause: 1000, horloge: () => t, dormir: async (ms) => { t += ms; } });
    await Promise.all([
      pont.envoyer({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25' } }),
      pont.envoyer({ jsonrpc: '2.0', method: 'notifications/initialized' }),
      pont.envoyer({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    ]);
    return { pont, recus, duree: t };
  };
  const appeler = (pont, id, name) => pont.envoyer({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: {} } });

  // Tout servi : la mémoire retient les outils de chaque serveur attendu.
  const { pont: p1 } = await lancer();
  assert.deepEqual(JSON.parse(fs.readFileSync(fichier, 'utf8')), { a: [{ name: 'a_lire' }], kb: [{ name: 'kb_chercher', description: 'v1' }] });
  await p1.fermer();

  // Client lancé avant que `kb` soit prêt (Docker lent au démarrage du poste) : rendu sans attendre, liste complète.
  kbPret = false;
  const { pont: p2, recus: r2, duree } = await lancer();
  assert.equal(duree, 0, 'pas de session d’essai : la mémoire couvre le serveur absent');
  assert.match(r2[0].result.instructions, /^\[holarch pont\] Serveurs encore en démarrage : kb\..*dernière liste connue.*\n\ndu hub$/s);
  assert.deepEqual(r2[1].result.tools.map((x) => x.name), ['a_lire', 'kb_chercher']);
  assert.deepEqual(JSON.parse(fs.readFileSync(fichier, 'utf8')).kb, [{ name: 'kb_chercher', description: 'v1' }], 'un serveur absent reste en mémoire');

  // Appel de `kb` encore absent : une session neuve essayée, puis le modèle invité à refaire l'appel ; rien n'est envoyé.
  const avant = n; r2.length = 0;
  await appeler(p2, 3, 'kb_chercher');
  assert.equal(n, avant + 1, 'une session neuve essayée');
  const refus = r2.find((m) => m.id === 3).result;
  assert.equal(refus.isError, true);
  assert.match(refus.content[0].text, /kb démarre encore.*une minute/);
  assert.deepEqual(appels, []);

  // `kb` prêt : son appel ouvre une session qui le sert et y passe ; ensuite, plus aucune session neuve.
  kbPret = true; r2.length = 0;
  await appeler(p2, 4, 'kb_chercher');
  await appeler(p2, 5, 'a_lire');
  await appeler(p2, 6, 'kb_chercher');
  const derniere = `s${avant + 2}`;
  assert.equal(n, avant + 2);
  assert.deepEqual(appels, [`${derniere} kb_chercher`, `${derniere} a_lire`, `${derniere} kb_chercher`]);
  assert.deepEqual(r2.filter((m) => m.id).map((m) => [m.id, m.result.content[0].text]), [[4, derniere], [5, derniere], [6, derniere]]);
  assert.ok([`s${avant}`, `s${avant + 1}`].every((s) => fermees.includes(s)), 'les sessions sans kb sont fermées');
});
