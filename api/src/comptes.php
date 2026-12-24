<?php
declare(strict_types=1);

const VILLES = ['Rabat', 'Casablanca', 'Fès', 'Marrakech', 'Autre ville'];
const JOURS = ['Lun.' => 1, 'Mar.' => 2, 'Mer.' => 3, 'Jeu.' => 4, 'Ven.' => 5, 'Sam.' => 6, 'Dim.' => 7];
const TYPES_DIPLOME = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

/** « Avant 2019 » est gardé comme 2018. */
function arrivee(): int
{
    $v = (string) texte('au_maroc_depuis', 'Au Maroc depuis', 20);
    if ($v === 'Avant 2019') return 2018;
    return preg_match('/^20\d\d$/', $v) && (int) $v <= (int) date('Y') ? (int) $v : throw new Refus(422, 'Choisis l’année de ton arrivée au Maroc.');
}

function politique(): void
{
    if (!in_array(recu()['politique'] ?? null, [true, '1', 'on'], true)) throw new Refus(422, 'Accepte la politique de confidentialité pour continuer.');
}

/** Freine les essais de mots de passe : 8 échecs par e-mail et 100 par adresse, sur 15 minutes. */
function freiner(string $email): void
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    sql('DELETE FROM tentatives_connexion WHERE created_at < NOW() - INTERVAL 1 DAY');
    $n = ligne('SELECT COALESCE(SUM(email = ?), 0) AS e, COALESCE(SUM(ip = ?), 0) AS i FROM tentatives_connexion WHERE created_at > NOW() - INTERVAL 15 MINUTE', [$email, $ip]);
    if ($n['e'] >= 8 || $n['i'] >= 100) throw new Refus(429, 'Trop d’essais. Réessaie dans 15 minutes.');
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
    entrer((int) $u['id']);
    repondre(['compte' => compte(moi())]);
}

function sInscrire(): never
{
    $role = recu()['role'] ?? '';
    if (!in_array($role, ['etudiant', 'mentor'], true)) throw new Refus(422, 'Choisis Étudiant ou Mentor.'); // jamais « admin »
    $email = email();
    $mdp = recu()['mot_de_passe'] ?? '';
    $hache = verifierMotDePasse(is_string($mdp) ? $mdp : '');
    try {
        sql("INSERT INTO utilisateurs (role, prenom, nom, email, mot_de_passe) VALUES (?, '', '', ?, ?)", [$role, $email, $hache]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062) throw new Refus(409, 'Un compte existe déjà avec cet e-mail. Connecte-toi.');
        throw $e;
    }
    entrer((int) base()->lastInsertId());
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
    $formation = texte('formation', 'Formation', 190);
    $description = texte('description', 'Description', 3000);
    $langues = liste('langues', array_column(sql('SELECT nom FROM langues')->fetchAll(), 'nom'), 'Langues parlées');
    $jours = liste('jours', array_keys(JOURS), 'Jours disponibles');
    $de = (string) texte('de', 'De', 5);
    $a = (string) texte('a', 'À', 5);
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $de) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $a) || $a <= $de) throw new Refus(422, 'L’heure de fin doit être après l’heure de début.');
    $diplomes = diplomesRecus();
    $photo = photoRecue();
    if (!$photo && !$u['photo']) throw new Refus(422, 'Ajoute ta photo de profil.');
    $range = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/diplomes';
    if (!is_dir($range)) mkdir($range, 0700, true);

    $album = dirname($range) . '/photos';
    if (!is_dir($album)) mkdir($album, 0700, true);

    $poses = [];
    $anciens = [];
    try {
        ensemble(function () use ($u, $prenom, $nom, $nationalite, $arrivee, $formation, $description, $langues, $jours, $de, $a, $diplomes, $range, $photo, $album, &$poses, &$anciens) {
            $id = $u['id'];
            sql('UPDATE utilisateurs SET prenom = ?, nom = ?, nationalite = ?, au_maroc_depuis = ?, profil_complet = 1, politique_acceptee_le = COALESCE(politique_acceptee_le, NOW()) WHERE id = ?', [$prenom, $nom, $nationalite, $arrivee, $id]);
            sql("INSERT INTO dossiers_mentors (utilisateur_id, formation, description, statut, envoye_le) VALUES (?, ?, ?, 'a_valider', NOW())
                 ON DUPLICATE KEY UPDATE formation = VALUES(formation), description = VALUES(description), statut = 'a_valider', envoye_le = NOW(), motif_refus = NULL, traite_par = NULL, traite_le = NULL", [$id, $formation, $description]);
            $dossier = (int) ligne('SELECT id FROM dossiers_mentors WHERE utilisateur_id = ?', [$id])['id'];
            sql('DELETE FROM mentor_langues WHERE mentor_id = ?', [$id]);
            foreach ($langues as $l) sql('INSERT INTO mentor_langues (mentor_id, langue_id) SELECT ?, id FROM langues WHERE nom = ?', [$id, $l]);
            sql('DELETE FROM disponibilites WHERE mentor_id = ?', [$id]);
            foreach ($jours as $j) sql('INSERT INTO disponibilites (mentor_id, jour, heure_debut, heure_fin) VALUES (?, ?, ?, ?)', [$id, JOURS[$j], $de, $a]);
            if ($diplomes) { // de nouveaux diplômes remplacent les anciens
                $anciens = array_column(sql('SELECT chemin FROM diplomes WHERE dossier_id = ?', [$dossier])->fetchAll(), 'chemin');
                sql('DELETE FROM diplomes WHERE dossier_id = ?', [$dossier]);
            }
            foreach ($diplomes as $d) {
                $chemin = bin2hex(random_bytes(16)) . '.' . TYPES_DIPLOME[$d['type']];
                if (!move_uploaded_file($d['tmp'], "$range/$chemin")) throw new RuntimeException('Diplôme non enregistré');
                $poses[] = $chemin;
                sql('INSERT INTO diplomes (dossier_id, nom_fichier, chemin, type_mime, taille_octets) VALUES (?, ?, ?, ?, ?)', [$dossier, $d['nom'], $chemin, $d['type'], $d['taille']]);
            }
            if ($photo) {
                if (!move_uploaded_file($photo['tmp'], "$album/{$photo['nom']}")) throw new RuntimeException('Photo non enregistrée');
                sql('UPDATE utilisateurs SET photo = ? WHERE id = ?', ["/api/photos/{$photo['nom']}", $id]);
            }
            foreach (sql("SELECT id FROM utilisateurs WHERE role = 'admin' AND actif = 1")->fetchAll() as $admin)
                notifier((int) $admin['id'], 'dossier', 'Nouveau dossier de mentor', "$prenom a envoyé son dossier.", "/admin/dossier?id=$dossier");
        });
    } catch (Throwable $e) {
        foreach ($poses as $p) @unlink("$range/$p");
        if ($photo) @unlink("$album/{$photo['nom']}");
        throw $e;
    }
    foreach ($anciens as $p) @unlink("$range/" . basename($p));
    if ($photo && str_starts_with((string) $u['photo'], '/api/photos/')) @unlink("$album/" . basename($u['photo']));
    courrier($u['email'], 'dossier-recu', ['prenom' => (string) $prenom]);
    // Pas encore mentor : on le déconnecte. Il pourra entrer une fois le dossier traité.
    sortir();
    repondre(['compte' => null, 'vers' => '/inscription/mentor/verification/'], 201);
}
