-- FACULTATIF : exemples pour essayer. A NE PAS IMPORTER SUR LE VRAI SITE.
-- A importer une seule fois, apres 01-tables.sql, dans une base vide.
-- mot_de_passe reste NULL : personne ne peut se connecter avec ces comptes.
-- Le nom "Exemple" remplace les noms absents des maquettes.

USE lisungi;
SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO utilisateurs (id, role, prenom, nom, email, email_verifie_le, mot_de_passe, photo, nationalite, filiere, ville, au_maroc_depuis, profil_complet, politique_acceptee_le) VALUES
(1, 'admin', 'Admin', 'Lisungi', 'admin@exemple.com', '2026-12-01 09:00:00', NULL, NULL, NULL, NULL, 'Rabat', NULL, 1, '2026-12-01 09:00:00'),
(2, 'mentor', 'Grâce Caleb', 'Okamba', 'caleb@exemple.com', '2026-12-02 09:00:00', NULL, '/images/mentor-grace-caleb.webp', 'Congo-Brazzaville', 'Informatique', 'Rabat', 2020, 1, '2026-12-02 09:00:00'),
(3, 'mentor', 'Amina', 'Ilunga', 'amina@exemple.com', '2027-01-02 09:00:00', NULL, '/images/mentor-amina.webp', 'RDC', 'Informatique', 'Casablanca', 2023, 1, '2027-01-02 09:00:00'),
(4, 'mentor', 'Kadi', 'Diop', 'kadi@exemple.com', '2027-01-04 09:00:00', NULL, '/images/mentor-kadi.webp', 'Sénégal', 'Management', 'Marrakech', 2024, 1, '2027-01-04 09:00:00'),
(5, 'mentor', 'David', 'Mbemba', 'david@exemple.com', '2027-01-04 10:00:00', NULL, '/images/mentor-david.webp', 'Congo-Brazzaville', 'Génie civil', 'Fès', 2023, 1, '2027-01-04 10:00:00'),
(6, 'mentor', 'Merveille', 'Mbadinga', 'merveille@exemple.com', '2027-01-10 09:00:00', NULL, NULL, 'Gabon', 'Droit', 'Rabat', 2022, 1, '2027-01-10 09:00:00'),
(7, 'mentor', 'Ibrahim', 'Exemple', 'ibrahim@exemple.com', '2027-01-11 15:00:00', NULL, NULL, NULL, 'Comptabilité', 'Fès', NULL, 1, '2027-01-11 15:00:00'),
(8, 'etudiant', 'Naomie', 'Exemple', 'naomie@exemple.com', '2027-01-05 09:00:00', NULL, NULL, NULL, NULL, NULL, NULL, 1, '2027-01-05 09:00:00'),
(9, 'etudiant', 'Junior', 'Exemple', 'junior@exemple.com', '2027-01-06 09:00:00', NULL, NULL, NULL, NULL, NULL, NULL, 1, '2027-01-06 09:00:00'),
(10, 'etudiant', 'Prisca', 'Exemple', 'prisca@exemple.com', '2027-01-07 09:00:00', NULL, NULL, NULL, NULL, NULL, NULL, 1, '2027-01-07 09:00:00'),
(11, 'etudiant', 'Yann', 'Exemple', 'yann@exemple.com', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, '2027-01-08 09:00:00');

UPDATE utilisateurs SET slug = 'grace-caleb-okamba' WHERE id = 2;
UPDATE utilisateurs SET slug = 'amina-ilunga' WHERE id = 3;
UPDATE utilisateurs SET slug = 'kadi-diop' WHERE id = 4;
UPDATE utilisateurs SET slug = 'david-mbemba' WHERE id = 5;

INSERT INTO dossiers_mentors (id, utilisateur_id, formation, description, statut, traite_par, envoye_le, traite_le) VALUES
(1, 2, '5e année, ingénierie des systèmes informatiques', 'Développement full-stack, DevOps et entrepreneuriat.', 'valide', 1, '2026-12-02 10:00:00', '2026-12-03 10:00:00'),
(2, 3, 'Diplômée, génie informatique', 'Algorithmique, Python et préparation aux partiels.', 'valide', 1, '2027-01-02 10:00:00', '2027-01-03 10:00:00'),
(3, 4, 'Master 2, management', 'Orientation, démarches et organisation des études.', 'valide', 1, '2027-01-04 10:00:00', '2027-01-05 10:00:00'),
(4, 5, '4e année, génie civil', 'Mathématiques, mécanique et prise de repères.', 'valide', 1, '2027-01-04 11:00:00', '2027-01-05 11:00:00'),
(5, 6, 'Master 1 en droit, Rabat', 'J’aide les étudiants de première année à comprendre le droit marocain, à préparer leurs examens et à organiser leurs révisions.', 'a_valider', NULL, '2027-01-10 10:00:00', NULL),
(6, 7, 'Diplômé en comptabilité, Fès', 'Comptabilité pour les étudiants.', 'a_valider', NULL, '2027-01-11 15:12:00', NULL);

INSERT INTO diplomes (dossier_id, nom_fichier, chemin, type_mime, taille_octets) VALUES
(5, 'Licence en droit.pdf', 'exemples/licence-droit.pdf', 'application/pdf', 1258291),
(5, 'Baccalauréat.pdf', 'exemples/baccalaureat.pdf', 'application/pdf', 838861);

INSERT INTO mentor_langues (mentor_id, langue_id) VALUES (2, 1), (3, 1), (4, 1), (4, 2), (5, 1), (6, 1), (6, 2);

INSERT INTO disponibilites (mentor_id, jour, heure_debut, heure_fin) VALUES
(2, 2, '18:00:00', '20:30:00'), (2, 4, '18:00:00', '20:30:00'),
(3, 3, '17:00:00', '18:00:00'), (4, 4, '19:00:00', '20:00:00'), (5, 5, '16:00:00', '17:00:00'),
(6, 3, '17:00:00', '20:00:00'), (6, 6, '17:00:00', '20:00:00');

-- Anglais et guitare n'ont pas de mentor dans les maquettes : choix fictif ici.
INSERT INTO offres (id, mentor_id, intitule, slug, categorie, description, format, ville, niveau, tarif, photo, publiee) VALUES
(1, 2, 'Développement full-stack', 'developpement-full-stack', 'cours', 'Cours et aide sur tes projets web.', 'en_ligne', 'Rabat', NULL, 150, NULL, 1),
(2, 2, 'DevOps et Docker', 'devops-et-docker', 'cours', 'Comprendre les bases de DevOps et Docker.', 'en_ligne', 'Rabat', 'Débutant', 150, NULL, 1),
(3, 3, 'Algorithmique et Python', 'algorithmique-et-python', 'cours', 'Algorithmique, Python et préparation aux partiels.', 'en_ligne', 'Casablanca', NULL, 100, NULL, 1),
(4, 4, 'Orientation et organisation', 'orientation-et-organisation', 'cours', 'Orientation, démarches et organisation des études.', 'en_ligne', 'Marrakech', NULL, 80, NULL, 1),
(5, 5, 'Mathématiques et mécanique', 'mathematiques-et-mecanique', 'cours', 'Mathématiques, mécanique et prise de repères.', 'en_ligne', 'Fès', NULL, 90, NULL, 1),
(6, 4, 'Anglais conversationnel', 'anglais-conversationnel', 'langue', 'Pratique l’anglais à l’oral dans des situations du quotidien.', 'en_ligne', NULL, 'Débutant', 70, '/images/loisir-anglais.webp', 1),
(7, 3, 'Guitare acoustique', 'guitare-acoustique', 'instrument', 'Apprends tes premiers accords et accompagne une chanson.', 'presentiel', 'Casablanca', 'Débutant', 90, '/images/loisir-guitare.webp', 1);
INSERT INTO offre_langues (offre_id, langue_id) VALUES (1, 1), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1), (6, 2), (7, 1);

INSERT INTO creneaux (id, mentor_id, debut, fin) VALUES
(1, 2, '2027-01-12 18:00:00', '2027-01-12 19:00:00'),
(2, 2, '2027-01-12 19:30:00', '2027-01-12 20:30:00'),
(3, 2, '2027-01-14 18:00:00', '2027-01-14 19:00:00'),
(4, 2, '2027-01-14 19:30:00', '2027-01-14 20:30:00'),
(5, 3, '2027-01-13 17:00:00', '2027-01-13 18:00:00'),
(6, 4, '2027-01-14 19:00:00', '2027-01-14 20:00:00'),
(7, 4, '2027-01-16 10:00:00', '2027-01-16 11:00:00'),
(8, 5, '2027-01-15 16:00:00', '2027-01-15 17:00:00');

INSERT INTO seances (id, offre_id, etudiant_id, creneau_id, format, message, prix, statut, annulee_par, motif_annulation) VALUES
(1, 1, 8, 1, 'en_ligne', 'J’aimerais revoir les API REST.', 150, 'confirmee', NULL, NULL),
(2, 3, 8, 5, 'en_ligne', NULL, 100, 'demandee', NULL, NULL),
(3, 2, 9, 3, 'en_ligne', 'Je débute, j’aimerais comprendre les bases.', 150, 'demandee', NULL, NULL),
(4, 1, 11, 4, 'en_ligne', 'J’ai un projet à rendre fin janvier.', 150, 'demandee', NULL, NULL),
(5, 4, 10, 6, 'en_ligne', NULL, 80, 'confirmee', NULL, NULL),
(6, 4, 8, 7, 'en_ligne', NULL, 80, 'annulee', 4, 'Mentor indisponible.');

INSERT INTO factures (numero, seance_id, montant, statut, echeance, payee_le, moyen) VALUES
('LIS-2027-001', 1, 150, 'payee', '2027-01-12', '2027-01-10 18:00:00', 'carte'),
('LIS-2027-002', 2, 100, 'a_payer', '2027-01-13', NULL, NULL),
('LIS-2027-003', 5, 80, 'payee', '2027-01-14', '2027-01-10 19:30:00', 'carte');

INSERT INTO conversations (id, etudiant_id, mentor_id, dernier_message_le) VALUES
(1, 8, 2, '2027-01-11 17:31:00'), (2, 8, 3, '2027-01-11 14:05:00'), (3, 9, 2, '2027-01-11 16:48:00');
INSERT INTO messages (conversation_id, auteur_id, texte, lu_le, created_at) VALUES
(1, 2, 'Salut Naomie ! Quels sujets aimerais-tu revoir avant la séance ?', '2027-01-11 17:26:00', '2027-01-11 17:24:00'),
(1, 8, 'Bonjour Grâce Caleb ! J’aimerais revoir les API REST et faire quelques exercices.', '2027-01-11 17:28:00', '2027-01-11 17:27:00'),
(1, 2, 'Parfait. Tu as déjà un projet sur lequel on peut s’appuyer ?', '2027-01-11 17:30:00', '2027-01-11 17:29:00'),
(1, 8, 'Oui, une petite boutique en ligne pour l’école.', NULL, '2027-01-11 17:31:00'),
(2, 3, 'Oui, je suis libre mercredi à 17:00.', NULL, '2027-01-11 14:05:00'),
(3, 9, 'Bonjour, est-ce que tu aides aussi pour Docker ?', NULL, '2027-01-11 16:48:00');

INSERT INTO notifications (utilisateur_id, type, titre, texte, lien, lue_le, created_at) VALUES
(8, 'message', 'Amina Ilunga t’a répondu', 'Oui, je suis libre mercredi à 17:00.', '/espace-etudiant/messages', NULL, '2027-01-11 14:05:00'),
(8, 'annulation', 'Cours annulé', 'Orientation avec Kadi Diop, samedi 16 janvier à 10:00.', '/tableau-de-bord#cours', NULL, '2027-01-11 13:00:00'),
(8, 'facture', 'Facture non payée', 'LIS-2027-002 · Algorithmique et Python · 100 DH', '/tableau-de-bord#factures', NULL, '2027-01-11 09:00:00'),
(8, 'seance', 'Séance confirmée', 'Développement full-stack, mardi 12 janvier à 18:00.', '/tableau-de-bord#cours', '2027-01-10 18:30:00', '2027-01-10 18:00:00'),
(2, 'seance', 'Nouvelle demande de séance', 'Junior · DevOps et Docker, jeudi 14 janvier à 18:00.', '/espace-mentor#demandes', NULL, '2027-01-11 16:50:00'),
(1, 'dossier', 'Nouveau dossier de mentor', 'Ibrahim a envoyé son dossier.', '/admin/dossier', NULL, '2027-01-11 15:12:00');

COMMIT;
