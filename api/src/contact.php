<?php
declare(strict_types=1);

// Page « Écris-nous » : le message arrive dans l'admin, dans la cloche, et dans la boîte e-mail de Lisungi.
const SUJETS_CONTACT = ['Une question', 'Un problème sur le site', 'Devenir mentor', 'Un partenariat'];

function contacter(): never
{
    // Champ caché que seuls les robots remplissent.
    if (!empty(recu()['site'])) repondre(['ok' => true], 201);
    $nom = (string) texte('nom', 'Ton nom', 100);
    $email = email();
    $sujet = recu()['sujet'] ?? '';
    if (!in_array($sujet, SUJETS_CONTACT, true)) throw new Refus(422, 'Choisis un sujet.');
    $texte = (string) texte('texte', 'Ton message', 3000);
    $n = ligne('SELECT COALESCE(SUM(email = ?), 0) AS e, COUNT(*) AS t FROM messages_contact WHERE created_at > NOW() - INTERVAL 1 HOUR', [$email]);
    if ($n['e'] >= 5 || $n['t'] >= 100) throw new Refus(429, 'Beaucoup de messages envoyés. Réessaie dans une heure.');
    ensemble(function () use ($nom, $email, $sujet, $texte) {
        sql('INSERT INTO messages_contact (nom, email, sujet, texte) VALUES (?, ?, ?, ?)', [$nom, $email, $sujet, $texte]);
        foreach (sql("SELECT id FROM utilisateurs WHERE role = 'admin' AND actif = 1")->fetchAll() as $a)
            notifier((int) $a['id'], 'message', 'Message pour l’équipe', "$nom : $sujet", '/admin/messages');
    });
    if ($boite = getenv('EMAIL_COMPTE')) courrier($boite, 'contact', ['titre' => "Message de $nom : $sujet", 'nom' => $nom, 'email' => $email, 'sujet' => $sujet, 'texte' => $texte, 'repondre' => $email]);
    repondre(['ok' => true], 201);
}

function messagesRecus(): never
{
    exiger('admin');
    repondre(sql('SELECT id, nom, email, sujet, texte, traite_le IS NOT NULL AS traite, created_at AS le FROM messages_contact ORDER BY traite_le IS NOT NULL, id DESC LIMIT 500')->fetchAll());
}

function traiterMessage(int $id): never
{
    exiger('admin');
    $traite = recu()['traite'] ?? null;
    if (!is_bool($traite)) throw new Refus(422, 'Choix inconnu.');
    sql('UPDATE messages_contact SET traite_le = IF(?, NOW(), NULL) WHERE id = ?', [(int) $traite, $id]);
    messagesRecus();
}

function supprimerMessage(int $id): never
{
    exiger('admin');
    sql('DELETE FROM messages_contact WHERE id = ?', [$id]);
    messagesRecus();
}
