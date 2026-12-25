<!-- Généré par HOLARCH (holarch regles appliquer) : ne pas modifier ici, changer la règle à sa source. -->
<!-- source : holarch:/arbre/index.md (projet) -->
Avant de rendre la main, `npm test` est vert ; quand l'interface change, le test visuel (`npm run test:visuel`) passe aussi ; puis, là où HOLARCH tient encore ses services, la copie de service y est posée (`holarch service poser`), ce qui relance l'interface. Là où l'atelier les tient (Medabot), rien ne se pose.

Pourquoi : Un changement non vérifié casse la session suivante ; un service qui lance la copie de travail tourne sur du code inachevé, une copie non posée montre l'ancienne version. Là où l'atelier tient les services, une pose recréerait ceux qu'il a remplacés.
