# Base de données Lisungi

- `01-tables.sql` : crée la base `lisungi` et ses tables. N'efface rien.
- `02-exemples.sql` : facultatif, une seule fois, jamais sur le vrai site.

## Ce soir, avec phpMyAdmin (XAMPP)
1. Démarre Apache et MySQL dans XAMPP, puis ouvre http://localhost/phpmyadmin.
2. Sur la page d'accueil, clique sur **Importer**, choisis `01-tables.sql`, puis **Exécuter** (ou **Importer**).
3. Si tu veux des exemples, fais pareil avec `02-exemples.sql`.

## Ou avec MySQL Workbench
1. Ouvre ta connexion, puis **File > Open SQL Script** et choisis `01-tables.sql`.
2. Clique sur l'éclair pour tout exécuter, puis actualise **Schemas**.

## Passer sur l'autre machine
- **Seulement les tables** : importe `01-tables.sql` là-bas, c'est tout.
- **Avec tes données** :
  1. Ici, dans phpMyAdmin : clique sur `lisungi`, **Exporter**, format SQL.
  2. Là-bas : crée une base `lisungi` vide, clique dessus, puis **Importer** ce fichier.

## Demain, avec Docker
1. Copie `.env.exemple` en `.env`, remplis les deux mots de passe, puis lance `docker compose up -d --build`.
2. Au premier démarrage, Docker crée les tables tout seul : rien à importer.
3. Pour phpMyAdmin : `docker compose --profile outils up -d`, puis http://127.0.0.1:8081.
