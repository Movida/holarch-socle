# Journal de l'arbre

## 2026-12-28

* **Conteneur du socle régénéré** (session cloud, sans le poste ; décision `agent-ssh-hors-des-conteneurs`). Fait :
  `.devcontainer/devcontainer.json` porte `SSH_AUTH_SOCK` vidée et le relais HTTPS éteint, écrit par `genererConteneur` à
  partir des clés du fichier commité ; l'ancien générateur, ainsi nourri, rendait ce fichier à l'octet près. Il vaudra à
  la prochaine reconstruction du conteneur, dont la clé de déploiement doit être enregistrée avant.

* **Identifiants de l'hôte hors des conteneurs générés, essai joué** (session cloud, et une session sur le poste ouverte
  avec l'accord de l'auteur ; Q41 et Q42 résolues). Constaté sous VS Code : `SSH_AUTH_SOCK` vidée reste vide, `git` et
  `ssh` n'atteignent plus la clé du compte ; la prise nommée à la main l'ouvre encore ; l'identifiant GitHub en HTTPS
  passait aussi, par un second relais. Fait : le socle éteint ce relais dans chaque conteneur généré (réglage
  `dev.containers.gitCredentialHelperConfigLocation: none`, contrat de configuration 0.11.0) ; décision
  `agent-ssh-hors-des-conteneurs` réécrite avec les relevés ; elle ne recommande plus de retirer la clé de l'agent de l'hôte.
  L'auteur l'approuve le jour même (réponse A à D-2026-12-28-holarch-01) : elle passe en `stable`. **Reste** : le
  `devcontainer.json` du socle régénéré, dans une PR à part.

* **Licence : de MIT à Apache-2.0** (session cloud, sans le poste ; réponse A de l'auteur à D-2026-12-28-architecte-01).
  Fait : `LICENSE`, README et `package.json` du socle ; un projet neuf de type `depot-public` naît sous Apache-2.0
  (modèle `modeles/projet/licences/Apache-2.0`, texte officiel sans champ à remplir). Le modèle MIT reste disponible.
  Les copies prises avant ce jour restent sous MIT.

## 2026-12-26

* **Essai de l'agent SSH, étape 3 corrigée** (session cloud, sans le poste ; Q41). La décision en brouillon
  `agent-ssh-hors-des-conteneurs` faisait rejouer `holarch projet creer` sur Medabot. Lu dans `src/creation.js` : cette
  commande y reposerait aussi l'accès distant que l'atelier a remplacé (étape `distant`) et y appliquerait les règles,
  gelées (étape `regles`). L'essai ajoute désormais la ligne à la main, sans la commiter. Comment régénérer le seul
  `devcontainer.json` sur Medabot reste à trancher après l'essai.

## 2026-12-25

* **Pose de la copie de service hors de l'atelier, décision approuvée** (session cloud, sans le poste ; réponse A de
  l'auteur à D-2026-12-25-holarch-01, « Approuver la correction telle quelle »). Fait : décision `pose-hors-de-l-atelier`
  stable ; énoncé, raison et approbation de `verifier-avant-de-rendre` réécrits dans `rules.yaml` comme la décision les
  écrit ; `.claude/rules/holarch/verifier-avant-de-rendre.md` régénéré pour ce dépôt seul (hors de Medabot, où
  `holarch regles appliquer` ne se relance pas). Les copies des règles sur le poste suivront au prochain `regles
  appliquer` d'un site où HOLARCH tient ses services. **Reste** : le rappel de retard de la reprise (`src/contexte.js`),
  hors de cette décision.

* **Pose de la copie de service hors de l'atelier, décision proposée** (session cloud, sans le poste ; sur la réponse
  de l'Architecte à la bascule du hub de Medabot). La règle `verifier-avant-de-rendre` fait poser la copie de service
  sur Medabot, où l'atelier tient désormais le hub et les accès distants et où les services de HOLARCH sont supprimés :
  la pose les recréerait. Fait : décision `pose-hors-de-l-atelier` en brouillon, qui corrige le seul énoncé de la
  règle (poser là où HOLARCH tient encore ses services, rien sur Medabot), sans rouvrir l'arbre gelé le 2026-12-23 ;
  soumise à l'auteur. `rules.yaml` inchangé d'ici son choix. **Constat** : le rappel de retard de la reprise
  (`src/contexte.js`) invite encore à la pose.

* **Agent SSH de l'hôte dans les conteneurs générés, solution proposée** (session cloud, sans le poste ; Q41). La
  documentation de Dev Containers dit le transfert automatique et ne donne aucun réglage pour le couper. Fait : le socle
  vide `SSH_AUTH_SOCK` par `remoteEnv`, qu'aucune couche ne remplace ; contrat config 0.10.0 ; décision
  `agent-ssh-hors-des-conteneurs` en brouillon, avec les voies comparées et l'essai à faire sur le poste. Essai local
  d'OpenSSH, hors VS Code : variable vide, l'agent n'est plus trouvé ; prise nommée, il répond encore. La coupure complète
  est un geste du poste (clé du compte hors de l'agent transmis). **Constats** : le pont HTTPS de VS Code reste à mesurer
  (Q42) ; `montage-sensible` ne signale pas une couche qui monterait la prise de l'agent. Le `devcontainer.json` du socle
  n'est pas régénéré ici : `holarch projet creer holarch-socle` sur le poste.

## 2026-12-24

* **Revue de code, les six défauts restants** (session cloud, sans le poste ; suite de la PR 4, dont la PR 5 reprend les
  premiers). Chacun reproduit par un essai rouge, puis corrigé : jeton d'une adresse https recopié par `deploy-key.sh` ;
  session parallèle dite « arrêtée en route » (moins de dix minutes : au conditionnel, sans marque) ; filtres de la page
  Journal appliqués après la coupe à 300 (désormais dans la requête) ; mot d'un secret entre guillemets pris pour le
  programme d'une commande (`programmeDe` lit les guillemets, null dans le doute) ; journal de passerelle vidé sur place
  puis regrossi (empreinte de ce qui précède la position) ; doublons entre processus (l'écriture du journal prend
  `prendreVerrou` et relit les ajouts des autres). **Constats** : les événements `tool.failed` déjà écrits peuvent porter
  un tel mot dans `programme` ; les projets déjà créés gardent leur ancienne copie de `deploy-key.sh` ;
  `.devcontainer/deploy-keys.sh` recopie aussi une adresse non reconnue. Copie de service non reposée (geste du poste).

## 2026-11-03

* **Capsule des sauvegardes, retour d'essai** (poste, dépôt de la capsule, sur un retour d'essai rédigé dans un fil
  claude.ai ; trois pistes, avis de l'agent, recommandations suivies). Mesuré sur les deux dépôts : toutes les sources
  sont sauvegardées (29 par dépôt), la capsule ne montrait que le dernier instantané du passage. Fait : chaque source
  (chemin sauvegardé) compte par son dernier instantané, le dépôt prend le statut de sa pire source et nomme celles à
  regarder ; une source comprise dans une autre sauvegardée depuis ne compte pas, une source retirée se déclare dans la
  configuration ; les erreurs comptent par source (seules celles du dernier instantané du dépôt comptaient, une source
  sur trente) ; `erreurs` à `null` dit dans la description de l'outil (la documentation de l'outil du dépôt distant ne
  donne aucun champ d'erreur à un instantané). 12 tests, version 0.2.0, zod passé à 4.6.7 (GHSA-mrhx-c7xc-m3w5,
  haute) ; copie de service reposée, servie par la passerelle dès l'appel suivant, dans la même session (la description
  de l'outil ne change qu'à la connexion d'une session). Disque externe débranché, mesure de l'auteur : l'outil ne lit
  rien, même de son cache ; dépôt non disponible, état global en alerte. L'auteur garde l'alerte, son choix de la
  veille, noté au profil. **Écart** : ce choix a été réanalysé sans relire ce journal, qui le portait déjà. **Constat
  pour le socle** : son lockfile fige zod à 4.6.5, sous le même avis. Poussés : dépôt de la capsule et profil (aucune
  intégration continue).

## 2026-11-02

* **Capsule des sauvegardes, membre du hub** (poste, tranche 1 de `membres-du-hub`, déroulé donné par l'auteur ; code
  dans le dépôt privé dédié, réglages au profil). Dans l'ordre :
  - copie de service : déjà posée au dernier commit ;
  - script de la clé corrigé, recopié dans le projet créé ;
  - mesure des intervalles d'inventaire du poste : 446 inventaires sur 30 jours ; 413 intervalles sous 1 h 05, 2 entre
    1 h 05 et 2 h, 29 au-delà de 2 h (4 au-delà de 24 h). Depuis le 2026-10-11, aucun de ces trous ne porte d'activité
    du poste au journal (poste en veille ou éteint) : les seuils de 2 h et 24 h tiennent, sans fausse alerte poste allumé ;
  - Q39 résolue (tâche planifiée et script trouvés, outils et mots de passe lus depuis une unité systemd, détail dans
    la décision). Le disque externe était débranché : essai sur l'ancien dépôt local, aux mêmes identifiants.
  Capsule : Node et le SDK du socle (versions exactes), outil `etat` au contrat, détail par dépôt (date, source et
  erreurs du dernier instantané), instructions de serveur, programme, arguments, dossier, environnement et commande du
  secret pris dans la configuration (le secret passe par une variable, masqué s'il revenait dans un message d'erreur) ;
  10 tests sur un faux outil, dont un lancement en stdio. Le cadre de la passerelle n'a pas les dossiers Windows dans son
  `PATH` : la configuration du dépôt distant l'ajoute. Écart à la consigne, dit à l'auteur : la passerelle lance une
  **copie de service** tirée d'un commit, pas la copie de travail, montée dans le conteneur du projet (un agent du
  conteneur ferait sinon exécuter son code sur l'hôte, avec les identifiants Windows). Refus par `mcpAuthorization` :
  lu dans le code d'agentgateway 1.6.0, la documentation ne le disant pas (`deny` seul laisse passer le reste, un
  `allow` refuse tout ce qu'il ne couvre pas, une expression `deny` en échec ne refuse pas) ; règle `require` gardée par
  `!has(mcp.tool)`, sur le modèle de l'exemple `mcp-authzen`, pour ne toucher ni invites ni ressources. Contre-essai :
  règle durcie le temps d'un appel, outil retiré de la liste et appel refusé, `holarch` (9 outils) et `okf-hub` (7)
  intacts. Critère : par le pont d'une session neuve, `sauvegardes_etat` rend la date et l'état du dernier instantané du
  dépôt distant (5,5 s), sans script modifié ni fichier intermédiaire ; le dépôt du disque externe se dit non
  disponible, avec la cause. Le socle étant public, ces lignes ne nomment ni outil ni chemin. Choix de l'auteur
  (cliquables, recommandations suivies) : seuils gardés, alerte gardée quand le disque externe ne se lit pas (plutôt que
  la tolérer, ou lire le fichier d'état du script, contraire au critère), envoi des trois dépôts. Poussés : le socle et
  le dépôt de la capsule (aucune intégration continue) ; le profil, qui portait aussi 2 commits de la création du projet
  que l'accord ne couvrait pas, poussé ensuite sur l'accord de l'auteur (« pousse »). Disque externe rebranché
  (essai de l'auteur, par le pont d'une session neuve) : les deux dépôts ok, critère tenu pour les deux.

* **Projet `capsules` créé par la commande** (poste, `node bin/holarch.js projet creer capsules` : `holarch` n'est pas
  dans le `PATH` du poste, commande d'abord donnée par l'agent sans le vérifier) : dépôt privé, contexte perso,
  conteneur, accès distant ; premier vrai projet créé par la commande depuis la tranche 10. Gestes : la clé de
  déploiement (réservé), enregistrée après le faux succès du script, corrigé dans le modèle (`0981f49`) ; l'écart
  `montage-sensible`, levé par une exception `acces-distant:capsules` au contexte perso, même raison que pour le socle
  (choix de l'auteur, recommandation suivie ; commit du profil). Rejouée, la commande dit tout en place et l'audit sans
  écart. Aux deux reprises, le service d'accès distant de `capsules` était arrêté et a été rallumé : cause non cherchée.
* **Accès distants en échec, connexion expirée** (suite de l'entrée qui précède, relevés de l'auteur) : les deux services
  `holarch-distant-*` (socle et `capsules`) tombaient aussitôt, « You must be logged in to use Remote Control », relancés
  toutes les 30 s ; `claude auth status` dit la connexion expirée, dans le terminal comme sous systemd. Premier « must
  be logged in » au journal du service du socle : 22:26 ; mais 564 relances à 22:49, soit des échecs depuis environ
  18:15 (message d'avant 22:26 non lu). Geste réservé : `claude auth login` ; les deux services ont repris seuls, même
  dossier de configuration et même connexion dans le terminal et sous systemd (`configDirectory`). Défaut du socle corrigé, avec
  un test : `distant activer` et l'étape `distant` de la création posaient le service sans regarder s'il tiendrait, et
  la création le disait « rallumé » ; `connexionClaude` (module commun) lit `claude auth status` (code et `authMethod`,
  documentés), la création en fait un geste réservé et `distant activer` le dit. Reste non couvert : une connexion qui
  expire après la pose, que rien ne signale (proposition à faire : un contrôle ou le statut de membre de holarch).

* **Clé de déploiement : faux succès corrigé** (défaut à l'usage, création du projet `capsules`) : le script du
  conteneur disait la clé active (« Hi <compte> ») alors que GitHub n'en portait aucune, ce que la création, qui lit les
  clés du dépôt, disait bien. Cause : VS Code transmet l'agent SSH de l'hôte au conteneur (`SSH_AUTH_SOCK`, vu aussi
  dans le conteneur du socle), et la clé de compte répondait ; une clé de déploiement fait saluer le dépôt
  (« Hi <compte>/<dépôt> »). Le modèle `deploy-key.sh` n'essaie plus que la clé de déploiement (`-i`, `IdentitiesOnly`,
  `IdentityAgent=none`) ; 2 tests sur de faux outils SSH, rouges sur l'ancien script. Le script du socle passait déjà
  par un alias à `IdentitiesOnly`. La création ne réécrit pas la copie de `capsules` : à recopier. Portée plus large :
  tant que VS Code est relié, un agent du conteneur peut s'authentifier avec la clé de compte de l'hôte, ce que la clé
  de déploiement devait empêcher (Q41).

* **Règle récoltée `boite-a-idees` écartée** (choix cliquable de l'auteur sur son récapitulatif, recommandation
  suivie) : proposition de la récolte du 2026-10-26, non commitée, qui bloquait la pose de la copie de service. Déjà
  portée par `arbre/idees.md` (son en-tête ; 46 idées, 14 commits depuis le 2026-10-09), le manifeste, la ligne du
  CLAUDE.md et la reprise ; redites des 7 et 8 octobre seulement, quand la boîte se créait. Passée en `deprecated` avec
  sa raison : la récolte ne la repropose plus. Question de l'auteur levée en route : écarter la règle ne retire pas les
  idées. Pose remise au poste (`node bin/holarch.js service poser` depuis `~/holarch-socle`), qui seul porte
  l'interface, les minuteurs et le serveur MCP du compte.

* **Autres types MCP nommés dans `membres-du-hub`** (question de l'auteur, « a-t-on envisagé tous les types de données
  qu'un MCP peut offrir ? » : non, seuls les outils l'étaient). Vérifié dans le SDK du socle, le code d'agentgateway
  1.6.0 (qui relaie ressources, abonnements, invites, tâches, complétions, journal) et la documentation de Claude Code
  (ressources par `@`, invites en commandes, instructions chargées au démarrage, demande à l'utilisateur en terminal
  interactif seulement, applications `ui://`). Choix de l'auteur, recommandation suivie : l'outil `etat` reste le
  contrat, les autres types sont nommés avec le moment où chacun entre ; une composition qui revient devient une
  invite plutôt qu'une capsule qui agrège ; l'abonnement aux ressources s'ajoute à la voie de l'historique ; Q40 ouverte.
  `0a2cdd7` et `da3a8db` poussés avant, accord de l'auteur.

* **`membres-du-hub` approuvée, `holarch_etat` au contrat** (choix cliquables de l'auteur, recommandations suivies) :
  décision stable ; envoi autorisé des trois premiers commits, poussés (`68103cb`), aucune intégration continue dans le
  dépôt. Contrat `etat-de-membre` 0.1.0, valeur `indisponible` plutôt que « non disponible » (le mot du code) ; statut
  de holarch tiré de l'âge du dernier inventaire (2 h, 24 h, déduits de la minuterie horaire avec rattrapage, réglables)
  et des cibles ignorées par la passerelle dans l'heure ; la mesure n'a pas pu se faire d'ici (le site du conteneur est
  vide), elle revient au poste. Dépôt des capsules nommé `capsules`, à créer sur le poste (`gh` absent du conteneur).

* **Portabilité des capsules** (question de l'auteur, « une solution cross plateforme ? », recommandation suivie) : les
  outils de sauvegarde et Node existent sur les trois systèmes avec les mêmes commandes ; emplacement du programme,
  dossier de lancement et source d'un secret passent dans la configuration du site, le passage de WSL à Windows devient
  une configuration ; un service propre à un système a une mise en œuvre par système ; repli en HTTP sous Windows si
  les identifiants ne se lisent pas depuis WSL. Ajouté à `membres-du-hub`, toujours en brouillon.

* **Q39 répondue en partie** (essai de l'auteur sur le poste, commande donnée par l'agent après lecture de la
  documentation de `systemd-run`) : depuis une unité transitoire du gestionnaire systemd de l'utilisateur, `cmd.exe`
  rend la version de Windows ; le dossier courant hérité (chemin de WSL) est refusé puis remplacé par celui de Windows,
  les messages sortent en page de codes OEM ; les deux outils de sauvegarde ne sont pas dans le `PATH`. Restent leurs
  chemins, l'accès aux identifiants de la session Windows et la source du mot de passe du dépôt distant, à lire sur le
  poste par la session qui construira la capsule.

* **Capsules : idée, décision en brouillon, vérifications d'ici** (conteneur du socle) : proposition rédigée dans un
  fil claude.ai, remise par l'auteur en fichier (le lien du fil ne se lit pas depuis le conteneur). Avis de l'agent sur
  sa demande (« qu'en penses-tu ? ») : le principe tient, et il s'applique à l'existant à condition de parler de
  « membre du hub » (`holarch` et `okf-hub` parlent MCP eux-mêmes et gardent leurs données, ce ne sont pas des
  capsules) ; la description de capsule refait ce que MCP porte ; seul contrat nouveau, l'outil `etat` à sortie
  déclarée (le SDK du socle valide un `outputSchema`) ; le gestionnaire de mots de passe hors du premier lot (P6) ;
  risque premier, une capsule lancée par le service de la passerelle dans WSL face aux programmes Windows (Q39).
  Choix de l'auteur (recommandations suivies) : idée, décision et vérifications ; code dans un dépôt dédié privé. I46
  inscrite, `membres-du-hub` proposée. Tranche 0 par deux sous-agents Sonnet (pages ouvertes, code d'agentgateway au
  tag v1.6.0 cloné dans le dossier temporaire, rien exécuté), trois points relus dans le code par l'agent : la fusion ne
  change que le nom des outils, une cible stdio n'a pas de dossier de travail, `mcpAuthorization` filtre par nom et non
  par annotation. Les noms des outils du poste restent hors de l'arbre (dépôt public).

## 2026-10-30

* **Le pont rend les outils d'un serveur absent d'après sa mémoire** (essai du site de travail, Q8) : la limite
  consignée le 2026-10-17 s'est produite. Claude Desktop ouvert à l'ouverture de session, Docker Desktop lancé par
  Windows deux minutes et demie plus tard : le pont a rendu l'initialisation au bout de ses 20 s avec un seul serveur
  sur quatorze, et la conversation n'en a pas vu d'autre. Constat qui précise celui du 2026-10-16, dans les journaux de
  Desktop : il relit bien sa liste après chaque `list_changed` (37 fois depuis le 2026-10-17), mais la conversation
  ouverte garde ses outils, même après un message de plus ; seule la relance de Desktop les rend. Attendre plus
  longtemps est exclu (Desktop abandonne une initialisation vers 40 s). Avec `--memoire <fichier>`, le pont retient les
  outils de chaque serveur attendu à chaque liste lue ; un serveur absent qu'il connaît ne fait plus attendre, ses
  outils sont ajoutés à la liste du client d'après la mémoire et les instructions le disent au modèle. À l'appel d'un de
  ces outils, si la session ne le sert pas, le pont en ouvre une neuve (la passerelle n'ajoute pas un serveur à une
  session ouverte) ; encore absent, l'appel répond au modèle de le refaire dans une minute. Limite : un serveur dont les
  outils ont changé pendant son absence garde l'ancienne liste jusqu'à la relance du client. Essai réel sur la
  passerelle avec un serveur retenu mais absent : initialisation immédiate, outil listé, appel refusé avec le message,
  les autres servis. Écriture par `ecrireJson`, que le test des écritures a exigée. Côté poste, hors socle : Docker
  Desktop lancé par une tâche planifiée à l'ouverture de session, sans le délai des applications de démarrage.

## 2026-10-24

* **Points restants avancés dans le conteneur** (soir, « si tu peux avancer sur les points restants, vas-y ») :
  test des routines rendu indépendant du systemd de la machine (`ee741f5`) ; décision `identite-toujours-locale`
  (choix de l'auteur, recommandation suivie ; alternative par le conteneur écartée) et son correctif, test qui reproduit
  le défaut (ancien code : « inchangé » là où l'identité manquait) ; règle récoltée `prendre-de-la-hauteur` approuvée
  sur son récapitulatif, ce qui lève le blocage de la pose sur le poste. I44 et I45 : consigne remise à l'auteur pour
  une session du poste dans `holarch-profil`, non monté ici. 280 tests verts. Au poste : copie de service posée,
  `regles appliquer holarch-socle` (règle écrite, identité posée en local), fichier commité depuis le conteneur sans
  identité fournie à la main (`4860075`). Leçon : déroulé annoncé en trois points, tenu ; ce qui l'a fait dévier : la
  pose bloquée par une proposition de la récolte en attente depuis le 2026-10-19, découverte en préparant la pose, et
  une commande donnée sans vérification (`regles appliquer` sans projet ne traite que le compte), un aller-retour.

* **Export claude.ai lu une fois, motifs rendus** (soir, suite de l'entrée qui suit) : l'export n'est plus une
  archive mais un manifeste de 9 liens d'un usage ; l'auteur l'a déposé à la racine du dépôt, puis les 9 archives
  (avis de l'agent : tout télécharger, ne lire que ce qui sert) ; chaque fichier sorti aussitôt du dépôt vers le
  dossier temporaire du conteneur. Structure mesurée sans lire les contenus : Q35 fermée, Q38 ouverte (51
  conversations sur 53 creuses des deux côtés, d'abord lues à tort comme vides du seul côté de l'auteur, corrigé).
  Lecture choisie par l'auteur avec les transcriptions cloud : quatre sous-agents Sonnet, environ 535 k tokens ; les
  deux sur les transcriptions n'y ont trouvé aucun mot de l'auteur. Motifs et mesures dans I39, sujets gardés hors
  de l'arbre (dépôt public). Export effacé après lecture ; les sous-agents avaient écrit six fichiers d'extraits dans
  le dossier temporaire malgré la consigne, effacés aussi ; restent les transcriptions de session, comme annoncé.
  Pistes de l'auteur : bases de connaissance (étape 6, avis : pas maintenant) et connecteur Desktop (le critère de
  l'étape 2 se mesure par un export, une fois Q38 tranchée). Pistes inscrites, choix de l'auteur sur quatre
  proposées : I35 élargie aux agents des canaux cloud, I43 carte de reprise (sur le résumé de `passation-sereine`),
  I44 et I45 deux règles de profil rédigées, à poser en brouillon dans `holarch-profil` depuis le poste (le dépôt du
  profil n'est pas monté dans ce conteneur). Suite de l'export, choix de l'auteur (recommandation suivie) : aucune
  source de la récolte, une lecture ponctuelle quand un chiffre que seul l'export donne est demandé. Q38 suivie sur le
  poste : claude.ai dit ces sessions indisponibles, deux transcriptions de `holarch-socle` couvrent leurs heures sans
  qu'aucune trace ne les relie ; Q38 reste ouverte, rétrogradée en cosmétique.

* **But d'I39 consigné, lecture unique d'un export claude.ai** (soir, point renvoyé par la session de Desktop
  désormais branchée sur `hub`) : la session disait les pistes 2 et 3 de la proposition Desktop nécessaires pour voir
  les conversations de l'auteur ; vérifié, I38 n'en montre aucune (`mcp.log` ne porte que les échecs des serveurs) et
  I39 ne prévoyait que des chiffres. But redit par l'auteur : progresser dans sa façon d'utiliser Claude par quatre
  motifs (demandes répétées, conversations abandonnées ou relancées, corrections fréquentes, répartition par sujet),
  motifs et mesures gardés, jamais le texte. Trois motifs ont déjà leur place pour Claude Code seulement (récolte,
  I21, I6). Avis de l'agent : l'export en seconde source de la récolte ; choix de l'auteur : pas de nouvelle mécanique,
  un export lu une fois sur place, les motifs rendus une fois, Q35 fermée au passage, la suite décidée au vu du
  résultat (I39 réécrite, toujours à trier). Recherche intégrée de claude.ai écartée pour ce but (ne compte rien).
  Le conteneur du socle ne voit pas `/mnt/c` : l'export y passe par un dossier temporaire, effacé après lecture.

* **Passerelle du poste posée pour okf-hub** (soir, suite (a) de l'avancement, I42) : agentgateway 1.6.0 en service
  utilisateur sur 127.0.0.1:3900, `holarch` et `okf-hub` derrière, clé et configuration au profil ; Desktop passe par
  l'entrée `hub` (le pont), qui remplace `holarch` ; import du journal de la passerelle activé. Vérifications du §3 de
  la procédure tenues (détail dans l'avancement et `essai-agentgateway.md`). Défaut trouvé à la pose : agentgateway
  remplace les variables écrites avec un dollar jusque dans les commentaires, et le service a refusé de démarrer sur un
  commentaire de la configuration ; corrigé, consigné. Desktop relancé par l'auteur, l'entrée `hub` gardée ; critère
  tenu : `kb_read`, `kb_search`, `kb_propose` et des outils `holarch` appelés depuis Desktop, 13 appels au journal
  après import ; I42 prise. Leçon : déroulé annoncé en cinq temps (lire l'état, version, configuration et service, Desktop,
  geste et critère), tenu en entier. Ce qui l'a fait dévier : l'essai à la main a hérité du `HOLARCH_HOME` du
  shell, que le service n'a pas ; un essai sous le service dès le départ l'aurait montré plus tôt. « go » a pu se lire
  sans question cette fois : l'avancement donnait l'ordre (a) puis (b).

* **okf-hub depuis Desktop, versé à la revue d'ensemble** (après-midi) : une conversation de Desktop sur une base
  personnelle de l'auteur ne voyait que les 9 outils de mesure de `holarch` ; l'auteur attend qu'`okf-hub` passe par HOLARCH, sans
  partir sur une mauvaise piste. Faits vérifiés : le Desktop du poste ne déclare que `holarch` ; `okf-hub` y était jusqu'au
  2026-10-03 (sauvegarde `…-avant-holarch-direct`), raison du retrait introuvable (Q37) ; il se lance depuis WSL sans
  conteneur ; cette base est un clone de son dépôt au même commit ; agentgateway absent du poste. Deux sujets de la
  feuille de route distingués : l'accès (étape 2 ; `passerelle-par-site` range le poste « sans serveurs à fédérer ») et le
  savoir (étape 6, okf-hub candidat). Écartées : PR sur la base, outils `kb_*` refaits par HOLARCH, brique Savoir avant son
  étape. Avis de l'agent : la passerelle sur le poste ; choix de l'auteur : la revue d'ensemble d'abord (I42). Q28 répondue
  en partie (B6 rien de neuf, B7 une heure, principes de gouvernance de l'IA attendus) ; revue lancée après la remise à zéro
  de la fenêtre de 5 h (quota à 56 % au relevé de 14 h 42, choix de l'auteur). I34 corrigée : le fichier du quota
  s'allonge (105 relevés, le premier du 2026-09-24). Leçon : déroulé annoncé en cinq temps (Q28, revue, décision des
  critères, règle, journal) ; tenus Q28 en partie et le journal, la revue reportée. Ce qui l'a fait dévier : « go » lu
  comme la suite prévue alors que l'auteur voulait le sujet Desktop ; un choix cliqué trop vite, repris ; « la dernière
  proposition d'idée » cherchée d'abord sur I41. La demande qui y aurait mené : « go sur okf-hub dans Desktop » ; côté agent,
  après un `/clear`, demander le sujet quand la reprise en liste plusieurs. Puis l'auteur, perdu : il avait dit à d'autres
  sessions de Desktop que ce mécanisme était en place. Constat redit : Desktop ne voit pas `okf-hub` sur le poste (la
  passerelle n'existe qu'au site de travail). Choix de l'auteur : la passerelle, durable (seule l'entrée directe proposée
  en palliatif aurait été provisoire), posée par la session suivante avant la revue (I42, déroulé dans l'avancement).

* **Claude Desktop retrouvé dans `Claude-Data`, proposition Desktop triée** (proposition d'une session cloud,
  `proposition-desktop-pour-holarch.md`, retirée de la racine une fois triée) : depuis le 2026-10-19 environ,
  l'inventaire disait la configuration de Desktop introuvable. Desktop a sorti ses données du paquet MSIX vers
  `%LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\` (README de l'app ; dans le paquet ne reste qu'un marqueur
  `.user-data-left.…`) : ce dossier est cherché en premier (`e9f5ac1`, test qui reproduit la panne), Q7 complétée.
  Deux constats de la proposition étaient faux : l'adaptateur cherchait déjà le paquet, et le catalogue voit déjà
  11 connecteurs du compte claude.ai. Choix de l'auteur « A + C » (recommandation suivie) : source du quota pour I34
  (`plan-usage-history.json`, 100 relevés), I38 échecs MCP de Desktop (retenue, par décision ; 213 erreurs sur 30 jours
  dans `mcp.log`), I39 export claude.ai et I40 skills du compte (à trier), Q34 à Q36 (`8725eaa`) ; I41, instantané de
  site figé (proposée). Copie de service posée (`8725eaa`) : `arbre/rules.yaml`, écrit par la récolte du 2026-10-19
  (règle `prendre-de-la-hauteur`) et jamais commité, mis de côté le temps de la pose puis remis à l'identique
  (empreinte vérifiée), choix de l'auteur ; 280 tests verts ; inventaire relancé depuis la copie : `absentes` vide,
  la fiche `holarch` de Desktop à son nouvel emplacement. Reste à l'auteur : le site `hote` (`config.hote.yaml` fixe
  l'ancien chemin ; son instantané du 2026-10-03 montre encore `okf-hub` et `holon-oracle` actifs). Mémoire
  `claude_desktop_msix_config.md` (projet `~`) corrigée. Puis, sur l'accord de l'auteur (« oui, go ») : site `hote`
  retiré (`config.hote.yaml` et `catalogue/hote.json` supprimés, aucun lanceur ne s'y référait ; l'index se refait à
  l'import horaire), et envoi sur `origin/main`. Leçon : déroulé annoncé en quatre temps
  (vérifier les constats, avis, choix, correctif avec tests, pose et journal), tenu. Ce qui l'a fait dévier :
  `origin/main` en avance de deux commits (2026-10-17) qui touchaient `test/etape1.test.js`, intégrés en avance
  rapide autour du correctif ; une pose bloquée par le fichier d'une autre session, laissé là depuis cinq jours ; une
  question de l'auteur en cours de route (le message pour la session cloud). La demande qui y aurait mené : « au début,
  lire `origin` et les fichiers laissés par d'autres sessions ».

## 2026-10-17

* **Le pont rend l'initialisation avec les outils attendus** (essai du site de travail) : la relecture des listes
  attendue le 2026-10-15 n'a pas lieu. Quatre reprises du pont de Claude Desktop (15 et 16/10) envoient
  `list_changed`, et aucune n'est suivie d'un `tools/list` au journal de la passerelle : Desktop lit sa liste une fois,
  à l'initialisation. Un flux d'écoute (`GET`) qui préviendrait plus tôt n'y changerait rien : abandonné. À la place,
  `holarch pont --attendus <serveur,…>` demande la liste avant de rendre l'initialisation et rouvre une session tant
  qu'un serveur y manque, au plus `--attendre` (20 s) : Desktop abandonne une initialisation vers 40 s (mesuré dans
  ses journaux, 2026-10-06). Un serveur encore absent est écrit en tête des instructions, que lit le modèle : sans
  cela, une session a conclu que les outils n'existaient pas. Limite : un Docker qui démarre en plus de ~30 s
  dépasse ce délai ; il reste alors à relancer Desktop. Essai réel : 8 serveurs, 5,5 s ; un serveur inexistant, 24 s.

## 2026-10-16

* **Horloge du poste, points 7 à 11 de la relecture du lot 2** (environ 80 k tokens de contexte pour l'agent ;
  instance neuve : 309 k, soit 62 k par point) : après `wsl --shutdown`, l'auteur n'a pas pu lancer le comptage des
  reculs (`dmesg | grep -c`, cause non sue : PowerShell au lieu de WSL, ou le code de sortie 1 d'un compte nul) ;
  l'agent l'a lancé de sa session : 0 recul en 22 min, contre un toutes les 30 s avant. Points 7 à 11 codés par
  l'instance, huit commits (`ff2ea2a` à `b49f362`), relus par l'agent avec les six précédents ; 277 tests verts, test
  visuel vert ; détail dans l'avancement de l'étape 3. Pose de la copie de service refusée en session par le contrôle
  des permissions, faite sur l'accord de l'auteur (« pose-la ») : copie `7f48e2f` (hash d'avant le rebase) ; audit :
  0 écart apparu. Envoi autorisé, refusé : huit commits d'une autre session sur `origin/main` (`c6641af` à `7ae3cc3`) ;
  rebase des 30 commits locaux, choix de l'auteur (recommandation suivie), un conflit au journal, hashes cités dans
  l'arbre remplacés. Leçon : déroulé annoncé en quatre temps (instance ; relecture des six ; relecture de ses commits,
  tests, pose et audit ; envoi sur autorisation) ; tenus les trois premiers, la pose avec un aller-retour, l'envoi
  après un rebase. Ce qui l'a fait dévier : la pose, que l'agent faisait jusqu'ici, refusée en mode automatique sans
  accord écrit de l'auteur ; `origin/main` avancé par une autre session depuis le 2026-10-15, vu seulement au refus de
  l'envoi ; et, pour l'agent, des hashes cités dans l'arbre qu'un rebase rend faux. La demande qui y aurait mené : « au
  début de la session, lire `origin` et dire les gestes que le contrôle des permissions peut refuser ».

* **Relecture du lot 2, horloge du poste, brouillons fondateurs tranchés** (environ 195 k tokens de contexte pour
  l'agent ; relecture par quatre instances en lecture seule, environ 950 k en tout ; instance de correction arrêtée) :
  constats vérifiés dans le code, détail dans `revue-limites.md` (« Chiffres, lot 2, relecture »). Une régression de 238
  (faux écart journalisé par `projet creer` derrière un inventaire), le nom trompeur d'un retiré, la spécification non
  tenue, six mutants verts ; cause des suites rouges : l'horloge du poste recule d'environ 2,6 s toutes les 30 s, et la
  production a le même défaut (la garde peut ignorer une règle neuve). Choix de l'auteur, recommandations suivies : huit
  corrections et l'empreinte de l'arbre ; six faites (`b86073e` à `36d5ddf`), non relues ; le reste consigné, le
  point 7a dans `git stash`. `idees-fondatrices` réécrite courte, approuvée (« Ce que tu proposes me convient »), appliquée
  au manifeste, aux besoins (B6, B7) et à la racine (`bfba54b`) ; `modules-et-palliatifs` versée à la revue. Rien posé,
  rien envoyé. Leçon : déroulé annoncé en cinq temps (relecture, nom trompeur, tests et pose, journal et envoi,
  brouillons) ; tenus le premier et le dernier, le deuxième par l'instance, les troisième et quatrième en passation. Ce
  qui l'a fait dévier : l'enquête sur les rouges a trouvé un défaut de production, d'où un chantier de plus ; une
  réponse libre à un choix cliquable perdue (l'outil a gardé une option non choisie, l'auteur l'a dit) ; l'instance de
  correction arrêtée par l'interruption de la session à 17 h 17, vue une heure et demie plus tard faute de signal ; le
  contexte passé au-delà du seuil pendant l'attente. La demande qui y aurait mené : « relire le lot 2 et chercher la
  cause des rouges dans cette session ; coder les corrections à la suivante ».

* **Lot 2 de Chiffres, et une revue d'ensemble demandée** (environ 175 k tokens de contexte pour l'agent ; instance
  neuve : 476 k, soit 60 k par point) : bibliothèques du test visuel posées sans `sudo` (empreintes conformes
  à l'index apt) ; le test visuel échouait sur ses données fictives, d'avant `profil-designe` (`49ea704` ; l'interface
  n'avait pas changé depuis le 2026-10-10). Quatre points du lot 2 sans choix de l'auteur (238, V6, V7, V9), jamais
  demandés le 2026-10-14 : choisis en un tour, recommandations suivies. Contrat événement 0.11.0 (`3ea8499`). Lot 2 par
  une instance neuve : huit commits (`02afd73` à `7f2c13d`), 271 tests verts, test visuel vert ; relecture, copie de
  service et nom trompeur d'un retiré (le dossier personnel) à la session suivante ; trois suites rouges sur 25, cause inconnue. L'auteur craint que la
  conception point par point, aux recommandations souvent les moins chères, perde la cohérence et les objectifs ; avis
  de l'agent, en partie d'accord, faits à l'appui (avancement de l'étape 3) ; choix : aucun nouveau lot avant une revue
  d'ensemble, les deux brouillons du 2026-10-09 tranchés d'abord, règle « recommander par l'objectif » en brouillon.
  Puis, à sa question sur les causes de la boucle conception, audit, reconception : diagnostic de l'agent en cinq
  hypothèses (objectifs sans critère, travail guidé par les défauts, pas de carte d'ensemble, construction plus large
  que l'usage, garde-fous en texte), retenu comme cadre de la revue (avancement de l'étape 3).
  Leçon : déroulé annoncé en quatre temps (bibliothèques et test visuel, choix, lot 2 et relecture, clôture) ; tenus les
  deux premiers, le troisième sans relecture, le quatrième en passation. Ce qui l'a fait dévier : un test visuel cassé
  sans signal faute de navigateur, quatre choix que la passation du 14 croyait faits (« recommandations suivies » portait
  sur la composition du lot, pas sur ses alternatives), puis la question de fond de l'auteur, le contexte passé au-delà
  du seuil pendant que l'instance codait. La demande qui y aurait mené : « avant tout lot, vérifier que chaque point a son
  choix et que le test visuel passe ; et, avant la suite des familles, une revue d'ensemble ».

* **`holarch service poser` nomme les tests qui le font refuser** (essai du site de travail) : une pose a refusé pour
  « npm test rouge (code 1) », puis la suite est passée six fois de suite ; le test en cause n'a pas pu être retrouvé.
  `node --test` écrit ses échecs sur stdout, alors que le refus ne lisait que la fin de stderr. La liste « ✖ failing
  tests: » se lit désormais par `testsEnEchec` (`commun.js`), partagée avec `eprouver`, et le refus nomme jusqu'à cinq
  tests.

* **L'inventaire trouve Claude Desktop depuis un service de WSL** (essai du site de travail) : lancé par systemd,
  l'inventaire horaire disait la configuration de Claude Desktop introuvable, alors qu'elle était là ; le catalogue
  perdait les serveurs MCP de Desktop. Un service de WSL ne reçoit ni `WSL_DISTRO_NAME` ni le `PATH` Windows : WSL
  se reconnaît désormais aussi à son interop (`/proc/sys/fs/binfmt_misc/WSLInterop`), et `cmd.exe` se cherche aussi
  sous `/mnt/c/Windows/System32`, comme PowerShell dans `veille.js`. Test qui reproduit l'environnement du service.

## 2026-10-15

* **La création de projet ne passe plus à `git add -u` un chemin non suivi** (essai du site de travail) : sur un poste en
  git 2.53, 18 tests de création échouaient dès l'étape `fichiers` (`pathspec 'README.md' did not match any file(s)
  known to git`). Ce git refuse `git add -u -- <chemin>` quand le chemin ne désigne aucun fichier de l'index, ce qui
  est le cas de tout fichier de base au premier commit. `ajouter` ne donne plus à `add -u` que les chemins que
  `ls-files` trouve dans l'index ; les nouveaux passent toujours par `ls-files --others --exclude-standard`. Ces
  18 tests le reproduisent sur un git récent ; suite verte (263).

* **Le pont fait relire ses listes au client après une reprise** (essai du site de travail) : au démarrage du poste,
  la passerelle a lancé un serveur stdio avant que Docker soit prêt et l'a écarté (FailOpen) ; Claude Desktop a fait
  son `tools/list` à ce moment-là et a gardé cette liste. La passerelle, relancée une minute plus tard, servait de
  nouveau le serveur, mais le pont reprenait la session en silence : le serveur est resté invisible dans Desktop
  jusqu'à sa relance. Le pont envoie désormais `notifications/{tools,prompts,resources}/list_changed` après chaque
  reprise (la passerelle annonce `listChanged`), test du pont étendu. Que Desktop relise bien sa liste sur cette
  notification reste à constater à la prochaine reprise.

## 2026-10-14

* **Revue des limites, voisins du lot 1 et décision en brouillon** (environ 245 k tokens de contexte pour l'agent ;
  relevé en lecture seule par une instance) : envoi de `f0baef5` sur autorisation (pas d'intégration continue). Choix de
  l'auteur, recommandations suivies, en un tour : cinq voisins triviaux codés, deux faibles laissés écrits, décision
  ensuite. Six commits (`de86eba` à `dcfd200`), chaque test rouge avant son correctif : `rafraichir` sans audit quand
  l'inventaire passe son tour ; règles « à rejouer » à la création ; `init` et gitleaks par `ecrireSansLien` (`init`
  écrivait au bout d'un lien cassé) ; sessions coupées « 3 sur N » ; repli sans `/proc` ; puis une régression du
  troisième (temporaire `.holarch` du gitleaks non retiré à la pose). 263 tests verts ; copie de service posée
  (`dcfd200`). Décision `sorties-mcp-des-chiffres` écrite en brouillon, approuvée telle quelle
  (choix cliquable) ; envois de `4a9c0a9` et `a1d341e` sur autorisation. Bibliothèques du test visuel : `sudo` sans
  mot de passe impossible en session ; posées sans `sudo` par l'agent à la session suivante (choix de l'auteur). Leçon : déroulé annoncé en trois temps (envoi,
  cinq voisins, décision en brouillon) ; tenus, avec un commit de plus. Ce qui l'a fait dévier : un nom de temporaire
  changé par la mise en commun sans chercher qui nettoyait l'ancien, vu en touchant le même nettoyage ; et le contexte,
  passé au-delà du seuil pendant la décision. La demande qui y aurait mené : « mettre en commun une écriture, et chercher
  qui lit ou nettoie l'ancien temporaire ».

* **Revue des limites, famille Chiffres, lot 1** (environ 160 k tokens de contexte pour l'agent ; instance neuve :
  391 k, soit 43 k par point) : les neuf points choisis par l'auteur, codés par une instance neuve, relus commit par
  commit par l'agent (diff, appelants, formes réelles des trois messages d'approbation dans les transcriptions, deux
  mutants refaits). Neuf commits (`25e5644` à `db2d9e0`) : verrou de l'inventaire et de l'import (N2), fiches d'un
  adaptateur en erreur gardées (E4), `~/.claude.json` relu avant le renommage (N3), `ecrireSansLien` d'un coup (N4),
  formes d'approbation et chemins qui remontent pour les transcriptions nouvelles (lecture 2), sortie dans la taille du
  contexte, « Reste (3 sur N) » et dernier fait par sa date, compte des failles sans gravité. 260 tests verts ; copie de
  service posée (`db2d9e0`) ; audit réel : socle conforme, 0 apparu, 0 résolu. Aucun point arrêté ; huit voisins vus, à
  soumettre (`revue-limites.md`, « Chiffres, lot 1 »). Leçon : déroulé annoncé en quatre temps (instance neuve,
  relecture, tests, pose et audit, journal et envoi sur accord) ; tenus. Ce qui l'a ralenti : `holarch` absent du `PATH`
  de la session (lancé par `node bin/holarch.js`), `grep` cassé (« unknown option '-G' », contourné par `/usr/bin/grep`),
  un mutant écrit par `sed` sans effet, vu au diff vide et refait. La demande « On continue » suffisait : le journal
  nommait le lot et ses choix.

* **Revue des limites, famille Chiffres ouverte** (environ 220 k tokens de contexte pour l'agent ; instance neuve en
  lecture seule : 297 k) : voisin des voisins codé sur choix de l'auteur (`9e6e623`, fichier de base suivi retiré sous un
  dossier ignoré, 252 tests verts). Envoi de `98ec179` sur autorisation (pas d'intégration continue). Relevé des 19
  points de la famille sur `9e6e623` (deux levés depuis : date du catalogue, `e289e11` ; isolement à l'audit,
  `46d5d6f`), prémisses vérifiées sur les données réelles, décisions et contrats touchés : détail dans
  `revue-limites.md`. Mesures : interface non ouverte depuis le 2026-10-07, MCP 30 appels en 30 jours. Test visuel :
  Chromium absent, trois bibliothèques manquent (palliatif vérifié par `--dry-run`). Choix de l'auteur, recommandations
  suivies, en un tour : lot 1 (9 points sans interface ni contrat) à la session suivante ; décision « sorties MCP des
  chiffres » en brouillon avant le lot 2 ; passation. Leçon : déroulé annoncé en quatre temps (relevé, choix, codage,
  clôture) ; tenus les deux premiers, les deux autres en passation. Ce qui l'a fait dévier : le contexte, déjà à 216 k
  après le relevé (estimé à 200 k), et une décision nécessaire entre les deux lots. La demande qui y aurait mené :
  « famille Chiffres : relevé et choix dans cette session, codage à la suivante ».

* **Revue des limites, voisins du lot 5** (environ 182 k tokens de contexte pour l'agent, sans instance neuve) : les
  trois voisins choisis par l'auteur, relus dans la transcription de la session précédente (le journal disait « les trois
  premiers, pas le quatrième », contraire à l'ordre de la liste ; corrigé dans `revue-limites.md`). Trois commits, chaque
  test rouge avant son correctif : `4825e1f` (`.devcontainer/` ignoré : écrit, ni ajouté ni commité, geste avec
  `check-ignore -v` ; `git add` d'un fichier suivi sous un dossier ignoré l'indexe mais sort en 1, d'où un ajout et une
  lecture des ignorés communs à la création), `9358298` (`service poser` donne la commande qui repointe une entrée MCP
  laissée, celle de `holarch service`, aussi pour une entrée non reconnue), `998f515` (`--reposer` reposé sur aucun
  compte : code 1, après le reste). 251 tests verts ; copie de service posée (`998f515`) ; audit réel : compte conforme,
  socle sans autre écart que les commits non poussés, 0 apparu, 0 résolu. Voisin vu, à soumettre : fichier de base suivi
  retiré à la main sous un dossier ignoré (palliatif trivial). Leçon : déroulé annoncé en quatre temps (phrase du
  journal, trois voisins, tests et pose, journal et envoi sur accord) ; tenus, la phrase corrigée avec le journal plutôt
  qu'en tête. Ce qui l'a fait dévier : le choix à relire dans une transcription, et le comportement de `git add` vu par le
  test, qui a élargi le premier voisin à une mise en commun. La demande qui y aurait mené : « coder `.devcontainer/`
  ignoré, la commande dans `service poser` et `--reposer` en code 1 », le journal nommant les choix plutôt que leur rang.

## 2026-10-13

* **Revue des limites, famille Gardes muettes close (lot 5)** (environ 175 k tokens de contexte pour l'agent ; instance
  neuve : 364 k, soit 73 k par point) : décision `geste-a-la-main` écrite en brouillon puis approuvée (`bcb4e32`, choix
  cliquable « Approuver telle quelle ») : un geste à la main sur ce que HOLARCH pose est laissé et dit, ne vaut que pour
  sa valeur, avec deux gestes (reposer, l'écrire dans l'arbre) ; exception d'une règle bloquante (identité reposée).
  Mesure avant : 0 réglage ni crochet retiré à la main, entrée MCP sur la copie de service, 0 note d'identité sur 10
  dépôts. Cinq commits (`d5edf5b` à `3a951ba`) : M2 (`--reposer`), M3, M5, `.claude/` ignoré, git antérieur à 2.6 (repli
  du crochet ; côté JS arrêté, la prémisse ne vaut que pour le shell). 250 tests verts ; copie de service posée
  (`3a951ba`) ; crochet de commit des cinq projets qui le portent réécrit ; audit réel : socle et compte conformes
  (0 écart apparu, 5 résolus). Détail et voisins à soumettre : `revue-limites.md`. Leçon : déroulé annoncé en quatre
  temps (approbation, instance neuve, relecture et pose, journal et envoi sur accord) ; tenus. Ce qui l'a fait dévier :
  le point 5 arrêté côté JS, sa prémisse (« les deux listes répondent 129 ») ne valant que pour le shell, et le coût de
  l'instance, plus du double par point (option nouvelle, documentation vérifiée). La demande qui y aurait mené : « lot 5
  selon la décision ; vérifier d'abord que la prémisse de chaque palliatif vaut partout où il s'applique ».

* **Revue des limites, famille Gardes muettes, lots 1 à 4, et bac à sable essayé** (environ 230 k tokens pour
  l'agent ; instances neuves en série : 323 k, 355 k, 344 k et 381 k, soit 29 k par point ; lecture de la conception
  prévue : 161 k) : envoi de `9dd104b` sur demande (pas d'intégration continue). `bubblewrap` et `socat` extraits sans
  `sudo` des paquets Ubuntu dans `~/.local/bin` (empreintes conformes à l'index apt ; `socat` derrière un script qui
  charge `libwrap`), choix de l'auteur hors de son poste ; à retirer après l'installation par apt. Essai unique du bac à
  sable (0,0033 $) : un `.env` interdit est refusé par le système à `cat`, `grep -r` et `python3` ; sa pose est rangée
  avec les palliatifs moyens (choix), environ 9 % des 15 927 commandes de 30 jours sortant des limites par défaut.
  Gardes muettes : 47 points en 47 commits (`7b58a62` à `7625bfd`), chaque test rouge sur son parent et ses mutants ;
  un point arrêté (récolte muette : contrat événement). 245 tests verts ; copie de service posée (`7625bfd`) ; crochet
  de commit des cinq projets qui le portent réécrit ; audit réel : socle et compte conformes. Choix de l'auteur,
  recommandations suivies, en quatre tours : C1, M6, rythme ; R2, retrait d'une unité modifiée, R5 (la marque remplace
  « sans état à tenir ») ; M2 par rôle, note M5 retirée, passation après le lot 4 ; direction des trois décisions
  contredites (M2, M3, M5), après lecture de la conception prévue : lot 5 (`revue-limites.md`). Leçon : déroulé
  annoncé en quatre temps (outils du bac à sable, essai, Gardes muettes en instances en série, pose et passation) ;
  tenus, sauf le troisième, arrêté au lot 4 de 5. Ce qui l'a fait dévier : quatorze voisins vus par les lots, et trois
  décisions approuvées que des correctifs de la revue contredisaient, vues après le code. La demande qui y aurait mené :
  « Gardes muettes en lots de dix ; relever d'abord les décisions approuvées que chaque correctif touche, pour trancher
  la direction avant de coder ; passation à la fin de la famille ».

* **Revue des limites, famille Sécurité close** (environ 160 k tokens pour l'agent ; instances neuves en série : 268 k
  et 319 k, soit 35 k par point) : points 9 à 14 (`dc17bdc` à `0d6d006`) et dix voisins (`cb67eaa` à `b4e9723`), un
  commit et un test chacun, rouge sur son parent et ses mutants (un mutant vert, dit dans la revue) ; détail dans
  `revue-limites.md`. 200 tests verts ; copie de service posée (`b4e9723`) ; crochet de commit des six projets réécrit
  (repli shell lancé comme le contrôle des secrets) ; audit réel : socle et compte conformes, après osv-scanner passé
  de 2.6.0 à 2.7.0 (binaire de la publication, empreinte SHA256 vérifiée, l'ancien gardé en `~/.local/bin/osv-scanner.2.6.0`).
  `bubblewrap` et `socat` : `sudo` demande un mot de passe, installation par l'auteur. Choix de l'auteur, recommandations suivies, en deux tours : exception `secrets` attendue
  d'un premier cas ; point 15 (échappement de l'interface : 309 interpolations refusées sur 483) rangé avec les
  palliatifs moyens ; contexte à préciser quand un illisible côtoie un lisible ; `modele-choisi-sur-classements`
  approuvée et écrite au compte, `ssh-windows-et-wsl` retirée (profil `e5654da`, propositions de la récolte du
  2026-10-12 restées non commitées, puis `a75c15b`). Q33 ouverte. Vérifié : `regles appliquer` du 2026-10-13 déjà
  fait (à blanc, rien à changer). Leçon : déroulé annoncé en cinq temps (9 à 15, six voisins, choix, pose, Gardes
  muettes ou passation) ; tenus les quatre premiers, le 5 en passation. Ce qui l'a fait dévier : le point 15, arrêté
  sur mesure ; quatre voisins de plus, vus par la première instance ; les propositions non commitées du profil, deux
  choix de plus. La demande qui y aurait mené : « Sécurité 9 à 15 et ses voisins, en deux instances en série ; les
  règles à approuver et les choix des instances soumis au fil ; passation à la fin de la famille ».

* **Revue des limites, famille Sécurité, points 1 à 8** (environ 210 k tokens pour l'agent, 350 k pour l'instance neuve,
  soit 44 k par point) : choix de l'auteur en un tour, recommandations suivies : familles Sécurité, Gardes muettes et
  Chiffres codées, une instance par famille en série ; Veille et outillage, et palliatifs moyens ou forts, plus tard.
  Envoi de `c90fbc6` et `638572f` sur autorisation (pas d'intégration continue). Huit commits, `74b352c` à `3d573dc`,
  chaque test rouge sur son parent et ses mutants (36) : récolte lancée d'un dossier vide à elle ; git de gitleaks et
  d'osv-scanner neutralisé ; outil réglé non exécutable refusé ; configuration gitleaks explicite (un `.gitleaks.toml`
  ou `gitleaks:allow` du dépôt ne tait plus rien, un `.gitleaksignore` rend le contrôle avant commit indisponible, donc
  le commit refusé ; 0 de ces fichiers dans les 13 dépôts du poste) ; mémoires de la récolte et inventaire Claude Code
  d'un dépôt lus sans lien ; jetons écartés du catalogue (URL de serveur réduite à son origine, mots à `=` ou à forte
  entropie des crochets ; 0 sur 278 mots du poste) ; erreur des crochets de passation gardée datée et dite par l'audit
  (repli commun avec la veille). 182 tests verts ; copie de service posée (`3d573dc`) ; `regles appliquer` en attente
  de l'accord de l'auteur. Gestes : analyse des secrets et protection à l'envoi déjà actives sur les quatre dépôts
  publics (rien à faire) ; jeton Fly borné : commandes vérifiées (`fly tokens create deploy -a swiper-relay -x 8760h`),
  non faites ; réseau privé : le téléphone n'y est plus vu depuis le 2026-10-07 et seul le serveur d'un projet privé
  pouvait encore lire l'interface : publication retirée (`tailscale serve reset`, choix de l'auteur, lancé sur sa
  demande). Essais sur pièces : le bac à sable applique les refus `Read(...)` aux commandes (documentation), il attend
  `bubblewrap` et `socat` (installation par l'auteur, `sudo`) ; règle plus fermée que son dépôt : 0 cas sur les six
  projets, `CLAUDE.local.md` seule voie sans approbation interactive, rien construit. Leçon : déroulé annoncé en cinq
  temps (relevé, choix, code par famille, pose et journal, passation après une ou deux familles) ; passation après une
  demi-famille. Ce qui l'a fait dévier : la lecture de reprise (journal et Avancement, environ 1 300 lignes) a porté le
  contexte près du seuil avant le code ; la question de l'auteur sur Tailscale, tranchée sur mesure. La demande qui y
  aurait mené : « Sécurité, points 1 à 15, en deux instances en série ; gestes et essais préparés pendant ce temps ;
  passation à la fin de la famille ».

## 2026-10-12

* **Session distante absente juste après l'allumage** : l'auteur l'a cherchée depuis le téléphone dans les deux minutes
  qui ont suivi l'allumage du poste (« Arrêter » la veille, donc démarrage rapide de Windows). La chaîne a tenu : session
  Windows ouverte à 18:33:32, tâche `WSL - demarrage holarch-socle` (déclencheur à l'ouverture de session) à 18:33:33,
  noyau WSL à 18:34:09, service distant à 18:34:35. Mais `holarch-reveil` a pris l'arrêt pour une veille de 71 944 s et
  relancé le service à 18:35:01, comme le 11 à 11:16 (2 démarrages sur 2). Corrigé avec un test qui le reproduit : le
  passage note l'identifiant de démarrage du noyau (`boot_id`), et un écart qui enjambe un démarrage ne relance rien.
  La durée de marche ne convenait pas : sous WSL, elle ne compte pas les veilles de Windows. 174 tests verts. Le gros du
  retard est ailleurs : `systemd-tmpfiles-setup` vide `/tmp` au démarrage (22,8 s ce soir après 21 `npm test`, 2 min 40 s
  le 11 après environ 106), et chaque `npm test` y laissait environ 6 800 fichiers. Sur le choix de l'auteur, les tests
  rangent leurs dossiers sous une racine par fichier de test, effacée à sa sortie, `TMPDIR` compris (`test/temporaire.js`,
  qui remplace quatre copies de `tmp()` et le dossier du test visuel) : `/tmp` reste à 14 138 fichiers avant et après
  `npm test`. Test visuel chargé jusqu'au navigateur, Chromium absent de l'hôte et de l'image du socle reconstruite le
  2026-10-10 (I32).

## 2026-10-11

* **Suite de la clôture de C : source npm, les cinq limites de tête de la revue** (environ 312 k tokens pour l'agent,
  aucune instance neuve) : décision `version-par-npm` approuvée (source `npm` du contrôle `outils-a-jour`, contrat
  config 0.9.0, `devcontainer` suivi au profil, `423f6a7`) ; audit réel : 0.89.0 lu au registre, compte conforme.
  Revue des limites : cinq choix de l'auteur, puis gitleaks par montage, la limite 5 et deux précisions (A : sans
  gitleaks, le crochet d'un conteneur laisse passer ; B : `stable` sans `approved` lue comme brouillon), recommandations
  suivies ; décision `garde-sans-passage-muet` (`8fa5b37`), contrat règle 0.5.0. Codé, un commit et un test chacun,
  chaque test rouge sur son parent ou ses mutants : projet isolé à l'audit (`46d5d6f`), refus sur contrôle bloquant
  indisponible (`f9d4bd0`), approbation exigée (`c35c209`, trois données d'essai approuvées), `derogable: false` sur
  les trois règles bloquantes (`4329c47`, profil `d21191f`), repli gitleaks du crochet avec le gitleaks de l'hôte monté
  en lecture et copié à la pose (`db527e2`). 173 tests verts ; copie de service posée (`db527e2`), crochets des six
  projets réécrits, conteneur du socle régénéré (`f339d3f`) ; essai réel du crochet dans un conteneur jetable de
  l'image du socle, sans réseau : changement propre passé, clé factice refusée. Audit réel : socle conforme.
  Rien poussé. Leçon : déroulé annoncé en quatre temps (npm, revue par lots, limites restées de C, pose et envoi) ;
  tenus 1 et 4 (sans l'envoi), le 2 limité aux cinq de tête mais codé, le 3 non commencé. Ce qui l'a fait dévier : des
  choix qui appelaient leur code (décision, cinq corrections) là où le déroulé ne prévoyait que les choix ; deux
  précisions hors des options, un tour de plus ; aucune entrée réelle ne reproduisait la limite 5 (test par panne
  injectée). La demande qui y aurait mené : « suite de C : source npm, puis les cinq limites de tête choisies et
  codées ; le reste de la revue par famille dans une session neuve ».

* **Livraison C close, palliatifs de ses limites, revue rétroactive des limites** (environ 200 k tokens pour l'agent ;
  instances neuves : 218 k, 363 k, 250 k et 299 k) : (c) à (e) sur quatre choix de l'auteur en un tour ; puis, à sa
  question sur des limites listées sans palliatif cherché, palliatifs de C (six commits, `ac2f937` à `fa5ac8c`), règle
  `limite-avec-palliatif` approuvée et écrite au compte, revue rétroactive (`revue-limites.md` : 101 ouvertes, 37
  levées depuis, 29 tranchées). 168 tests verts, chacun rouge sur son parent et ses mutants ; copie de service posée
  (`fa5ac8c`), audit réel : 0 apparu, 0 résolu. Envoi vers origin/main sur autorisation de l'auteur. Leçon de
  passation : déroulé annoncé en six temps ((c), (d), (e), pose, approbation de C, envoi), passation probable après le
  temps 2 ; tenu grâce aux instances neuves, avec deux temps ajoutés par l'auteur (palliatifs, revue). Ce qui l'a fait
  dévier : des limites dites sans palliatif cherché, relevées par l'auteur ; le rapport de la contre-épreuve à
  retrouver dans la transcription (`/tmp` perdu) ; un remplacement qui a effacé une ligne du profil (illisible une
  minute, vu à la relecture, aucune trace à l'audit) ; la source npm arrêtée par le contrat. La demande qui y aurait
  mené : « reprise de C : (c) à (e), chaque limite avec son palliatif cherché avant la clôture, et revue rétroactive
  des limites en parallèle ».

## 2026-10-10

* **Livraison C : garde étendue, mineurs de la contre-épreuve, défaut C04** (environ 25 k tokens pour l'agent, 325 k
  pour l'instance neuve) : sur « Lance », la suite confiée à une instance neuve, le contexte de l'agent étant au seuil.
  Garde contre les liens symboliques aux cinq autres écritures dans un dépôt (`786cd6e`), assertions des mineurs
  (`afd57ee`) ; l'instance s'est arrêtée sur C04, un défaut réel (script de la clé indexé par un commit refusé, jamais
  commité au rejeu), corrigé par l'agent (`bd765de`). 165 tests verts, chaque test rouge sur son parent et ses mutants ;
  copie de service posée, audit réel : 0 apparu, 0 résolu. Rien poussé. Leçon : déroulé annoncé (instance pour (a) et
  (b), relecture, pose, journal) tenu. Ce qui l'a fait dévier : le défaut de C04, que l'assertion demandée a révélé ;
  la partie « réglages » visait un fichier de projet que HOLARCH n'écrit pas (seul le compte en a), relevé par
  l'instance. La demande qui y aurait mené : « Lance », tel quel.

* **Livraison C : contre-épreuve lue, M-1 et M-2 (création) corrigés, et passation** (environ 150 k tokens) :
  variables du socle réservées dans les deux sections d'environnement (`a288b39`) ; garde commune contre l'écriture à
  travers un lien symbolique, au choix de l'auteur (recommandation suivie), posée aux étapes 2 et 5 de la création
  (`428b85d`). 164 tests verts, chaque test rouge sur son parent et ses mutants ; aucune couche ni aucun lien du poste
  touché ; copie de service posée, audit réel : 0 apparu, 0 résolu. Rien poussé. Leçon de passation : déroulé annoncé
  en cinq temps (M-1, M-2 et son choix, mineurs, `holarch rapport`, pose et journal), passation prévue vers le temps 4 ;
  tenue après le temps 2, M-2 coupé en deux commits. Ce qui l'a fait dévier : l'inventaire de M-2 a trouvé sept
  écritures dans un dépôt, quatre dites dans la question ; la lecture du rapport et du Reste à l'ouverture ; `holarch`
  hors du PATH de la session. La demande qui y aurait mené : « contre-épreuve de C : M-1, puis M-2 en garde commune
  pour la création seule, pose et passation ; les autres écritures et les mineurs ensuite ».

* **Livraison C de la tranche 12 : critère tenu, clé de déploiement remplacée** (environ 150 k tokens) : fichier du
  socle généré par `projet creer` et commité (`c19c9c8`), rien de personnel ; `devcontainer up` avec les étiquettes de
  VS Code, puis VS Code (lancé depuis la session, l'auteur absent) dans le même conteneur ; écart à la main vu à l'audit,
  rétabli par le rejeu. `git rm` et `projet creer` refusés par le mode auto, lancés sur autorisation de l'auteur.
  Garde-fou Wayland posé dans le VS Code de l'auteur. Défaut trouvé : le volume ssh n'avait pas de clé, l'étape `cle`
  disait « déjà là » ; clé neuve enregistrée en écriture et l'ancienne retirée, à la demande de l'auteur. Contre-épreuve
  (temps 7) lancée en instance neuve, rapport non rendu au seuil. Rien poussé. Leçon de passation : déroulé annoncé en
  six temps (mesure avant, génération, `devcontainer up`, geste VS Code de l'auteur, écart à la main, contre-épreuve en
  parallèle) ; tenus, sauf le rapport, au Reste. Ce qui l'a fait dévier : deux refus du mode auto (`git rm`, puis la
  création même à blanc), un aller-retour ; l'auteur absent, ses gestes faits par l'agent ; la clé absente du volume,
  vue au démarrage ; `code` hors du PATH réduit de la session et un `timeout` qui a coupé VS Code. La demande qui y
  aurait mené : « livraison C, temps 6, `git rm` et `projet creer` du socle autorisés, mes gestes faits par toi ;
  contre-épreuve en parallèle, puis passation ».

* **Livraison C de la tranche 12 : clé `conteneur`, génération, écart d'audit, et passation** (environ 260 k tokens) :
  deux choix de l'auteur en un tour, recommandations suivies (gh hors du profil ; l'audit ne compare que les fichiers
  générés). Module de génération, étape `conteneur` de `projet creer`, écart `conteneur-genere`, contrat de
  configuration 0.8.0, modèle recopié retiré (`843b961`) ; conteneur du socle dans la racine de son arbre (`073a166`) ;
  base au profil (`7a9e6db` du profil). 164 tests verts, 27 mutants tués sur 27 ; audit à blanc identique avant et
  après ; copie de service posée (`073a166`), audit réel : 0 apparu, 0 résolu. Rien poussé. Leçon de passation :
  déroulé annoncé en cinq temps (clé, étape, écart puis passation probable, critère, contre-épreuve) ; tenu jusqu'au
  temps 5, passation au point annoncé. Ce qui l'a fait dévier : le contexte, mesuré seulement après trois commits
  (environ 260 k, seuil 150 k) : l'alerte de passation est un crochet `UserPromptSubmit`, muet pendant une séance d'un
  seul tour ; un mutant mal écrit (saut de ligne dans le remplacement), un autre resté vert qui a fait tester les formes
  invalides ; trois trous de test vus avant d'éprouver (montage en chaîne, projet non déclaré, commit refusé). La
  demande qui y aurait mené : « livraison C, temps 3 à 5 avec les choix de gh et de la portée de l'audit en un tour,
  pose, puis passation avant le critère ».

* **Livraison C de la tranche 12 : Q23, conteneur du socle réparé, choix de la génération, et passation** (environ
  165 k tokens) : outil `devcontainer` installé (0.89.0, accord de l'auteur) ; Q23 résolue sur un dossier jetable
  (`1cbcaa1`) : un conteneur créé par `devcontainer up` avec les deux étiquettes de VS Code redémarre hors de VS Code et
  VS Code le reprend, sans elles un second conteneur ; cause de I32, le montage Wayland que VS Code ajoute au conteneur
  qu'il crée. Volume ssh du socle monté chez `node` (`c8111b7`), audit : 0 apparu. Trois choix de l'auteur en un tour,
  recommandations suivies : propre du socle dans son projet, `remoteUser` obligatoire, fichier généré commenté sur les
  parts du socle. Aucun code écrit pour C ; rien posé, rien poussé. Leçon de passation : déroulé annoncé en sept temps
  (Q23, réparation, clé `conteneur`, génération, audit, critère, contre-épreuve), passation prévue entre 3 et 4 ; tenue
  au même point, choix du temps 3 faits. Ce qui l'a fait dévier : la lecture de l'avancement, longue, à l'ouverture ;
  une promesse faite dans un choix (`devcontainer` aux outils suivis) que le contrôle ne peut pas tenir (aucune version
  sur GitHub), laissée au Reste ; `grep` du shell cassé par une mise à jour de l'extension en cours de session. La
  demande qui y aurait mené : « livraison C, temps 1 et 2 (Q23 sur un dossier jetable, réparation du conteneur du
  socle) et choix de forme de la génération, puis passation avant le code ».

* **Contre-épreuve de `profil-designe` close : mineur (5) et tri des commits racines** (environ 150 k tokens) : les
  six mutants verts, reconstruits d'après le rapport et le code (scripts perdus), tués chacun par une assertion directe
  (`66c785b`) : profil en bundle OKF (M1), un seul contexte au compte (M2), type propre au profil quand son `id`
  d'arbre est repris (M5), aucun écart sans arbre lu (M6), intrus lu après le profil (M10), dépôt du profil comme
  projet (M20, tué jusque-là de biais par le test (4)). `racine()` compare les dates des commits racines en nombres, à
  dates égales la plus petite empreinte, au choix de l'auteur (`ef362da`) ; mesuré avant : 11 dépôts sur le poste, une
  seule racine chacun, aucun identifiant changé ; le banc du majeur (5) lit l'identifiant par `racine()` au lieu d'en
  recopier le tri. Chaque assertion rouge sur son mutant, le test du tri rouge sur son parent ; 162 tests verts. Copie
  de service posée (`ef362da`), audit réel : 0 apparu, 0 résolu. Rien poussé. Leçon de clôture : déroulé annoncé en
  quatre temps (relire le rapport, une assertion par mutant éprouvée, suite, pose et journal, choix du tri) ; tous
  tenus. Ce qui l'a fait dévier : le rapport ne donnait que l'effet des mutants, reconstruits depuis le code et le
  texte de la décision (M6) ; le départage à dates égales, laissé vert par son mutant (git listait déjà les racines
  dans l'ordre des empreintes), prouvé par un banc inversé ; la question du tri, posée deux fois de plus (un clic
  manqué, puis une formulation trop technique, reprise en mots simples). La demande qui y aurait mené : « mineur (5)
  de la contre-épreuve de `profil-designe`, mutants reconstruits du code, puis le tri de `racine()` à mon choix, pose
  et journal ».

* **Contre-épreuve de `profil-designe` : majeurs 4 et 5, mineurs 1 à 3, et passation** (environ 235 k tokens) :
  conteneurs du dépôt du profil audités au compte par `montage-sensible` seul, sans exception, et deux faits distincts
  au compte pour qu'un écart de ce dépôt et une exception périmée ne se résolvent pas l'un par l'autre (`074b20e`) ;
  projet déclaré, vu sur ce site et absent du catalogue, écart du compte qui dit le nouvel identifiant (`dae57a9`) ;
  contexte illisible compté dans le seul dépôt du profil (`14b9b22`) ; profil désigné par son chemin réel (`bea9937`) ;
  chaîne d'un déclarant qui n'atteint pas la racine du profil, règle incomplète (`2dab815`). Un test chacun, rouge sur
  son parent et sur 15 mutants ; 161 tests verts ; poste mesuré à blanc avant chaque commit : seul changement, le
  compte lance `montage-sensible` sur le dépôt du profil (aucun conteneur, aucun écart). Copie de service posée
  (`2dab815`), audit réel : 0 apparu, 0 résolu. Rien poussé. Leçon de clôture : déroulé annoncé en quatre temps ((4),
  (5), mineurs 1, 2, 3 et 5 si le contexte le permet, mesure, pose et journal) ; tenus, sauf le mineur (5), au Reste
  comme annoncé. Ce qui l'a fait dévier : le contexte, mesuré seulement après cinq commits (232 k, seuil 150 k) ; deux
  défauts du banc de (5) (deux commits racines identiques ; un tri des horodatages en texte, que `racine()` de
  l'inventaire partage, au Reste) ; deux branches nouvelles laissées vertes par un mutant, prouvées après coup
  (mineurs 1 et 2) ; un banc de la veille dont le contexte ne remontait à rien, lié à sa racine (mineur 3). La demande
  qui y aurait mené : « majeurs 4 et 5 et mineurs 1 à 3 de la contre-épreuve de `profil-designe`, pose et passation ;
  mineur 5 dans la session suivante ».

* **Contre-épreuve de `profil-designe` : majeurs 2, 1 et 3, et passation** (environ 230 k tokens) : décision
  `fusion-et-profil-audite` sur quatre choix de l'auteur, en un seul tour (`0b156df`) ; fusion qui garde un objet ou
  une liste, contrat de configuration 0.7.0 (`6ac2679`) ; identifiants normalisés à l'inventaire, règle en double et
  fiche en double dites (`84aa0ec`) ; forme des champs lue à l'inventaire, règle incomplète au lieu d'une garde en échec
  et d'un audit arrêté (`5fdd774`). Un test chacun, rouge sur son parent et sur 15 mutants ; 156 tests verts ; poste
  mesuré avant chaque commit, rien n'y change. Copie de service posée (`5fdd774`), audit réel : 0 apparu, 0 résolu.
  Rien poussé. Leçon de clôture : déroulé annoncé en quatre temps (relire les constats, choix en un tour, corrections
  2, 1, 3, 4, 5, pose et journal), passation annoncée après deux ou trois corrections ; tenus, (4) et (5) au Reste. Ce
  qui l'a fait dévier : deux assertions du test (3) corrigées (un écart voisin, `crochet-pose` ; l'écart d'un contexte
  illisible tombe au compte, pas au projet) ; un mutant mal écrit (saut de ligne dans le remplacement), relancé ; une
  part de la proposition (3) non faite, faute d'un cas à reproduire. La demande qui y aurait mené : « majeurs 2, 1 et 3
  de la contre-épreuve de `profil-designe`, avec les choix de 2, 4, 5 et du mineur 6 en un tour, puis pose et
  passation ; 4 et 5 dans la session suivante ».

* **Décision `profil-designe`, pas 4 à 7, pose et contre-épreuve** (environ 270 k tokens) : dépôt du profil monté en
  écriture, écart de `montage-sensible`, avec le dossier de travail monté par défaut (`e9278a2`) ; exceptions de
  `donnees_personnelles` hors du dépôt contrôlé, termes partout, exceptions écartées dites (`4c85d68`, et `9ba93e7` du
  profil, `6ca5ac6` d'okf-bundle-template) ; contrats de configuration 0.6.0 et de nœud 0.4.0, C en 0.7.0 (`ff8a6f2`).
  Chaque test rouge sur son parent et sur 16 mutants ; 153 tests verts. Clé `profil` posée au poste avec l'accord de
  l'auteur ; audit à blanc identique avant et après, audit réel sans écart nouveau ; copie de service posée (`ff8a6f2`).
  Contre-épreuve par une instance neuve, en fond : décision tenue sur ses points, 19 mutants tués sur 25, cinq majeurs
  (collision d'identifiants par `slug`, termes effacés par une valeur nulle du projet, et trois antérieurs : champ brut
  qui fait échouer la règle effective, dépôt du profil hors audit, identifiant de projet changé par un commit racine) et
  six mineurs, au Reste. Rien poussé (socle, profil, okf-bundle-template). Leçon de
  clôture : déroulé annoncé en quatre pas (montage, exceptions, textes, geste puis audit, pose et contre-épreuve) ;
  tous tenus. Ce qui l'a fait dévier : trois vérifications non prévues, chacune avant d'agir (le montage implicite du
  dossier de travail, lu dans le code du CLI ; okf-hub public, que l'exception déplacée au contexte couvre pour six
  projets ; le site `hote`, que la clé de `config.yaml` toucherait) ; une exception lue deux fois, une par champ, qui a
  fait lire la fonction commune avec plusieurs champs ; le seuil de passation franchi avant le retour de la
  contre-épreuve. La demande qui y aurait mené : « pas 4 à 7 de `profil-designe`, pose comprise, puis contre-épreuve en
  fond et passation ; corrections dans la session suivante ».

* **Décision `profil-designe`, pas 1 à 3, et passation** (environ 285 k tokens) : clé `profil` du site et sa lecture
  unique (`7caa89c`), déclarants du seul profil et écarts du compte (`c9a623b`), identifiants en double jamais résolus
  (`134418e`) ; un test chacun, rouge sur son parent et sur 20 mutants en tout (un 21e, resté vert, a fait ajouter une
  assertion : le compte ne passait pas par la chaîne du contexte) ; 151 tests verts. Mesuré à blanc sur le poste, profil
  désigné : un seul déclarant, rien de non lu, aucun doublon. Rien posé (sans la clé du pas 7, le poste perdrait son
  profil), rien poussé. Leçon de clôture : déroulé annoncé en sept pas (clé, déclarants, doublons, montage, exceptions,
  textes, geste) ; tenus les trois premiers, passation sur un pas fini comme annoncé. Ce qui l'a fait dévier : le seuil
  de passation, franchi tôt (lectures de modules entiers, dont `regles.js` et `audit.js`, et 18 tests à adapter au
  profil désigné, prévus nulle part) ; un test de la contre-épreuve précédente bâti sur le défaut même que corrigeait le
  pas 2. La demande qui y aurait mené : « pas 1 à 3 de `profil-designe`, puis passation ; 4 à 7 dans la session
  suivante ». Aucun avis de passation : il ne part qu'à l'invite, et la session tenait en un tour (idée I37).

* **Décision `profil-designe` (constats (a) et (c) de la contre-épreuve), et passation** (environ 210 k tokens) :
  rapport relu dans la transcription, poste mesuré (un seul déclarant, aucun `id` en double, aucun montage du profil,
  trois exceptions de `donnees_personnelles`, toutes dans un dépôt), décision proposée en brouillon (un nom privé
  refusé par la garde au premier commit, retiré), puis approuvée par l'auteur point par point, dix points sur
  récapitulatif et choix cliquables, recommandations suivies ; Q32 ouverte. Code détaillé au Reste, en sept pas.
  Leçon de clôture : déroulé annoncé en cinq temps (lire et mesurer, brouillon, choix et
  approbation, code, mineurs et pose) ; tenus les trois premiers, le code renvoyé à la session suivante comme annoncé.
  Ce qui l'a fait dévier : la lecture du rapport (dans un message du sous-agent de la transcription parente, pas dans
  sa propre transcription : quatre essais) ; le déroulé annoncé après la lecture plutôt qu'à l'ouverture ;
  l'approbation demandée point par point (trois tours de choix au lieu d'un). La demande qui y aurait mené : « décision
  de (a) et (c), chaque point détaillé pour une approbation unitaire, puis passation ». Automatisation proposée sur la
  première de ces déviations (deux sessions de suite sur deux) et acceptée : `holarch rapport <sous-agent>`, en lecture
  seule (le rapport d'un sous-agent de fond est l'argument de l'outil `SubagentHandback`, pas un texte ; une session
  reprise garde une copie de ses sous-agents, 16 identifiants sur 461 en double : la plus récente se lit) ; 1 test
  (148 verts), rouge sur son parent et sur trois mutants ; essayée sur le vrai rapport. Copie de service posée
  (`ba0a61c`) ; socle poussé à la demande de l'auteur (`6aded69..ba0a61c`, aucune intégration continue).

* **Contre-épreuve de `exceptions-hors-du-depot` : (b), (d) et quatre mineurs, et passation** (environ 215 k tokens) :
  (d) le filtre « hors du dépôt » éprouvé par le contrôle ; (b) une exception n'est plus dite périmée quand son contrôle
  ne l'a pas lue dans un projet qu'elle couvre (dépôt absent de ce site, contrôle en échec, chaîne détournée) ; mineurs
  1 (un écart non jugé ne retient que lui-même), 2 (exceptions écartées dites à l'audit, avec leur raison), 5 (branche
  `crochets` éprouvée), 6 (un seul test « dedans », qui prenait un dossier `..x` pour l'extérieur, une seule désignation
  d'un nœud). Six commits, chacun avec son test, 146 tests verts ; chaque test rouge sur son parent, ou sur un mutant
  quand le parent ne se charge pas ; chaque branche nouvelle tuée par un mutant. Rien posé, rien poussé. Leçon de
  clôture : déroulé annoncé en six temps ((d), (b), mineurs des exceptions, décision brouillon de (a) et (c), mineurs du
  premier lot, contre-épreuve et journal) ; tenus les trois premiers et le journal. Ce qui l'a fait dévier : le seuil de
  passation, franchi après les mineurs ; le détail des constats, absent du Reste, relu dans la transcription du
  rapport ; deux mineurs plus larges que leur énoncé (lecture commune qui rend les exceptions écartées, désignation à
  huit endroits). La demande qui y aurait mené : « (b), (d) et les mineurs des exceptions, puis passation ; décision de
  (a) et (c) dans la session suivante ». Le Reste pointe désormais le rapport. Automatisation proposée et acceptée :
  `npm run eprouver` (test contre son parent ou un mutant), 1 test, 147 verts. Copie de service posée à la demande de
  l'auteur (`5d1971a`, interface et gardien relancés) ; l'envoi, qu'il avait demandé aussi, refusé à l'agent par le
  classifieur du mode `auto`, puis fait en mode manuel sur approbation de l'auteur (`54fa3ed`, aucune intégration
  continue).

* **Application de `exceptions-hors-du-depot`, contre-épreuve, et passation** (241 k tokens) : lecture commune des
  exceptions, `montage_sensible` au profil et au contexte hors du dépôt contrôlé, exceptions dites et périmées, un
  défaut trouvé à l'usage (un projet lu en partie taisait tout signal de périmée) ; profil (`conteneur-isole` non
  dérogeable, exception du socle au contexte personnel) ; contrat de configuration 0.5.0, C en 0.6.0, limites de B ;
  un commit et un test chacun, 143 tests verts, chaque test rouge sur son parent. Contre-épreuve (instance neuve,
  `xhigh`) : (1) à (9) et la décision tenus, quatre majeurs nouveaux, dont une régression (clé de réglage
  `constructor` : garde en panne, commit non contrôlé) corrigée aussitôt ; les trois autres et les mineurs au Reste.
  Test « un commit fautif est refusé » : 0 rouge sur 25 suites. Pose après les corrections (choix de l'auteur) ; socle
  et profil poussés à sa demande (`4c5d1b0`, `bfc352f`, aucune intégration continue). Leçon de clôture : déroulé
  annoncé en cinq temps (code, profil, textes, tests et contre-épreuve, pose et journal) ; tenus sauf la pose. Ce qui
  l'a fait dévier : un défaut vu en lisant le poste (un commit de plus), une régression trouvée par la contre-épreuve,
  puis le seuil de passation franchi avec trois majeurs ouverts, qui rendent la pose à l'auteur ; la boucle du test
  intermittent, ajoutée en route. La demande qui y aurait mené : « appliquer la décision et la contre-épreuve, puis
  passation ; corrections et pose dans la session suivante ».

* **Corrections de la contre-épreuve de B, et passation** (237 k tokens) : majeur (1) corrigé, un seul parcours des
  transcriptions pour l'import, la veille et la récolte (`src/transcription.js`) : 581 transcriptions avant, 768 après,
  dont les 187 agents de workflow, aucun journal de workflow, rien de perdu ; il corrige aussi le (5). Mineurs (2)
  systemd injoignable dit en erreur (absent reconnu à `/run/systemd/system`, comme `sd_booted`, vérifié dans son
  manuel), (3) systemd lu avant l'unité, (4) gardien dit « en relance » pendant le trou d'une pose (journal inchangé),
  (7) refus sans profil unique éprouvé aussi pour les projets, (8) mentions de C alignées sur la 0.5.0 approuvée (sans
  test : du texte), (9) heure locale d'une seule façon (quatre endroits, pas trois). Un commit chacun, chaque test
  échoue sur son parent sauf (7), qui garde un comportement déjà là ; 141 tests verts. Décision
  `exceptions-hors-du-depot` pour le (6), avec les limites de B des (2), (4) et (7) (texte stable), approuvée sur
  récapitulatif et choix cliquables (contrat de configuration 0.5.0, C passe à la 0.6.0) ; son code reste à écrire. Rien posé ; poussé à la demande de l'auteur (`40e868c`, aucune intégration continue sur ce dépôt). Un échec isolé du test « un commit fautif est refusé » sur
  une suite entière, non reproduit en huit passages, cause inconnue (au Reste). Leçon de clôture : déroulé annoncé en
  cinq temps (majeur, mineurs, brouillon du (6), contre-épreuve, tests et journal) ; tenus les trois premiers et le
  dernier. Ce qui l'a fait dévier : le seuil de passation franchi après les huit corrections, qui renvoie la
  contre-épreuve ; trois textes à corriger dans une décision stable, portés par le brouillon plutôt que changés en
  silence. La demande qui y aurait mené : « corrections de B et brouillon du (6), puis passation ; approbation, code du
  (6) et contre-épreuve dans la session suivante ».

* **Passation** (161 k tokens) : critère de B, contre-épreuve et ses choix, critères d'une proposition, I36. Leçon de
  clôture : le déroulé annoncé (six points du critère) a été tenu ; la contre-épreuve suivait, prévue au Reste. Ce qui
  a fait dévier : une proposition faite sans mesure (`holarch` dans le `PATH`), qui a ouvert trois sujets (critères,
  règle amendée, bilan) et mené au seuil de passation ; le changement d'avis sur (6), venu de la question de l'auteur.
  La demande qui y aurait mené : « critère de B et contre-épreuve, puis passation » ; « une proposition se mesure
  avant d'être faite » est désormais dans `proposer-automatisations`. Suite : session neuve (Opus 5.5 `xhigh`),
  corrections de la contre-épreuve de B, majeur d'abord, décision (6) en brouillon à approuver avant son code.

* **Critères d'une proposition** : proposition retirée à la mesure (`holarch` dans le `PATH` : 5 échecs en 30 jours,
  aucun propre aux sessions distantes, et dans le socle le même nom lancerait l'ancien code). Sur la question de
  l'auteur, critères dits (fréquence mesurée, coût, bénéficiaires, effets de bord, existant, coût de tenue, signe de
  réussite) ; bilan des mécanismes en place retenu (I36), après les corrections de B ; `proposer-automatisations`
  amendée (la proposition dit sa fréquence mesurée, son coût, ses effets de bord et son signe de réussite), approuvée
  sur récapitulatif et choix cliquables, écrite au compte (`regles appliquer`). Fenêtre du bilan : depuis la pose de
  chaque mécanisme, jugé sur ses occasions d'agir (le socle a 7 jours ; « 30 jours » ne voulait rien dire), parce que
  l'auteur veut un HOLARCH réactif quand il se lance à fond sur un projet.

* **Contre-épreuve des corrections de B** (`ab3ee9e` à `520a1df`, instance neuve en lecture seule) : sept corrections
  tenues, quatre avec réserve ; un majeur antérieur, vérifié (l'import ne lit pas les sous-agents de workflow :
  187 transcriptions hors du journal) et huit mineurs, au Reste. Corrections dans une session neuve (choix de
  l'auteur) ; l'exception de `montage_sensible` : fermer la voie, par une courte décision (choix de l'auteur).

* **Critère de B tenu, livraison close** : dans une session distante (Opus 5.5 `xhigh`), délai de veille baissé à
  10 min de 09:28 à 09:44 ; le poste, sans saisie depuis 31,7 min, est resté éveillé sous la demande (`power.held`,
  aucune veille vue par le réveil) ; délai remis à 300 min et relu ; demande relâchée 30,2 min après le dernier tour
  (`power.released`). Leçon de clôture : déroulé annoncé en six points (état, délai baissé, réveil, temps 2 et délai
  remis, temps 3, consignation), tenu. Ce qui l'a fait dévier : une mesure ajoutée en route, le temps sans saisie de
  Windows, pour montrer que le poste se serait endormi sans la demande ; `holarch` absent du `PATH` de la session
  (lancé par `node bin/holarch.js`). La demande qui y aurait mené : « On continue », le Reste portait le protocole.

## 2026-10-09

* **Approbation, pose et premier temps du critère de B** : décision `veille-et-conteneur-precisions`, règle
  `veille-retardee` et contrat événement 0.10.0 approuvés (choix cliquables) ; copie de service posée (`520a1df`),
  crochets de veille au compte, gardien actif ; une session déjà ouverte reprend les crochets à chaud, elle est notée et
  la demande tenue. Temps 2 et 3 du critère (veille raccourcie à 10 min) à la session suivante. Tout poussé à la demande
  de l'auteur (socle, profil, trois dépôts du poste). Leçon de clôture : déroulé annoncé en neuf points (six mineurs,
  deux choix, textes, tests et journal, approbation puis pose et essai) ; tenus jusqu'à la pose, le critère arrêté au
  temps 1. Ce qui l'a fait dévier : le seuil de passation franchi au début de l'essai (244 k), un essai qui demande
  50 min de réveils programmés, et la 0.4.0 du contrat de configuration déjà promise à C (trouvée en appliquant
  l'amendement). Deux faux pas sans suite : un `*/` dans un commentaire, l'index non reconstruit après un inventaire.
  La demande qui y aurait mené : « mineurs, choix, textes, approbation et pose ; le critère de B dans une session neuve,
  qui programme ses réveils ».

* **Mineurs de la contre-épreuve et choix de l'auteur** : les six mineurs (gardien non posé sans systemd utilisateur,
  essayé dans un conteneur de l'image du socle ; sous-agents de workflow lus ; erreur gardée sur une note non faite ;
  heure locale éprouvée à UTC+14 ; en-tête du contrat événement en 0.9.0 ; textes sur une seule mesure datée) et les
  deux choix (exception `acces-distant` du socle jusqu'à D par `montage_sensible.exceptions`, contrat de configuration
  0.4.0 ; `regles appliquer` refuse un compte sans profil unique), un commit et un test chacun, 136 tests verts. Rien
  posé, rien poussé ; approbation du tout soumise à l'auteur.

* **Mineurs de B corrigés, textes proposés, contre-épreuve** : les mineurs 2 à 9 de B, un commit et un test chacun
  (gardien qui suit la seule règle, question masquée par un sous-agent, activité datée par les entrées datées, une
  seule lecture de l'état du gardien, règle indéterminée sans profil unique, erreur du gardien dite, point d'entrée
  léger des crochets avec repli shell, effacement par renommage) ; deux défauts trouvés en écrivant les textes
  (`data.origine` du conteneur écrasé sur les refus, renommé `data.environnement` ; en-tête de
  `environnement-d-execution` illisible depuis son approbation) ; 134 tests verts. Décision
  `veille-et-conteneur-precisions` en brouillon, contrat événement 0.10.0 dit en attente. Contre-épreuve neuve : aucun
  majeur, six mineurs au Reste, dont une régression de la correction du gardien sur un site sans systemd utilisateur.
  Rien posé, rien poussé. Leçon de clôture : déroulé annoncé en quatre temps (mineurs, textes, contre-épreuve, arrêt sur
  les choix de l'auteur), tenu. Ce qui l'a fait dévier : les deux défauts trouvés en relisant le contrat, et le seuil de
  passation franchi au retour de la contre-épreuve (333 k), qui renvoie ses six mineurs à la session suivante. La
  demande qui y aurait mené : « mineurs 2 à 9, textes, contre-épreuve, puis passation ; ses constats dans la session
  suivante, et vérifie chaque correction sur un site sans systemd ».

* **Corrections de la contre-épreuve du conteneur** : les 7 majeurs et 13 mineurs du conteneur corrigés, un commit
  et un test chacun (126 tests verts), plus le premier mineur de B ; quatre choix de l'auteur (retirer le
  `--privileged`, gardien qui suit la seule règle, conteneurs construits inspectés, déploiement par la CI et toute
  variable de l'hôte passée au conteneur tenue pour un écart). Commits locaux dans le socle et quatre dépôts, rien posé,
  rien poussé. Restent les mineurs 2 à 9 de B, les textes et la contre-épreuve, méthode écrite au Reste de l'étape.
  Leçon de clôture : déroulé annoncé en huit temps (choix, contrôle, import, voies vers l'hôte, B, textes,
  contre-épreuve, arrêt) ; réalisés les quatre premiers et le début de B. Ce qui a fait dévier : 34 corrections, un
  commit et un test chacun, ne tiennent pas dans une session : l'avis de passation n'est venu qu'avec un message de
  l'auteur, à 374 k tokens ; les jetons ont demandé deux tours (ma première recommandation, au nom de la variable,
  n'était pas la meilleure ; la mesure des huit configurations l'a montré) ; un test lancé sur l'ancien code est resté
  bloqué par sa demande témoin, et un `pkill -f` a visé son propre shell. La demande qui y aurait mené : « corrige le
  conteneur, majeurs et mineurs, puis passation ; B et les textes dans la session suivante ».

* **Contre-épreuve de la faille et de B** : 7 majeurs, 27 mineurs, au Reste de l'étape. La faille reste ouverte sur
  le poste (trois conteneurs arrêtés montent encore `~/.claude` en écriture ; un conteneur corrigé est `--privileged`)
  et le contrôle se contourne (casse, `-v` collé, `workspaceFolder` libre). Rien n'est posé : corrections d'abord.

* **Règles approuvées** : `veille-retardee` (passée en `verified` : contrôlée à l'audit seulement), `conteneur-isole`
  et `approbation-recapitulee` (consigne de l'auteur : pour chaque règle à approuver, un récapitulatif compréhensible et
  la recommandation en choix cliquables), sur récapitulatif et choix cliquables. Pose après la contre-épreuve.

* **Corrections de B et essai Q29** : les 17 constats de la contre-épreuve de B corrigés, plus le gardien qui suit la
  règle (un commit et un test chacun, 114 tests verts) ; contre-épreuve de ces corrections et de la faille lancée sur
  une instance neuve. Q29 : la ligne d'état ne tourne qu'au terminal (ni Remote Control ni VS Code) ; I34 cherche une
  autre source. Rien posé, rien poussé. Leçon de clôture : déroulé annoncé (faille, B, Q29) tenu dans l'ordre. Ce qui
  l'a fait dévier : la mesure des sessions en conteneur (68 %), qui a changé le correctif de la faille et demandé un
  choix de l'auteur ; les quatre conteneurs corrigés d'un coup sur son choix plutôt qu'un par un ; une seconde session
  d'essai pour Q29, la session en cours ne relisant pas le réglage. La demande qui y aurait mené : « faille, B, Q29 ;
  mesure d'abord ce que le montage de `~/.claude` apporte aujourd'hui » et le quota restant au départ.

* **Faille du conteneur : fichiers corrigés** (la contre-épreuve la trouve encore ouverte sur le poste, voir plus haut) : contrôle `montage-sensible` et règle `conteneur-isole` (brouillon). Mesure en
  route : 209 sessions sur 305 en 30 jours tournent en conteneur, vues par HOLARCH grâce au montage du `~/.claude` de
  l'hôte ; choix de l'auteur, la solution la plus propre : volume propre, et de l'hôte seulement les transcriptions du
  projet et les règles du compte en lecture. Modèle, conteneur du socle et quatre conteneurs du poste corrigés
  (commits locaux, rien poussé). Choix pour B : couvre l'hôte ; contrat événement déclaré par
  `environnement-d-execution` ; gardien qui suit la règle.

* **Relecture du fil des commits** : reprise à 19 h 22 (message différé), les trois instances repartent de leur
  transcription, sans relire à l'aveugle (164 k, 220 k et 213 k tokens). 197 objectifs relevés ; aucun n'a quitté le
  texte ; 6 changés de sens sans décision, 4 incertains, détail et propositions au Reste de l'étape, à présenter à
  l'auteur un par un. Plusieurs se tranchent dans `modules-et-palliatifs` avant son approbation.
  Leçon de clôture : déroulé annoncé (envoi, relecture, faille du conteneur, corrections de B ; choix de l'effort et de la
  copie de service) ; réalisés : l'envoi et la relecture ; la faille et B passent à la session suivante, en `xhigh`. Ce
  qui a fait dévier : la session ouverte en `max` (plan en `xhigh`), le quota à 93 % avec trois sous-agents lancés
  (arrêtés, reprise 42 min plus tard sans perte), le seuil de passation franchi au retour du quota ; I34 ajoutée à la
  demande. La demande qui y aurait mené : ouvrir en « extra » et dire le quota restant au départ, ce qui fixe le
  nombre de sous-agents.

* **Reprise : envoi, relecture du fil des commits suspendue par le quota, garde de quota** : les 6 commits poussés
  sur `origin/main` (104 tests verts ; pas d'intégration continue à lire). Relecture du fil des commits (point 6 de
  `idees-fondatrices`) lancée sur trois instances neuves en lecture seule, une par famille (sommet, architecture,
  contrats et étapes), puis arrêtée à l'alerte de l'auteur (quota à 93 %) : listes à l'aveugle faites pour le sommet et
  l'architecture, la troisième à peine commencée ; reprise programmée à 19 h 22 (message différé, demande de l'auteur).
  Session ouverte en `max`, passée en `xhigh` par l'auteur pour la suite annoncée : faille du conteneur (le montage du
  `~/.claude` de l'hôte en écriture est aussi dans cinq conteneurs de projets du poste, dont celui du socle, où
  `HOLARCH_HOME` est dedans), puis corrections de B. Copie de service non posée : `service poser` poserait le gardien
  `holarch-veille` (le réveil est en place) alors que sa pose attend l'auteur ; correction proposée, sans réponse : le
  gardien suit la règle, comme les crochets. Idée I34 (garde de quota), retenue par l'auteur, et Q29 : la ligne d'état
  reçoit le quota (binaire 2.1.295), les crochets non ; essai de la source après la reprise.

* **Idées fondatrices au sommet de l'arbre** : deux intentions de l'auteur manquaient au manifeste et aux besoins (ne
  rien recréer d'un projet à l'autre, un outillage emporté partout) ; l'agent s'appuyant sur les fondations, le manque
  cadrait ses avis sans se voir (constat de l'auteur). Décision `idees-fondatrices` en brouillon : texte proposé pour le
  manifeste et les besoins B6 et B7, et une revue des fondations à l'aveugle pour trouver ce genre de manque ; seuils en
  Q28. Ajouté (point 6, choix de l'auteur) : relire le fil des commits du socle, objectif par objectif, pour trouver ce
  qu'une réorientation a fait disparaître sans décision ; à lancer à la reprise, sur un contexte neuf.
* **Avis sur les fonctionnalités et la conception, palliatifs** : trois relectures en lecture seule (code,
  fonctionnalités, trajectoire) et les mesures du site ; un palliatif par faiblesse, toutes les fonctionnalités gardées,
  chacune dans le cœur, un module optionnel ou le profil : décision `modules-et-palliatifs`, en brouillon. Choix de
  l'auteur : modules dans le dépôt du socle ; projet témoin : le projet privé le plus coûteux ; ordre : faille du
  conteneur, garde des approbations et schémas, témoin, modules. À traiter d'abord :
  `modeles/projet/devcontainer.json:16` monte `~/.claude` de l'hôte en écriture.
* **Tranche 12, livraison B : mécanisme et adaptateur livrés** (Opus 5.5 `xhigh`, vérifié au début de la session) :
  la veille de Windows se retarde par sa propre API (`PowerSetRequest`, tenue par le PowerShell de Windows depuis un
  service de WSL), sans rien installer ; la demande tombe avec son lanceur, même tué net. Crochets `holarch veille
  noter`, gardien `holarch-veille`, `power.*` au journal (contrat événement 0.10.0, à approuver), contrôle
  `veille-retardee`, règle du même nom en brouillon au profil ; 104 tests verts ; essai réel dans un accueil
  temporaire (demande tenue puis relâchée moins de 5 s après la fin de la session). Rien de posé au compte ni en
  service : règle, contrat et pose attendent l'auteur. Contre-épreuve par une instance neuve en `xhigh` : 4 majeurs
  (« travaille » sans borne, travail de fond après `Stop`, gardien non relancé par `service poser`, notes de
  conteneur avant D) et 13 mineurs, au Reste de l'étape, à corriger à la session suivante.
  Leçon de clôture : déroulé annoncé en sept temps (état des lieux, conception, règle, adaptateur et tests,
  contre-épreuve, pose, critère) ; réalisé jusqu'à la contre-épreuve, la pose et le critère attendent l'accord de
  l'auteur, comme annoncé. Ce qui a fait dévier : la documentation des crochets (pas de `Stop` après une
  interruption, crochets en arrière-plan tués en `-p`) a ajouté la lecture de la fin des transcriptions et des
  crochets synchrones ; une attente de test fausse (chemin de `node`) ; le point du gardien séparé de celui du réveil
  dans `service poser` ; la contre-épreuve, qui a trouvé deux cas où le poste dormirait ou veillerait à tort, reporte les corrections à la session suivante (contexte au-delà du seuil de passation). La demande « Go » suffisait : le plan de B était écrit dans l'avancement ; « B en `xhigh`, contre-épreuve comprise, corrections dans la même session si le contexte le permet » aurait fixé ce dernier point.

* **Tranche 12, livraison B commencée : Q25 résolue** : session ouverte depuis l'application en effort `max`, choisi par
  l'auteur, alors que B est prévue en `xhigh`, que l'application en français nomme « extra » : arrêt, puis `/effort
  xhigh` par l'auteur. L'effort d'une session distante est celui choisi à son ouverture, pas le réglage du poste
  (`medium` pour la session d'essai). Essai Q25 par
  des crochets témoins posés le temps de l'essai dans `.claude/settings.local.json` (refusés à l'agent par le mode
  `auto`, posés sur l'autorisation écrite de l'auteur, retirés ensuite) et un relevé des processus du serveur : dans une
  session distante, `SessionStart`, `UserPromptSubmit`, `PreToolUse` et `Stop` se déclenchent ; le mode du serveur
  s'applique ; archivée depuis l'application, la session reçoit `SessionEnd` et son processus s'arrête dans la seconde.
  Aucune `Notification` dans les 70 s d'attente : l'attente se lira depuis `Stop`. Un crochet ajouté vaut aussitôt pour
  une session ouverte. Relevé aussi : le résumé de reprise donnait un dernier fait et un reste périmés, sans la suite
  prévue (dixième point du Reste ; V8) ; correction proposée (avancement rangé, suite avant la coupure), en attente de
  l'auteur. Leçon de clôture : déroulé annoncé (B en cinq temps) ; réalisé le premier, Q25, la passation arrivant au
  seuil. Ce qui a fait dévier : l'effort nommé `xhigh` dans le plan et « extra » dans l'application, le résumé insuffisant (52 000 caractères d'avancement relus), le
  refus du mode `auto` sur les crochets, un relevé coupé par son propre `pkill -f`. La demande qui y aurait mené : « B en
  `xhigh` ; tu peux poser des crochets témoins temporaires dans `.claude/settings.local.json` ».

* **Accès distant injoignable après la relance de la livraison A** : après la relance de 15:27, les sessions ouvertes
  depuis l'application restaient sans réponse, puis « PC déconnecté ». Le serveur a quitté deux fois en code 1 (15:28,
  15:30) sans laisser de message : `StandardOutput=null` emportait aussi la sortie d'erreur. Corrigé avec son test
  (`StandardError=journal`, pour l'accès distant comme pour l'interface). Diagnostic par un complément d'unité
  temporaire (sortie et fichier de débogage) : une session ouverte à 15:41 a répondu. Cause probable des deux arrêts,
  non confirmée faute de message : sans session au démarrage, le serveur ne relit pas le pointeur du dossier (code du
  binaire 2.1.295), donc ne reprend pas l'environnement précédent ; l'ancien, arrêté en servant une session, restait
  inscrit, d'où un refus (le 409 de Q22), une attente et le code 1, jusqu'à ce que l'inscription expire (environ trois
  minutes). Un serveur sans session au démarrage, arrêté par SIGTERM, archive ses sessions et se désinscrit ; relancé, il est
  accepté aussitôt (15:37, puis 15:47 avec une session servie). Q22 complétée ; complément temporaire retiré, unité
  relancée avec `StandardError=journal`.

* **Tranche 12 : deux décisions, livraison A** : le brouillon `environnement-d-execution` réécrit en deux, à approuver :
  `partage-et-bac-a-sable` (P7 étendu à la part partageable d'un projet, §5.4 : une session distante est une
  exécution ; l'accès sur l'hôte vaut dérogation jusqu'à D) et `environnement-d-execution` (mise en œuvre, livraisons A
  à E, chacune avec son critère). Q27 résolue sans lancer de serveur, par l'aide lue dans le binaire 2.1.295 :
  `--[no-]create-session-in-dir`, incompatible avec `--continue`. A livrée : `acces_distant.session_au_demarrage`
  (`aucune` par défaut, `reprendre`), une valeur inconnue refusée avant d'écrire l'unité ou la confiance (94 tests
  verts) ; copie de service posée. Le service du poste garde son ancienne unité jusqu'à ce que l'auteur relance
  `holarch distant activer holarch-socle` (la relance coupe les sessions servies) ; critère de A à vérifier ensuite.
  Noms de projets personnels et chemin du poste, venus du brouillon, retirés à la demande de la garde avant commit.
  Leçon de clôture : déroulé annoncé (deux décisions, A, commits sans envoi) ; réalisé. Ce qui a fait dévier : une
  substitution sur un repère qui se répète dans le fichier (`Choix techniques (P12)`), qui l'a dupliqué, réparé avant
  commit ; la confiance déclarée avant le contrôle du réglage, vue à la relecture et corrigée avec son test.
  Modèle et effort inscrits par livraison, à la demande de l'auteur, d'après l'usage mesuré (Opus 5.5 seul, `high`
  presque partout) : `high` pour A et E, `xhigh` pour B, C et D, contre-épreuve en `xhigh`. La session tournait en
  `high`, pas en `medium` comme supposé.
  Puis, l'auteur passé en permissions manuelles, trois actions choisies parmi celles proposées : les deux décisions
  approuvées (P7 et §5.4 réécrits ; l'accès distant sur l'hôte vaut dérogation jusqu'à D), les commits envoyés sur
  `origin/main`, et la relance de l'accès distant lancée en dernier, puisqu'elle coupe cette session. B attend une
  session en `xhigh`.

* **Constats des contre-épreuves corrigés** (A à H, puis 1 à 5 d'une troisième) : dix commits avec un test qui
  reproduit chacun (93 tests verts), envoyés sur `origin/main` sur demande de l'auteur. `gitLu` (inventaire, contrôles
  de l'audit) lit un dépôt quelconque sans rien exécuter de ce qu'il déclare : crochets, filtres et pilotes (passés par
  `GIT_CONFIG_COUNT`, un nom à « = » compris), programmes de signature, transport d'un clone partiel, sous-modules ;
  `git` reste normal pour les dépôts de l'auteur (régression d'X2 sur les écritures levée) ; la lecture de l'inventaire
  s'appelle `gitInventaire`. Un type inconnu ne compte que les en-têtes illisibles qui pouvaient être lui (indices
  `type` et `id` lus ligne à ligne, sans conclure sur un conflit) ; les autres de l'arbre du projet deviennent un signal.
  Deux en-têtes du socle cités (texte inchangé, dont une décision `stable`). Copie de service non posée : la copie de
  travail porte le travail en cours d'une autre session (tranche 12).
  Leçon de clôture : déroulé annoncé (A à D, E et F, G et H, contre-épreuve, pose) ; réalisé jusqu'à la contre-épreuve,
  qui a trouvé deux bloquants de plus (transport et signatures), corrigés ; la pose n'est pas atteinte. Ce qui a fait
  dévier : une neutralisation pensée par constat plutôt que par liste de ce qu'un dépôt peut faire lancer, et une
  attente de test qui se reconnaissait elle-même. La demande qui y aurait mené : « corrige A à H, en partant de tout ce
  qu'une configuration de dépôt peut faire exécuter ».

* **Environnement d'exécution, tranche 12 ouverte** : partie d'une session « injoignable au démarrage » (cause :
  l'auteur était sur un autre compte claude.ai ; la chaîne tient : tâche Windows à l'ouverture de session, WSL 18 s
  après Windows, accès distant relancé seul après un échec à 07:23). L'auteur a demandé ensuite un poste qui ne
  s'éteint pas sous une session distante, puis des sessions qui travaillent dans leur conteneur, un environnement
  partageable avec des collègues et la carte graphique partagée. Mesures : accès distant sur l'hôte en mode `auto`
  (secrets de l'hôte visibles), `~/.claude` monté en entier par le modèle de conteneur, session reprise à 135 000 tokens
  contre 50 000 à 65 000, veilles et arrêts sur 14 jours, délai de réponse de l'auteur (98 % sous 15 min). Décision
  `environnement-d-execution` en brouillon (P7 et §5.4 précisés avec l'accord de l'auteur sur le principe, clé
  `conteneur`, accès distant dans le conteneur, démarrage sans session, veille retardée, type `calcul-gpu`) ; essais
  Q23 à Q27 avant tout code. L'usage de la carte graphique d'abord attribué à un autre projet était celui du
  projet three.js (tests de rendu).
  Découpage revu à la demande de l'auteur : la décision groupait des choix indépendants ; proposé en deux décisions et
  cinq livraisons A à E (avancement de l'étape 3), validé par l'auteur ; travail repris à la session suivante. Leçon de clôture : aucun déroulé annoncé à
  l'ouverture (diagnostic lancé d'emblée) ; ce qui a fait dévier : la cause hors du poste (compte claude.ai), puis un
  sujet élargi demande après demande, et un projet confondu (rattrapé par vérification). La demande qui y aurait mené
  directement : « voici mes objectifs pour l'environnement des sessions (isolement, partage, carte graphique, accès
  distant, veille) : propose une architecture dans HOLARCH ».

## 2026-10-08

* **Essai de Q15 avorté, sessions coupées** (soir) : l'essai demandait d'arrêter le service distant de holarch-socle
  puis de lancer un serveur à la main dans le même dossier. L'arrêt a coupé toutes les sessions qu'il servait, celle de
  l'essai comme la session de travail, ce que la consigne ne disait pas. Le serveur manuel a été refusé deux fois par
  claude.ai (409, `already served`), qui garde le dossier inscrit après l'arrêt et montre encore les sessions comme
  disponibles (Q22). Les relances de 21:15 et 21:18 venaient de l'auteur, à la demande de la session, pas du minuteur
  de réveil (écart d'une minute, sous le seuil). La relance a repris par `--continue` la session de travail, pas celle
  de l'essai, rouverte ensuite au terminal (`claude --resume`) ; rien de perdu, poste vérifié (87 tests verts,
  services actifs, interface servie, copie posée). Refait dans un dossier jetable (`~/essai-rc`) : Q15 résolue (oui :
  « Nouvelle session » fait choisir le dossier ; rien à changer au service, `--continue` suffit) ; Q22 en partie :
  arrêté par Ctrl+C, le serveur se désinscrit et se relance aussitôt, reste l'arrêt par SIGTERM. Claude Desktop montre
  les sessions distantes rangées par dossier : idée I33 (vue Projets recentrée sur ce qu'il ne donne pas).
  Leçon de clôture : déroulé annoncé (arrêter, lancer à la main, regarder sur le téléphone, relancer) ; ce qui a fait
  dévier : une question de mode imprévue, l'inscription gardée par claude.ai, et un essai monté sur le service qui
  servait la conversation en cours. La demande qui y aurait mené : « fais l'essai sans toucher au service du projet ».

* **Constats de la contre-épreuve corrigés** (suite de la séance ; X2 sur le choix de l'auteur : neutraliser les pilotes
  déclarés par le dépôt plutôt que refuser le dépôt, aucun dépôt du poste n'en déclarant) : neuf constats et un détail,
  dix commits avec un test chacun, 87 tests verts ; test visuel passé dans un conteneur jetable de l'image du socle.
  Seconde contre-épreuve par un sous-agent neuf : huit corrections complètes ; X2 et E2 incomplets (crochet
  `post-index-change` et filtre d'un sous-module encore exécutés, régression latente sur les écritures dans un dépôt à
  filtre local, en-tête illisible d'un projet sans rapport qui bloque, `erreur_entete` montrée nulle part), au Reste.
  Leçon de clôture : déroulé annoncé (corrections (2) à (9), X2 au choix de l'auteur, contre-épreuve, pose, puis le
  projet privé) ; réalisé jusqu'à la contre-épreuve, le projet privé n'est pas atteint. Ce qui a fait dévier : X2 étendu
  sans le dire de la lecture des dépôts tiers à toutes les commandes git, écritures comprises (la question posée portait
  sur l'inventaire), et le test visuel, qui a demandé de reconstituer un navigateur hors du conteneur. La demande qui y
  aurait mené : « corrige les constats ; X2 seulement pour ce que l'inventaire lit ».

* **Corrections courtes des garde-fous** (choix de l'auteur, avant la pose dans le projet privé) : X2, X3, N1 avec E1,
  E2, E3, un commit et un test qui reproduit chacune (`test/garde-fous.test.js`, 78 tests verts). Contre-épreuve par un
  sous-agent neuf avant de rendre (D) : X2 et E2 incomplets (un filtre de git déclaré en local s'exécute encore ; un
  en-tête YAML illisible efface toujours des règles en silence, tous deux reproduits), plus trois points à corriger et
  quatre mineurs ; laissés à la session suivante (contexte au-delà du seuil). Test visuel non passé (pas de Chromium sur
  l'hôte). Leçon de clôture : déroulé annoncé (état des lieux, synthèse, type et règles, pose, corrections) ; réalisé
  jusqu'à la synthèse, puis les corrections avancées par l'auteur ; la pose n'est pas atteinte. Ce qui a fait dévier :
  le choix de l'auteur de corriger d'abord, et la contre-épreuve qui a trouvé deux corrections incomplètes, ce que la
  relecture seule de l'agent n'avait pas vu.

* **Autres éléments proposés pour le projet privé** (question de l'auteur ; il retient les cinq recommandés) : alléger ses documents
  d'état (19 % de la dépense à relire le dépôt), mesurer ses sous-agents (56 %), regarder moins d'images, sous-ensemble
  rapide de ses vérificateurs de tailles dans sa vérification, tests tirés des redites (cohérence entre scènes, parité
  à plusieurs tailles d'ordinateur, place d'un contrôle), clavier et mouvement réduit, Lighthouse CI, crochet de
  démarrage (récupérer, démarrer et vérifier le serveur), scripts de capture dans le dépôt, déclaration du projet et ses
  trois écarts. Recommandés : documents d'état, vérificateur rapide, tests des redites, crochet de démarrage, déclaration.

* **État des lieux P2 de l'outillage d'interface (C)** (décision `revue-page-blanche`) : deux sous-agents en lecture,
  chiffres porteurs revérifiés. Le projet privé le plus coûteux n'a aucune régression visuelle automatique ; 73 % des
  images regardées sont des captures jetables hors du dépôt ; ses bons vérificateurs d'interface restent hors de sa
  vérification d'ensemble. Choix de l'auteur : adopter la comparaison d'images native de Playwright, une skill `verify`
  du projet (lancée par Claude Code avant chaque commit), un sous-agent relecteur UX, un essai de Playwright CLI ;
  règles dans l'arbre du projet (type au deuxième projet web) ; corrections courtes des garde-fous d'abord.

* **Revue page blanche (B4)** (demande de l'auteur : couvrir tout le code, prendre de la hauteur) : passe par famille
  sur tout `src/` (N, C, R, M à l'avancement, seconde vague en cours) et revue de hauteur par un sous-agent neuf. Aucune
  étape close sur son critère, l'outil sert surtout à se construire, P2 peu appliqué à ce qui écrit chez les autres.
  Décision `revue-page-blanche` approuvée : critère de l'étape 3 tenu, module pour l'UX/UI du projet privé le plus
  coûteux en premier (après un état des lieux P2), puis corrections avec contre-épreuve par tranche. Idée I31 (parcours
  de l'arbre dans les deux sens, idée de l'auteur).

* **Idée I30, banc par modèle** (idée de l'auteur) : rejouer les cas de référence avec et sans chaque règle à chaque
  nouveau modèle, pour retirer ce qui est devenu natif ; retenue pour l'étape 4, rien construit.

* **Annonce unique des sessions coupées** (choix de l'auteur) : la question de 12 h 20, tranchée le soir même, revenait
  à chaque reprise (trois annonces). Une coupure n'est plus annoncée quand une autre session du dossier s'est ouverte
  après elle (elle l'a reçue à sa reprise) ; sans état à tenir, lu au début des transcriptions ; 1 test qui reproduit le
  cas.

* **Q19 résolue** (mesure) : RTX 5070 Ti de 16 Go visible depuis WSL. Envoi de f91dffb (accord de l'auteur).

* **Corrections de la passe globale** (choix de l'auteur) : A1 à A5, A7, A8 corrigés avec un test chacun, T1 à T3
  écrits (70 tests verts). Trouvé en route : un inventaire lancé depuis le crochet de commit lirait les autres dépôts
  avec l'index du commit en cours ; la garde relit donc l'arbre seul, en mémoire. A6 : décision `routines-posees`
  approuvée telle quelle (une routine coupée à la main reste coupée à la pose du service), corrigée avec un test.

* **Passe globale** (accord de l'auteur) : trois relectures du code écrit depuis `a9c40e6` ; huit défauts réels sur des
  chemins qui écrivent ou décident (A1 à A8 dans l'avancement), trois tests prioritaires manquants, trois contrats en
  usage jamais approuvés. Corrections choisies par l'auteur (A1 à A5, A7, A8, T1 à T3 ; A6 par décision), puis une passe
  plus profonde par famille de défaut. Envoi de Q21 et I29 (accord de l'auteur).

* **Sessions arrêtées en route (I29)** (accord de l'auteur) : la reprise annonce les sessions du même dossier, dans les
  24 h, finies sur un appel d'outil sans résultat, avec la question restée sans réponse (une session du matin, coupée par
  une veille puis le redémarrage de l'accès distant) ; 8 cas sur 309 sessions en 30 jours ; 1 test.

* **Q21 résolue** : deux veilles du poste vues par le minuteur `holarch-reveil` et suivies d'un redémarrage ; projet
  joignable ensuite depuis l'application (constaté par l'auteur).

* **Catalogue relu quand l'arbre change (I28)** (choix de l'auteur) : `holarch regles`, `audit`, `recolte` et la reprise
  refont l'inventaire avant de lire quand un fichier d'un arbre connu est plus récent que le catalogue (comparaison
  des dates seules, inventaire sans audit ni import) : 0,62 s au lieu de 0,31 s quand il a changé ; 1 test qui
  reproduit le cas. L'interface et le serveur MCP lisent encore le catalogue de l'heure.

* **Idée I28** (accord de l'auteur) : `holarch regles` lisait un catalogue périmé après une règle ajoutée, jusqu'à
  un inventaire à la main ; notée dans la boîte, pas corrigée.

* **Forme des réponses (I11)** (idée de l'auteur, élargie) : réglages de sortie déclarés au profil, écrits en style de
  sortie de Claude Code ; une seule redite de forme en 30 jours (choix cliquables). Rien construit : l'auteur attend la
  récolte du 2026-10-12. Envoi du socle et du second projet (accord de l'auteur).

* **Défaut à l'usage (I3)** (choix de l'auteur) : sur 7 défauts consignés depuis l'étape 2, tous de code et presque
  tous corrigés avec un test, un seul revenu : le `PATH` réduit d'un service, quatre fois avant sa mise en commun. Pas
  de mécanisme ; règle `defaut-a-l-usage` proposée au type `methode-holarch` (test qui reproduit le défaut, règle ou
  contrôle en brouillon quand la cause peut toucher ailleurs), environ 300 caractères par tour. Approuvée telle quelle
  par l'auteur, écrite dans le socle et dans le second projet (`regles appliquer`).

* **Permissions par projet (I26) non construites** (avis suivi par l'auteur) : sur 7 jours, 37 refus d'approbation,
  tous dans un banc d'essai du 2026-10-03 ; les 446 de 30 jours viennent surtout du projet antérieur, en `acceptEdits` ;
  le reste sont des garde-fous voulus. Suite : I3, une règle ou un contrôle proposé à chaque défaut trouvé à l'usage.

* **Statuts des huit brouillons du profil écrits** (mode manuel, chaque écriture approuvée par l'auteur) : 4 règles
  approuvées (`reformuler-avant-de-decider`, `donner-la-commande-systematiquement`, `verifier-avant-depense-api`,
  `agents-paralleles`), 4 refusées ; l'audit voit les 4 fichiers de règle à écrire au compte.

* **Règles sur déclencheur abandonnées** (avis suivi par l'auteur) : les rappels pèsent 2 % du contexte relu par tour ;
  charger les deux seules règles à déclencheur net (envoi, commit) n'en ôterait que 0,07 %, et un texte injecté avant un
  outil arrive après lui. Rien construit ; le levier reste l'oubli progressif (I27).

* **Coût des rappels** (accord de l'auteur) : décision « règles sur déclencheur » à proposer en premier (mesure des
  rappels à déclencheur net ; chargement sur action à construire) ; oubli progressif retenu en idée I27 (étape 5).

* **Récolte hebdomadaire** (accord de l'auteur) : minuteur `holarch-recolte` le lundi, posé par la copie de service.
  Huit brouillons du profil : 4 à approuver, 4 à refuser (I26) ; écriture des statuts refusée à l'agent par le
  garde-fou, à faire par l'auteur. Envoi du socle et du profil (accord de l'auteur).

## 2026-10-07

* **Tranche 11 livrée** (récolte) : décision `recolte` approuvée telle quelle ; `holarch recolte --proposer` écrit les
  redites nouvelles en règles brouillon au nœud commun de leurs sources, la reprise les annonce. Première passe : 7
  règles proposées au profil, une contradiction tranchée par l'auteur (reformuler la demande avant de décider).

* **Rejeu de la récolte** (tranche 11, point 2) : sur l'historique d'avant le 6, 7 puis 8 consignes attendues sur 8
  retrouvées en deux passes, 2 fausses alertes sur 20 (exigences de produit), 0,25 $ la passe ; avec les règles
  connues, 12 redites sur 28 rattachées à une règle existante. Décision `recolte` proposée en brouillon.

* **Tranche 11 ouverte** (récolte, choix de l'auteur) : détecteur livré, `holarch recolte` ; consignes reformulées,
  donc regroupées par `claude -p` (une mesure lexicale n'en trouve aucune) ; à blanc : 578 messages, 28 mémoires de
  retour sur 30 jours. Suite : rejeu avant le 2026-10-06.

* **Reprise de l'accès distant après une veille** (tranche 1 de l'étape 3) : le serveur Remote Control restait en vie
  mais injoignable après une mise en veille du poste ; minuteur `holarch-reveil` et `holarch distant reveil`, qui
  redémarre les accès distants actifs après un écart de plus de cinq minutes. Essai réel à faire (Q21).

* **Idée I25 retenue** par l'auteur ; envoi des commits du socle (accord de l'auteur).

* **Mesure intermédiaire de la passation** (tranche 7) : sessions commencées après sa pose (8, 651 tours) : contexte
  relu par tour 137 k contre 239 k sur les 7 jours d'avant (19 sessions), 2 sessions au-dessus du seuil contre 10 ;
  échantillon court, critère toujours le 2026-10-14. Idée I25 proposée (décisions remises en cause sur mesure).

* **Copie de service** (idée I16) : décision `copie-de-service` approuvée telle quelle ; `holarch service poser` pose
  une copie du socle tirée d'un commit vérifié, que lancent l'import, l'interface, les crochets, le serveur MCP et la
  garde. Posée sur le poste (accord de l'auteur) ; critère tenu avec la copie de travail cassée.

* **Type `projet-dormant` approuvé** par l'auteur ; envoi du socle, du profil et d'okf-bundle-template (accord de
  l'auteur).

* **Migration des projets non déclarés terminée** : okf-bundle-template déclaré par la commande (accord de l'auteur),
  types `depot-public` et `projet-dormant` (nouveau, en brouillon : ni conteneur ni accès distant) ; `arbre/` retiré à
  l'instanciation du template ; `NOTICE` soustrait au contrôle par `depot-public`. Défaut corrigé : l'audit tient
  aussi pour public un projet que ses couches déclarent public (choix de l'auteur) ; audit conforme.

* **okf-phoenix retiré** : supprimé sur GitHub par l'auteur, dossier local supprimé après vérification de la
  sauvegarde. okf-bundle-template à blanc : identité locale à retirer par l'auteur ; conteneur et accès distant en
  question pour un projet peu actif.

* **pacs-montage-video retiré** (choix de l'auteur) : sortie et retour d'expérience gardés dans les vidéos de
  Windows, le reste supprimé. Profil hors de la liste des projets (avis partagé). Exception de la LICENSE portée par le
  type `depot-public` (accord de l'auteur).

* **Envoi** des commits du profil et du socle (accord de l'auteur). okf-phoenix sauvegardé ; sa suppression sur GitHub
  est refusée par une règle `deny` du compte, valable dans tous les modes : à faire par l'auteur depuis GitHub.

* **Idée de l'auteur** (I24, boîte à idées) : réglages des dépôts local et distant paramétrables ; mesure : 8 dépôts
  GitHub aux valeurs par défaut, seule la visibilité varie ; avis : pas avant un premier réglage voulu. Envoi de 4
  commits (profil, socle) et suppression d'okf-phoenix en attente de l'auteur.

* **Tranche 10 livrée** (création de projet) : `holarch projet creer`, huit étapes rejouables, à blanc sans écriture ;
  clé de déploiement en geste réservé (choix de l'auteur) ; clé `creation` (contrat config 0.3.0) portée par les types ;
  critère au prochain vrai projet. Règle `lecon-de-cloture` inversée (décision du profil approuvée), écrite au compte.

* **Retrait de deux projets** (okf-phoenix, okf-bundle-template, accord de l'auteur) : suppression d'okf-phoenix
  refusée par la permission de l'outil, à lancer par l'auteur ; okf-bundle-template gardé (auteur),
  encore utilisé par un projet actif. Règle `lecon-de-cloture` à inverser (plan annoncé à l'ouverture), décision à écrire.

* **Décision `creation-de-projet` approuvée** telle quelle ; okf-phoenix et okf-bundle-template périmés (auteur), à
  retirer, portée à préciser.

* **Tranche 10 ouverte** (création de projet) : décision `creation-de-projet` proposée, sur la mesure des 9 dépôts
  (oublis rattrapés de 1 à 158 jours, quatre projets non déclarés) ; deux identités locales non anonymes relevées.

* **Tranche 10 choisie** (création de projet, choix de l'auteur sur mesure : environ un projet par semaine, critère de
  l'étape) : une commande d'abord ; formulaire de l'interface (I22) et paramétrage depuis l'interface (I23) dans la
  boîte.

* **Décision `relancer-interface` approuvée** telle quelle : règle `verifier-avant-de-rendre` étendue à la relance de
  l'interface en service, écrite dans le projet (`regles appliquer`) ; audit du socle conforme.

* **Interface relancée** à la demande de l'auteur ; décision `relancer-interface` proposée (la règle
  `verifier-avant-de-rendre` étendue à la relance du service) ; idée I21 (demandes répétées de l'auteur, proposées en
  skill) dans la boîte.

* **Boîte à idées lue** : la phase visée commence par l'étape (choix de l'auteur) ; la reprise et la vue Projets
  montrent les idées de l'étape en cours, 11 pour l'étape 3.

* **Idées de l'auteur** (boîte à idées) : I19, autorisation d'envoi paramétrable (décision à prendre, elle touche une
  règle approuvée) ; I20, petits modèles locaux spécialisés, avis donné, deux faits à compléter.

* **Boîte à idées** (accord de l'auteur) : registre `arbre/idees.md`, 18 idées reprises du Reste avec leur phase
  visée ; lecture par la reprise et la vue Projets à faire.

* **Idées retenues** (skills qui évoluent, charte UI/UX, travaux déterministes) pour leur phase ; boîte à idées
  proposée (registre `arbre/idees.md`), à décider ; étape 3 à clore après la mesure du 2026-10-14 (accord de
  l'auteur). Envoi des 3 commits de la tranche 9 ; interface relancée, elle sert les échecs.

* **Idées de l'auteur** : skills ajustés aux habitudes, charte UI/UX paramétrable, automatisation par outil
  déterministe quand le gain est mesuré ; avis donné, à décider (avancement, Reste).

* **Échecs au journal** (tranche 9 close) : erreurs d'outil, tests rouges, refus de la garde et refus d'approbation
  au journal, comptés au tableau de bord et sur la carte d'un projet ; 30 jours sur le poste : 1 007 échecs, dont 226
  tests rouges sur 1 242 (199 invisibles au code de sortie), et 450 refus d'approbation, à 2 près d'une mesure
  indépendante ; un vrai refus de la garde vu au journal.

* **Tranche 9 ouverte** (échecs au journal) : décision `echecs-au-journal` proposée ; mesure sur 30 jours : 338 refus
  de permission non reconnus, 22 des 24 tests rouges du socle invisibles au code de sortie.

* **Règles approuvées** : `commits-pousses` et `reglage-mesure` (profil) ; contrôle actif, aucun écart. Incident :
  `regles appliquer --help` lancé pour voir l'aide (contraire à `outil-verifie`), rien n'a été écrit.
  `reglage-mesure` écrite au compte ensuite (accord de l'auteur).

* **Habitudes (a, b)** : leçon de clôture demandée par l'avis de passation seulement quand sa règle s'applique ;
  contrôle `commits-pousses` (écart au-delà de 4 h, branche sans amont non disponible), règle de profil proposée.
  Seuil confirmé par la mesure du délai d'envoi (90 % des envois en moins de 0,4 h dans le socle, de 10,6 h dans un
  autre projet). Idée de l'auteur : réglages proposés d'après les habitudes ; règle `reglage-mesure` proposée,
  mécanisme placé avec la récolte.

* **Habitudes paramétrables** : leçon de clôture de l'avis de passation à rattacher à sa règle, contrôle des commits
  non poussés, règles « choix cliquables » et « défaut à l'usage » retenus par l'auteur (avancement, Reste) ; un
  `core.hooksPath` vers un chemin de conteneur retiré, crochet posé.

* **Identité de commit** (tranche 8 close) : identité déclarée au profil, posée en réglage local là où elle diffère,
  gardée au commit (règle `identite-de-commit`, bloquante) et à l'audit ; cinq projets déclarés gardés ; un réglage à
  la main divergent signalé puis résolu ; un crochet impossible à poser ne bloque plus `regles appliquer`.

* **Tranche 8 approuvée** : décision `identite-par-contexte` approuvée ; Q18 résolue (identité fixe par contexte,
  adresse anonyme GitHub du compte de chaque contexte) ; idée « échecs » placée en tranche 9.

* **Idée de l'auteur** : identifier les échecs, puis chercher des solutions ; avis donné, à décider (avancement, Reste).

* **Tranche 8 ouverte** (configuration, identité de commit) : décision `identite-par-contexte` proposée ; Q18 ouverte.

* **Intégration continue** d'un projet détectée par l'inventaire, montrée sur sa carte et dans le résumé de reprise.

* **Reprise après `/clear`** constatée (tranche 7) ; l'état du dépôt dans le résumé se lit en direct, celui de
  l'inventaire pouvait dater d'une heure. Reste la mesure du 2026-10-14.

* **Passation** : avis constaté en vraie session ; compaction avancée retirée (avis de l'auteur) ; règles de profil
  `lecon-de-cloture` et `proposer-automatisations` approuvées ; « profil de travail » proposé, non retenu pour l'instant.

* **Économie du contexte** (tranche 7, décision `passation-sereine`, idée de l'auteur) : au-delà de 150 000 tokens,
  avis de passation (arbre à jour, puis `/clear`) ; reprise sur un résumé du projet au démarrage ; compaction à 300 000
  en filet ; réglages de Claude Code posés depuis le profil ; mesure au tableau de bord. Registre de configuration
  créé (Q5 résolue). Mesure de l'effet le 2026-10-14.

* **Consolidation** (tranche 6) : briques communes, matérialisation et audit en modules propres, réglages des
  contrôles ; relecture adverse par un sous-agent (une régression trouvée et corrigée) ; comportement inchangé sur le
  site réel. Registre des clients et superviseur interchangeable écartés tant qu'un seul client et un seul système.

* **Veille de sécurité et de versions** (tranche 5) : décision `veille-securite-versions` ; contrôles des dépendances
  vulnérables (osv-scanner, gravité élevée ou critique) et des versions des outils du poste, interrogés une fois par
  jour ; deux règles de profil approuvées, trois projets déclarés ; premier audit : 27 paquets à failles. Une mise à
  jour de dépendance critique a résolu son écart : tranche close.

* **Interface depuis le téléphone** : l'interface admet un relais HTTPS de réseau privé déclaré par son nom
  (`web.hotes_admis`) ; `holarch interface` la tient en service ; publiée par Tailscale Serve sur le poste personnel.

* **Audit de conformité réalisé** (tranche 4 close) : contrôles des règles (données personnelles, secrets par
  gitleaks, journal tenu), audit après chaque inventaire avec écarts au journal, crochet `pre-commit` de git, lectures
  de secrets refusées au compte. Trois règles passées du rappel au contrôle avec l'accord de l'auteur ; `LICENSE`
  soustrait au contrôle ; essais réels réussis (commit refusé, forcé puis vu et résolu, faux secret refusé, `.env`
  illisible).

* **Audit de conformité** (étape 3, tranche 4) ouvert : décision `controles-de-regles` approuvée sur quatre choix de
  l'auteur (liste privée déduite et complétée par le profil, crochet `pre-commit` de git et permissions de Claude Code,
  gitleaks pour les secrets, écarts au journal) ; contrats règle 0.3.0 (`check`) et événement 0.8.0 (`rule.resolved`).

* **Règles approuvées** : les 18 règles de la tranche 3 (profil, types `methode-holarch` et `depot-public`, socle)
  approuvées par l'auteur, une à une, sur avis ; trois retouches (deux doublons retirés, mémoire remplacée déclarée).
  Puis appliquées avec son accord : 4 au compte, 14 au socle, 7 au second projet ; cinq mémoires couvertes retirées,
  `CLAUDE.md` réduit à ce qui est propre au socle. Tranche 3 close sur son critère.

* **Règles ajoutées au profil** (sur proposition, approuvées) : `outil-verifie`, `sessions-concurrentes`,
  `secrets-hors-contexte`, chacune née d'un fait de la session. La ligne de commande refuse une option inconnue avant
  d'agir et affiche l'aide sur `--help` (une commande lancée « pour voir l'aide » avait écrit des fichiers).

* **Second projet d'essai** : une autre personne travaille sur sa branche principale ; les commits d'essai de HOLARCH
  (type déclaré, règles générées) vivent sur une branche dédiée, poussée, que le clone local garde extraite.

## 2026-10-06

* **Arbre des règles, réalisation** (tranche 3) : règle effective calculée (profil, contexte, types, projet ;
  provenance, dérogations, règles non dérogeables), écrite pour Claude Code dans `~/.claude/rules/holarch/` et
  `.claude/rules/holarch/` (fichiers marqués, retirés quand leur règle disparaît) ; `holarch regles`, page « Règles »,
  outil MCP. Types transverses `methode-holarch` et `depot-public`, règles du socle, profil et second projet branchés ;
  toutes les règles en brouillon, en attente d'approbation.

* **Arbre des règles** : décision `arbre-des-regles` proposée (draft) d'après la consigne de l'auteur : profil en
  racine des règles, socle en types transverses (`methode-holarch`, `depot-public`), appartenance d'un projet déclarée
  par son contexte (lien côté le plus fermé), règles matérialisées dans les portées de Claude Code ; approuvée par
  l'auteur. Q16 (second projet d'essai) et Q17 (dépôt du profil, créé) résolues.
  Conséquences appliquées : contrats nœud et règle 0.2.0, registre des types 0.2.0 (`template`), architecture §5.2,
  portée de la décision `classification`. Tranche 3 spécifiée d'après une récolte des consignes (mémoires, `CLAUDE.md`).

* **Cartes projet** : à leur hauteur naturelle (avis de l'auteur).

* **Test visuel de la vue Projets** : passé dans le conteneur du socle après correction d'une attente du test (course
  entre deux pages) ; sur une copie des données réelles, la page s'affiche sans erreur, le « hors projet » vient
  surtout d'un dépôt retiré de la machine. Avis de l'auteur : ce dépôt est un projet antérieur distinct, il reste hors
  projet ; la tranche 2 est close à l'usage.

## 2026-10-05

* **Sessions vides** : le service d'accès distant d'un projet reprend sa dernière session (`--continue`) au lieu d'en
  créer une à chaque démarrage ; Q15 ouverte sur `--no-create-session-in-dir`.

* **Rattachement au projet** : décision `rattachement-projet` approuvée et appliquée (projet = notion unique, dépôt = son
  support) : module `projets`, lien `project` des fiches (contrat 0.4.0), `data.projets` (contrat événement 0.7.0), une
  seule attribution pour toutes les lectures. Règle de cohérence globale ajoutée à `CLAUDE.md`.

* **Vue Projets** (étape 3, tranche 2) : une session se rattache aux dépôts que ses appels d'outils ont touchés, y
  compris vus d'un conteneur (par le nom du dépôt, si la suite du chemin y existe) ; l'historique reçoit des
  `session.finished` complémentaires, rien n'est réécrit. Page « Projets » : étape en cours, reste, questions,
  décisions à approuver, activité 7 et 30 jours (coût partagé entre dépôts touchés), dépôt non commité, non poussé ou
  en retard ; outil MCP `projets`.

* **Ouverture de l'étape 3** : `etape-3-regles-projets.md`, tranches 1 (accès distant par projet) et 2 (vue
  Projets, Q14 résolue). Tranche 1 livrée : `holarch distant`, un serveur Remote Control par projet, à la demande.

* **Import vu de deux montages** : un même répertoire de transcriptions lu depuis un conteneur puis depuis l'hôte
  était importé deux fois (état et identifiants fondés sur le chemin absolu) ; ils se fondent désormais sur le chemin
  relatif au compte, l'état ancien est repris. Constaté sur un site réel : les événements en double ont été retirés
  du journal (exception au contrat, ajout seul, consentie par l'auteur ; journal sauvegardé avant), puis l'import
  corrigé n'a repris que ce qui manquait. Poste personnel branché : serveur HOLARCH pour toutes les sessions,
  inventaire et import horaires.

* **Clôture de l'étape 2** : close sur l'usage au travail (décision `cloture-etape-2`) ; retour sur le critère de
  l'étape 1 (une journée de consultation, mesure faussée par un défaut de branchement) : il n'est plus une condition ;
  l'usage attendu de l'interface est le suivi des projets (Q14). Le critère « ici » de l'étape 2 reste ouvert.

* **Pont du socle** (`holarch pont`, Q8) : reprend une session expirée, ferme la sienne en partant, lit la clé dans un
  fichier ; remplace `mcp-remote` pour Claude Desktop. **Q12** : la ré-identification au catalogue exige le même nom.
  Minuterie d'import horaire sur le site de travail.

* **Cibles ignorées par la passerelle** (Q9) : `system.degraded` tiré de son journal, signalé par `holarch etat` et la
  carte « Appels MCP » ; l'historique du jour réapparaît (verrou de l'index, coffre de secrets, saturation des bases).

* **Plusieurs comptes Claude Code par site** (Q11) : `comptes_claude_code`, compte dans les fiches et les événements,
  sessions et coût par compte dans `holarch etat`, compte présent mais non lu signalé ; les événements importés avant
  restent « non attribués » (journal en ajout seul). Test à deux comptes.

* **Essai du site de travail** : procédure exécutée de bout en bout (profil privé, site, passerelle protégée en service
  utilisateur, Claude Desktop et Claude Code, import du journal de la passerelle) ; quinze constats dans
  `essai-site-travail.md`, cinq questions ouvertes (Q8 à Q12) ; `procedure-site-travail.md` corrigée d'après
  l'essai (compte Claude Code, tarifs, empreinte de clé, `PATH` du service, script de lancement de Desktop, reprise après
  blocage). Serveurs de bases de données en conteneur permanent partagé (SSE) : plus de saturation, 4 sessions en 5 à 9 s.
  Défaut corrigé : l'index SQLite se reconstruisait sans attendre le verrou, et des serveurs HOLARCH lancés ensemble
  mouraient (test à plusieurs processus). Registre des connecteurs absorbé par le profil du site, plus d'entrée directe
  dans les clients ; Q6 résolue. Serveur de bases de connaissances fédéré sans préjuger de la brique Savoir (Q13) ;
  connecteurs à secrets en serveur partagé. Rien du travail dans le socle.

## 2026-10-03

* **Import du journal de la passerelle** : `tool.called` depuis le journal `json` d'agentgateway, la passerelle faisant
  foi pour les appels qui la traversent ; constat : elle ne voit pas l'échec d'un outil.

* **Procédure du site de travail** : `procedure-site-travail.md` (profil privé, passerelle protégée, clients,
  import du journal de la passerelle), sans rien du travail dans le socle.

* **Étape 2, poste personnel** : Claude Desktop appelle HOLARCH en direct (stdio par `wsl.exe`) ; hôte en Node 24 LTS.
  Reste le site de travail.

* **Après l'essai sur l'hôte** : Q7 résolue (Claude Desktop en paquet MSIX, sous Windows et depuis WSL) ; test visuel qui
  échoue vite sans Chromium au lieu de rester suspendu ; avancement de l'étape 2 aligné sur `passerelle-par-site`.

* **Essai du hub sur l'hôte** : site `hote` inventorié ; passerelle sur 127.0.0.1, `dnsRebindingProtection` posé
  (hôte ou origine étrangers refusés) ; Claude Desktop par pont stdio appelle HOLARCH ; un conteneur la joint par
  `host.docker.internal` en se présentant `localhost` ; Q7 (Desktop MSIX), `Labels: null` Docker corrigé, Node ≥ 22.13.

* **Interface, quatrième revue** : la page en cours compte dans l'usage, une navigation dépassée n'écrase plus la
  page, modèles regroupés (intermédiaire signalé), coût « équivalent API » détaillé par type de tokens, taux d'échec MCP,
  outils refusés vers le Journal, `ui.viewed` hors du flux par défaut, Arbre filtrable et repliable d'un geste.

* **Sécurité de l'interface** : refus du DNS rebinding (hôte non local) et des écritures venues d'un autre site
  (origine), relevés par une revue et vérifiés avant correction.

* **Procédure de l'essai sur l'hôte** : `procedure-essai-hote.md`, pour une session lancée dans WSL ; écoute de la
  passerelle limitée à 127.0.0.1 (constat ajouté à l'essai).

* **Essai d'agentgateway** : fédération, journal sans arguments, `failOpen` contre la panne d'un serveur ; reste
  Desktop et le réseau sur l'hôte (`essai-agentgateway.md`).

* **Appels MCP au journal** : `tool.called` importé des transcriptions, connecteurs claude.ai et serveurs appelés au
  catalogue avec leur usage, carte au tableau de bord.

* **Serveur MCP de HOLARCH** : sept outils en lecture sur le SDK officiel v2, `holarch mcp`, `.mcp.json`.

* **Ouverture de l'étape 2** : recherche des passerelles MCP existantes ; décision `forme-etape-2` (serveur HOLARCH,
  appels MCP au journal, agentgateway après essai ; critère par lieu) ; spécification `etape-2-point-entree.md`.

* **Clôture de l'étape 1** : close sur sa livraison (décision `cloture-etape-1`) ; pages consultées au journal
  (`ui.viewed`, contrat événement 0.6.0) ; critère d'usage ouvert, mesuré en continu.

* **Système de design** : interface sur Pico CSS, servi en local (décision `interface-pico`).

* **Interface, troisième revue** : liens pour creuser d'une vue à l'autre, Journal par session et par famille, Arbre
  repliable, Catalogue triable, débordement de Sessions ; mémoires en lien plus comptées deux fois.

* **Identité et coûts** : projets identifiés par leur premier commit, `element.moved` (contrat événement 0.5.0,
  décision `identite-projets`) ; prix liste des identifiants `anthropic/…` ; coût par tour ; période au choix.

* **Interface, seconde revue** : histogramme daté, tris, doublons de mémoires, statut d'arbre au catalogue ; test
  visuel Playwright (`npm run test:visuel`).

* **Revue de l'interface** : barres de progression et barre latérale réparées, guillemet des hooks, descriptions
  coupées à la fin d'un mot avec « … », milliards en « Md », projet réel des mémoires (lu dans les transcriptions).

* **Refus et approbations** : refus d'outil au journal (`tool.denied`, contrat événement 0.4.0, décision `refus`) ;
  manifeste, principes, besoins fondateurs, registre des types et décision `sources-hote` approuvés, avis rendus point
  par point.

* **Relecture des nœuds de base** : registre des types aligné sur l'arbre réel (un contrat dérive aussi d'un besoin ou
  d'un contrat) ; P3 distingue la configuration du système (arbre) de celle d'une installation (site, hors dépôt).
* **Approbation** : décision `sources-hote` ; contrat fiche du catalogue 0.3.0 (kinds `container`, `volume`).

* **Sources de l'hôte** : adaptateurs Docker et Claude Desktop ; décision `2026-10-03-sources-hote.md` en brouillon
  (kinds `container` et `volume`), corrigée : l'hôte devient un second site plutôt qu'un proxy Docker ; configuration
  par site (`config.<site>.yaml`, `HOLARCH_SITE`) ; Q6 ouverte.

* **Approbations** : contrats événement, fiche du catalogue et acteurs, décision coût liste ; Q1 résolue
  (`decisions/2026-10-03-classification.md`) ; Q5 reportée à la première clé `config` d'un nœud.

* **Tarifs** : grille officielle relevée et citée (configuration du site, hors dépôt) ; coût liste calculé à
  l'indexation ; `cache_write_1h` dans le contrat événement (0.3.0) ; décision `2026-10-03-cout-liste.md` en brouillon.

* **Étape 1, première tranche** : spécification `conception/etape-1-voir.md` ; inventaire (Claude Code, dépôts Git, arbre),
  import des transcriptions Claude Code, journal JSON Lines par site, index SQLite, interface web en lecture, 8 tests ;
  contrats fiche et événement complétés (types `memory`, `instructions`, `plugin*`, champ `attributes`, `inventory.finished`).

* **Synchronisation** : décision (Q3 résolue) ; champ `site` dans les contrats événement et fiche (0.2.0).

* **Fondation** : dépôt créé ; architecture macro (`docs/architecture.md`) ; ligne directrice, manifeste, principes,
  besoins fondateurs ; registre des types ; contrats en brouillon (nœud, règle, fiche du catalogue, événement,
  acteurs) ; décisions fondatrices approuvées ; cinq questions ouvertes.
