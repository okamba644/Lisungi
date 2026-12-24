<?php
declare(strict_types=1);

function connecte(): array
{
    return moi() ?? throw new Refus(401, 'Connecte-toi pour continuer.');
}

/** Redemande le mot de passe avant une action importante. Les essais sont limités, comme à la connexion. */
function confirmer(array $u, string $cle): void
{
    freiner($u['email']);
    $mdp = recu()[$cle] ?? '';
    if (!is_string($mdp) || !password_verify($mdp, (string) $u['mot_de_passe'])) {
        sql('INSERT INTO tentatives_connexion (email, ip) VALUES (?, ?)', [$u['email'], $_SERVER['REMOTE_ADDR'] ?? '']);
        throw new Refus(422, 'Le mot de passe actuel est incorrect.');
    }
}

function changerProfil(): never
{
    $u = connecte();
    $prenom = texte('prenom', 'Prénom', 100);
    $nom = texte('nom', 'Nom', 100);
    $etudiant = $u['role'] === 'etudiant';
    $ville = $u['role'] === 'admin' ? $u['ville'] : villeRecue();
    $filiere = $etudiant ? texte('filiere', 'Filière', 150) : $u['filiere'];
    $photo = photoRecue();
    $album = album();
    try {
        ensemble(function () use ($u, $prenom, $nom, $ville, $filiere, $photo, $album) {
            sql('UPDATE utilisateurs SET prenom = ?, nom = ?, ville = ?, filiere = ? WHERE id = ?', [$prenom, $nom, $ville, $filiere, $u['id']]);
            if ($photo) garderPhoto((int) $u['id'], $photo, $album);
        });
    } catch (Throwable $e) {
        if ($photo) @unlink("$album/{$photo['nom']}");
        throw $e;
    }
    if ($photo) retirerPhoto($u['photo']);
    repondre(['compte' => compte(moi())]);
}

function changerMotDePasse(): never
{
    $u = connecte();
    confirmer($u, 'actuel');
    $nouveau = recu()['nouveau'] ?? '';
    $nouveau = is_string($nouveau) ? $nouveau : '';
    if ($u['role'] === 'admin' && mb_strlen($nouveau) < 12) throw new Refus(422, 'Mot de passe trop court : 12 caractères minimum pour un admin.');
    $hache = verifierMotDePasse($nouveau);
    sql('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', [$hache, $u['id']]);
    sql('DELETE FROM tentatives_connexion WHERE email = ?', [$u['email']]);
    entrer((int) $u['id'], $hache); // cet appareil reste connecté, les autres non
    repondre(['compte' => compte(moi())]);
}

function changerAvis(): never
{
    $u = connecte();
    sql('UPDATE utilisateurs SET avis_messages = ?, avis_seances = ? WHERE id = ?', [(int) ((recu()['avis_messages'] ?? null) === true), (int) ((recu()['avis_seances'] ?? null) === true), $u['id']]);
    repondre(['compte' => compte(moi())]);
}

function changerLangue(): never
{
    $u = connecte();
    $langue = recu()['langue'] ?? '';
    if (!in_array($langue, ['fr', 'en'], true)) throw new Refus(422, 'Cette langue n’est pas encore disponible.');
    sql('UPDATE utilisateurs SET langue = ? WHERE id = ?', [$langue, $u['id']]);
    repondre(['compte' => compte(moi())]);
}

function supprimerMonCompte(): never
{
    $u = connecte();
    if ($u['role'] === 'admin') throw new Refus(403, 'Un compte super admin ne se supprime pas d’ici.');
    confirmer($u, 'actuel');
    effacer($u);
    sortir();
    repondre(['compte' => null, 'vers' => '/']);
}
