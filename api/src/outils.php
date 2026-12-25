<?php
declare(strict_types=1);

/** Erreur prévue : le message est montré à la personne. */
final class Refus extends RuntimeException
{
    public function __construct(public readonly int $statut, string $message)
    {
        parent::__construct($message);
    }
}

function base(): PDO
{
    static $pdo = null;
    return $pdo ??= new PDO(
        sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', getenv('BASE_HOTE') ?: 'base', getenv('BASE_PORT') ?: '3306', getenv('BASE_NOM') ?: 'lisungi'),
        getenv('BASE_UTILISATEUR') ?: 'lisungi',
        getenv('BASE_MOT_DE_PASSE') ?: '',
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ],
    );
}

/** Toutes les valeurs passent par des paramètres : pas d'injection SQL possible. */
function sql(string $requete, array $valeurs = []): PDOStatement
{
    $r = base()->prepare($requete);
    $r->execute($valeurs);
    return $r;
}

function ligne(string $requete, array $valeurs = []): ?array
{
    return sql($requete, $valeurs)->fetch() ?: null;
}

/** Tout réussit, ou rien n'est enregistré. */
function ensemble(callable $travail): mixed
{
    base()->beginTransaction();
    try {
        $resultat = $travail();
        base()->commit();
        return $resultat;
    } catch (Throwable $e) {
        base()->rollBack();
        throw $e;
    }
}

function repondre(mixed $donnees, int $statut = 200): never
{
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
    http_response_code($statut);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    // La personne a déjà sa réponse : les e-mails partent ensuite, sans la faire attendre.
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
        try { envoyerCourriers(); } catch (Throwable $e) { error_log((string) $e); }
    }
    exit;
}

/** Données envoyées par le formulaire (JSON ou formulaire avec fichiers). */
function recu(): array
{
    static $corps = null;
    if ($corps !== null) return $corps;
    if (str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        $lu = json_decode(file_get_contents('php://input') ?: '', true);
        return $corps = is_array($lu) ? $lu : [];
    }
    return $corps = $_POST;
}

function texte(string $cle, string $nom, int $max, bool $requis = true): ?string
{
    $v = recu()[$cle] ?? '';
    $v = is_string($v) ? trim($v) : '';
    if (!mb_check_encoding($v, 'UTF-8')) throw new Refus(422, "$nom : texte illisible.");
    if ($v === '') return $requis ? throw new Refus(422, "Remplis le champ « $nom ».") : null;
    if (mb_strlen($v) > $max) throw new Refus(422, "$nom : $max caractères maximum.");
    return $v;
}

function email(): string
{
    $v = mb_strtolower((string) texte('email', 'Adresse e-mail', 190));
    return filter_var($v, FILTER_VALIDATE_EMAIL) ? $v : throw new Refus(422, 'Cette adresse e-mail n’est pas valide.');
}

/** Les listes arrivent en JSON (tableau) ou en formulaire (cle[]). */
function liste(string $cle, array $permis, string $nom): array
{
    $v = recu()[$cle] ?? [];
    $v = is_array($v) ? array_values(array_unique(array_filter($v, fn($x) => in_array($x, $permis, true)))) : [];
    return $v ?: throw new Refus(422, "Choisis au moins une réponse pour « $nom ».");
}

/** Les mots de passe que les robots essaient en premier. */
const TROP_CONNUS = ['12345678', '123456789', '1234567890', '0123456789', '87654321', '11111111', '00000000', 'password', 'password1', 'motdepasse', 'motdepasse1', 'azertyuiop', 'azerty123', 'azerty1234', 'qwertyuiop', 'qwerty123', 'iloveyou', 'jetaime123', 'bonjour123', 'lisungi123', 'lisungi1', 'maroc123', 'maroc2026', 'football', 'admin123', 'abcd1234', 'abc12345', '1q2w3e4r'];

function verifierMotDePasse(string $mdp): string
{
    if (mb_strlen($mdp) < 8) throw new Refus(422, 'Le mot de passe doit avoir 8 caractères minimum.');
    if (in_array(mb_strtolower($mdp), TROP_CONNUS, true) || preg_match('/^(.)\1+$/u', $mdp)) throw new Refus(422, 'Ce mot de passe est trop facile à deviner. Choisis-en un autre.');
    if (strlen($mdp) > 72) throw new Refus(422, 'Le mot de passe est trop long.'); // limite de bcrypt
    return password_hash($mdp, PASSWORD_BCRYPT, ['cost' => 12]);
}

function ouvrirSession(): void
{
    $dossier = getenv('DOSSIER_DONNEES') ?: '/donnees';
    if (!is_dir("$dossier/sessions")) mkdir("$dossier/sessions", 0700, true);
    session_save_path("$dossier/sessions");
    ini_set('session.gc_maxlifetime', (string) (14 * 86400));
    ini_set('session.use_strict_mode', '1');
    session_name('lisungi');
    $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    session_set_cookie_params(['lifetime' => 14 * 86400, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => $https]);
    // Un simple visiteur n'a pas de session : un robot ne peut pas remplir le disque.
    if (isset($_COOKIE['lisungi'])) session_start();
}

/** Change avec le mot de passe : les appareils déjà connectés sont alors déconnectés. */
function marque(?string $hache): string
{
    return substr(hash('sha256', (string) $hache), 0, 20);
}

function entrer(int $id, ?string $hache): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) session_start();
    session_regenerate_id(true);
    $_SESSION['id'] = $id;
    $_SESSION['marque'] = marque($hache);
}

function sortir(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
    setcookie('lisungi', '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
}

/** La personne connectée, relue dans la base à chaque demande. */
function moi(): ?array
{
    if (empty($_SESSION['id'])) return null;
    $u = ligne(
        'SELECT u.id, u.role, u.prenom, u.nom, u.email, u.photo, u.profil_complet, u.mot_de_passe, u.nationalite, u.filiere, u.ville, u.langue, u.avis_messages, u.avis_seances, d.statut, d.motif_refus
           FROM utilisateurs u LEFT JOIN dossiers_mentors d ON d.utilisateur_id = u.id
          WHERE u.id = ? AND u.actif = 1',
        [$_SESSION['id']],
    );
    if (!$u || enAttente($u) || !hash_equals(marque($u['mot_de_passe']), (string) ($_SESSION['marque'] ?? ''))) return null;
    sql('UPDATE utilisateurs SET vu_le = NOW() WHERE id = ? AND (vu_le IS NULL OR vu_le < NOW() - INTERVAL 1 MINUTE)', [$u['id']]);
    return $u;
}

/** Un mentor dont le dossier est en vérification n'est jamais connecté. */
function enAttente(array $u): bool
{
    return $u['role'] === 'mentor' && $u['statut'] === 'a_valider';
}

function exiger(string $role): array
{
    $moi = moi() ?? throw new Refus(401, 'Connecte-toi pour continuer.');
    return $moi['role'] === $role ? $moi : throw new Refus(403, 'Tu n’as pas accès à cette page.');
}

/** Où la personne arrive, selon son rôle et l'avancement de son inscription. */
function espace(array $u): string
{
    return match (true) {
        $u['role'] === 'admin' => '/admin',
        $u['role'] === 'etudiant' => $u['profil_complet'] ? '/tableau-de-bord' : '/inscription/profil',
        $u['statut'] === null => '/inscription/mentor/dossier',
        $u['statut'] === 'valide' => '/espace-mentor',
        default => '/inscription/mentor/verification',
    };
}

function notifier(int $id, string $type, string $titre, string $texte, string $lien): void
{
    sql('INSERT INTO notifications (utilisateur_id, type, titre, texte, lien) VALUES (?, ?, ?, ?, ?)', [$id, $type, $titre, $texte, $lien]);
}

function compte(?array $u): ?array
{
    if (!$u) return null;
    $avis = sql('SELECT id, type, titre, texte, lien, lue_le IS NULL AS nouveau, created_at FROM notifications WHERE utilisateur_id = ? ORDER BY id DESC LIMIT 20', [$u['id']])->fetchAll();
    return [
        'prenom' => $u['prenom'], 'nom' => $u['nom'], 'email' => $u['email'], 'role' => $u['role'], 'photo' => $u['photo'],
        'ville' => $u['ville'], 'filiere' => $u['filiere'], 'langue' => $u['langue'], 'avis_messages' => (bool) $u['avis_messages'], 'avis_seances' => (bool) $u['avis_seances'],
        'messages' => $u['role'] === 'admin' ? (int) ligne('SELECT COUNT(*) AS n FROM messages_contact WHERE traite_le IS NULL')['n'] : nonLus((int) $u['id']),
        'espace' => espace($u), 'statut' => $u['statut'], 'motif' => $u['motif_refus'],
        'avis' => array_map(fn($a) => ['id' => (int) $a['id'], 'titre' => $a['titre'], 'texte' => $a['texte'], 'type' => $a['type'], 'lien' => $a['lien'] ?? espace($u), 'nouveau' => (bool) $a['nouveau'], 'le' => $a['created_at']], $avis),
    ];
}
