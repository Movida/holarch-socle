---
type: decision
title: L'agent SSH de l'hôte hors des conteneurs générés
description: "VS Code transmet l'agent SSH de l'hôte à tout conteneur qu'il ouvre, sans réglage pour le couper. Le socle vide `SSH_AUTH_SOCK` dans les conteneurs générés, ce qui cache l'agent aux outils ; la clé du compte sort de l'agent transmis, ce qui le coupe. Contrat de configuration 0.10.0."
status: draft
links:
  derives_from: [/arbre/decisions/2026-10-09-partage-et-bac-a-sable.md, /arbre/decisions/2026-10-09-environnement-d-execution.md]
  modifies: [/arbre/conception/contrats/config.md]
  constrained_by: [/arbre/fondations/principes.md]
---

# L'agent SSH de l'hôte hors des conteneurs générés

**Contexte (Q41).** Un conteneur généré reçoit une clé de déploiement, qui n'ouvre que son dépôt. Le 2026-11-02, dans
celui de `capsules`, c'est pourtant la clé du compte qui a répondu à GitHub : VS Code y transmet l'agent SSH de l'hôte.
Un agent d'IA du conteneur peut alors écrire dans tous les dépôts du compte.

**Ce qui est établi, et par quoi.**

| Fait | Source |
|---|---|
| L'extension Dev Containers transmet l'agent SSH local dès qu'il tourne ; la page ne donne aucun moyen de l'éviter | documentation [1] |
| `remoteEnv` pose ou remplace une variable pour VS Code et ce qu'il lance (terminaux, tâches), pas pour tout le conteneur | documentation [2] |
| Un réglage coupe le transfert, mais pour les seules sessions de la fenêtre Agents de VS Code : `chat.agentHost.devContainer.credentialForwarding.enabled` (expérimental, actif par défaut) | documentation [3] |
| La ligne de commande `devcontainer` ne transmet pas l'agent : son code (0.93.0) ne nomme jamais `SSH_AUTH_SOCK` | paquet npm lu |
| `SSH_AUTH_SOCK` vide : `ssh` ne s'authentifie plus par l'agent ; il y arrive encore si le processus nomme la prise | essai du 2026-12-25, OpenSSH 9.6, faux serveur local, hors VS Code |
| Un agent sans clé n'ouvre rien, même prise nommée | même essai |
| La prise `/tmp/vscode-ssh-auth-….sock` est créée même quand `remoteEnv` vide la variable, et recréée à chaque connexion | témoignages d'utilisateurs [4], lus en extraits, non vérifiés |
| `dev.containers.forwardWSLServices: false` ne vaut que pour WSL ; un agent local reste transmis | réponse d'un mainteneur [5], lue en extrait |

**Avis.** Aucune voie du conteneur ne coupe le transfert : il part de l'hôte.

| Voie | Ce qu'elle coupe | Ce qu'elle laisse passer |
|---|---|---|
| **a. `SSH_AUTH_SOCK` vidée par `remoteEnv`** | l'usage par défaut : `git`, `ssh`, `ssh-add` lancés par VS Code, par Claude Code ou par `devcontainer exec` | un programme qui cherche la prise dans `/tmp` |
| b. `IdentityAgent none` dans la configuration SSH du conteneur | l'usage par `ssh`, même si la variable revient | `ssh -o IdentityAgent=…`, tout programme qui parle à l'agent sans `ssh` ; dépend de l'image |
| c. Prises effacées au démarrage, puis en boucle | la prise, entre deux passages | l'intervalle entre deux passages ; un processus de plus à tenir dans chaque conteneur |
| **d. Clé du compte hors de l'agent transmis, sur l'hôte** | tout accès par l'agent, dans tous les conteneurs, générés ou non | rien par l'agent ; l'hôte doit s'authentifier autrement |
| e. `forwardWSLServices: false`, réglage de l'utilisateur | l'agent de WSL | l'agent de Windows |
| f. Ne pas ouvrir le conteneur dans VS Code | tout le transfert | rien, mais l'éditeur est perdu ; le conteneur est partagé avec l'accès distant |

Les voies a et d sont recommandées ensemble. La voie a est la part du socle : elle se génère, se partage et s'audite, et
elle arrête l'usage par mégarde, celui qui a été constaté. Elle n'arrête pas un programme hostile, et ne doit pas être
présentée comme une barrière. La voie d est la barrière, et un geste du poste : le socle ne règle pas l'agent de l'hôte.
La voie b reste le repli si l'essai montre que VS Code remplit de nouveau la variable.

**Décision proposée.**

| Point | Choix |
|---|---|
| Conteneur généré | `remoteEnv.SSH_AUTH_SOCK` vide, posée par le socle comme `ANTHROPIC_API_KEY` ; une couche qui pose la variable, dans `remoteEnv` ou `containerEnv`, ne se génère pas |
| Contrat de configuration | 0.10.0 : `SSH_AUTH_SOCK` s'ajoute aux clés que pose le socle |
| Poste | la clé du compte n'est plus dans l'agent que VS Code transmet : gardée en fichier avec phrase de passe, ou dans un agent qui demande un accord à chaque usage. La forme se choisit après l'essai ; `ssh-add -c` n'est pas pris en charge par l'agent de Windows [6] |

**Ce que cela casse.** Dans un conteneur généré, ce qui comptait sur l'agent de l'hôte : pousser sans clé de déploiement
enregistrée, atteindre un autre dépôt privé en SSH, signer un commit avec une clé SSH de l'hôte. Enregistrer la clé de
déploiement de chaque projet avant de reconstruire son conteneur.

**Essai à faire sur le poste.** Rien de ce qui touche VS Code n'a été essayé.

1. Sur l'hôte, `ssh-add -l` dans WSL puis dans PowerShell : lequel des deux agents porte la clé du compte.
2. Dans un conteneur actuel ouvert par VS Code : `echo "[$SSH_AUTH_SOCK]"` et `ssh-add -l`. La clé du compte est
   attendue ; sinon l'essai ne prouvera rien.
3. Vérifier la clé de déploiement (`.devcontainer/deploy-key.sh`), ajouter `"SSH_AUTH_SOCK": ""` au `remoteEnv` du
   `devcontainer.json`, sans le commiter, puis reconstruire le conteneur. **Sur Medabot, ne pas rejouer
   `holarch projet creer`** : son étape `distant` y reposerait l'accès distant que l'atelier a remplacé, et son étape
   `regles` y appliquerait des règles que l'atelier a gelées (décision `pose-hors-de-l-atelier`).
4. Dans un terminal neuf de VS Code, puis dans une session Claude Code : la variable est vide, `ssh -T git@github.com` ne
   répond jamais au nom du compte seul, `git push --dry-run` passe. Variable remplie de nouveau : passer à la voie b.
5. `SSH_AUTH_SOCK="$(ls -t /tmp/vscode-ssh-auth-*.sock | head -1)" ssh-add -l` : la clé du compte est encore attendue. C'est
   la limite de la voie a.
6. Retirer la clé du compte de l'agent trouvé à l'étape 1, rouvrir VS Code, refaire l'étape 5 : aucune clé. Vérifier que
   l'hôte pousse encore.
7. Pour Q42, dans le conteneur, sans afficher le secret :
   `printf 'protocol=https\nhost=github.com\n\n' | GIT_TERMINAL_PROMPT=0 git credential fill 2>/dev/null | grep -c '^password='`.
   `1` : un jeton de l'hôte est joignable en HTTPS.

**Ce qui le ferait changer.** Un réglage de l'extension qui coupe le transfert, demandé à Microsoft [4] : il remplacerait
la voie a. Un usage réel de l'agent de l'hôte dans un conteneur : une dérogation écrite, pas une exception muette.

**Conséquences.** `src/conteneur.js`, ses tests et le contrat 0.10.0 dans le même changement. L'audit signalera
`conteneur-genere` sur chaque projet généré, celui du socle compris, jusqu'à ce que son fichier soit régénéré. Là où
HOLARCH tient encore ses services, `holarch projet creer` le fait. Sur Medabot, il ne se rejoue pas (étape 3 de l'essai) :
[À COMPLÉTER : comment y régénérer le seul `devcontainer.json`, à trancher après l'essai].
Hors de cette décision : le pont HTTPS (Q42), et le contrôle `montage-sensible`, qui ne signale pas une couche qui
monterait elle-même la prise de l'agent (constaté le 2026-12-25).

**Sources**, lues le 2026-12-25. Documentation dans le dépôt `microsoft/vscode-docs`, révision `98fd20e` ; tickets et avis
par les extraits d'un moteur de recherche, leurs pages n'étant pas ouvertes.

- [1] <https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials>
- [2] <https://code.visualstudio.com/remote/advancedcontainers/environment-variables>
- [3] <https://code.visualstudio.com/docs/agents/run/dev-containers>
- [4] <https://github.com/microsoft/vscode-remote-release/issues/11413>, et les tickets 11014 et 9466
- [5] <https://github.com/microsoft/vscode-remote-release/issues/9897>
- [6] <https://github.com/PowerShell/Win32-OpenSSH/issues/2314>
