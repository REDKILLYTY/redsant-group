# REDSANT GROUP — application Windows

Cette version est une application de bureau Windows autonome, empaquetée dans un installateur `.exe`. Elle n’a pas besoin d’être installée depuis Chrome ou Edge.

## Construire l’application

1. Installer Node.js 24 ou une version plus récente compatible.
2. À la racine du dossier, exécuter `pnpm install`.
3. Exécuter `pnpm run build`.
4. L’installateur est créé dans `release/`.

L’application ouvre les pages du groupe depuis les fichiers inclus dans l’installation. Les liens externes s’ouvrent dans le navigateur habituel.

## Mises à jour

Au lancement, l’application recherche une version plus récente sur les publications GitHub de `REDKILLYTY/redsant-group`. Le téléchargement se fait en arrière-plan. Une fois prêt, le bouton « Redémarrer pour installer » apparaît. Une publication publique contenant l’installateur et `latest.yml` est nécessaire pour activer le flux de mise à jour.

## Catalogue des jeux

La rubrique « Jeux » contient les sections « En cours » et « Terminés », chacune séparée en RedSant Production, RedSant Games et Shark Studios. Les emplacements restent vides tant que les jeux et leurs images ne sont pas fournis.
