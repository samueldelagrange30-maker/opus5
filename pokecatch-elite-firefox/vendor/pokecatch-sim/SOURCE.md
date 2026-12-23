# Moteur de combat : pokecatch-sim

`engine.js` est copié sans modification depuis le projet open source
[nukoahgnay/pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (fichier `src/engine.js`,
commit `c73f8d4`, données du jeu v0.6.311), sous licence MIT (voir `LICENSE` dans ce dossier).

Ce moteur reproduit les combats de PokeCatch (boss légendaires, Élite I à V, rangs, goûts, bonus
chromatique, météo, statuts), lit la sauvegarde du jeu et cherche les équipes avec le meilleur taux de
victoire. L'addon l'utilise tel quel ; l'interface en français, la lecture automatique de la sauvegarde
et l'intégration à Firefox sont propres à l'addon.

Pour mettre le moteur à jour : recopier `src/engine.js` du projet à la place de ce fichier, puis
relancer `node build/build.mjs`.
