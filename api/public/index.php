<?php
declare(strict_types=1);

// Entrée unique du serveur Lisungi. Toutes les adresses commencent par /api/.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
require __DIR__ . '/../src/outils.php';
require __DIR__ . '/../src/courrier.php';
require __DIR__ . '/../src/comptes.php';
require __DIR__ . '/../src/mentors.php';
require __DIR__ . '/../src/admin.php';
require __DIR__ . '/../src/gestion.php';
require __DIR__ . '/../src/seances.php';
require __DIR__ . '/../src/messages.php';
require __DIR__ . '/../src/pieces.php';
require __DIR__ . '/../src/contact.php';
require __DIR__ . '/../src/oubli.php';
require __DIR__ . '/../src/parametres.php';

try {
    $methode = $_SERVER['REQUEST_METHOD'];
    $chemin = rtrim((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
    // Un autre site ne peut pas ajouter cet en-tête : il ne peut donc pas agir à la place d'une personne connectée.
    if ($methode !== 'GET' && ($_SERVER['HTTP_X_LISUNGI'] ?? '') !== '1') throw new Refus(403, 'Demande refusée.');
    if ($methode === 'GET' && preg_match('#^/api/photos/([a-f0-9]{32}\.(?:jpg|png|webp))$#', $chemin, $m)) photo($m[1]);
    if ($methode === 'GET' && preg_match('#^/api/mentors/([a-z0-9-]{1,190})$#', $chemin, $m)) fichePublique($m[1]);
    ouvrirSession();
    $n = preg_match('#/(\d{1,18})(?:/|$)#', $chemin, $m) ? (int) $m[1] : 0;
    $route = "$methode " . preg_replace('#/\d{1,18}(?=/|$)#', '/#', $chemin);
    match ($route) {
        'GET /api/moi' => repondre(['compte' => compte(moi())]),
        'POST /api/inscription' => sInscrire(),
        'POST /api/connexion' => seConnecter(),
        'POST /api/deconnexion' => (function () {
            sortir();
            repondre(['compte' => null]);
        })(),
        'POST /api/profil' => completerProfil(),
        'POST /api/dossier' => envoyerDossier(),
        'POST /api/notifications/lues' => (function () {
            $u = moi() ?? throw new Refus(401, 'Connecte-toi pour continuer.');
            // Une seule si elle est précisée, sinon toutes. Jamais celles d'une autre personne.
            $une = recu()['id'] ?? null;
            sql('UPDATE notifications SET lue_le = NOW() WHERE utilisateur_id = ? AND lue_le IS NULL' . (is_int($une) ? ' AND id = ?' : ''), is_int($une) ? [$u['id'], $une] : [$u['id']]);
            repondre(['compte' => compte($u)]);
        })(),
        'GET /api/mentors' => annuaire(),
        'GET /api/mentor' => maFiche(mentorValide()),
        'POST /api/mentor/profil' => garderProfil(),
        'POST /api/mentor/offres' => garderOffre(),
        'POST /api/mentor/offres/#' => garderOffre($n),
        'POST /api/mentor/offres/#/retirer' => retirerOffre($n),
        'POST /api/parametres/profil' => changerProfil(),
        'POST /api/parametres/mot-de-passe' => changerMotDePasse(),
        'POST /api/parametres/avis' => changerAvis(),
        'POST /api/parametres/langue' => changerLangue(),
        'POST /api/parametres/supprimer' => supprimerMonCompte(),
        'GET /api/admin/comptes/#' => lireCompte($n),
        'POST /api/admin/comptes' => garderCompte(),
        'POST /api/admin/comptes/#' => garderCompte($n),
        'POST /api/admin/comptes/#/actif' => bloquerCompte($n),
        'POST /api/admin/comptes/#/supprimer' => supprimerCompte($n),
        'GET /api/offres/#/creneaux' => creneauxOffre($n),
        'GET /api/seances' => mesSeances(connecte()),
        'POST /api/seances' => reserver(),
        'POST /api/seances/#/reponse' => repondreDemande($n),
        'POST /api/seances/#/annuler' => annulerSeance($n),
        'GET /api/admin/seances' => toutesLesSeances(),
        'GET /api/conversations' => mesConversations(),
        'POST /api/conversations' => ouvrirConversation(),
        'GET /api/conversations/#' => lireConversation($n),
        'POST /api/conversations/#/messages' => ecrire($n),
        'POST /api/conversations/#/fichiers' => joindre($n),
        'GET /api/pieces/#' => ouvrirPiece($n),
        'POST /api/contact' => contacter(),
        'GET /api/admin/messages' => messagesRecus(),
        'POST /api/admin/messages/#' => traiterMessage($n),
        'POST /api/admin/messages/#/supprimer' => supprimerMessage($n),
        'POST /api/mot-de-passe/oublie' => demanderLien(),
        'POST /api/mot-de-passe/nouveau' => choisirMotDePasse(),
        'POST /api/seances/#/visio' => mettreVisio($n),
        'GET /api/admin/graphiques' => graphiques(),
        'GET /api/admin/resume' => resume(),
        'GET /api/admin/etudiants' => etudiants(),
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
