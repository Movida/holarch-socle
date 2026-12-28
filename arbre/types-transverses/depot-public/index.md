---
type: template
id: depot-public
title: Type transverse — dépôt public
description: Ce que doit respecter un projet dont le dépôt est public.
status: draft
config:
  # Création de projet (décision creation-de-projet) : un dépôt public est public sur GitHub et porte une licence
  # (Apache-2.0, celle du code public de l'auteur : D-2026-12-28-architecte-01, réponse A).
  creation: { visibilite: public, licence: Apache-2.0 }
  # LICENSE et NOTICE, qui nomment leur titulaire, sont soustraits au contrôle des données personnelles à la racine du
  # profil : un type ne porte plus d'exception (décision profil-designe).
links:
  derives_from: [/arbre/index.md]
  constrained_by: [/arbre/fondations/principes.md, /arbre/decisions/2026-10-06-arbre-des-regles.md]
---

# Type transverse — dépôt public

Un dépôt public se lit par n'importe qui et se copie sans retour possible (principe P7). Règles dans
[`rules.yaml`](rules.yaml).
