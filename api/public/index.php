<?php
declare(strict_types=1);

// Entrée unique du serveur Lisungi. Toutes les adresses commencent par /api/.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
require __DIR__ . '/../src/outils.php';
require __DIR__ . '/../src/comptes.php';
require __DIR__ . '/../src/admin.php';

try {
    $methode = $_SERVER['REQUEST_METHOD'];
    $chemin = rtrim((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
    // Un autre site ne peut pas ajouter cet en-tête : il ne peut donc pas agir à la place d'une personne connectée.
    if ($methode !== 'GET' && ($_SERVER['HTTP_X_LISUNGI'] ?? '') !== '1') throw new Refus(403, 'Demande refusée.');
    ouvrirSession();
    $n = preg_match('#/(\d{1,18})(?:/|$)#', $chemin, $m) ? (int) $m[1] : 0;
    $route = "$methode " . preg_replace('#/\d{1,18}(?=/|$)#', '/#', $chemin);
    match ($route) {
        'GET /api/moi' => repondre(['compte' => compte(moi())]),
        'POST /api/inscription' => sInscrire(),
        'POST /api/connexion' => seConnecter(),
        'POST /api/deconnexion' => (function () {
            $_SESSION = [];
            session_destroy();
            setcookie('lisungi', '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
            repondre(['compte' => null]);
        })(),
        'POST /api/profil' => completerProfil(),
        'POST /api/dossier' => envoyerDossier(),
        'POST /api/notifications/lues' => (function () {
            $u = moi() ?? throw new Refus(401, 'Connecte-toi pour continuer.');
            sql('UPDATE notifications SET lue_le = NOW() WHERE utilisateur_id = ? AND lue_le IS NULL', [$u['id']]);
            repondre(['compte' => compte($u)]);
        })(),
        'GET /api/admin/resume' => resume(),
        'GET /api/admin/dossiers' => dossiers(),
        'GET /api/admin/dossiers/#' => dossier($n),
        'POST /api/admin/dossiers/#/decision' => decider($n),
        'GET /api/admin/diplomes/#' => diplome($n),
        default => throw new Refus(404, 'Adresse inconnue.'),
    };
} catch (Refus $e) {
    repondre(['erreur' => $e->getMessage()], $e->statut);
} catch (Throwable $e) {
    error_log((string) $e); // le détail reste dans le journal du serveur
    repondre(['erreur' => 'Le serveur a un souci. Réessaie dans un instant.'], 500);
}
