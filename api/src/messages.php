<?php
declare(strict_types=1);

// Messagerie privée entre un étudiant et un mentor.
// Les textes sont chiffrés avant d'entrer dans la base. La clé est ailleurs, dans /donnees :
// une copie de la base seule ne permet pas de les lire. Il faut donc sauvegarder les deux.

function cleMessages(): string
{
    static $cle = null;
    if ($cle !== null) return $cle;
    $f = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/cle-messages';
    if (!is_file($f)) {
        $essai = $f . '.' . bin2hex(random_bytes(6));
        file_put_contents($essai, random_bytes(SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_KEYBYTES));
        chmod($essai, 0600);
        @link($essai, $f); // si deux personnes écrivent en même temps, une seule clé est gardée
        unlink($essai);
    }
    $cle = (string) file_get_contents($f);
    return strlen($cle) === SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_KEYBYTES ? $cle : throw new RuntimeException('Clé des messages invalide');
}

/** Le texte est lié à sa conversation et à son auteur : impossible de le déplacer dans la base sans que ça se voie. */
function chiffrer(string $texte, int $conversation, int $auteur): string
{
    $n = random_bytes(SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES);
    return 'v1:' . base64_encode($n . sodium_crypto_aead_xchacha20poly1305_ietf_encrypt($texte, "$conversation:$auteur", $n, cleMessages()));
}

function dechiffrer(string $code, int $conversation, int $auteur): string
{
    $brut = str_starts_with($code, 'v1:') ? base64_decode(substr($code, 3), true) : false;
    $l = SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES;
    $clair = $brut !== false && strlen($brut) > $l ? sodium_crypto_aead_xchacha20poly1305_ietf_decrypt(substr($brut, $l), "$conversation:$auteur", substr($brut, 0, $l), cleMessages()) : false;
    return $clair === false ? 'Message illisible.' : $clair;
}

/** Le mot joint à une demande de séance, chiffré lui aussi. Il est lié à l'étudiant qui l'a écrit. */
function ouvrirMot(?string $mot, int $etudiant): ?string
{
    return $mot !== null && str_starts_with($mot, 'v1:') ? dechiffrer($mot, 0, $etudiant) : $mot;
}

/** Les diplômes sont chiffrés sur le disque, chacun lié à son fichier. */
function chiffrerDiplome(string $contenu, string $chemin): string
{
    $n = random_bytes(SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES);
    return 'LSG1' . $n . sodium_crypto_aead_xchacha20poly1305_ietf_encrypt($contenu, "diplome:$chemin", $n, cleMessages());
}

function ouvrirDiplome(string $code, string $chemin): string
{
    if (!str_starts_with($code, 'LSG1')) return $code; // déposé avant le chiffrement
    $l = SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES;
    $clair = strlen($code) > $l + 4 ? sodium_crypto_aead_xchacha20poly1305_ietf_decrypt(substr($code, 4 + $l), "diplome:$chemin", substr($code, 4, $l), cleMessages()) : false;
    return $clair === false ? throw new Refus(404, 'Ce diplôme est abîmé.') : $clair;
}

/** Un étudiant ou un mentor accepté. Le super admin n'a pas accès aux messages. */
function correspondant(): array
{
    $u = connecte();
    if ($u['role'] === 'mentor') return mentorValide();
    return $u['role'] === 'etudiant' && $u['profil_complet'] ? $u : throw new Refus(403, 'Tu n’as pas accès aux messages.');
}

/** La conversation, seulement si la personne en fait partie. */
function maConversation(int $id, array $u): array
{
    return ligne('SELECT id, etudiant_id, mentor_id FROM conversations WHERE id = ? AND (etudiant_id = ? OR mentor_id = ?)', [$id, $u['id'], $u['id']]) ?? throw new Refus(404, 'Cette conversation n’existe pas.');
}

function nonLus(int $id): int
{
    return (int) ligne('SELECT COUNT(*) AS n FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE (c.etudiant_id = ? OR c.mentor_id = ?) AND m.auteur_id <> ? AND m.lu_le IS NULL', [$id, $id, $id])['n'];
}

function mesConversations(): never
{
    $u = correspondant();
    $moi = $u['role'] === 'mentor' ? 'c.mentor_id' : 'c.etudiant_id';
    $autre = $u['role'] === 'mentor' ? 'c.etudiant_id' : 'c.mentor_id';
    $l = sql("SELECT c.id, CONCAT(a.prenom, ' ', a.nom) AS nom, a.photo, a.filiere, a.actif, a.vu_le > NOW() - INTERVAL 2 MINUTE AS en_ligne, c.dernier_message_le AS le, m.texte, m.auteur_id, (SELECT p.type FROM pieces_jointes p WHERE p.message_id = m.id LIMIT 1) AS piece,
                     (SELECT COUNT(*) FROM messages n WHERE n.conversation_id = c.id AND n.auteur_id <> ? AND n.lu_le IS NULL) AS non_lus
                FROM conversations c JOIN utilisateurs a ON a.id = $autre
                LEFT JOIN messages m ON m.id = (SELECT MAX(x.id) FROM messages x WHERE x.conversation_id = c.id)
               WHERE $moi = ? ORDER BY COALESCE(c.dernier_message_le, c.created_at) DESC LIMIT 200", [$u['id'], $u['id']])->fetchAll();
    repondre(array_map(fn($c) => [
        'id' => $c['id'], 'nom' => $c['nom'], 'photo' => $c['photo'], 'filiere' => $c['filiere'], 'actif' => (bool) $c['actif'], 'en_ligne' => (bool) $c['en_ligne'], 'le' => $c['le'], 'non_lus' => $c['non_lus'],
        'dernier' => $c['texte'] === null ? null : ['moi' => $c['auteur_id'] === $u['id'], 'piece' => $c['piece'], 'texte' => mb_substr(dechiffrer($c['texte'], $c['id'], $c['auteur_id']), 0, 120)],
    ], $l));
}

/** L'étudiant écrit au mentor de son choix. Le mentor écrit seulement à un étudiant qui a demandé une séance. */
function ouvrirConversation(): never
{
    $u = correspondant();
    if ($u['role'] === 'etudiant') {
        $slug = recu()['mentor'] ?? '';
        $m = ligne("SELECT u.id FROM utilisateurs u JOIN dossiers_mentors d ON d.utilisateur_id = u.id WHERE u.slug = ? AND u.role = 'mentor' AND u.actif = 1 AND d.statut = 'valide'", [is_string($slug) ? $slug : '']) ?? throw new Refus(404, 'Ce mentor n’existe pas.');
        $paire = [$u['id'], $m['id']];
    } else {
        $e = recu()['etudiant'] ?? 0;
        $e = is_int($e) ? $e : 0;
        if (!ligne('SELECT s.id FROM seances s JOIN offres o ON o.id = s.offre_id WHERE s.etudiant_id = ? AND o.mentor_id = ? LIMIT 1', [$e, $u['id']])) throw new Refus(403, 'Tu peux écrire à un étudiant quand il a demandé une séance.');
        $paire = [$e, $u['id']];
    }
    repondre(['id' => conversationEntre(...$paire)]);
}

/** Les 200 derniers messages, ou seulement ceux qui suivent « apres ». Ceux de l'autre personne deviennent lus. */
function lireConversation(int $id): never
{
    $u = correspondant();
    $c = maConversation($id, $u);
    $apres = max(0, (int) ($_GET['apres'] ?? 0));
    $l = array_reverse(sql('SELECT id, auteur_id, texte, created_at FROM messages WHERE conversation_id = ? AND id > ? ORDER BY id DESC LIMIT 200', [$c['id'], $apres])->fetchAll());
    if (sql('UPDATE messages SET lu_le = NOW() WHERE conversation_id = ? AND auteur_id <> ? AND lu_le IS NULL', [$c['id'], $u['id']])->rowCount())
        sql("UPDATE notifications SET lue_le = NOW() WHERE utilisateur_id = ? AND type = 'message' AND lue_le IS NULL AND lien = ?", [$u['id'], lienConversation($u['role'], $c['id'])]);
    $pieces = [];
    if ($l) foreach (sql('SELECT p.id, p.message_id, p.type, p.nom, p.taille_octets AS taille, p.duree FROM pieces_jointes p JOIN messages m ON m.id = p.message_id WHERE m.conversation_id = ? AND m.id >= ?', [$c['id'], $l[0]['id']])->fetchAll() as $p) $pieces[$p['message_id']] = $p;
    repondre([
        'messages' => array_map(function ($m) use ($u, $c, $pieces) {
            $p = $pieces[$m['id']] ?? null;
            if ($p) $p = ['id' => $p['id'], 'type' => $p['type'], 'nom' => dechiffrer($p['nom'], $c['id'], $m['auteur_id']), 'taille' => $p['taille'], 'duree' => $p['duree']];
            return ['id' => $m['id'], 'moi' => $m['auteur_id'] === $u['id'], 'texte' => dechiffrer($m['texte'], $c['id'], $m['auteur_id']), 'le' => $m['created_at'], 'piece' => $p];
        }, $l),
        'vu' => (int) ligne('SELECT COALESCE(MAX(id), 0) AS n FROM messages WHERE conversation_id = ? AND auteur_id = ? AND lu_le IS NOT NULL', [$c['id'], $u['id']])['n'],
    ]);
}

function lienConversation(string $role, int $id): string
{
    return ($role === 'mentor' ? '/espace-mentor' : '/espace-etudiant') . "/messages?c=$id";
}

/** La conversation entre ces deux personnes, créée si besoin. */
function conversationEntre(int $etudiant, int $mentor): int
{
    sql('INSERT INTO conversations (etudiant_id, mentor_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id', [$etudiant, $mentor]);
    return (int) ligne('SELECT id FROM conversations WHERE etudiant_id = ? AND mentor_id = ?', [$etudiant, $mentor])['id'];
}

function deposer(int $conversation, int $auteur, string $texte): int
{
    sql('INSERT INTO messages (conversation_id, auteur_id, texte) VALUES (?, ?, ?)', [$conversation, $auteur, chiffrer($texte, $conversation, $auteur)]);
    $n = (int) base()->lastInsertId();
    sql('UPDATE conversations SET dernier_message_le = NOW() WHERE id = ?', [$conversation]);
    return $n;
}

function ecrire(int $id): never
{
    $u = correspondant();
    $c = maConversation($id, $u);
    $texte = (string) texte('texte', 'Message', 2000);
    repondre(['id' => envoyerMessage($u, $c, $texte)], 201);
}

/** Enregistre le message et prévient l'autre personne. « avec » ajoute un fichier dans la même opération. */
function envoyerMessage(array $u, array $c, string $texte, ?callable $avec = null): int
{
    if (ligne('SELECT COUNT(*) AS n FROM messages WHERE auteur_id = ? AND created_at > NOW() - INTERVAL 1 MINUTE', [$u['id']])['n'] >= 20) throw new Refus(429, 'Tu écris trop vite. Attends une minute.');
    $a = ligne('SELECT id, role, prenom, email, actif, avis_messages, vu_le > NOW() - INTERVAL 5 MINUTE AS present FROM utilisateurs WHERE id = ?', [$u['role'] === 'mentor' ? $c['etudiant_id'] : $c['mentor_id']]);
    if (!$a['actif']) throw new Refus(409, 'Cette personne n’est plus sur Lisungi.');
    $lien = lienConversation($a['role'], $c['id']);
    $deja = ligne("SELECT id FROM notifications WHERE utilisateur_id = ? AND type = 'message' AND lue_le IS NULL AND lien = ?", [$a['id'], $lien]);
    $nouveau = ensemble(function () use ($u, $c, $a, $texte, $lien, $deja, $avec): int {
        $n = deposer($c['id'], $u['id'], $texte);
        if ($avec) $avec($n);
        // Une seule notification par conversation tant qu'elle n'est pas lue. Jamais le texte du message.
        if (!$deja) notifier($a['id'], 'message', 'Nouveau message', "{$u['prenom']} {$u['nom']} t’a écrit.", $lien);
        return $n;
    });
    if (!$deja && !$a['present'] && $a['avis_messages']) courrier($a['email'], 'seance', ['titre' => 'Tu as un nouveau message', 'prenom' => $a['prenom'], 'texte' => "{$u['prenom']} {$u['nom']} t’a écrit sur Lisungi. Connecte-toi pour lire son message."]);
    return $nouveau;
}
