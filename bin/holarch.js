#!/usr/bin/env node
// Ligne de commande HOLARCH (étape 1) : inventaire, importer, indexer, etat, voir.
import { Socle } from '../src/socle.js';
import { chargerConfig, ecrireConfigExemple, accueil, comptesDuSite } from '../src/config.js';
import { creerServeur } from '../src/web/serveur.js';
import { servirStdio } from '../src/mcp/serveur.js';
import { lancerPont } from '../src/pont.js';
import { creerDistant, creerInterface, creerReveil, etatVeille, retireeModifiee } from '../src/distant.js';
import { evaluer, etatGardien, creerGardien, surveiller, mecanisme, noterErreur, effacerErreur } from '../src/veille.js';
import { Journal } from '../src/stockage/journal.js';
import { appliquerRegles, veilleVoulue } from '../src/materialisation.js';
import { regleDuCompte } from '../src/regles.js';
import * as affichage from './affichage.js';
import { alerte, resume, reglesDuDossier } from '../src/contexte.js';
import { creerProjet } from '../src/creation.js';
import { creerService, binaireService } from '../src/service.js';
import { trouverOutil } from '../src/commun.js';
import { rapportSousAgent } from '../src/transcription.js';
import { readFileSync } from 'node:fs';

const [cmd = 'aide', ...args] = process.argv.slice(2);
const json = args.includes('--json');
const afficher = (o) => console.log(json ? JSON.stringify(o, null, 2) : o);

const AIDE = `holarch — socle autour des agents d'IA

  holarch init         écrit une configuration d'exemple dans ${accueil()}/config.yaml
  holarch inventaire   recense ce qui est en place (catalogue)
  holarch importer     importe le journal (transcriptions Claude Code…)
  holarch etat         résumé : catalogue, sessions, tokens
  holarch voir         rafraîchit puis sert l'interface web (http://127.0.0.1:4280, --port N pour un autre port)
  holarch mcp          sert HOLARCH en MCP sur stdio, en lecture (claude mcp add holarch -- holarch mcp)
  holarch distant [activer|desactiver <projet>]
                       accès distant par projet : un serveur Remote Control de Claude Code par projet, à la demande ;
                       sans argument, liste les projets dont l'accès est actif (<projet> : projet du catalogue, par
                       son nom, un chemin ou son identifiant) ; reveil : lancé chaque minute par un minuteur, redémarre
                       les accès actifs après une veille du poste
  holarch veille [tenir]
                       veille retardée (règle veille-retardee) : sans argument, les sessions distantes notées et ce
                       qu'elles retiennent ; tenir : le gardien, lancé par le service holarch-veille, qui tient la
                       demande d'éveil de Windows tant qu'une session distante travaille ou attend une réponse depuis
                       moins de 30 min. Les crochets de Claude Code notent les sessions par bin/veille-noter.js
                       <événement> (point d'entrée léger, entrée JSON du crochet)
  holarch interface [activer|desactiver]
                       l'interface web en service utilisateur (pour un relais HTTPS d'un réseau privé, Tailscale Serve
                       par exemple, dont le nom se déclare dans web.hotes_admis) ; sans argument, son état
  holarch service [poser [<commit>]]
                       copie de service : ce que lancent l'import horaire, l'interface, les crochets, le serveur MCP
                       et la garde (une copie du socle tirée d'un commit, jamais la copie de travail) ; sans argument,
                       la copie en service et son retard ; poser : HEAD d'une copie de travail propre aux tests verts,
                       ou une copie déjà posée (retour arrière), puis relance de l'interface et de l'import
  holarch regles [<projet>]
                       règle effective d'un projet (profil, contexte, types, projet ; provenance, où Claude Code la
                       lit) ; sans projet, ce qui vaut pour tout le compte et les projets qui ont des règles
  holarch regles appliquer [<projet>…] [--reposer <clé ou rôle>]…
                       écrit les règles applicables : compte (<compte>/rules/holarch/, lectures refusées et réglages
                       de Claude Code dans <compte>/settings.json) et chaque projet cité (.claude/rules/holarch/, à
                       commiter ; crochet pre-commit de git si une règle bloquante le demande) ; ne touche ni CLAUDE.md
                       ni un fichier non marqué. Un réglage ou un crochet de Claude Code posé par HOLARCH puis retiré
                       ou changé à la main est laissé, et dit ; --reposer le repose : sa clé de settings.json, ou le
                       rôle du crochet (crochet:alerte, crochet:debut, crochet:veille:<événement>) ; un nom reposé sur
                       aucun compte (inconnu, ou pas laissé) fait échouer la commande, après le reste
  holarch projet creer <nom> [--contexte <c>] [--type <t>]… [--description <phrase>] [--a-blanc]
                       crée un projet ou complète un projet existant : dépôt et identité, fichiers de base,
                       déclaration au contexte, règles et crochet, dépôt GitHub, clé de déploiement, accès distant,
                       audit ; rejouée, fait ce qui manque et rien d'autre ; ce que seul l'auteur peut faire sort en
                       geste réservé ; --a-blanc dit ce qui serait fait et n'écrit rien
  holarch audit [<projet>]
                       audit de conformité : contrôles des règles bloquantes et vérifiées, fichiers générés, crochet,
                       permissions, mémoires remplacées ; les écarts apparus ou résolus vont au journal (aussi après
                       chaque inventaire)
  holarch recolte [--jours N] [--jusqua AAAA-MM-JJ] [--modele m] [--budget usd] [--a-blanc | --proposer]
                       consignes de l'auteur redites d'une session ou d'un projet à l'autre (messages et mémoires de
                       retour de la période, 30 jours par défaut), regroupées par sens par claude -p, comptées par le
                       socle ; les candidats où gitleaks voit un secret ne partent pas ; --a-blanc : les candidats seuls
  holarch garde avant-commit
                       appelée par le crochet de git : refuse le commit si une règle bloquante du projet n'est pas tenue
  holarch contexte alerte --seuil <tokens> | contexte debut
                       appelés par les crochets de Claude Code (entrée JSON du crochet) : avis de passation au-delà du
                       seuil ; résumé du projet au démarrage d'une session
  holarch rapport <sous-agent>
                       le rapport final d'un sous-agent (contre-épreuve, relecture), lu dans sa transcription : le plus
                       long des messages (remis ou écrits) après son dernier outil de travail ; identifiant entier ou
                       un début qui n'en désigne qu'un ; en lecture seule
  holarch pont <url> --cle <fichier> [--attendus <serveur,…>] [--attendre <secondes>] [--memoire <fichier>]
                       pont stdio vers le hub HTTP d'un site (pour un client stdio comme Claude Desktop) : reprend une
                       session expirée, ferme la sienne en partant ; la clé est lue dans le fichier. Avec --attendus,
                       l'initialisation n'est rendue qu'une fois les outils de ces serveurs présents (nouvelle session
                       sinon, au plus --attendre secondes, 20 par défaut) ; un serveur encore absent est dit au modèle.
                       Avec --memoire, le pont y retient les outils de chaque serveur attendu : un serveur absent qu'il
                       connaît ne fait pas attendre, ses outils sont rendus d'après le fichier et rattrapés à leur appel

Options : --json (sortie brute), --help. Répertoire de travail : HOLARCH_HOME (défaut ~/.holarch).`;

// Une option inconnue arrête la commande avant qu'elle n'agisse : lancée « pour voir l'aide », elle n'écrit rien.
const OPTIONS = { pont: ['--cle', '--attendus', '--attendre', '--memoire'], voir: ['--port'], contexte: ['--seuil'], regles: ['--reposer'], recolte: ['--jours', '--jusqua', '--modele', '--budget', '--a-blanc', '--proposer'], projet: ['--contexte', '--type', '--description', '--a-blanc'] };
if (args.includes('--help') || args.includes('-h')) { console.log(AIDE); process.exit(0); }
const inconnue = args.find((a) => a.startsWith('-') && a !== '--json' && !(OPTIONS[cmd] || []).includes(a));
if (inconnue) { console.error(`holarch ${cmd} : option inconnue ${inconnue} (holarch --help)`); process.exit(2); }

const socle = () => new Socle(chargerConfig());
// La règle veille-retardee s'applique au compte (arbre relu s'il a changé, sans inventaire) : le gardien la suit.
const veilleDuCompte = (s = socle()) => veilleVoulue(regleDuCompte(s.arbreFrais(), { profil: s.profil() }));

switch (cmd) {
  // Rien ne s'écrit sur la sortie standard en mode MCP : c'est le canal du protocole.
  case 'mcp': servirStdio(socle(), JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version); break;
  // Pont stdio → hub : la sortie standard est le canal du protocole, les traces vont sur stderr.
  case 'pont': {
    const val = (o) => { const i = args.indexOf(o); return i >= 0 ? args[i + 1] : null; };
    const attendre = val('--attendre');
    if (attendre !== null && !(Number(attendre) > 0)) { console.error('holarch pont : --attendre veut un nombre de secondes'); process.exitCode = 2; break; }
    await lancerPont({ url: args.find((a) => /^https?:\/\//.test(a)), fichierCle: val('--cle'), fichierMemoire: val('--memoire'),
      attendus: (val('--attendus') || '').split(',').map((s) => s.trim()).filter(Boolean), delai: attendre && Number(attendre) * 1000 });
    break; }
  case 'rapport': {
    const c = chargerConfig();
    try {
      const r = rapportSousAgent(comptesDuSite(c, { journal: true }).map((x) => x.home), args.find((a) => !a.startsWith('-')));
      if (json) afficher(r);
      else console.log(`# ${r.id}${r.description ? ` — ${r.description}` : ''}\n${r.transcription}${r.copies.length ? `\n(copie la plus récente ; ${r.copies.length} plus ancienne(s) : ${r.copies.join(', ')})` : ''}\n\n${r.rapport}`);
    } catch (e) { console.error(`holarch rapport : ${e.message}`); process.exitCode = 1; }
    break; }
  case 'init':
    try { console.log(ecrireConfigExemple() ? `configuration écrite : ${accueil()}/config.yaml` : 'configuration déjà présente'); } catch (e) { console.error(`holarch init : ${e.message}`); process.exitCode = 1; }
    break;
  case 'inventaire': { const s = socle(); const r = await s.inventaire(); if (r.passe) { afficher(json ? r : r.passe); break; } s.indexer(); const a = s.audit({ journaliser: true }); r.audit = { ouverts: a.cibles.reduce((t, c) => t + c.ecarts.length, 0), ...a.journal }; afficher(json ? r : affichage.inventaire(r)); break; }
  case 'importer': { const s = socle(); const r = s.importer(); s.indexer(); afficher(json ? r : affichage.importer(r)); break; }
  case 'indexer': afficher(socle().indexer()); break;
  case 'distant': {
    const d = creerDistant(chargerConfig()); const [action, projet] = args.filter((a) => !a.startsWith('--'));
    try {
      if (action === 'activer') { const r = d.activer(projet); if (!json && r.connexion?.ok === false) console.error(`ATTENTION ${r.connexion.raison} : le service tombera jusqu'à \`claude auth login\` (il reprend seul ensuite)`);
        afficher(json ? r : `accès distant actif : ${r.nom} (${r.chemin}), service ${r.unite}${r.confiance_declaree ? ' ; dossier déclaré de confiance pour Claude Code' : ''}${r.reveil === 'posé' ? '' : ` ; minuteur de reprise après une veille ${r.reveil}`}`); }
      else if (action === 'desactiver') { const r = d.desactiver(projet); afficher(json ? r : `accès distant retiré : ${r.nom}${r.copies.map((c) => ` ; ${c.unite} ${retireeModifiee(c.copie)}`).join('')}`); }
      else if (action === 'reveil') {
        const r = d.reveil();
        if (json || r.relances.length) afficher(json ? r : `veille de ${r.ecart_s} s : redémarré ${r.relances.join(', ') || 'rien'}`);
        for (const e of r.echecs) console.error(`holarch distant reveil : ${e.nom} non redémarré (${e.message})`);
        if (r.echecs.length) process.exitCode = 1;
      }
      else { const l = d.liste(); afficher(json ? l : l.length ? l.map((p) => `${p.actif ? 'actif  ' : p.coupee ? 'coupé  ' : 'arrêté '} ${p.nom}  ${p.chemin}`).join('\n') : 'aucun accès distant par projet (holarch distant activer <projet>)'); }
    } catch (e) { console.error(`holarch distant : ${e.message}`); process.exit(1); }
    break; }
  // Les crochets de Claude Code notent les sessions par bin/veille-noter.js, point d'entrée léger.
  case 'veille': {
    const [action] = args.filter((a) => !a.startsWith('--'));
    const config = chargerConfig();
    if (action === 'tenir') {
      const log = (m) => console.log(m);
      if (!mecanisme()) log('aucun mécanisme pour retarder la veille sur ce site (Windows, vu de WSL) pour l’instant : cherché de nouveau à chaque besoin');
      surveiller(creerGardien({ accueil: config.accueil, journal: new Journal(config.donnees, config.site), log }), { accueil: config.accueil, log });
      break;
    }
    if (action) { console.error(`holarch veille : action inconnue ${action}`); process.exit(2); }
    const s = evaluer({ accueil: config.accueil }); const v = etatVeille();
    const e = { ...s, mecanisme: mecanisme(), ...v, ...etatGardien({ accueil: config.accueil, gardien: v.gardien, besoin: s.besoin }) };
    afficher(json ? e : affichage.veille(e));
    break; }
  case 'interface': {
    const [action] = args.filter((a) => !a.startsWith('--'));
    const { accueil } = chargerConfig(); const i = creerInterface({ holarch: binaireService(accueil), accueil });
    try {
      if (action === 'activer') afficher(json ? i.activer() : `interface en service : ${i.activer().unite}`);
      else if (action === 'desactiver') { const r = i.desactiver(); afficher(json ? r : `interface retirée du service : ${r.unite}${r.copie ? ` ; ${retireeModifiee(r.copie)}` : ''}`); }
      else { const e = i.etat(); afficher(json ? e : !e.presente ? 'interface hors service (holarch interface activer)' : `${e.actif ? 'active' : 'arrêtée'} : ${e.unite}${e.geree ? '' : ' (non écrite par HOLARCH)'}`); }
    } catch (e) { console.error(`holarch interface : ${e.message}`); process.exit(1); }
    break; }
  case 'service': {
    const config = chargerConfig(); const [action, ref] = args.filter((a) => !a.startsWith('--'));
    // La règle de veille se lit au moment de poser le gardien : illisible, elle se dit sur sa ligne, après le reste.
    const sv = creerService({ accueil: config.accueil, comptes: comptesDuSite(config), veille: () => veilleDuCompte(),
      gitleaks: trouverOutil('gitleaks', config.controles?.gitleaks) });
    try {
      if (action === 'poser') { const r = sv.poser(ref); afficher(json ? r : affichage.posee(r)); if (r.points.some((p) => p.etat === 'erreur')) process.exit(1); }
      else if (action) throw new Error(`action inconnue : ${action}`);
      else { const e = sv.etat(); afficher(json ? e : affichage.service(e)); }
    } catch (e) { console.error(`holarch service : ${e.message}`); process.exit(1); }
    break; }
  case 'regles': {
    // --reposer prend l'argument suivant et se répète ; vérifié avant d'agir, comme une option inconnue.
    const reposer = []; const positionnels = [];
    for (let i = 0; i < args.length; i++) { if (args[i] === '--reposer') reposer.push(args[++i]); else if (!args[i].startsWith('--')) positionnels.push(args[i]); }
    const [action, ...refs] = positionnels;
    if (reposer.some((x) => !x || x.startsWith('-'))) { console.error('holarch regles : --reposer attend une clé de settings.json ou le rôle d’un crochet (holarch --help)'); process.exit(2); }
    if (reposer.length && action !== 'appliquer') { console.error('holarch regles : --reposer ne vaut qu’avec regles appliquer (holarch --help)'); process.exit(2); }
    const s = socle(); await s.arbreAJour(); s.indexer();
    try {
      if (action === 'appliquer') {
        const { comptes, projets } = appliquerRegles(s, refs, comptesDuSite(s.config), { reposer });
        // Le gardien de veille suit la règle, comme les crochets ; posé, il n'est pas relancé pour autant. Son erreur
        // (systemctl, règle illisible) se dit sur sa ligne, après ce qui est écrit, et la commande échoue.
        const gardien = creerReveil({ holarch: binaireService(s.config.accueil), accueil: s.config.accueil }).gardien({ veille: () => veilleDuCompte(s), relancer: false });
        const texte = `${affichage.appliquer({ comptes, projets })}\ngardien de veille : ${gardien.etat}${gardien.message ? ` — ${gardien.message}` : ''}`;
        afficher(json ? texte.split('\n') : texte);
        // Un settings.json illisible n'est jamais réécrit, et la commande échoue (comme avant la consolidation) ; de même
        // pour des règles arrêtées par un lien symbolique, et pour un --reposer reposé sur aucun compte (inconnu, ou pas
        // laissé : dit par compte), après le reste.
        const sansEffet = reposer.filter((n) => !comptes.some((m) => m.reglages.reposer?.reposes.includes(n)));
        if (comptes.some((m) => m.permissions.erreur || m.reglages.erreur || m.fichiers.erreur) || projets.some(({ m }) => m.fichiers.erreur) || gardien.etat === 'erreur' || sansEffet.length) process.exit(1);
      } else if (action) {
        const r = s.regles({ projet: action });
        afficher(json ? r : affichage.reglesProjet(r));
      } else {
        const r = s.regles();
        afficher(json ? r : affichage.reglesCompte(r));
      }
    } catch (e) { console.error(`holarch regles : ${e.message}`); process.exit(1); }
    break; }
  // Crochets de Claude Code (décision passation-sereine) : ne jamais faire échouer un message ni un démarrage. Une erreur
  // est gardée datée (famille `passation`), que l'audit dit (`reglages-poses`) ; un passage réussi l'efface.
  case 'contexte': {
    const evenement = { alerte: 'UserPromptSubmit', debut: 'SessionStart' }[args[0]] || args[0];
    try {
      const entree = JSON.parse(readFileSync(0, 'utf8') || '{}');
      if (args[0] === 'alerte') {
        const i = args.indexOf('--seuil'); const a = alerte({ transcription: entree.transcript_path, seuil: +args[i + 1], regles: () => reglesDuDossier(socle(), entree.cwd || process.cwd()) });
        if (a) console.log(JSON.stringify({ systemMessage: a.auteur, hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: a.agent } }));
      } else if (args[0] === 'debut') {
        const s = socle(); if (await s.arbreAJour()) s.indexer(); const r = resume(s, entree.cwd || process.cwd(), { transcription: entree.transcript_path });
        if (r) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: r } }));
      }
      try { effacerErreur(accueil(), 'passation'); } catch { /* accueil illisible */ }
    } catch (e) { console.error(`holarch contexte : ${e.message}`); noterErreur(accueil(), evenement, e, { famille: 'passation' }); }
    break; }
  case 'projet': {
    // Une valeur oubliée avalerait l'option suivante (--a-blanc) et créerait pour de vrai : refusée avant toute action.
    const sansValeur = args.find((a, i) => ['--contexte', '--type', '--description'].includes(a) && (args[i + 1] === undefined || args[i + 1].startsWith('--')));
    if (sansValeur) { console.error(`holarch projet : ${sansValeur} attend une valeur (holarch --help)`); process.exit(2); }
    // Les options à valeur prennent l'argument suivant ; --type se répète.
    const o = { types: [], positionnels: [] };
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--contexte') o.contexte = args[++i]; else if (a === '--type') o.types.push(args[++i]);
      else if (a === '--description') o.description = args[++i]; else if (a === '--a-blanc') o.aBlanc = true;
      else if (a !== '--json') o.positionnels.push(a);
    }
    const [action, nom] = o.positionnels;
    try {
      if (action !== 'creer') throw new Error('action attendue : creer (holarch --help)');
      const s = socle(); s.indexer();
      const r = await creerProjet(s, { nom, contexte: o.contexte, types: o.types, description: o.description, aBlanc: Boolean(o.aBlanc) });
      afficher(json ? r : affichage.creation(r));
      if (r.etapes.some((e) => e.etat === 'echec')) process.exit(1);
    } catch (e) { console.error(`holarch projet : ${e.message}`); process.exit(1); }
    break; }
  case 'recolte': {
    const val = (o) => { const i = args.indexOf(o); return i >= 0 ? args[i + 1] : undefined; };
    try {
      if (val('--jusqua') !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(val('--jusqua'))) throw new Error('--jusqua attend une date AAAA-MM-JJ');
      const jusqua = val('--jusqua') ? new Date(`${val('--jusqua')}T00:00:00Z`).toISOString() : null;
      const jours = +(val('--jours') ?? 30);
      if (!(jours > 0)) throw new Error('--jours attend un nombre de jours');
      const depuis = new Date((jusqua ? Date.parse(jusqua) : Date.now()) - jours * 864e5).toISOString();
      const s = socle(); await s.arbreAJour(); s.indexer();
      const r = s.recolte({ depuis, jusqua, aBlanc: args.includes('--a-blanc'), proposer: args.includes('--proposer'), modele: val('--modele'), budget: val('--budget') });
      if (r.propositions?.ecrites.length) { const i = await s.inventaire(); if (i.passe) console.error(`holarch recolte : ${i.passe}`); s.indexer(); }
      afficher(json ? r : affichage.recolte(r));
      // Rien n'est parti (gitleaks absent ou en panne) : la récolte a échoué, la routine du lundi aussi (systemd la dit).
      if (r.indisponible) process.exitCode = 1;
    } catch (e) { console.error(`holarch recolte : ${e.message}`); process.exit(1); }
    break; }
  case 'audit': {
    const s = socle(); await s.arbreAJour(); s.indexer(); const [projet] = args.filter((a) => !a.startsWith('--'));
    try {
      const a = s.audit({ projet: projet || null, journaliser: true });
      afficher(json ? a : affichage.audit(a));
    } catch (e) { console.error(`holarch audit : ${e.message}`); process.exit(1); }
    break; }
  // Appelée par le crochet de git : une panne de HOLARCH laisse passer le commit et le dit (l'audit rattrape).
  case 'garde': {
    try {
      const r = socle().garde({ depot: process.cwd(), moment: args[0] || 'avant-commit', journaliser: true });
      if (r.avertissement) console.error(`HOLARCH : ${r.avertissement}`);
      if (r.refus.length) {
        if (r.journal_erreur) console.error(`HOLARCH : refus non écrit au journal (${r.journal_erreur})`);
        for (const x of r.refus) console.error(`HOLARCH : commit refusé par la règle ${x.regle} — ${x.enonce}\n${x.ecarts.map((e) => `  ${e.fichier ? `${e.fichier}${e.ligne ? `:${e.ligne}` : ''} : ` : ''}${e.message}`).join('\n')}`);
        process.exit(1);
      }
    } catch (e) { console.error(`HOLARCH : garde en échec (${e.message}) : commit non contrôlé`); }
    break; }
  case 'etat': { const s = socle(); s.indexer(); const e = s.etat(); if (json) { afficher(e); break; }
    console.log(`${e.statut} : ${e.resume}`);
    console.log(`site ${e.site} · ${e.evenements} événements · sessions ${e.sessions.total} (dont ${e.periode.sessions} sur ${e.periode.jours} jours)`);
    console.log(`catalogue : ${e.fiches_par_type.map((f) => `${f.kind} ${f.n}`).join(' · ')}`);
    for (const t of e.tokens) console.log(`${t.jours} j : sortie ${t.sortie ?? 0} tokens, cache lu ${t.cache_lu ?? 0}${t.usd != null ? `, ${t.usd.toFixed(2)} USD liste` : e.tarifs_configures ? '' : ' (coût inconnu : aucun tarif configuré)'}`);
    if (e.periode.par_compte.length) console.log(`comptes sur ${e.periode.jours} j : ${e.periode.par_compte.map((c) => `${c.cle ?? 'non attribué'} ${c.sessions} session(s)${c.usd != null ? ` ${c.usd.toFixed(2)} USD` : ''}`).join(' · ')}`);
    if (e.periode.degradations.length) console.log(`ATTENTION passerelle, cibles ignorées sur ${e.periode.jours} j : ${e.periode.degradations.map((x) => `${x.cle} ${x.n}${x.demarrage ? ` (dont ${x.demarrage} au démarrage)` : ''}, dernière ${x.dernier.slice(0, 16).replace('T', ' ')}`).join(' · ')}`);
    const nl = e.dernier_inventaire?.comptes_non_lus || [];
    if (nl.length) console.log(`ATTENTION comptes Claude Code non lus : ${nl.join(', ')} (comptes_claude_code dans la configuration)`);
    if (e.tarifs_configures) console.log(`tarifs : grille du ${e.tarifs.releve ?? '?'} (${e.tarifs.source ?? 'source non citée'})${e.periode.sans_tarif.length ? ` ; sans tarif sur ${e.periode.jours} j : ${e.periode.sans_tarif.map((m) => m.model).join(', ')}` : ''}`);
    break; }
  case 'voir': {
    const s = socle(); const r = await s.rafraichir();
    console.log(`rafraîchi : ${r.inventaire.passe ?? `${r.inventaire.fiches} fiches`}, ${r.imports.passe ? `${r.imports.passe}, ` : ''}${r.index.evenements} événements`);
    const { hote } = s.config.web;
    const i = args.indexOf('--port'); const port = i >= 0 ? +args[i + 1] : s.config.web.port;
    const serveur = creerServeur(s);
    serveur.on('error', (e) => {
      if (e.code !== 'EADDRINUSE') throw e;
      console.error(`Le port ${port} est déjà pris : l'interface tourne peut-être déjà (http://${hote}:${port}).\nSinon : holarch voir --port ${port + 1}`);
      process.exit(1);
    });
    serveur.listen(port, hote, () => console.log(`HOLARCH · interface : http://${hote}:${port}`));
    break; }
  default: console.log(AIDE);
}
