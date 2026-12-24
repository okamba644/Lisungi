<?php
declare(strict_types=1);

// Fichiers, photos et notes vocales du chat. Chiffrés sur le disque avec la même clé que les messages,
// dans /donnees/pieces. Seuls l'étudiant et le mentor de la conversation peuvent les ouvrir.
const PIECE_MAX = 10 * 1024 * 1024;
const PIECES_PAR_PERSONNE = 500 * 1024 * 1024;
const AUDIOS = ['audio/webm' => 'audio/webm', 'video/webm' => 'audio/webm', 'audio/ogg' => 'audio/ogg', 'application/ogg' => 'audio/ogg', 'video/ogg' => 'audio/ogg', 'audio/mp4' => 'audio/mp4', 'video/mp4' => 'audio/mp4', 'audio/x-m4a' => 'audio/mp4', 'audio/mpeg' => 'audio/mpeg'];
const OFFICE = [
    'docx' => ['word/', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    'xlsx' => ['xl/', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    'pptx' => ['ppt/', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
];

function rangement(): string
{
    $d = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/pieces';
    if (!is_dir($d)) @mkdir($d, 0700, true);
    return $d;
}

/** Type réel du fichier, d'après son contenu. Le nom seul ne suffit jamais. */
function typePiece(string $chemin, string $contenu, string $nom, bool $vocal): array
{
    $mime = (string) (new finfo(FILEINFO_MIME_TYPE))->file($chemin);
    if ($vocal) return isset(AUDIOS[$mime]) ? ['audio', AUDIOS[$mime]] : throw new Refus(422, 'Cette note vocale ne peut pas être lue.');
    if (in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true) && @getimagesize($chemin)) return ['image', $mime];
    if ($mime === 'application/pdf') return ['fichier', $mime];
    $fin = strtolower(pathinfo($nom, PATHINFO_EXTENSION));
    if ($fin === 'txt' && $mime === 'text/plain') return ['fichier', 'text/plain'];
    // Word, Excel et PowerPoint récents, sans macro.
    if (isset(OFFICE[$fin]) && str_starts_with($contenu, "PK\x03\x04") && str_contains($contenu, '[Content_Types].xml') && str_contains($contenu, OFFICE[$fin][0]) && !str_contains($contenu, 'vbaProject')) return ['fichier', OFFICE[$fin][1]];
    throw new Refus(422, 'Envoie une photo, un PDF, un fichier Word, Excel, PowerPoint ou texte.');
}

function lienPiece(string $chemin, int $conversation, int $auteur): string
{
    return "piece:$conversation:$auteur:$chemin";
}

function joindre(int $id): never
{
    $u = correspondant();
    $c = maConversation($id, $u);
    $f = $_FILES['fichier'] ?? null;
    if (!$f || is_array($f['error']) || $f['error'] === UPLOAD_ERR_NO_FILE) throw new Refus(422, 'Choisis un fichier.');
    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['size'] > PIECE_MAX) throw new Refus(422, 'Ce fichier est trop lourd : 10 Mo maximum.');
    if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] < 1) throw new Refus(422, 'Le fichier n’est pas arrivé en entier. Réessaie.');
    $contenu = (string) file_get_contents($f['tmp_name']);
    $nom = mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F\/\\\\]+/u', ' ', mb_scrub((string) $f['name']))), 0, 150) ?: 'fichier';
    [$type, $mime] = typePiece($f['tmp_name'], $contenu, $nom, (recu()['vocal'] ?? '') === '1');
    if ($type === 'audio') $nom = 'Note vocale';
    $duree = $type === 'audio' ? max(1, min(300, (int) (recu()['duree'] ?? 0))) : null;
    $n = ligne('SELECT COALESCE(SUM(p.taille_octets), 0) AS o, COALESCE(SUM(m.created_at > NOW() - INTERVAL 1 HOUR), 0) AS h FROM pieces_jointes p JOIN messages m ON m.id = p.message_id WHERE m.auteur_id = ?', [$u['id']]);
    if ($n['h'] >= 60) throw new Refus(429, 'Beaucoup de fichiers envoyés. Réessaie dans une heure.');
    if ($n['o'] + strlen($contenu) > PIECES_PAR_PERSONNE) throw new Refus(422, 'Tu as atteint la limite de 500 Mo de fichiers envoyés.');

    $chemin = bin2hex(random_bytes(16));
    $sel = random_bytes(SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES);
    $code = $sel . sodium_crypto_aead_xchacha20poly1305_ietf_encrypt($contenu, lienPiece($chemin, $c['id'], $u['id']), $sel, cleMessages());
    if (file_put_contents(rangement() . "/$chemin", $code) !== strlen($code)) {
        @unlink(rangement() . "/$chemin");
        throw new RuntimeException('Fichier non enregistré (disque plein ?)');
    }
    try {
        envoyerMessage($u, $c, '', function (int $message) use ($type, $nom, $chemin, $mime, $contenu, $duree, $c, $u) {
            sql('INSERT INTO pieces_jointes (message_id, type, nom, chemin, type_mime, taille_octets, duree) VALUES (?, ?, ?, ?, ?, ?, ?)', [$message, $type, chiffrer($nom, $c['id'], $u['id']), $chemin, $mime, strlen($contenu), $duree]);
        });
    } catch (Throwable $e) {
        @unlink(rangement() . "/$chemin");
        throw $e;
    }
    repondre(['ok' => true], 201);
}

function ouvrirPiece(int $id): never
{
    $u = correspondant();
    $p = ligne('SELECT p.*, m.conversation_id, m.auteur_id FROM pieces_jointes p JOIN messages m ON m.id = p.message_id JOIN conversations c ON c.id = m.conversation_id WHERE p.id = ? AND (c.etudiant_id = ? OR c.mentor_id = ?)', [$id, $u['id'], $u['id']]) ?? throw new Refus(404, 'Ce fichier n’existe pas.');
    session_write_close();
    $code = (string) @file_get_contents(rangement() . '/' . basename($p['chemin']));
    $l = SODIUM_CRYPTO_AEAD_XCHACHA20POLY1305_IETF_NPUBBYTES;
    $clair = strlen($code) > $l ? sodium_crypto_aead_xchacha20poly1305_ietf_decrypt(substr($code, $l), lienPiece($p['chemin'], $p['conversation_id'], $p['auteur_id']), substr($code, 0, $l), cleMessages()) : false;
    if ($clair === false) throw new Refus(404, 'Ce fichier est introuvable ou abîmé.');
    unset($code);
    $nom = dechiffrer($p['nom'], $p['conversation_id'], $p['auteur_id']);
    header("Content-Type: {$p['type_mime']}" . ($p['type_mime'] === 'text/plain' ? '; charset=utf-8' : ''));
    header('Content-Disposition: ' . ($p['type'] === 'fichier' ? 'attachment' : 'inline') . "; filename*=UTF-8''" . rawurlencode($nom));
    header('Cache-Control: private, max-age=3600');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox");
    header('Accept-Ranges: bytes');
    $total = strlen($clair);
    // L'iPhone demande les sons par morceaux.
    if (preg_match('/^bytes=(\d+)-(\d*)$/', $_SERVER['HTTP_RANGE'] ?? '', $m) && (int) $m[1] < $total) {
        $fin = $m[2] === '' ? $total - 1 : min((int) $m[2], $total - 1);
        if ($fin >= (int) $m[1]) {
            http_response_code(206);
            header("Content-Range: bytes $m[1]-$fin/$total");
            $clair = substr($clair, (int) $m[1], $fin - (int) $m[1] + 1);
        }
    }
    header('Content-Length: ' . strlen($clair));
    echo $clair;
    exit;
}

/** Les fichiers à effacer du disque quand un compte disparaît. */
function piecesDe(int $id): array
{
    return array_column(sql('SELECT p.chemin FROM pieces_jointes p JOIN messages m ON m.id = p.message_id JOIN conversations c ON c.id = m.conversation_id WHERE c.etudiant_id = ? OR c.mentor_id = ?', [$id, $id])->fetchAll(), 'chemin');
}
