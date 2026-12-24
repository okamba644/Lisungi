<?php
declare(strict_types=1);

// Crée le compte super admin, ou change son mot de passe.
// À lancer sur le serveur : docker compose exec api php creer-admin.php
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__ . '/src/outils.php';

function demander(string $question, bool $cache = false): string
{
    echo $question;
    if ($cache && stream_isatty(STDIN)) shell_exec('stty -echo');
    $v = trim((string) fgets(STDIN));
    if ($cache && stream_isatty(STDIN)) { shell_exec('stty echo'); echo "\n"; }
    return $v;
}

try {
    $email = mb_strtolower(demander('Ton e-mail : '));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) throw new Refus(422, 'Cet e-mail n’est pas valide.');
    $u = ligne('SELECT id, role FROM utilisateurs WHERE email = ?', [$email]);
    if ($u && $u['role'] !== 'admin') throw new Refus(409, 'Cet e-mail est déjà pris par un étudiant ou un mentor.');
    $prenom = $u ? '' : demander('Ton prénom : ');
    $nom = $u ? '' : demander('Ton nom : ');
    if (!$u && ($prenom === '' || $nom === '')) throw new Refus(422, 'Il faut un prénom et un nom.');
    $mdp = demander('Ton mot de passe (rien ne s’affiche, 12 caractères minimum) : ', true);
    if (mb_strlen($mdp) < 12) throw new Refus(422, 'Mot de passe trop court : 12 caractères minimum.');
    if ($mdp !== demander('Encore une fois : ', true)) throw new Refus(422, 'Les deux mots de passe sont différents.');
    $hache = verifierMotDePasse($mdp);
    if ($u) sql('UPDATE utilisateurs SET mot_de_passe = ?, actif = 1 WHERE id = ?', [$hache, $u['id']]);
    else sql("INSERT INTO utilisateurs (role, prenom, nom, email, mot_de_passe, profil_complet) VALUES ('admin', ?, ?, ?, ?, 1)", [$prenom, $nom, $email, $hache]);
    echo $u ? "Mot de passe changé.\n" : "Compte super admin créé.\n";
} catch (Refus $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
