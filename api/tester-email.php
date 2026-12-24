<?php
declare(strict_types=1);

// Envoie un e-mail d'essai à la boîte de Lisungi elle-même.
// À lancer sur le serveur : docker compose exec api php tester-email.php
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__ . '/src/courrier.php';

if (!courrierRegle()) {
    fwrite(STDERR, "EMAIL_COMPTE ou EMAIL_MOT_DE_PASSE est vide dans le fichier .env.\n");
    exit(1);
}
for ($n = 1; $n <= 5; $n++) {
    try {
        poster((string) getenv('EMAIL_COMPTE'), 'essai', []);
        echo 'E-mail envoyé à ' . getenv('EMAIL_COMPTE') . ". Regarde ta boîte de réception.\n";
        exit(0);
    } catch (Throwable $e) {
        echo "Essai $n : " . $e->getMessage() . "\n";
        if ($e->getCode() === 535 || $e->getCode() === 534) {
            echo "Google refuse le mot de passe. Il faut un « mot de passe d'application », pas ton mot de passe habituel.\n";
            exit(1);
        }
        sleep(3);
    }
}
exit(1);
