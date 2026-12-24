<?php
declare(strict_types=1);

// Les e-mails attendent dans /donnees/courriers, puis partent par la boîte réglée dans .env.
// Si la connexion coupe, rien n'est perdu : on réessaie plus tard, pendant trois jours.
const SUJETS = [
    'dossier-recu' => 'On a bien reçu ton dossier de mentor',
    'dossier-valide' => 'Ton dossier de mentor est accepté',
    'dossier-refuse' => 'Ton dossier de mentor est à corriger',
    'seance' => '', // le titre de la notification sert d'objet
    'contact' => '',
    'mot-de-passe' => 'Choisis un nouveau mot de passe',
    'essai' => 'Les e-mails de Lisungi fonctionnent',
];

function fileCourriers(): string
{
    $d = (getenv('DOSSIER_DONNEES') ?: '/donnees') . '/courriers';
    if (!is_dir($d)) @mkdir($d, 0700, true);
    return $d;
}

function courrierRegle(): bool
{
    return getenv('EMAIL_COMPTE') && getenv('EMAIL_MOT_DE_PASSE');
}

/** Met un e-mail en attente. Un souci ici ne doit jamais bloquer la personne. */
function courrier(string $a, string $modele, array $valeurs): void
{
    try {
        $f = fileCourriers() . '/' . sprintf('%.4f', microtime(true)) . '-' . bin2hex(random_bytes(4));
        file_put_contents("$f.tmp", json_encode(['a' => $a, 'modele' => $modele, 'valeurs' => $valeurs], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        rename("$f.tmp", "$f.json");
        touch(fileCourriers() . '/essai', 1); // à envoyer tout de suite
    } catch (Throwable $e) {
        error_log((string) $e);
    }
}

function envoyerCourriers(): void
{
    if (!courrierRegle()) return;
    $file = fileCourriers();
    if (!($lettres = glob("$file/*.json"))) return;
    clearstatcache();
    if (is_file("$file/essai") && filemtime("$file/essai") > time() - 60) return; // un essai par minute au plus
    $verrou = fopen("$file/verrou", 'c');
    if (!$verrou || !flock($verrou, LOCK_EX | LOCK_NB)) return;
    touch("$file/essai");
    set_time_limit(180);
    foreach ($lettres as $f) {
        if (!is_file($f)) continue;
        $l = json_decode((string) file_get_contents($f), true);
        if (!is_array($l) || filemtime($f) < time() - 3 * 86400) { error_log('E-mail abandonné après trois jours.'); unlink($f); continue; }
        try {
            for ($n = 1; ; $n++) { // trois essais de suite, pour une petite coupure
                try { poster($l['a'], $l['modele'], $l['valeurs']); break; }
                catch (AdresseRefusee $e) { throw $e; }
                catch (Throwable $e) { if ($n === 3 || in_array($e->getCode(), [534, 535], true)) throw $e; sleep(2); }
            }
            unlink($f);
        } catch (AdresseRefusee $e) {
            error_log('E-mail refusé : ' . $e->getMessage());
            unlink($f);
        } catch (Throwable $e) {
            error_log('E-mail non envoyé, nouvel essai plus tard : ' . $e->getMessage());
            break;
        }
    }
}

final class AdresseRefusee extends RuntimeException {}

/** Envoie un e-mail tout de suite, par une connexion chiffrée. */
function poster(string $a, string $modele, array $valeurs): void
{
    $compte = (string) getenv('EMAIL_COMPTE');
    $serveur = getenv('EMAIL_SERVEUR') ?: 'smtp.gmail.com';
    if (!isset(SUJETS[$modele]) || preg_match('/[\r\n<>]/', $a . $compte)) throw new AdresseRefusee('adresse ou modèle invalide');
    $site = rtrim(getenv('ADRESSE_SITE') ?: 'http://localhost:8080', '/');
    $html = (string) file_get_contents(__DIR__ . "/../emails/$modele.html");
    $remplace = ['{{lien}}' => htmlspecialchars("$site/connexion/")];
    foreach ($valeurs as $cle => $v) $remplace['{{' . $cle . '}}'] = nl2br(htmlspecialchars((string) $v));
    $html = strtr((string) preg_replace('/<!--.*?-->/s', '', $html), $remplace);
    $simple = (string) preg_replace('#<a href="([^"]+)"[^>]*>(.*?)</a>#s', '$2 : $1', (string) preg_replace('#^.*?<body[^>]*>#s', '', $html));
    $simple = html_entity_decode(trim((string) preg_replace("/\s*\n\s*/", "\n\n", strip_tags(str_replace(['</tr>', '<br>'], "\n", $simple)))), ENT_QUOTES | ENT_HTML5);

    $f = 'lisungi-' . bin2hex(random_bytes(12));
    $partie = fn(string $type, string $t) => "--$f\r\nContent-Type: $type; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($t));
    // Pour la page Contact : « Répondre » écrit à la personne, pas à Lisungi.
    $vers = $valeurs['repondre'] ?? '';
    $vers = filter_var($vers, FILTER_VALIDATE_EMAIL) && !preg_match('/[\r\n<>]/', $vers) ? "Reply-To: <$vers>\r\n" : '';
    $lettre = "From: Lisungi <$compte>\r\nTo: <$a>\r\n{$vers}Subject: =?UTF-8?B?" . base64_encode(SUJETS[$modele] ?: (string) ($valeurs['titre'] ?? 'Lisungi')) . "?=\r\nDate: " . date(DATE_RFC2822)
        . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . '@' . substr(strrchr($compte, '@') ?: '@lisungi', 1) . ">\r\nAuto-Submitted: auto-generated\r\nMIME-Version: 1.0\r\nContent-Type: multipart/alternative; boundary=\"$f\"\r\n\r\n"
        . $partie('text/plain', $simple) . $partie('text/html', $html) . "--$f--\r\n";

    $c = @stream_socket_client("ssl://$serveur:" . (getenv('EMAIL_PORT') ?: '465'), $no, $err, 20);
    if (!$c) throw new RuntimeException("connexion à $serveur impossible" . ($err ? " ($err)" : ''));
    stream_set_timeout($c, 30);
    $dire = function (?string $ordre, int ...$attendu) use ($c): string {
        if ($ordre !== null && @fwrite($c, "$ordre\r\n") === false) throw new RuntimeException('connexion coupée');
        do {
            $r = fgets($c, 2048);
            if ($r === false) throw new RuntimeException('connexion coupée');
        } while (($r[3] ?? ' ') === '-');
        if (!in_array((int) $r, $attendu, true)) throw new RuntimeException(trim($r), (int) $r);
        return $r;
    };
    try {
        $dire(null, 220);
        $dire('EHLO lisungi', 250);
        // Google affiche le mot de passe d'application avec des espaces.
        $dire('AUTH PLAIN ' . base64_encode("\0$compte\0" . str_replace(' ', '', (string) getenv('EMAIL_MOT_DE_PASSE'))), 235);
        $dire("MAIL FROM:<$compte>", 250);
        try {
            $dire("RCPT TO:<$a>", 250, 251);
        } catch (RuntimeException $e) {
            throw $e->getCode() >= 550 && $e->getCode() < 555 ? new AdresseRefusee($e->getMessage()) : $e;
        }
        $dire('DATA', 354);
        $dire($lettre . '.', 250);
        @fwrite($c, "QUIT\r\n");
    } finally {
        fclose($c);
    }
}
