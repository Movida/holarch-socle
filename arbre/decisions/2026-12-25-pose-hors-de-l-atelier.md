---
type: decision
title: La copie de service ne se pose que là où HOLARCH tient encore ses services
description: "Depuis le choix de l'auteur du 2026-12-23 (atelier, D-2026-12-23-architecte-99, A), l'atelier tient sur Medabot le hub et les accès distants ; les services de HOLARCH y sont supprimés (D-2026-12-24-architecte-120). La règle `verifier-avant-de-rendre` y fait encore poser la copie de service, ce qui recréerait les services remplacés. Correction de son seul énoncé, sans rouvrir l'arbre."
status: stable
approved: { by: human:auteur, at: 2026-12-25, ref: "D-2026-12-25-holarch-01, réponse A de la boîte du 2026-12-25 : « Approuver la correction telle quelle »" }
links:
  derives_from: [/arbre/decisions/2026-10-07-copie-de-service.md]
  modifies: [/arbre/rules.yaml]
  constrained_by: [/arbre/fondations/principes.md]
---

# La copie de service ne se pose que là où HOLARCH tient encore ses services

**Contexte.** La règle `verifier-avant-de-rendre` (stable, décision `copie-de-service` du 2026-10-07) demande, avant de
rendre la main, de poser la copie de service « là où elle tourne » (`holarch service poser`). Deux choix de l'auteur, pris
dans le projet de l'atelier, ont changé ce qui tourne sur Medabot :

| Fait | Source |
|---|---|
| Hub et accès distants déclarés à l'atelier ; arbre de règles et récolte gelés | choix A du 2026-12-23, D-2026-12-23-architecte-99 (atelier) |
| Interface, import, récolte et veille retardée de HOLARCH arrêtés et supprimés de Medabot, après archive | choix A, D-2026-12-24-architecte-120 ; commit `51b601a` du dépôt de l'atelier |
| Le hub (`atelier-hub`) et les quatre contrôles à distance (`atelier-depot@…`) remplacent `holarch-passerelle` et `holarch-distant-*` au prochain allumage du poste | `hote/medabot/services` et `hote/medabot/acces` du dépôt de l'atelier ; message de l'Architecte du 2026-12-25 |
| `holarch service poser` réécrit et relance l'interface, l'import, la récolte, le réveil et la veille, et repointe l'entrée MCP `holarch` des comptes | `src/service.js`, `pointsDEntree` |

Sur Medabot, suivre la règle recréerait donc les unités que l'atelier a remplacées : la règle servie demande un geste
devenu faux.

**Cadre.** Cette décision ne rouvre ni l'arbre de règles ni la récolte, gelés par le choix du 2026-12-23. C'est la seule
correction que ce choix impose à une règle devenue fausse : un énoncé, une raison, rien d'autre.

**Décision proposée.**

| Point | Choix |
|---|---|
| Énoncé de `verifier-avant-de-rendre` | « Avant de rendre la main, `npm test` est vert ; quand l'interface change, le test visuel (`npm run test:visuel`) passe aussi ; puis, là où HOLARCH tient encore ses services, la copie de service y est posée (`holarch service poser`), ce qui relance l'interface. Là où l'atelier les tient (Medabot), rien ne se pose. » |
| Raison | « Un changement non vérifié casse la session suivante ; un service qui lance la copie de travail tourne sur du code inachevé, une copie non posée montre l'ancienne version. Là où l'atelier tient les services, une pose recréerait ceux qu'il a remplacés. » |
| Niveau, approbation | niveau inchangé (rappel) ; la règle reste `stable` sous sa nouvelle approbation |
| Code | inchangé : `holarch service poser` reste la commande d'un site où HOLARCH tient ses services |

**Ce que cela ne change pas.** Le reste de la décision `copie-de-service` (copie par commit, rétention, retour arrière) ;
les autres règles ; la récolte.

**Signalé, hors de cette décision.** La reprise (`src/contexte.js`) dit encore le retard de la copie de service sur
`HEAD` avec `holarch service poser` : sur Medabot, ce rappel invite au même geste. Le corriger toucherait le code, pas
la règle ; à trancher à part si l'auteur le veut.

**Conséquences, à l'approbation.** `arbre/rules.yaml` : énoncé, raison et `approved` de `verifier-avant-de-rendre`
réécrits ; puis `.claude/rules/holarch/verifier-avant-de-rendre.md` régénéré, là où `holarch regles appliquer` se lance
encore (pas sur Medabot : l'Architecte demande de ne pas l'y relancer, il remettrait les crochets retirés le
2026-12-24). D'ici là : aucune pose sur Medabot, même si la règle servie la demande.
