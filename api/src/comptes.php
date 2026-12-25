<?php
declare(strict_types=1);

const VILLES = ['Rabat', 'Casablanca', 'Fès', 'Marrakech', 'Autre ville'];
const JOURS = ['Lun.' => 1, 'Mar.' => 2, 'Mer.' => 3, 'Jeu.' => 4, 'Ven.' => 5, 'Sam.' => 6, 'Dim.' => 7];
const TYPES_DIPLOME = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

function arrivee(): int
{
    $v = (string) texte('au_maroc_depuis', 'Au Maroc depuis', 20);
    return preg_match('/^\d{4}$/', $v) && (int) $v >= 1980 && (int) $v <= (int) date('Y') ? (int) $v : throw new Refus(422, 'Choisis l’année de ton arrivée au Maroc.');
}

function politique(): void
{
    if (!in_array(recu()['politique'] ?? null, [true, '1', 'on'], true)) throw new Refus(422, 'Accepte la politique de confidentialité pour continuer.');
}

/**
 * Freine les essais de mots de passe, sur 15 minutes : 8 échecs par e-mail depuis un même endroit, 50 par e-mail en tout,
 * 100 par endroit. Un inconnu ne peut donc pas, à lui seul, bloquer la connexion d'une autre personne.
 */
function freiner(string $email): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    sql('DELETE FROM tentatives_connexion WHERE created_at < NOW() - INTERVAL 1 DAY');
    $n = ligne('SELECT COALESCE(SUM(email = ? AND ip = ?), 0) AS ici, COALESCE(SUM(email = ?), 0) AS e, COALESCE(SUM(ip = ? AND email <> "inscription"), 0) AS i FROM tentatives_connexion WHERE created_at > NOW() - INTERVAL 15 MINUTE', [$email, $ip, $email, $ip]);
    if ($n['ici'] >= 8 || $n['e'] >= 50 || $n['i'] >= 100) throw new Refus(429, 'Trop d’essais. Réessaie dans 15 minutes.');
}

function seConnecter(): never
{
    $email = email();
    freiner($email);
    $mdp = recu()['mot_de_passe'] ?? '';
    $u = ligne('SELECT u.id, u.role, u.mot_de_passe, d.statut FROM utilisateurs u LEFT JOIN dossiers_mentors d ON d.utilisateur_id = u.id WHERE u.email = ? AND u.actif = 1', [$email]);
    // Même durée et même message si l'e-mail n'existe pas : on ne dit pas qui est inscrit.
    $hache = $u['mot_de_passe'] ?? '$2y$12$XuXSB9tIBIBiGCdWP1vblu1.X3C2X9FE0WiN3FLrwSp9PmXIWY3SK';
    if (!password_verify(is_string($mdp) ? $mdp : '', $hache) || !$u) {
        sql('INSERT INTO tentatives_connexion (email, ip) VALUES (?, ?)', [$email, $_SERVER['REMOTE_ADDR'] ?? '']);
        throw new Refus(401, 'E-mail ou mot de passe incorrect.');
    }
    sql('DELETE FROM tentatives_connexion WHERE email = ?', [$email]);
    if (enAttente($u)) throw new Refus(403, 'Ton dossier est en cours de vérification. Tu pourras te connecter dès qu’il est accepté : on te prévient par e-mail.');
    sql('UPDATE utilisateurs SET vu_le = NOW() WHERE id = ?', [$u['id']]);
    entrer((int) $u['id'], $u['mot_de_passe']);
    repondre(['compte' => compte(moi())]);
}

function sInscrire(): never
{
    $role = recu()['role'] ?? '';
    if (!in_array($role, ['etudiant', 'mentor'], true)) throw new Refus(422, 'Choisis Étudiant ou Mentor.'); // jamais « admin »
    $email = email();
    // Pas de comptes créés à la chaîne par un robot.
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    if (ligne("SELECT COUNT(*) AS n FROM tentatives_connexion WHERE email = 'inscription' AND ip = ? AND created_at > NOW() - INTERVAL 1 HOUR", [$ip])['n'] >= 40) throw new Refus(429, 'Beaucoup d’inscriptions depuis cet endroit. Réessaie dans une heure.');
    $mdp = recu()['mot_de_passe'] ?? '';
    if (is_string($mdp) && mb_strtolower($mdp) === $email) throw new Refus(422, 'Ton mot de passe ne doit pas être ton adresse e-mail.');
    $hache = verifierMotDePasse(is_string($mdp) ? $mdp : '');
    try {
        sql("INSERT INTO utilisateurs (role, prenom, nom, email, mot_de_passe) VALUES (?, '', '', ?, ?)", [$role, $email, $hache]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062) throw new Refus(409, 'Un compte existe déjà avec cet e-mail. Connecte-toi.');
        throw $e;
    }
    $id = (int) base()->lastInsertId();
    sql("INSERT INTO tentatives_connexion (email, ip) VALUES ('inscription', ?)", [$ip]);
    entrer($id, $hache);
    repondre(['compte' => compte(moi())], 201);
}

function completerProfil(): never
{
    $u = exiger('etudiant');
    politique();
    $ville = texte('ville', 'Ville au Maroc', 100);
    sql(
        'UPDATE utilisateurs SET prenom = ?, nom = ?, nationalite = ?, filiere = ?, ville = ?, au_maroc_depuis = ?, profil_complet = 1, politique_acceptee_le = COALESCE(politique_acceptee_le, NOW()) WHERE id = ?',
        [texte('prenom', 'Prénom', 100), texte('nom', 'Nom', 100), texte('nationalite', 'Nationalité', 100), texte('filiere', 'Filière', 150), in_array($ville, VILLES, true) ? $ville : 'Autre ville', arrivee(), $u['id']],
    );
    repondre(['compte' => compte(moi())]);
}

/** Vérifie les fichiers par leur contenu, pas par leur nom. */
function diplomesRecus(): array
{
    $f = $_FILES['diplomes'] ?? null;
    if (!$f || !is_array($f['name'])) return [];
    $gardes = [];
    foreach ($f['name'] as $i => $nom) {
        if ($f['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
        if ($f['error'][$i] !== UPLOAD_ERR_OK || $f['size'][$i] > 5 * 1024 * 1024) throw new Refus(422, "« $nom » est trop lourd : 5 Mo maximum.");
        $type = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name'][$i]);
        if (!isset(TYPES_DIPLOME[$type])) throw new Refus(422, "« $nom » doit être un PDF ou une photo.");
        $gardes[] = ['nom' => mb_substr(basename((string) $nom), 0, 200), 'tmp' => $f['tmp_name'][$i], 'type' => $type, 'taille' => $f['size'][$i]];
    }
    return count($gardes) <= 5 ? $gardes : throw new Refus(422, '5 diplômes maximum.');
}

/** La photo de profil, vérifiée par son contenu. Rien si aucune photo n'est envoyée. */
function photoRecue(): ?array
{
    $f = $_FILES['photo'] ?? null;
    if (!$f || is_array($f['error']) || $f['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > 5 * 1024 * 1024) throw new Refus(422, 'Ta photo est trop lourde : 5 Mo maximum.');
    $type = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $t = @getimagesize($f['tmp_name']);
    if (!in_array($type, ['image/jpeg', 'image/png', 'image/webp'], true) || !$t || $t[0] < 1 || $t[0] > 8000 || $t[1] > 8000) throw new Refus(422, 'Ta photo de profil doit être une image JPEG, PNG ou WebP.');
    return ['tmp' => $f['tmp_name'], 'nom' => bin2hex(random_bytes(16)) . '.' . TYPES_DIPLOME[$type]];
}

function album(): string
{
    $album = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/photos';
    if (!is_dir($album)) mkdir($album, 0700, true);
    return $album;
}

function garderPhoto(int $id, array $photo, string $album): void
{
    if (!move_uploaded_file($photo['tmp'], "$album/{$photo['nom']}")) throw new RuntimeException('Photo non enregistrée');
    sql('UPDATE utilisateurs SET photo = ? WHERE id = ?', ["/api/photos/{$photo['nom']}", $id]);
}

/** Efface l'ancienne photo, seulement si elle vient d'un envoi. */
function retirerPhoto(?string $ancienne): void
{
    if (str_starts_with((string) $ancienne, '/api/photos/')) @unlink(album() . '/' . basename($ancienne));
}

function photo(string $nom): never
{
    $f = (getenv('DOSSIER_DONNEES') ?: '/donnees') . "/photos/$nom";
    if (!is_file($f)) throw new Refus(404, 'Cette photo n’existe pas.');
    header('Content-Type: ' . array_search(pathinfo($nom, PATHINFO_EXTENSION), TYPES_DIPLOME, true));
    header('Content-Length: ' . filesize($f));
    header('Cache-Control: private, max-age=86400');
    readfile($f);
    exit;
}

function envoyerDossier(): never
{
    $u = exiger('mentor');
    if (in_array($u['statut'], ['a_valider', 'valide'], true)) throw new Refus(409, 'Ton dossier est déjà envoyé.');
    politique();
    $prenom = texte('prenom', 'Prénom', 100);
    $nom = texte('nom', 'Nom', 100);
    $nationalite = texte('nationalite', 'Nationalité', 100);
    $arrivee = arrivee();
    $filiere = texte('filiere', 'Filière', 150);
    $formation = texte('formation', 'Formation', 190);
    $description = texte('description', 'Description', 3000);
    [$langues, $jours, $de, $a] = horairesRecus();
    $diplomes = diplomesRecus();
    $photo = photoRecue();
    if (!$photo && !$u['photo']) throw new Refus(422, 'Ajoute ta photo de profil.');
    $range = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/diplomes';
    if (!is_dir($range)) mkdir($range, 0700, true);

    $album = album();

    $poses = [];
    $anciens = [];
    try {
        ensemble(function () use ($u, $prenom, $nom, $nationalite, $arrivee, $filiere, $formation, $description, $langues, $jours, $de, $a, $diplomes, $range, $photo, $album, &$poses, &$anciens) {
            $id = $u['id'];
            sql('UPDATE utilisateurs SET prenom = ?, nom = ?, nationalite = ?, au_maroc_depuis = ?, filiere = ?, profil_complet = 1, politique_acceptee_le = COALESCE(politique_acceptee_le, NOW()) WHERE id = ?', [$prenom, $nom, $nationalite, $arrivee, $filiere, $id]);
            sql("INSERT INTO dossiers_mentors (utilisateur_id, formation, description, statut, envoye_le) VALUES (?, ?, ?, 'a_valider', NOW())
                 ON DUPLICATE KEY UPDATE formation = VALUES(formation), description = VALUES(description), statut = 'a_valider', envoye_le = NOW(), motif_refus = NULL, traite_par = NULL, traite_le = NULL", [$id, $formation, $description]);
            $dossier = (int) ligne('SELECT id FROM dossiers_mentors WHERE utilisateur_id = ?', [$id])['id'];
            garderHoraires((int) $id, $langues, $jours, $de, $a);
            if ($diplomes) { // de nouveaux diplômes remplacent les anciens
                $anciens = array_column(sql('SELECT chemin FROM diplomes WHERE dossier_id = ?', [$dossier])->fetchAll(), 'chemin');
                sql('DELETE FROM diplomes WHERE dossier_id = ?', [$dossier]);
            }
            foreach ($diplomes as $d) {
                $chemin = bin2hex(random_bytes(16)) . '.' . TYPES_DIPLOME[$d['type']];
                $poses[] = $chemin;
                $code = chiffrerDiplome((string) file_get_contents($d['tmp']), $chemin);
                if (file_put_contents("$range/$chemin", $code) !== strlen($code)) throw new RuntimeException('Diplôme non enregistré');
                sql('INSERT INTO diplomes (dossier_id, nom_fichier, chemin, type_mime, taille_octets) VALUES (?, ?, ?, ?, ?)', [$dossier, $d['nom'], $chemin, $d['type'], $d['taille']]);
            }
            if ($photo) garderPhoto((int) $id, $photo, $album);
            foreach (sql("SELECT id FROM utilisateurs WHERE role = 'admin' AND actif = 1")->fetchAll() as $admin)
                notifier((int) $admin['id'], 'dossier', 'Nouveau dossier de mentor', "$prenom a envoyé son dossier.", "/admin/dossier?id=$dossier");
        });
    } catch (Throwable $e) {
        foreach ($poses as $p) @unlink("$range/$p");
        if ($photo) @unlink("$album/{$photo['nom']}");
        throw $e;
    }
    foreach ($anciens as $p) @unlink("$range/" . basename($p));
    if ($photo) retirerPhoto($u['photo']);
    courrier($u['email'], 'dossier-recu', ['prenom' => (string) $prenom]);
    foreach (sql("SELECT email, prenom FROM utilisateurs WHERE role = 'admin' AND actif = 1")->fetchAll() as $admin)
        courrier($admin['email'], 'seance', ['titre' => 'Nouveau dossier de mentor', 'prenom' => $admin['prenom'], 'texte' => "$prenom $nom vient d’envoyer son dossier. Connecte-toi pour le lire, puis l’accepter ou le refuser."]);
    // Pas encore mentor : on le déconnecte. Il pourra entrer une fois le dossier traité.
    sortir();
    repondre(['compte' => null, 'vers' => '/inscription/mentor/verification/'], 201);
}
