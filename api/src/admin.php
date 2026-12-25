<?php
declare(strict_types=1);

function resume(): never
{
    exiger('admin');
    repondre(ligne("SELECT
        (SELECT COUNT(*) FROM utilisateurs WHERE role = 'etudiant' AND profil_complet = 1) AS etudiants,
        (SELECT COUNT(*) FROM dossiers_mentors WHERE statut = 'valide') AS mentors,
        (SELECT COUNT(*) FROM dossiers_mentors WHERE statut = 'a_valider') AS a_valider,
        (SELECT COUNT(*) FROM seances WHERE statut IN ('confirmee', 'terminee')) AS seances"));
}

function dossiers(): never
{
    exiger('admin');
    repondre(sql("SELECT d.id, u.id AS compte, u.actif, CONCAT(u.prenom, ' ', u.nom) AS nom, u.photo, d.formation, d.statut, d.envoye_le
                    FROM dossiers_mentors d JOIN utilisateurs u ON u.id = d.utilisateur_id
                   ORDER BY d.statut = 'a_valider' DESC, d.envoye_le DESC LIMIT 200")->fetchAll());
}

function etudiants(): never
{
    exiger('admin');
    repondre(sql("SELECT id, prenom, nom, photo, email, nationalite, filiere, ville, au_maroc_depuis, profil_complet, actif, created_at AS inscrit_le
                    FROM utilisateurs WHERE role = 'etudiant' ORDER BY id DESC LIMIT 1000")->fetchAll());
}

function dossier(int $id): never
{
    exiger('admin');
    $d = ligne('SELECT d.id, d.utilisateur_id, u.id AS compte, u.actif, d.formation, d.description, d.statut, d.motif_refus, d.envoye_le, u.prenom, u.nom, u.photo, u.email, u.nationalite, u.au_maroc_depuis
                  FROM dossiers_mentors d JOIN utilisateurs u ON u.id = d.utilisateur_id WHERE d.id = ?', [$id]) ?? throw new Refus(404, 'Ce dossier n’existe pas.');
    $mentor = $d['utilisateur_id'];
    unset($d['utilisateur_id']);
    $d['langues'] = array_column(sql('SELECT l.nom FROM mentor_langues m JOIN langues l ON l.id = m.langue_id WHERE m.mentor_id = ? ORDER BY l.id', [$mentor])->fetchAll(), 'nom');
    $d['disponibilites'] = sql("SELECT jour, TIME_FORMAT(heure_debut, '%H:%i') AS de, TIME_FORMAT(heure_fin, '%H:%i') AS a FROM disponibilites WHERE mentor_id = ? ORDER BY jour", [$mentor])->fetchAll();
    $d['diplomes'] = sql('SELECT id, nom_fichier AS nom, taille_octets AS taille FROM diplomes WHERE dossier_id = ? ORDER BY id', [$id])->fetchAll();
    repondre($d);
}

function decider(int $id): never
{
    $admin = exiger('admin');
    $valide = match (recu()['decision'] ?? '') { 'valider' => true, 'refuser' => false, default => throw new Refus(422, 'Décision inconnue.') };
    $motif = $valide ? null : texte('motif', 'Pourquoi ce refus ?', 1000);
    $u = ensemble(function () use ($id, $admin, $valide, $motif) {
        // La condition sur le statut évite de traiter deux fois le même dossier.
        $fait = sql("UPDATE dossiers_mentors SET statut = ?, motif_refus = ?, traite_par = ?, traite_le = NOW() WHERE id = ? AND statut = 'a_valider'", [$valide ? 'valide' : 'refuse', $motif, $admin['id'], $id]);
        if (!$fait->rowCount()) throw new Refus(409, 'Ce dossier a déjà été traité.');
        $u = ligne('SELECT u.id, u.prenom, u.nom, u.email FROM utilisateurs u JOIN dossiers_mentors d ON d.utilisateur_id = u.id WHERE d.id = ?', [$id]);
        if (!$valide) {
            notifier((int) $u['id'], 'dossier', 'Dossier à corriger', mb_substr((string) $motif, 0, 480), '/inscription/mentor/verification');
            return $u;
        }
        donnerAdresse($u);
        notifier((int) $u['id'], 'dossier', 'Ton espace mentor est ouvert', 'Ton dossier est validé. Tu peux donner tes cours sur Lisungi.', '/espace-mentor');
        return $u;
    });
    courrier($u['email'], $valide ? 'dossier-valide' : 'dossier-refuse', ['prenom' => $u['prenom'], 'motif' => (string) $motif]);
    dossier($id);
}

function diplome(int $id): never
{
    exiger('admin');
    $d = ligne('SELECT nom_fichier, chemin, type_mime FROM diplomes WHERE id = ?', [$id]) ?? throw new Refus(404, 'Ce diplôme n’existe pas.');
    $f = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/diplomes/' . basename($d['chemin']);
    if (!is_file($f)) throw new Refus(404, 'Le fichier est introuvable.');
    $clair = ouvrirDiplome((string) file_get_contents($f), basename($d['chemin']));
    header('Content-Type: ' . $d['type_mime']);
    header('Content-Length: ' . strlen($clair));
    header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($d['nom_fichier']));
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    echo $clair;
    exit;
}

/** Les chiffres des graphiques du résumé. Les semaines commencent le lundi. */
function graphiques(): never
{
    exiger('admin');
    $lundi = strtotime('monday this week');
    $semaines = fn(int $de, int $a) => array_map(fn($i) => date('Y-m-d', strtotime(($i < 0 ? $i : "+$i") . ' week', $lundi)), range($de, $a));
    $parSemaine = function (string $requete, array $jours) {
        $r = [];
        foreach (sql($requete, [$jours[0], date('Y-m-d', strtotime('+1 week', strtotime(end($jours))))])->fetchAll() as $l) $r[$l['lundi']] = $l;
        return $r;
    };
    $s1 = $semaines(-7, 0);
    $i = $parSemaine("SELECT DATE(created_at) - INTERVAL WEEKDAY(created_at) DAY AS lundi, CAST(SUM(role = 'etudiant') AS SIGNED) AS etudiants, CAST(SUM(role = 'mentor') AS SIGNED) AS mentors FROM utilisateurs WHERE role <> 'admin' AND created_at >= ? AND created_at < ? GROUP BY lundi", $s1);
    $s2 = $semaines(-4, 3);
    $s = $parSemaine("SELECT DATE(c.debut) - INTERVAL WEEKDAY(c.debut) DAY AS lundi, COUNT(*) AS n FROM seances s JOIN creneaux c ON c.id = s.creneau_id WHERE s.statut IN ('confirmee', 'terminee') AND c.debut >= ? AND c.debut < ? GROUP BY lundi", $s2);
    // Chiffre d'affaires : le prix des cours acceptés. Un cours annulé ou refusé n'y est plus.
    $debutMois = date('Y-m-01');
    $moisSuivant = date('Y-m-d', strtotime("$debutMois +1 month"));
    $mois = array_map(fn($i) => date('Y-m-d', strtotime("$debutMois " . ($i < 0 ? $i : "+$i") . ' month')), range(-4, 1));
    $total = ligne("SELECT COALESCE(SUM(s.prix), 0) AS total, COALESCE(SUM(IF(c.fin < ?, s.prix, 0)), 0) AS donnes, COALESCE(SUM(IF(c.fin >= ?, s.prix, 0)), 0) AS a_venir, COALESCE(SUM(IF(c.debut >= ? AND c.debut < ?, s.prix, 0)), 0) AS ce_mois, COUNT(*) AS cours
                      FROM seances s JOIN creneaux c ON c.id = s.creneau_id WHERE s.statut IN ('confirmee', 'terminee')", [date('Y-m-d H:i:s'), date('Y-m-d H:i:s'), $debutMois, $moisSuivant]);
    $parMois = array_column(sql("SELECT DATE_FORMAT(c.debut, '%Y-%m-01') AS mois, SUM(s.prix) AS n FROM seances s JOIN creneaux c ON c.id = s.creneau_id WHERE s.statut IN ('confirmee', 'terminee') AND c.debut >= ? AND c.debut < ? GROUP BY mois", [$mois[0], date('Y-m-d', strtotime(end($mois) . ' +1 month'))])->fetchAll(), 'n', 'mois');
    repondre([
        'affaires' => array_map(floatval(...), $total) + ['mois' => array_map(fn($m) => ['mois' => $m, 'n' => (float) ($parMois[$m] ?? 0)], $mois)],
        'inscriptions' => array_map(fn($j) => ['lundi' => $j, 'etudiants' => (int) ($i[$j]['etudiants'] ?? 0), 'mentors' => (int) ($i[$j]['mentors'] ?? 0)], $s1),
        'seances' => array_map(fn($j) => ['lundi' => $j, 'n' => (int) ($s[$j]['n'] ?? 0)], $s2),
        'filieres' => sql("SELECT filiere AS nom, COUNT(*) AS n FROM utilisateurs WHERE role = 'etudiant' AND filiere IS NOT NULL GROUP BY filiere ORDER BY n DESC, filiere")->fetchAll(),
        'statuts' => sql('SELECT statut AS nom, COUNT(*) AS n FROM seances GROUP BY statut')->fetchAll(),
    ]);
}
