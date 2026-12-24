<?php
declare(strict_types=1);

const CATEGORIES = ['cours' => 'Cours', 'langue' => 'Langue', 'instrument' => 'Instrument', 'loisir' => 'Autre loisir'];
const FORMATS_OFFRE = ['en_ligne', 'presentiel', 'les_deux'];

/** « Grâce Caleb okamba » devient « grace-caleb-okamba ». */
function adresse(string $nom): string
{
    $sans = strtr(mb_strtolower($nom), ['à' => 'a', 'á' => 'a', 'â' => 'a', 'ä' => 'a', 'ã' => 'a', 'å' => 'a', 'ç' => 'c', 'è' => 'e', 'é' => 'e', 'ê' => 'e', 'ë' => 'e', 'ì' => 'i', 'í' => 'i', 'î' => 'i', 'ï' => 'i', 'ñ' => 'n', 'ò' => 'o', 'ó' => 'o', 'ô' => 'o', 'ö' => 'o', 'õ' => 'o', 'ù' => 'u', 'ú' => 'u', 'û' => 'u', 'ü' => 'u', 'ý' => 'y', 'ÿ' => 'y', 'œ' => 'oe', 'æ' => 'ae']);
    return substr(trim((string) preg_replace('/[^a-z0-9]+/', '-', $sans), '-'), 0, 150);
}

function donnerAdresse(array $u): void
{
    $slug = adresse("{$u['prenom']} {$u['nom']}") ?: 'mentor';
    if (ligne('SELECT id FROM utilisateurs WHERE slug = ? AND id <> ?', [$slug, $u['id']])) $slug .= '-' . $u['id'];
    sql('UPDATE utilisateurs SET slug = ? WHERE id = ?', [$slug, $u['id']]);
}

/** Ce que tout le monde peut voir d'un mentor. Jamais son e-mail ni ses diplômes. */
function fiches(string $condition = '1 = 1', array $valeurs = []): array
{
    $mentors = sql("SELECT u.id, u.slug, u.prenom, u.nom, u.photo, u.nationalite, u.filiere, u.ville, u.au_maroc_depuis, d.formation, d.description
                      FROM utilisateurs u JOIN dossiers_mentors d ON d.utilisateur_id = u.id
                     WHERE u.role = 'mentor' AND u.actif = 1 AND d.statut = 'valide' AND u.slug IS NOT NULL AND $condition
                     ORDER BY EXISTS (SELECT 1 FROM offres o WHERE o.mentor_id = u.id AND o.publiee = 1) DESC, d.traite_le DESC LIMIT 500", $valeurs)->fetchAll();
    if (!$mentors) return [];
    $ids = array_column($mentors, 'id');
    $trous = implode(',', array_fill(0, count($ids), '?'));
    $par = function (string $requete) use ($ids): array {
        $r = [];
        foreach (sql($requete, $ids)->fetchAll() as $l) { $m = $l['mentor_id']; unset($l['mentor_id']); $r[$m][] = $l; }
        return $r;
    };
    $langues = $par("SELECT m.mentor_id, l.nom FROM mentor_langues m JOIN langues l ON l.id = m.langue_id WHERE m.mentor_id IN ($trous) ORDER BY l.id");
    $dispos = $par("SELECT mentor_id, jour, TIME_FORMAT(heure_debut, '%H:%i') AS de, TIME_FORMAT(heure_fin, '%H:%i') AS a FROM disponibilites WHERE mentor_id IN ($trous) ORDER BY jour");
    $offres = $par("SELECT o.mentor_id, o.id, o.intitule, o.categorie, o.description, o.format, o.ville, o.lieu, o.duree_minutes AS duree, CAST(o.tarif AS DOUBLE) AS tarif,
                           (SELECT GROUP_CONCAT(l.nom ORDER BY l.id SEPARATOR ',') FROM offre_langues x JOIN langues l ON l.id = x.langue_id WHERE x.offre_id = o.id) AS langues
                      FROM offres o WHERE o.publiee = 1 AND o.mentor_id IN ($trous) ORDER BY o.id DESC");
    return array_map(function (array $m) use ($langues, $dispos, $offres): array {
        $id = $m['id'];
        unset($m['id']);
        $m['langues'] = array_column($langues[$id] ?? [], 'nom');
        $m['disponibilites'] = $dispos[$id] ?? [];
        $m['offres'] = array_map(fn($o) => ['langues' => explode(',', (string) $o['langues'])] + $o, $offres[$id] ?? []);
        return $m;
    }, $mentors);
}

function annuaire(): never
{
    repondre(fiches());
}

function fichePublique(string $slug): never
{
    repondre(fiches('u.slug = ?', [$slug])[0] ?? throw new Refus(404, 'Ce mentor n’existe pas.'));
}

/** Un mentor dont le dossier est accepté. */
function mentorValide(): array
{
    $u = exiger('mentor');
    return $u['statut'] === 'valide' ? $u : throw new Refus(403, 'Ton dossier doit d’abord être accepté.');
}

function maFiche(array $u): never
{
    repondre(fiches('u.id = ?', [$u['id']])[0] ?? throw new Refus(404, 'Ton profil est introuvable.'));
}

/** Langues, jours et heures : les mêmes champs dans le dossier et dans le profil. */
function horairesRecus(): array
{
    $langues = liste('langues', array_column(sql('SELECT nom FROM langues')->fetchAll(), 'nom'), 'Langues parlées');
    $jours = liste('jours', array_keys(JOURS), 'Jours disponibles');
    $de = (string) texte('de', 'De', 5);
    $a = (string) texte('a', 'À', 5);
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $de) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $a) || $a <= $de) throw new Refus(422, 'L’heure de fin doit être après l’heure de début.');
    return [$langues, $jours, $de, $a];
}

function garderHoraires(int $id, array $langues, array $jours, string $de, string $a): void
{
    sql('DELETE FROM mentor_langues WHERE mentor_id = ?', [$id]);
    foreach ($langues as $l) sql('INSERT INTO mentor_langues (mentor_id, langue_id) SELECT ?, id FROM langues WHERE nom = ?', [$id, $l]);
    sql('DELETE FROM disponibilites WHERE mentor_id = ?', [$id]);
    foreach ($jours as $j) sql('INSERT INTO disponibilites (mentor_id, jour, heure_debut, heure_fin) VALUES (?, ?, ?, ?)', [$id, JOURS[$j], $de, $a]);
}

function villeRecue(): string
{
    $v = (string) texte('ville', 'Ville', 100);
    return in_array($v, VILLES, true) ? $v : throw new Refus(422, 'Choisis ta ville.');
}

function garderProfil(): never
{
    $u = mentorValide();
    $ville = villeRecue();
    $filiere = texte('filiere', 'Filière', 150);
    $description = texte('description', 'Présentation', 3000);
    [$langues, $jours, $de, $a] = horairesRecus();
    $photo = photoRecue();
    if (!$photo && !$u['photo']) throw new Refus(422, 'Ajoute ta photo de profil.');
    $album = album();
    try {
        ensemble(function () use ($u, $ville, $filiere, $description, $langues, $jours, $de, $a, $photo, $album) {
            sql('UPDATE utilisateurs SET ville = ?, filiere = ? WHERE id = ?', [$ville, $filiere, $u['id']]);
            sql('UPDATE dossiers_mentors SET description = ? WHERE utilisateur_id = ?', [$description, $u['id']]);
            garderHoraires((int) $u['id'], $langues, $jours, $de, $a);
            if ($photo) garderPhoto((int) $u['id'], $photo, $album);
            // Les premiers mentors validés ont pu recevoir une adresse sans leur nom.
            if (preg_match('/^mentor(-\d+)?$/', (string) (ligne('SELECT slug FROM utilisateurs WHERE id = ?', [$u['id']])['slug'] ?? 'mentor'))) donnerAdresse($u);
        });
    } catch (Throwable $e) {
        if ($photo) @unlink("$album/{$photo['nom']}");
        throw $e;
    }
    if ($photo) retirerPhoto($u['photo']);
    repondre(['compte' => compte(moi())]);
}

/** Crée une offre, ou modifie la sienne quand un numéro est donné. */
function garderOffre(int $id = 0): never
{
    $u = mentorValide();
    if ($id && !ligne('SELECT id FROM offres WHERE id = ? AND mentor_id = ?', [$id, $u['id']])) throw new Refus(404, 'Cette offre n’existe pas.');
    $intitule = (string) texte('intitule', 'Intitulé', 120);
    $categorie = recu()['categorie'] ?? '';
    if (!is_string($categorie) || !isset(CATEGORIES[$categorie])) throw new Refus(422, 'Choisis une catégorie.');
    $format = recu()['format'] ?? '';
    if (!in_array($format, FORMATS_OFFRE, true)) throw new Refus(422, 'Choisis en ligne ou en présentiel.');
    $surPlace = $format !== 'en_ligne';
    $ville = $surPlace ? villeRecue() : null;
    $lieu = $surPlace ? texte('lieu', 'Lieu de rendez-vous', 190, false) : null;
    $description = texte('description', 'Description', 2000);
    $langues = liste('langues', array_column(sql('SELECT nom FROM langues')->fetchAll(), 'nom'), 'Langue du cours');
    $duree = (int) texte('duree', 'Durée', 3);
    if (!in_array($duree, [60, 90, 120], true)) throw new Refus(422, 'Choisis la durée d’une séance.');
    $tarif = (string) texte('tarif', 'Tarif', 6);
    if (!preg_match('/^\d{1,4}$/', $tarif) || (int) $tarif > 5000) throw new Refus(422, 'Le tarif doit être un nombre entier entre 0 et 5000 DH.');
    if (!$id && ligne('SELECT COUNT(*) AS n FROM offres WHERE mentor_id = ?', [$u['id']])['n'] >= 20) throw new Refus(422, '20 offres maximum.');

    ensemble(function () use ($id, $u, $intitule, $categorie, $description, $format, $ville, $lieu, $duree, $tarif, $langues) {
        $v = [$intitule, $categorie, $description, $format, $ville, $lieu, $duree, (int) $tarif];
        if ($id) sql('UPDATE offres SET intitule = ?, categorie = ?, description = ?, format = ?, ville = ?, lieu = ?, duree_minutes = ?, tarif = ? WHERE id = ?', [...$v, $id]);
        else {
            sql('INSERT INTO offres (intitule, categorie, description, format, ville, lieu, duree_minutes, tarif, mentor_id, slug, publiee) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)', [...$v, $u['id'], (adresse($intitule) ?: 'offre') . '-' . bin2hex(random_bytes(4))]);
            $id = (int) base()->lastInsertId();
        }
        sql('DELETE FROM offre_langues WHERE offre_id = ?', [$id]);
        foreach ($langues as $l) sql('INSERT INTO offre_langues (offre_id, langue_id) SELECT ?, id FROM langues WHERE nom = ?', [$id, $l]);
    });
    maFiche($u);
}

/** Une offre déjà réservée est seulement cachée : les séances et les factures gardent leur trace. */
function retirerOffre(int $id): never
{
    $u = mentorValide();
    if (!ligne('SELECT id FROM offres WHERE id = ? AND mentor_id = ?', [$id, $u['id']])) throw new Refus(404, 'Cette offre n’existe pas.');
    if (ligne('SELECT id FROM seances WHERE offre_id = ? LIMIT 1', [$id])) sql('UPDATE offres SET publiee = 0 WHERE id = ?', [$id]);
    else sql('DELETE FROM offres WHERE id = ?', [$id]);
    maFiche($u);
}
