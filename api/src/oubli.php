<?php
declare(strict_types=1);

// Mot de passe oublié : un lien par e-mail, valable une heure et une seule fois.

function demanderLien(): never
{
    $email = email();
    sql('DELETE FROM reinitialisations_mot_de_passe WHERE created_at < NOW() - INTERVAL 1 DAY');
    $n = ligne('SELECT COALESCE(SUM(email = ?), 0) AS e, COUNT(*) AS t FROM reinitialisations_mot_de_passe WHERE created_at > NOW() - INTERVAL 1 HOUR', [$email]);
    $u = ligne('SELECT prenom, email FROM utilisateurs WHERE email = ? AND actif = 1', [$email]);
    if ($u && $n['e'] < 3 && $n['t'] < 200) {
        $jeton = bin2hex(random_bytes(32));
        // La base ne garde qu'une empreinte : la lire ne permet pas de changer un mot de passe.
        sql('INSERT INTO reinitialisations_mot_de_passe (email, jeton_hache, expire_le) VALUES (?, ?, NOW() + INTERVAL 1 HOUR)', [$email, hash('sha256', $jeton)]);
        $site = rtrim(getenv('ADRESSE_SITE') ?: 'http://localhost:8080', '/');
        // Après le #, le code n'est jamais envoyé au serveur avec l'adresse de la page, ni gardé dans ses journaux.
        courrier($u['email'], 'mot-de-passe', ['prenom' => $u['prenom'], 'lien' => "$site/mot-de-passe/nouveau/#$jeton"]);
    }
    repondre(['ok' => true]); // même réponse si l'adresse n'existe pas : on ne dit pas qui est inscrit
}

function choisirMotDePasse(): never
{
    $jeton = recu()['jeton'] ?? '';
    $d = is_string($jeton) && preg_match('/^[a-f0-9]{64}$/', $jeton) ? ligne('SELECT email FROM reinitialisations_mot_de_passe WHERE jeton_hache = ? AND expire_le > NOW()', [hash('sha256', $jeton)]) : null;
    $u = $d ? ligne('SELECT id, role, prenom, email FROM utilisateurs WHERE email = ? AND actif = 1', [$d['email']]) : null;
    if (!$u) throw new Refus(410, 'Ce lien n’est plus valable. Demande un nouveau lien.');
    $mdp = recu()['mot_de_passe'] ?? '';
    $mdp = is_string($mdp) ? $mdp : '';
    if ($u['role'] === 'admin' && mb_strlen($mdp) < 12) throw new Refus(422, 'Mot de passe trop court : 12 caractères minimum pour un admin.');
    $hache = verifierMotDePasse($mdp);
    ensemble(function () use ($u, $hache) {
        sql('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', [$hache, $u['id']]); // déconnecte tous ses appareils
        sql('DELETE FROM reinitialisations_mot_de_passe WHERE email = ?', [$u['email']]);
        sql('DELETE FROM tentatives_connexion WHERE email = ?', [$u['email']]);
    });
    courrier($u['email'], 'seance', ['titre' => 'Ton mot de passe a changé', 'prenom' => $u['prenom'], 'texte' => 'Le mot de passe de ton compte Lisungi vient d’être changé. Si ce n’est pas toi, demande tout de suite un nouveau lien avec « Mot de passe oublié ».']);
    repondre(['ok' => true]);
}
