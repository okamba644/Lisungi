<?php
declare(strict_types=1);

// Ajoute à une base déjà créée ce que les nouvelles versions du site demandent.
// Lancé tout seul à chaque démarrage. N'efface jamais rien, peut être relancé sans risque.
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__ . '/src/outils.php';

const AJOUTS = [
    ['seances', 'lien_visio', "ALTER TABLE seances ADD COLUMN lien_visio VARCHAR(500) NULL DEFAULT NULL COMMENT 'Lien donné par le mentor' AFTER message"],
];

for ($n = 1; ; $n++) {
    try {
        foreach (AJOUTS as [$table, $colonne, $requete]) {
            if (ligne('SELECT 1 AS oui FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [$table, $colonne])) continue;
            base()->exec($requete);
            echo "Base mise à jour : $table.$colonne\n";
        }
        exit(0);
    } catch (Throwable $e) {
        fwrite(STDERR, 'Mise à jour de la base, essai ' . $n . ' : ' . $e->getMessage() . "\n");
        if ($n === 10) exit(1);
        sleep(3);
    }
}
