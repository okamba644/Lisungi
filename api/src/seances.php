<?php
declare(strict_types=1);

// Réservations : l'étudiant demande, le mentor accepte ou refuse, chacun peut annuler avant l'heure.
const JOURS_AVANCE = 28;
const DELAI_MINIMUM = 2 * 3600; // pas de demande moins de deux heures avant

function offrePublique(int $id): array
{
    return ligne("SELECT o.*, u.prenom, u.nom, u.email, u.slug AS mentor_slug, u.avis_seances FROM offres o JOIN utilisateurs u ON u.id = o.mentor_id JOIN dossiers_mentors d ON d.utilisateur_id = u.id
                   WHERE o.id = ? AND o.publiee = 1 AND u.actif = 1 AND d.statut = 'valide'", [$id]) ?? throw new Refus(404, 'Cette offre n’existe plus.');
}

/** Les heures encore libres pour une offre, sur quatre semaines : ['2027-01-12' => ['17:00', '18:00']]. */
function heuresLibres(array $o): array
{
    $dispos = [];
    foreach (sql('SELECT jour, heure_debut, heure_fin FROM disponibilites WHERE mentor_id = ?', [$o['mentor_id']])->fetchAll() as $d) $dispos[(int) $d['jour']][] = $d;
    $pris = sql("SELECT c.debut, c.fin FROM seances s JOIN creneaux c ON c.id = s.creneau_id WHERE c.mentor_id = ? AND s.statut IN ('demandee', 'confirmee') AND c.fin > ?", [$o['mentor_id'], date('Y-m-d H:i:s')])->fetchAll();
    $libres = [];
    $pas = (int) $o['duree_minutes'] * 60;
    for ($i = 0; $i <= JOURS_AVANCE; $i++) {
        $jour = date('Y-m-d', strtotime("today +$i day"));
        foreach ($dispos[(int) date('N', strtotime($jour))] ?? [] as $d) {
            $fin = strtotime("$jour {$d['heure_fin']}");
            for ($t = strtotime("$jour {$d['heure_debut']}"); $t + $pas <= $fin; $t += $pas) {
                if ($t < time() + DELAI_MINIMUM) continue;
                foreach ($pris as $p) if ($t < strtotime($p['fin']) && $t + $pas > strtotime($p['debut'])) continue 2;
                $libres[$jour][] = date('H:i', $t);
            }
        }
    }
    return $libres;
}

function creneauxOffre(int $id): never
{
    $r = [];
    foreach (heuresLibres(offrePublique($id)) as $date => $heures) $r[] = ['date' => $date, 'heures' => $heures];
    repondre($r);
}

/** « mardi 12 janvier à 18:00 » */
function quand(string $debut): string
{
    $t = strtotime($debut);
    $jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    $mois = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return $jours[(int) date('w', $t)] . ' ' . date('j', $t) . ' ' . $mois[(int) date('n', $t)] . ' à ' . date('H:i', $t);
}

/** Notification sur le site, et e-mail si la personne ne l'a pas coupé. */
function prevenirSeance(int $id, string $type, string $titre, string $texte, string $lien): void
{
    notifier($id, $type, $titre, mb_substr($texte, 0, 480), $lien);
    $u = ligne('SELECT email, prenom, avis_seances FROM utilisateurs WHERE id = ?', [$id]);
    if ($u && $u['avis_seances']) courrier($u['email'], 'seance', ['titre' => $titre, 'prenom' => $u['prenom'], 'texte' => $texte]);
}

function reserver(): never
{
    $u = exiger('etudiant');
    if (!$u['profil_complet']) throw new Refus(403, 'Termine d’abord ton inscription.');
    $id = recu()['offre'] ?? 0;
    $o = offrePublique(is_int($id) ? $id : 0);
    $debut = recu()['debut'] ?? '';
    if (!is_string($debut) || !preg_match('/^(\d{4}-\d\d-\d\d) (\d\d:\d\d)$/', $debut, $m)) throw new Refus(422, 'Choisis un jour et une heure.');
    $format = $o['format'] === 'les_deux' ? (recu()['format'] ?? '') : $o['format'];
    if (!in_array($format, ['en_ligne', 'presentiel'], true)) throw new Refus(422, 'Choisis en ligne ou en présentiel.');
    $message = texte('message', 'Message', 1000, false);
    if (ligne("SELECT COUNT(*) AS n FROM seances WHERE etudiant_id = ? AND statut = 'demandee'", [$u['id']])['n'] >= 10) throw new Refus(422, 'Tu as déjà 10 demandes en attente. Laisse les mentors te répondre.');
    ensemble(function () use ($u, $o, $m, $format, $message) {
        sql('SELECT id FROM utilisateurs WHERE id = ? FOR UPDATE', [$o['mentor_id']]); // une seule réservation à la fois par mentor
        if (!in_array($m[2], heuresLibres($o)[$m[1]] ?? [], true)) throw new Refus(409, 'Cette heure vient d’être prise. Choisis-en une autre.');
        $debut = "$m[1] $m[2]:00";
        $fin = date('Y-m-d H:i:s', strtotime($debut) + $o['duree_minutes'] * 60);
        sql('INSERT INTO creneaux (mentor_id, debut, fin) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE fin = VALUES(fin)', [$o['mentor_id'], $debut, $fin]);
        $creneau = ligne('SELECT id FROM creneaux WHERE mentor_id = ? AND debut = ?', [$o['mentor_id'], $debut]);
        sql('INSERT INTO seances (offre_id, etudiant_id, creneau_id, format, message, prix) VALUES (?, ?, ?, ?, ?, ?)', [$o['id'], $u['id'], $creneau['id'], $format, $message === null ? null : chiffrer($message, 0, (int) $u['id']), round((float) $o['tarif'] * $o['duree_minutes'] / 60, 2)]);
        // Le mot de l'étudiant ouvre aussi leur conversation.
        if ($message !== null) deposer(conversationEntre((int) $u['id'], (int) $o['mentor_id']), (int) $u['id'], $message);
        prevenirSeance((int) $o['mentor_id'], 'seance', 'Nouvelle demande de séance', "{$u['prenom']} {$u['nom']} veut suivre « {$o['intitule']} » le " . quand($debut) . '. Accepte ou refuse depuis ton espace.', '/espace-mentor');
    });
    repondre(['ok' => true], 201);
}

const SEANCES = "SELECT s.id, s.statut, s.format, s.message, s.lien_visio AS visio, v.id AS conversation, CAST(s.prix AS DOUBLE) AS prix, s.motif_annulation AS motif, s.created_at AS demandee_le, c.debut, c.fin,
        o.intitule, o.ville, o.lieu, e.id AS etudiant_id, CONCAT(e.prenom, ' ', e.nom) AS etudiant, e.photo AS etudiant_photo, m.id AS mentor_id, CONCAT(m.prenom, ' ', m.nom) AS mentor, m.slug AS mentor_slug, m.photo AS mentor_photo
   FROM seances s JOIN creneaux c ON c.id = s.creneau_id JOIN offres o ON o.id = s.offre_id JOIN utilisateurs e ON e.id = s.etudiant_id JOIN utilisateurs m ON m.id = o.mentor_id
   LEFT JOIN conversations v ON v.etudiant_id = e.id AND v.mentor_id = m.id";

/** Une séance confirmée dont l'heure est passée devient « terminée ». Une demande restée sans réponse est refusée. */
function lireSeances(string $condition, array $valeurs, string $ordre = 'c.debut DESC'): array
{
    $maintenant = date('Y-m-d H:i:s');
    sql("UPDATE seances s JOIN creneaux c ON c.id = s.creneau_id SET s.statut = 'terminee' WHERE s.statut = 'confirmee' AND c.fin < ?", [$maintenant]);
    sql("UPDATE seances s JOIN creneaux c ON c.id = s.creneau_id SET s.statut = 'refusee', s.motif_annulation = 'Pas de réponse à temps.' WHERE s.statut = 'demandee' AND c.debut < ?", [$maintenant]);
    return array_map(fn($s) => ['message' => ouvrirMot($s['message'], (int) $s['etudiant_id'])] + $s, sql(SEANCES . " WHERE $condition ORDER BY $ordre LIMIT 1000", $valeurs)->fetchAll());
}

function mesSeances(array $u): never
{
    repondre(lireSeances($u['role'] === 'mentor' ? 'o.mentor_id = ?' : 's.etudiant_id = ?', [$u['id']]));
}

function toutesLesSeances(): never
{
    exiger('admin');
    // Le mot de l'étudiant et le lien de visio restent entre eux.
    repondre(array_map(fn($s) => array_diff_key($s, ['message' => 1, 'visio' => 1, 'conversation' => 1]), lireSeances('1 = 1', [])));
}

function repondreDemande(int $id): never
{
    $u = mentorValide();
    $oui = match (recu()['decision'] ?? '') { 'accepter' => true, 'refuser' => false, default => throw new Refus(422, 'Décision inconnue.') };
    $s = lireSeances('s.id = ? AND o.mentor_id = ?', [$id, $u['id']])[0] ?? throw new Refus(404, 'Cette demande n’existe pas.');
    ensemble(function () use ($s, $oui) {
        if (!sql("UPDATE seances SET statut = ? WHERE id = ? AND statut = 'demandee'", [$oui ? 'confirmee' : 'refusee', $s['id']])->rowCount()) throw new Refus(409, 'Cette demande a déjà une réponse.');
        if ($oui) {
            $c = conversationEntre((int) $s['etudiant_id'], (int) $s['mentor_id']);
            // Une demande faite avant l'arrivée du chat : son mot n'y est pas encore.
            if (!$s['conversation'] && $s['message']) deposer($c, (int) $s['etudiant_id'], $s['message']);
            deposer($c, (int) $s['mentor_id'], "Séance confirmée : « {$s['intitule']} », " . quand($s['debut']) . '.');
        }
        prevenirSeance((int) $s['etudiant_id'], $oui ? 'seance' : 'annulation', $oui ? 'Ta séance est confirmée' : 'Ta demande est refusée',
            $oui ? "{$s['mentor']} t’attend pour « {$s['intitule']} » le " . quand($s['debut']) . '.' : "{$s['mentor']} n’est pas disponible le " . quand($s['debut']) . '. Choisis une autre heure ou un autre mentor.', '/tableau-de-bord');
    });
    mesSeances($u);
}

function annulerSeance(int $id): never
{
    $u = connecte();
    if ($u['role'] === 'admin') throw new Refus(403, 'Seuls l’étudiant et le mentor peuvent annuler.');
    $motif = texte('motif', 'Raison', 500, false);
    $s = lireSeances('s.id = ? AND (s.etudiant_id = ? OR o.mentor_id = ?)', [$id, $u['id'], $u['id']])[0] ?? throw new Refus(404, 'Cette séance n’existe pas.');
    ensemble(function () use ($s, $u, $motif) {
        if (!sql("UPDATE seances SET statut = 'annulee', annulee_par = ?, motif_annulation = ? WHERE id = ? AND statut IN ('demandee', 'confirmee')", [$u['id'], $motif, $s['id']])->rowCount()) throw new Refus(409, 'Cette séance ne peut plus être annulée.');
        $mentor = $u['role'] === 'mentor';
        prevenirSeance((int) ($mentor ? $s['etudiant_id'] : $s['mentor_id']), 'annulation', 'Séance annulée', ($mentor ? $s['mentor'] : $s['etudiant']) . " a annulé « {$s['intitule']} » du " . quand($s['debut']) . '.' . ($motif ? " Raison : $motif" : ''), $mentor ? '/tableau-de-bord' : '/espace-mentor');
    });
    mesSeances($u);
}

const SITES_VISIO = ['meet.google.com', 'zoom.us', 'teams.microsoft.com', 'teams.live.com', 'whereby.com', 'meet.jit.si'];

/** Seulement des sites de visio connus : un lien vers n'importe où pourrait piéger l'étudiant. */
function visioRecue(): ?string
{
    $l = texte('lien', 'Lien de la visio', 500, false);
    if ($l === null) return null;
    if (!preg_match('#^https?://#i', $l)) $l = "https://$l";
    $p = parse_url($l);
    $hote = strtolower($p['host'] ?? '');
    $connu = array_filter(SITES_VISIO, fn($s) => $hote === $s || str_ends_with($hote, ".$s"));
    if (!filter_var($l, FILTER_VALIDATE_URL) || strtolower($p['scheme'] ?? '') !== 'https' || isset($p['user']) || isset($p['port']) || !$connu) throw new Refus(422, 'Colle un lien Google Meet, Zoom, Teams, Whereby ou Jitsi.');
    return $l;
}

function mettreVisio(int $id): never
{
    $u = mentorValide();
    $lien = visioRecue();
    $s = lireSeances('s.id = ? AND o.mentor_id = ?', [$id, $u['id']])[0] ?? throw new Refus(404, 'Cette séance n’existe pas.');
    if ($s['statut'] !== 'confirmee' || $s['format'] !== 'en_ligne') throw new Refus(409, 'Le lien se met sur une séance en ligne confirmée.');
    if ($lien !== $s['visio']) {
        sql('UPDATE seances SET lien_visio = ? WHERE id = ?', [$lien, $id]);
        if ($lien) prevenirSeance((int) $s['etudiant_id'], 'seance', 'Ton lien de visio est prêt', "{$s['mentor']} a ajouté le lien pour « {$s['intitule']} », " . quand($s['debut']) . '. Tu le trouves dans ton espace.', '/tableau-de-bord');
    }
    mesSeances($u);
}
