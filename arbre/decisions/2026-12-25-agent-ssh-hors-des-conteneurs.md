---
type: decision
title: L'agent SSH de l'hôte hors des conteneurs générés
description: "VS Code transmet à tout conteneur qu'il ouvre l'agent SSH et les identifiants git de l'hôte. Le socle vide `SSH_AUTH_SOCK` et éteint le relais HTTPS dans les conteneurs générés : git et ssh ne les trouvent plus (essai du 2026-12-28). Ce n'est pas une barrière : un programme qui cherche la prise y arrive encore. Contrat de configuration 0.11.0."
status: stable
approved: { by: human:auteur, at: 2026-12-28, ref: "D-2026-12-28-holarch-01, réponse A de la boîte du 2026-12-28 : « Approuver : les deux accès cachés, ta clé reste en place, et on ne fait pas tourner de travail douteux dans un conteneur ouvert par VS Code »" }
links:
  derives_from: [/arbre/decisions/2026-10-09-partage-et-bac-a-sable.md, /arbre/decisions/2026-10-09-environnement-d-execution.md]
  modifies: [/arbre/conception/contrats/config.md]
  constrained_by: [/arbre/fondations/principes.md]
---

# L'agent SSH de l'hôte hors des conteneurs générés

**Contexte (Q41).** Un conteneur généré reçoit une clé de déploiement, qui n'ouvre que son dépôt. Le 2026-11-02, dans
celui de `capsules`, c'est pourtant la clé du compte qui a répondu à GitHub : VS Code y transmet l'agent SSH de l'hôte.
Un agent d'IA du conteneur peut alors écrire dans tous les dépôts du compte. L'essai du 2026-12-28 a trouvé un second
pont (Q42) : le conteneur reçoit aussi l'identifiant GitHub que l'hôte garde pour HTTPS.

**Ce qui est établi, et par quoi.**

| Fait | Source |
|---|---|
| L'extension Dev Containers transmet l'agent SSH local dès qu'il tourne ; la page ne donne aucun moyen de l'éviter | documentation [1] |
| `remoteEnv` pose ou remplace une variable pour VS Code et ce qu'il lance (terminaux, tâches), pas pour tout le conteneur | documentation [2] |
| Un réglage coupe le transfert, mais pour les seules sessions de la fenêtre Agents de VS Code : `chat.agentHost.devContainer.credentialForwarding.enabled` (expérimental, actif par défaut) | documentation [3] |
| La ligne de commande `devcontainer` ne transmet pas l'agent : son code (0.93.0) ne nomme jamais `SSH_AUTH_SOCK` | paquet npm lu |
| `SSH_AUTH_SOCK` vide : `ssh` ne s'authentifie plus par l'agent ; il y arrive encore si le processus nomme la prise | essai du 2026-12-25, OpenSSH 9.6, faux serveur local, hors VS Code |
| Un agent sans clé n'ouvre rien, même prise nommée | même essai |
| La prise `/tmp/vscode-ssh-auth-….sock` est créée même quand `remoteEnv` vide la variable | essai du 2026-12-28 ; des témoignages le disaient [4] |
| `dev.containers.gitCredentialHelperConfigLocation: none` empêche VS Code d'écrire dans le conteneur son relais vers les identifiants git de l'hôte | essai du 2026-12-28 |
| `dev.containers.forwardWSLServices: false` ne vaut que pour WSL ; un agent local reste transmis | réponse d'un mainteneur [5], lue en extrait |

**Essai du 2026-12-28 sur le poste.** Conteneurs jetables ouverts par VS Code 1.151.1 (Dev Containers 0.491.0, dossier
dans WSL), depuis supprimés ; aucun dépôt, conteneur ni réglage réel touché. Relevés pris dans le conteneur, au
rattachement de VS Code.

| Relevé | Témoin | `SSH_AUTH_SOCK` vide | Relais HTTPS éteint |
|---|---|---|---|
| `SSH_AUTH_SOCK`, aussi après réouverture de la fenêtre | remplie | vide | non relevé |
| `ssh-add -l` | les clés de l'hôte | aucune clé | non relevé |
| `ssh -T git@github.com` ouvre le compte | oui | non | non relevé |
| La même commande, la prise de `/tmp` nommée à la main | oui | **oui** | non relevé |
| `git credential fill` pour GitHub rend un identifiant | oui | **oui** | non |

- L'agent transmis est celui de Windows, pas celui de WSL, qui n'a aucune clé.
- La prise du relais HTTPS, `/tmp/vscode-remote-containers-ipc-….sock`, reste dans le conteneur, relais éteint. Elle n'a
  pas été appelée à la main.
- L'agent intégré de VS Code (Copilot) a ses propres ponts, `/tmp/vscode-ah-fwd-*`. Celui de l'agent SSH est vide quand la
  variable l'est ; son relais git reste, et ce qu'il rend n'a pas été vérifié.
- Non joué : une session Claude Code dans le conteneur (seuls les processus que VS Code lance ont été relevés), un `git
  push --dry-run` par la clé de déploiement, le réglage de la fenêtre Agents [3], et la clé retirée de l'agent de l'hôte.

**Avis.** Aucune voie du conteneur ne coupe le transfert : il part de l'hôte.

| Voie | Ce qu'elle coupe | Ce qu'elle laisse passer |
|---|---|---|
| **a. `SSH_AUTH_SOCK` vidée par `remoteEnv`** | l'usage par défaut de l'agent : `git`, `ssh`, `ssh-add` lancés par VS Code et ce qu'il ouvre | un programme qui cherche la prise dans `/tmp` |
| **b. `gitCredentialHelperConfigLocation: none`, réglage écrit dans le `devcontainer.json`** | l'usage par défaut des identifiants HTTPS par `git` | un programme qui parle à la prise du relais |
| c. `credential.helper` vidé par des variables `GIT_CONFIG_*` | la même chose que b (essayé) | la même chose ; plus obscur, et prend la place des `GIT_CONFIG_*` d'une couche |
| d. `IdentityAgent none` dans la configuration SSH du conteneur | l'usage par `ssh`, même si la variable revenait | `ssh -o IdentityAgent=…` ; inutile, la variable reste vide |
| e. Prises effacées au démarrage, puis en boucle | la prise, entre deux passages | l'intervalle ; un processus de plus à tenir dans chaque conteneur |
| f. Clé du compte hors de l'agent, sur l'hôte | l'accès par l'agent SSH, dans tous les conteneurs | l'identifiant HTTPS ; et les dépôts du poste qui parlent à GitHub en SSH ne poussent plus |
| **g. Ne pas ouvrir dans VS Code le conteneur où tourne un travail non fiable** | tout le transfert | rien, mais l'éditeur est perdu pour ce conteneur |

Les voies a et b sont recommandées ensemble. Elles sont la part du socle : elles se génèrent, se partagent et s'auditent,
et arrêtent l'usage par mégarde, celui qui a été constaté. **Elles ne sont pas une barrière** : un programme hostile
retrouve la prise, l'essai le montre. Contre lui, seule la voie g vaut. La voie f, recommandée le 2026-12-25 avant
l'essai, ne l'est plus : elle ne ferme qu'un des deux ponts et casse l'usage normal du poste.

**Décision.**

| Point | Choix |
|---|---|
| Agent SSH | `remoteEnv.SSH_AUTH_SOCK` vide, posée par le socle comme `ANTHROPIC_API_KEY` ; une couche qui pose la variable, dans `remoteEnv` ou `containerEnv`, ne se génère pas |
| Identifiants HTTPS | le réglage `dev.containers.gitCredentialHelperConfigLocation` à `none` dans `customizations.vscode.settings`, posé par le socle à côté des extensions et réglages des couches ; une couche qui le pose ne se génère pas |
| Contrat de configuration | 0.10.0 pour `SSH_AUTH_SOCK`, 0.11.0 pour le réglage |
| Poste | la clé du compte reste dans l'agent de l'hôte |
| Risque accepté | un programme du conteneur qui cherche la prise agit encore avec le compte, tant que VS Code y est relié. Un travail non fiable ne tourne pas dans un conteneur ouvert par VS Code |

**Ce que cela casse.** Dans un conteneur généré, ce qui comptait sur les identifiants de l'hôte : pousser sans clé de
déploiement enregistrée, atteindre un autre dépôt privé en SSH ou en HTTPS, signer un commit avec une clé SSH de l'hôte.
Enregistrer la clé de déploiement de chaque projet avant de reconstruire son conteneur.

**Ce qui le ferait changer.** Un réglage de l'extension qui coupe le transfert, demandé à Microsoft [4] : il remplacerait
les voies a et b. Un usage réel des identifiants de l'hôte dans un conteneur : une dérogation écrite, pas une exception muette.

**Conséquences.** `src/conteneur.js`, ses tests et le contrat 0.11.0 dans le même changement. L'audit signalera
`conteneur-genere` sur chaque projet généré jusqu'à ce que son fichier soit régénéré. Là où HOLARCH tient encore ses
services, `holarch projet creer` le fait. Sur Medabot, il ne se rejoue pas (il y reposerait l'accès distant que l'atelier
a remplacé, décision `pose-hors-de-l-atelier`) : le fichier se régénère hors du poste, par `genererConteneur`, à partir
des clés du fichier commité, et arrive par une PR. Vérifié le 2026-12-28 sur celui du socle : l'ancien générateur, ainsi
nourri, rend le fichier commité à l'octet près. Hors de cette décision : le contrôle `montage-sensible`, qui ne signale
pas une couche qui monterait elle-même la prise de l'agent (constaté le 2026-12-25).

**Sources**, lues le 2026-12-25. Documentation dans le dépôt `microsoft/vscode-docs`, révision `98fd20e` ; tickets et avis
par les extraits d'un moteur de recherche, leurs pages n'étant pas ouvertes.

- [1] <https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials>
- [2] <https://code.visualstudio.com/remote/advancedcontainers/environment-variables>
- [3] <https://code.visualstudio.com/docs/agents/run/dev-containers>
- [4] <https://github.com/microsoft/vscode-remote-release/issues/11413>, et les tickets 11014 et 9466
- [5] <https://github.com/microsoft/vscode-remote-release/issues/9897>
- [6] <https://github.com/PowerShell/Win32-OpenSSH/issues/2314>
