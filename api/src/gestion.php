<?php
declare(strict_types=1);

// Le super admin crée, modifie, bloque et supprime les étudiants et les mentors.
// Un compte admin ne se touche jamais d'ici : il se gère avec creer-admin.php.

function compteGere(int $id): array
{
    return ligne("SELECT u.id, u.role, u.prenom, u.nom, u.email, u.photo, u.nationalite, u.filiere, u.ville, u.au_maroc_depuis, u.actif, d.id AS dossier, d.formation, d.description, d.statut
                    FROM utilisateurs u LEFT JOIN dossiers_mentors d ON d.utilisateur_id = u.id
                   WHERE u.id = ? AND u.role IN ('etudiant', 'mentor')", [$id]) ?? throw new Refus(404, 'Ce compte n’existe pas.');
}

function lireCompte(int $id): never
{
    exiger('admin');
    repondre(compteGere($id));
}

/** Crée un compte, ou modifie celui qui a ce numéro. */
function garderCompte(int $id = 0): never
{
    $admin = exiger('admin');
    $avant = $id ? compteGere($id) : null;
    $role = $avant['role'] ?? (recu()['role'] ?? '');
    if (!in_array($role, ['etudiant', 'mentor'], true)) throw new Refus(422, 'Choisis Étudiant ou Mentor.');
    $mentor = $role === 'mentor';
    $prenom = texte('prenom', 'Prénom', 100);
    $nom = texte('nom', 'Nom', 100);
    $email = email();
    $mdp = recu()['mot_de_passe'] ?? '';
    $hache = is_string($mdp) && $mdp !== '' ? verifierMotDePasse($mdp) : null;
    if (!$id && !$hache) throw new Refus(422, 'Choisis un premier mot de passe pour cette personne.');
    $ville = villeRecue();
    $valeurs = [$prenom, $nom, $email, texte('nationalite', 'Nationalité', 100), $ville, arrivee(), texte('filiere', 'Filière', 150)];
    // Un mentor inscrit qui n'a pas encore envoyé son dossier garde ce choix.
    $avecDossier = $mentor && (!$id || $avant['dossier']);
    $formation = $avecDossier ? texte('formation', 'Formation', 190) : null;
    $description = $avecDossier ? texte('description', 'Présentation', 3000) : null;

    try {
        $id = ensemble(function () use ($id, $admin, $role, $avecDossier, $valeurs, $hache, $formation, $description): int {
            if ($id) {
                sql('UPDATE utilisateurs SET prenom = ?, nom = ?, email = ?, nationalite = ?, ville = ?, au_maroc_depuis = ?, filiere = ? WHERE id = ?', [...$valeurs, $id]);
                if ($hache) sql('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', [$hache, $id]);
                if ($avecDossier) sql('UPDATE dossiers_mentors SET formation = ?, description = ? WHERE utilisateur_id = ?', [$formation, $description, $id]);
                return $id;
            }
            sql('INSERT INTO utilisateurs (prenom, nom, email, nationalite, ville, au_maroc_depuis, filiere, role, mot_de_passe, profil_complet) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)', [...$valeurs, $role, $hache]);
            $id = (int) base()->lastInsertId();
            if ($avecDossier) { // créé par l'admin : déjà accepté
                sql("INSERT INTO dossiers_mentors (utilisateur_id, formation, description, statut, envoye_le, traite_par, traite_le) VALUES (?, ?, ?, 'valide', NOW(), ?, NOW())", [$id, $formation, $description, $admin['id']]);
                donnerAdresse(['id' => $id, 'prenom' => $valeurs[0], 'nom' => $valeurs[1]]);
            }
            return $id;
        });
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062) throw new Refus(409, 'Un autre compte utilise déjà cet e-mail.');
        throw $e;
    }
    repondre(compteGere($id));
}

function bloquerCompte(int $id): never
{
    exiger('admin');
    compteGere($id);
    $actif = recu()['actif'] ?? null;
    if (!is_bool($actif)) throw new Refus(422, 'Choix inconnu.');
    sql('UPDATE utilisateurs SET actif = ? WHERE id = ?', [(int) $actif, $id]);
    repondre(compteGere($id));
}

function supprimerCompte(int $id): never
{
    exiger('admin');
    effacer(compteGere($id));
    repondre(['ok' => true]);
}

/** Efface la personne, ses fichiers et tout ce qui lui appartient. */
function effacer(array $u): void
{
    if (ligne('SELECT s.id FROM seances s JOIN offres o ON o.id = s.offre_id WHERE s.etudiant_id = ? OR o.mentor_id = ? LIMIT 1', [$u['id'], $u['id']]))
        throw new Refus(409, 'Ce compte a des séances : on garde leur trace et leurs factures. Il peut être bloqué, mais pas supprimé.');
    $diplomes = array_column(sql('SELECT x.chemin FROM diplomes x JOIN dossiers_mentors d ON d.id = x.dossier_id WHERE d.utilisateur_id = ?', [$u['id']])->fetchAll(), 'chemin');
    $pieces = piecesDe((int) $u['id']);
    sql('DELETE FROM utilisateurs WHERE id = ?', [$u['id']]);
    sql('DELETE FROM tentatives_connexion WHERE email = ?', [$u['email']]);
    foreach ($diplomes as $c) @unlink((getenv('DOSSIER_DONNEES') ?: '/donnees') . '/diplomes/' . basename($c));
    foreach ($pieces as $c) @unlink(rangement() . '/' . basename($c));
    retirerPhoto($u['photo']);
}
