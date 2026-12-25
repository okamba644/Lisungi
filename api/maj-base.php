<?php
declare(strict_types=1);

// Ajoute à une base déjà créée ce que les nouvelles versions du site demandent.
// Lancé tout seul à chaque démarrage. N'efface jamais rien, peut être relancé sans risque.
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__ . '/src/outils.php';
require __DIR__ . '/src/messages.php';

const AJOUTS = [
    ['seances', 'lien_visio', "ALTER TABLE seances ADD COLUMN lien_visio VARCHAR(500) NULL DEFAULT NULL COMMENT 'Lien donné par le mentor' AFTER message"],
    ['pieces_jointes', 'id', <<<'SQL'
CREATE TABLE IF NOT EXISTS pieces_jointes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  message_id BIGINT UNSIGNED NOT NULL,
  type ENUM('fichier','image','audio') NOT NULL,
  nom TEXT NOT NULL COMMENT 'Chiffré, comme les messages',
  chemin CHAR(32) NOT NULL COMMENT 'Fichier chiffré dans /donnees/pieces',
  type_mime VARCHAR(100) NOT NULL,
  taille_octets BIGINT UNSIGNED NOT NULL,
  duree SMALLINT UNSIGNED NULL DEFAULT NULL COMMENT 'En secondes, pour une note vocale',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY pieces_message_index (message_id),
  CONSTRAINT pieces_message_fk FOREIGN KEY (message_id) REFERENCES messages (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL],
];

/** Chiffre les mots et les diplômes reçus avant cette version. */
function chiffrerAncien(): void
{
    $dossier = getenv('DOSSIER_DONNEES') ?: '/donnees';
    $mots = sql("SELECT id, etudiant_id, message FROM seances WHERE message IS NOT NULL AND message NOT LIKE 'v1:%'")->fetchAll();
    $diplomes = array_filter(glob("$dossier/diplomes/*") ?: [], fn($f) => is_file($f) && !str_ends_with($f, '.tmp') && file_get_contents($f, false, null, 0, 4) !== 'LSG1');
    if (!$mots && !$diplomes) return;
    // Créée ici, la clé doit rester lisible par le serveur du site.
    $neuve = !is_file("$dossier/cle-messages");
    cleMessages();
    $gens = fileowner($dossier);
    if ($neuve && $gens !== false) chown("$dossier/cle-messages", $gens);
    foreach ($mots as $m) sql('UPDATE seances SET message = ? WHERE id = ? AND message = ?', [chiffrer($m['message'], 0, (int) $m['etudiant_id']), $m['id'], $m['message']]);
    foreach ($diplomes as $f) {
        $code = chiffrerDiplome((string) file_get_contents($f), basename($f));
        if (file_put_contents("$f.tmp", $code) !== strlen($code)) throw new RuntimeException('disque plein ?');
        chown("$f.tmp", (int) fileowner($f));
        chmod("$f.tmp", 0600);
        rename("$f.tmp", $f);
    }
    echo 'Chiffré : ' . count($mots) . ' mot(s), ' . count($diplomes) . " diplôme(s)\n";
}

for ($n = 1; ; $n++) {
    try {
        foreach (AJOUTS as [$table, $colonne, $requete]) {
            if (ligne('SELECT 1 AS oui FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [$table, $colonne])) continue;
            base()->exec($requete);
            echo "Base mise à jour : $table.$colonne\n";
        }
        chiffrerAncien();
        exit(0);
    } catch (Throwable $e) {
        fwrite(STDERR, 'Mise à jour de la base, essai ' . $n . ' : ' . $e->getMessage() . "\n");
        if ($n === 10) exit(1);
        sleep(3);
    }
}
