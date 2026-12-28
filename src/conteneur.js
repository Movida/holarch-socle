// Conteneur généré (décision environnement-d-execution, livraison C) : le `devcontainer.json` d'un projet, tiré de la clé
// `conteneur` de sa configuration effective. Les couches (profil, contexte, types, racine du projet) apportent
// `conteneur.devcontainer`, clés du format telles quelles (P2), fusionnées comme les autres réglages ; le socle pose
// ensuite les siennes, qu'aucune couche ne remplace : le nom, la connexion Claude (`connexion_claude`), les
// transcriptions du projet et les règles du compte en lecture, le volume ssh, les variables de Claude Code, la clé d'API
// et l'adresse de l'agent SSH vidées, le relais de VS Code vers les identifiants git de l'hôte éteint (décision
// agent-ssh-hors-des-conteneurs), la reprise de propriété des volumes, et le gitleaks de l'hôte en lecture pour le
// crochet de commit (décision garde-sans-passage-muet). Une couche qui en pose une ne se génère pas, et c'est dit.
// Lecture pure : `holarch projet creer` écrit le texte, l'audit le compare au fichier.
import { dossierClaude } from './projets.js';

export const FICHIER = '.devcontainer/devcontainer.json';
export const MARQUE = '// Généré par HOLARCH (holarch projet creer) : ne pas modifier ici, changer la clé conteneur de l’arbre.';
// Les outils de la garde (gitleaks) : un dossier de l'hôte, relatif à son dossier personnel, que `holarch service poser`
// remplit, monté en lecture seule dans chaque conteneur généré (décision garde-sans-passage-muet).
export const OUTILS = { hote: '.local/share/holarch/outils', conteneur: '/opt/holarch/outils' };
// `requis` et `optionnel` comme les lit le CLI Dev Containers (`hostRequirements.gpu` : true ou "optional").
const GPU = new Map([['non', null], ['optionnel', 'optional'], ['requis', true]]);
const CONNEXIONS = ['volume', 'hote'];
// Les clés que pose le socle, dans l'ordre du fichier, après celles des couches.
const SOCLE = ['customizations', 'initializeCommand', 'mounts', 'containerEnv', 'remoteEnv', 'onCreateCommand'];

// Le réglage de VS Code qui l'empêche d'écrire dans le conteneur son relais vers les identifiants git de l'hôte
// (décision agent-ssh-hors-des-conteneurs, essai du 2026-12-28).
const RELAIS_GIT = 'dev.containers.gitCredentialHelperConfigLocation';

const objet = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
/** Le dossier personnel de l'utilisateur du conteneur (`remoteUser`) : les montages du socle et la clé de déploiement. */
export const maisonDe = (u) => (u === 'root' ? '/root' : `/home/${u}`);
/** Un nom d'utilisateur dont le dossier personnel se déduit (`maisonDe`) : ni uid, ni chemin. */
export const NOM_UTILISATEUR = /^[a-z_][a-z0-9_-]*$/;
// La cible d'un montage, chaîne (`target=`, `dst=`, `destination=`) ou objet.
const cible = (m) => (objet(m) ? m.target : String(m).match(/(?:^|,)\s*(?:target|dst|destination)=([^,]+)/)?.[1]?.trim());

// Commentaires fixes sur les parts du socle, au-dessus de leur clé.
const COMMENTAIRES = {
  customizations: 'Socle : VS Code n’écrit pas dans le conteneur son relais vers les identifiants git de l’hôte (gitCredentialHelperConfigLocation). Il les cache à git, sans les couper : sa prise reste dans /tmp.',
  initializeCommand: 'Socle : les dossiers de l’hôte montés ci-dessous, créés s’ils manquent.',
  volume: {
    mounts: 'Socle : Claude Code dans un volume propre au conteneur, jamais le ~/.claude de l’hôte (identifiants de tous les projets, crochets que l’hôte exécute) ; la connexion s’y fait une fois. De l’hôte, seulement : les transcriptions et la mémoire de ce projet (HOLARCH les lit), les règles du compte et le gitleaks de la garde de commit, en lecture. La clé de déploiement dans un volume propre au projet.',
  },
  hote: {
    mounts: 'Socle : le ~/.claude de l’hôte (connexion_claude: hote), une dérogation : le contrôle montage-sensible le dit tant qu’une exception du profil ne le lève pas. Le gitleaks de la garde de commit en lecture. La clé de déploiement dans un volume propre au projet.',
  },
  containerEnv: 'Socle : toute session, ouverte dans un sous-dossier ou un worktree comprise, range ses transcriptions dans le dossier de ce projet (CLAUDE_CODE_PROJECT_DIR_NAME, Claude Code 2.1.234 et suivants, avec CLAUDE_CONFIG_DIR).',
  remoteEnv: 'Socle : la connexion Claude du conteneur sert, jamais une clé d’API reçue de l’hôte ; la clé de déploiement aussi, jamais l’agent SSH de l’hôte que VS Code transmet. SSH_AUTH_SOCK vidée le cache à git et à ssh, sans le couper : sa prise reste dans /tmp.',
  onCreateCommand: 'Socle : un volume neuf appartient à root ; il est rendu à l’utilisateur avant que l’éditeur se connecte et y écrive (onCreateCommand passe avant updateContentCommand et postCreateCommand).',
};

// Un commentaire en lignes de 120 caractères au plus, à l'indentation donnée.
function commenter(texte, retrait = '') {
  const lignes = []; let l = '';
  for (const mot of texte.split(' ')) {
    if (l && `${retrait}// ${l} ${mot}`.length > 120) { lignes.push(l); l = mot; } else l = l ? `${l} ${mot}` : mot;
  }
  return [...lignes, l].map((x) => `${retrait}// ${x}`);
}

/**
 * Le `devcontainer.json` d'un projet : { texte, conteneur } ou { erreur }. `nom` : le nom du dossier du projet (volumes
 * et dossier de transcriptions en dérivent) ; `config` : sa configuration effective. `remoteUser` est attendu dans
 * `conteneur.devcontainer` (le profil le pose avec l'image de base) : les montages et la reprise de propriété visent son
 * dossier personnel.
 */
export function genererConteneur({ nom, config = {} }) {
  const c = config?.conteneur ?? {};
  if (!objet(c)) return { erreur: 'conteneur : un objet attendu' };
  const d = c.devcontainer ?? {};
  if (!objet(d)) return { erreur: 'conteneur.devcontainer : un objet attendu' };
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(nom || '')) return { erreur: `nom de projet qui ne nomme pas un volume : ${nom}` };
  const gpu = c.gpu ?? 'non';
  if (!GPU.has(gpu)) return { erreur: `conteneur.gpu inconnu : ${gpu} (non, optionnel, requis)` };
  const connexion = c.connexion_claude ?? 'volume';
  if (!CONNEXIONS.includes(connexion)) return { erreur: `conteneur.connexion_claude inconnu : ${connexion} (${CONNEXIONS.join(', ')})` };
  const u = d.remoteUser;
  if (typeof u !== 'string' || !NOM_UTILISATEUR.test(u)) return { erreur: `conteneur.devcontainer.remoteUser ${u === undefined ? 'absent' : `invalide : ${u}`} : le profil le pose avec l’image de base` };
  for (const k of ['containerEnv', 'remoteEnv', 'onCreateCommand']) {
    if (d[k] !== undefined && !objet(d[k])) return { erreur: `conteneur.devcontainer.${k} : un objet attendu${k === 'onCreateCommand' ? ' (commandes nommées : le socle y pose la sienne)' : ''}` };
  }
  for (const [ou, x] of [['', d.customizations], ['.vscode', d.customizations?.vscode], ['.vscode.settings', d.customizations?.vscode?.settings]]) {
    if (x !== undefined && !objet(x)) return { erreur: `conteneur.devcontainer.customizations${ou} : un objet attendu` };
  }
  if (d.mounts !== undefined && !Array.isArray(d.mounts)) return { erreur: 'conteneur.devcontainer.mounts : une liste attendue' };

  // Les volumes gardent la casse du nom : deux projets qui ne diffèrent que par elle ne partagent ni connexion ni clé
  // (Docker l'accepte : `[a-zA-Z0-9][a-zA-Z0-9_.-]`, le motif du nom ci-dessus).
  const maison = maisonDe(u); const dossier = dossierClaude(`/workspaces/${nom}`);
  const montages = connexion === 'volume'
    ? [`source=${nom}-claude,target=${maison}/.claude,type=volume`,
      `source=\${localEnv:HOME}/.claude/projects/${dossier},target=${maison}/.claude/projects/${dossier},type=bind`,
      `source=\${localEnv:HOME}/.claude/rules,target=${maison}/.claude/rules,type=bind,readonly`]
    : [`source=\${localEnv:HOME}/.claude,target=${maison}/.claude,type=bind`];
  montages.push(`source=\${localEnv:HOME}/${OUTILS.hote},target=${OUTILS.conteneur},type=bind,readonly`, `source=${nom}-ssh,target=${maison}/.ssh,type=volume`);
  const proprietaire = u === 'root' ? [] : connexion === 'volume' ? [`${maison}/.claude`, `${maison}/.claude/projects`, `${maison}/.ssh`] : [`${maison}/.ssh`];
  const socle = {
    name: nom,
    customizations: { ...d.customizations, vscode: { ...d.customizations?.vscode, settings: { ...d.customizations?.vscode?.settings, [RELAIS_GIT]: 'none' } } },
    initializeCommand: `mkdir -p ${connexion === 'volume' ? `\${localEnv:HOME}/.claude/projects/${dossier} \${localEnv:HOME}/.claude/rules ` : ''}\${localEnv:HOME}/${OUTILS.hote}`,
    mounts: montages,
    containerEnv: { CLAUDE_CONFIG_DIR: `${maison}/.claude`, CLAUDE_CODE_PROJECT_DIR_NAME: dossier },
    remoteEnv: { ANTHROPIC_API_KEY: '', SSH_AUTH_SOCK: '' },
    ...(proprietaire.length && { onCreateCommand: { holarch: `sudo chown ${u}:${u} ${proprietaire.join(' ')}` } }),
  };

  // Ce que pose le socle, aucune couche ne le remplace : une couche qui le pose ne se génère pas. Ses variables
  // d'environnement le sont dans les deux sections : `remoteEnv` l'emporte sur `containerEnv` pour les sessions.
  const variables = [...Object.keys(socle.containerEnv), ...Object.keys(socle.remoteEnv)];
  const poses = [...['name', 'initializeCommand'].filter((k) => d[k] !== undefined),
    ...(Object.hasOwn(d.customizations?.vscode?.settings || {}, RELAIS_GIT) ? [`customizations.vscode.settings.${RELAIS_GIT}`] : []),
    ...['containerEnv', 'remoteEnv'].flatMap((k) => variables.filter((x) => Object.hasOwn(d[k] || {}, x)).map((x) => `${k}.${x}`)),
    ...Object.keys(socle.onCreateCommand || {}).filter((x) => Object.hasOwn(d.onCreateCommand || {}, x)).map((x) => `onCreateCommand.${x}`),
    ...(d.mounts || []).map(cible).filter((t) => socle.mounts.some((m) => cible(m) === t)).map((t) => `mounts (cible ${t})`)];
  if (poses.length) return { erreur: `posé par le socle, qu’aucune couche ne remplace : ${poses.join(', ')}` };

  const propres = Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'name' && !SOCLE.includes(k)));
  if (GPU.get(gpu) !== null) propres.hostRequirements = { ...(objet(propres.hostRequirements) ? propres.hostRequirements : {}), gpu: GPU.get(gpu) };
  const conteneur = { name: socle.name, ...propres };
  for (const k of SOCLE) {
    // Sans part du socle (onCreateCommand quand remoteUser est root), celle des couches reste.
    const v = socle[k] === undefined ? d[k] : Array.isArray(socle[k]) ? [...(d[k] || []), ...socle[k]] : objet(socle[k]) ? { ...d[k], ...socle[k] } : socle[k];
    if (v !== undefined) conteneur[k] = v;
  }

  const commentaires = { ...COMMENTAIRES, ...COMMENTAIRES[connexion] };
  const corps = JSON.stringify(conteneur, null, 2).split('\n')
    .flatMap((l) => { const k = l.match(/^ {2}"(\w+)":/)?.[1]; return k && SOCLE.includes(k) && socle[k] !== undefined && typeof commentaires[k] === 'string' ? [...commenter(commentaires[k], '  '), l] : [l]; });
  const entete = [MARQUE, ...commenter(`Source : la clé conteneur de la configuration effective du projet (profil, contexte, types, racine de son arbre), où se disent les raisons de ses réglages ; \`holarch projet creer ${nom}\` réécrit ce fichier.`)];
  return { texte: `${[...entete, ...corps].join('\n')}\n`, conteneur };
}
