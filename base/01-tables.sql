-- Lisungi : creation de la base et de ses tables.
-- Compatible MySQL 8 et MariaDB 10.4 ou plus.
-- Ce fichier n'efface jamais rien : on peut l'importer plusieurs fois.
-- Toutes les dates sont a l'heure du Maroc.

CREATE DATABASE IF NOT EXISTS lisungi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lisungi;
SET NAMES utf8mb4;

-- ---------- Comptes ----------

CREATE TABLE IF NOT EXISTS utilisateurs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  role ENUM('etudiant','mentor','admin') NOT NULL DEFAULT 'etudiant',
  prenom VARCHAR(100) NOT NULL,
  nom VARCHAR(100) NOT NULL,
  slug VARCHAR(190) NULL DEFAULT NULL COMMENT 'Adresse du profil public : /mentors/slug',
  email VARCHAR(190) NOT NULL,
  email_verifie_le DATETIME NULL DEFAULT NULL,
  mot_de_passe VARCHAR(255) NULL DEFAULT NULL COMMENT 'Toujours haché. NULL si connexion Google',
  google_id VARCHAR(100) NULL DEFAULT NULL,
  photo VARCHAR(255) NULL DEFAULT NULL COMMENT 'Chemin du fichier',
  nationalite VARCHAR(100) NULL DEFAULT NULL,
  filiere VARCHAR(150) NULL DEFAULT NULL,
  ville VARCHAR(100) NULL DEFAULT NULL,
  au_maroc_depuis SMALLINT UNSIGNED NULL DEFAULT NULL COMMENT 'Année d''arrivée',
  langue ENUM('fr','en','ar') NOT NULL DEFAULT 'fr' COMMENT 'Langue du site',
  avis_messages TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Recevoir un e-mail pour les messages',
  avis_seances TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Recevoir un e-mail pour les séances',
  profil_complet TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 : étape 2 de l''inscription pas finie',
  politique_acceptee_le DATETIME NULL DEFAULT NULL,
  actif TINYINT(1) NOT NULL DEFAULT 1 COMMENT '0 : compte bloqué',
  vu_le DATETIME NULL DEFAULT NULL COMMENT 'Dernière activité',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY utilisateurs_email_unique (email),
  UNIQUE KEY utilisateurs_slug_unique (slug),
  UNIQUE KEY utilisateurs_google_unique (google_id),
  KEY utilisateurs_role_index (role, actif)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reinitialisations_mot_de_passe (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL,
  jeton_hache VARCHAR(255) NOT NULL COMMENT 'Jamais le jeton en clair',
  expire_le DATETIME NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY reinitialisations_email_index (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Echecs de connexion, pour bloquer ceux qui essaient beaucoup de mots de passe.
CREATE TABLE IF NOT EXISTS tentatives_connexion (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL,
  ip VARCHAR(45) NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY tentatives_date_index (created_at, email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Mentors ----------

-- Un mentor n'a acces a son espace que si son dossier est 'valide'.
-- Un seul dossier par mentor : apres un refus, il modifie le meme dossier.
CREATE TABLE IF NOT EXISTS dossiers_mentors (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  utilisateur_id BIGINT UNSIGNED NOT NULL,
  formation VARCHAR(190) NOT NULL,
  description TEXT NOT NULL,
  statut ENUM('a_valider','valide','refuse') NOT NULL DEFAULT 'a_valider' COMMENT 'Accès à l''espace mentor seulement si valide',
  motif_refus TEXT NULL,
  traite_par BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Admin qui a décidé',
  envoye_le DATETIME NULL DEFAULT NULL,
  traite_le DATETIME NULL DEFAULT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY dossiers_utilisateur_unique (utilisateur_id),
  KEY dossiers_statut_index (statut, envoye_le),
  KEY dossiers_traite_par_index (traite_par),
  CONSTRAINT dossiers_utilisateur_fk FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT dossiers_traite_par_fk FOREIGN KEY (traite_par) REFERENCES utilisateurs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diplomes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  dossier_id BIGINT UNSIGNED NOT NULL,
  nom_fichier VARCHAR(255) NOT NULL COMMENT 'Nom donné par le mentor',
  chemin VARCHAR(255) NOT NULL COMMENT 'Emplacement privé, jamais public',
  type_mime VARCHAR(100) NOT NULL,
  taille_octets BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY diplomes_dossier_index (dossier_id),
  CONSTRAINT diplomes_dossier_fk FOREIGN KEY (dossier_id) REFERENCES dossiers_mentors (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS langues (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY langues_nom_unique (nom)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Les langues proposees dans les formulaires.
INSERT IGNORE INTO langues (id, nom) VALUES (1, 'Français'), (2, 'Anglais'), (3, 'Arabe'), (4, 'Darija'), (5, 'Lingala');

CREATE TABLE IF NOT EXISTS mentor_langues (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mentor_id BIGINT UNSIGNED NOT NULL,
  langue_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY mentor_langues_unique (mentor_id, langue_id),
  KEY mentor_langues_langue_index (langue_id),
  CONSTRAINT mentor_langues_mentor_fk FOREIGN KEY (mentor_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT mentor_langues_langue_fk FOREIGN KEY (langue_id) REFERENCES langues (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS disponibilites (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mentor_id BIGINT UNSIGNED NOT NULL,
  jour TINYINT UNSIGNED NOT NULL COMMENT '1 = lundi, 7 = dimanche',
  heure_debut TIME NOT NULL,
  heure_fin TIME NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY disponibilites_unique (mentor_id, jour, heure_debut),
  CONSTRAINT disponibilites_mentor_fk FOREIGN KEY (mentor_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT disponibilites_jour_check CHECK (jour BETWEEN 1 AND 7),
  CONSTRAINT disponibilites_heures_check CHECK (heure_fin > heure_debut)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Offres et seances ----------

CREATE TABLE IF NOT EXISTS offres (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mentor_id BIGINT UNSIGNED NOT NULL,
  intitule VARCHAR(190) NOT NULL,
  slug VARCHAR(190) NOT NULL COMMENT 'Nom dans l''adresse de la page',
  categorie ENUM('cours','langue','instrument','loisir') NOT NULL,
  description TEXT NULL,
  format ENUM('en_ligne','presentiel','les_deux') NOT NULL DEFAULT 'en_ligne',
  ville VARCHAR(100) NULL DEFAULT NULL,
  lieu VARCHAR(190) NULL DEFAULT NULL COMMENT 'Adresse si présentiel',
  niveau VARCHAR(100) NULL DEFAULT NULL,
  duree_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 60,
  tarif DECIMAL(8,2) NOT NULL COMMENT 'En DH, par heure',
  photo VARCHAR(255) NULL DEFAULT NULL,
  publiee TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 : visible sur le site',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY offres_slug_unique (slug),
  KEY offres_mentor_index (mentor_id),
  KEY offres_recherche_index (publiee, categorie, ville),
  CONSTRAINT offres_mentor_fk FOREIGN KEY (mentor_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT offres_tarif_check CHECK (tarif >= 0),
  CONSTRAINT offres_duree_check CHECK (duree_minutes > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS offre_langues (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  offre_id BIGINT UNSIGNED NOT NULL,
  langue_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY offre_langues_unique (offre_id, langue_id),
  KEY offre_langues_langue_index (langue_id),
  CONSTRAINT offre_langues_offre_fk FOREIGN KEY (offre_id) REFERENCES offres (id) ON DELETE CASCADE,
  CONSTRAINT offre_langues_langue_fk FOREIGN KEY (langue_id) REFERENCES langues (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS creneaux (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mentor_id BIGINT UNSIGNED NOT NULL,
  debut DATETIME NOT NULL,
  fin DATETIME NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY creneaux_mentor_debut_unique (mentor_id, debut),
  KEY creneaux_debut_index (debut),
  CONSTRAINT creneaux_mentor_fk FOREIGN KEY (mentor_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT creneaux_dates_check CHECK (fin > debut)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- creneau_actif se remplit tout seul : ne jamais l'ecrire a la main.
-- Il est vide si la seance est refusee ou annulee, ce qui libere le creneau.
CREATE TABLE IF NOT EXISTS seances (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  offre_id BIGINT UNSIGNED NOT NULL,
  etudiant_id BIGINT UNSIGNED NOT NULL,
  creneau_id BIGINT UNSIGNED NOT NULL,
  format ENUM('en_ligne','presentiel') NOT NULL DEFAULT 'en_ligne',
  message TEXT NULL COMMENT 'Mot de l''étudiant avec sa demande',
  lien_visio VARCHAR(500) NULL DEFAULT NULL COMMENT 'Lien donné par le mentor',
  prix DECIMAL(8,2) NOT NULL COMMENT 'En DH, copié de l''offre à la réservation',
  statut ENUM('demandee','confirmee','refusee','annulee','terminee') NOT NULL DEFAULT 'demandee',
  annulee_par BIGINT UNSIGNED NULL DEFAULT NULL COMMENT 'Utilisateur qui a annulé',
  motif_annulation TEXT NULL,
  creneau_actif BIGINT UNSIGNED GENERATED ALWAYS AS (IF(statut IN ('refusee','annulee'), NULL, creneau_id)) STORED COMMENT 'Automatique : une seule séance active par créneau',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY seances_creneau_actif_unique (creneau_actif),
  KEY seances_offre_index (offre_id),
  KEY seances_etudiant_index (etudiant_id, statut),
  KEY seances_creneau_index (creneau_id),
  KEY seances_annulee_par_index (annulee_par),
  CONSTRAINT seances_offre_fk FOREIGN KEY (offre_id) REFERENCES offres (id),
  CONSTRAINT seances_etudiant_fk FOREIGN KEY (etudiant_id) REFERENCES utilisateurs (id),
  CONSTRAINT seances_creneau_fk FOREIGN KEY (creneau_id) REFERENCES creneaux (id),
  CONSTRAINT seances_annulee_par_fk FOREIGN KEY (annulee_par) REFERENCES utilisateurs (id),
  CONSTRAINT seances_prix_check CHECK (prix >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS factures (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero VARCHAR(50) NOT NULL COMMENT 'Exemple : LIS-2027-001',
  seance_id BIGINT UNSIGNED NOT NULL,
  montant DECIMAL(8,2) NOT NULL COMMENT 'En DH',
  statut ENUM('a_payer','payee','annulee','remboursee') NOT NULL DEFAULT 'a_payer',
  echeance DATE NULL DEFAULT NULL,
  payee_le DATETIME NULL DEFAULT NULL,
  moyen VARCHAR(50) NULL DEFAULT NULL COMMENT 'carte, virement, especes...',
  reference_paiement VARCHAR(190) NULL DEFAULT NULL COMMENT 'Donnée par la banque. Jamais de numéro de carte',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY factures_numero_unique (numero),
  UNIQUE KEY factures_seance_unique (seance_id),
  KEY factures_statut_index (statut, echeance),
  CONSTRAINT factures_seance_fk FOREIGN KEY (seance_id) REFERENCES seances (id),
  CONSTRAINT factures_montant_check CHECK (montant >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Messages et notifications ----------

CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  etudiant_id BIGINT UNSIGNED NOT NULL,
  mentor_id BIGINT UNSIGNED NOT NULL,
  dernier_message_le DATETIME NULL DEFAULT NULL COMMENT 'Pour trier la liste',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY conversations_unique (etudiant_id, mentor_id),
  KEY conversations_etudiant_index (etudiant_id, dernier_message_le),
  KEY conversations_mentor_index (mentor_id, dernier_message_le),
  CONSTRAINT conversations_etudiant_fk FOREIGN KEY (etudiant_id) REFERENCES utilisateurs (id) ON DELETE CASCADE,
  CONSTRAINT conversations_mentor_fk FOREIGN KEY (mentor_id) REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id BIGINT UNSIGNED NOT NULL,
  auteur_id BIGINT UNSIGNED NOT NULL,
  texte TEXT NOT NULL,
  lu_le DATETIME NULL DEFAULT NULL COMMENT 'NULL : pas encore lu',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY messages_conversation_date_index (conversation_id, created_at),
  KEY messages_auteur_index (auteur_id),
  CONSTRAINT messages_conversation_fk FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE,
  CONSTRAINT messages_auteur_fk FOREIGN KEY (auteur_id) REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fichiers, photos et notes vocales du chat.
CREATE TABLE IF NOT EXISTS pieces_jointes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  message_id BIGINT UNSIGNED NOT NULL,
  type ENUM('fichier','image','audio') NOT NULL,
  nom TEXT NOT NULL COMMENT 'Chiffré, comme les messages',
  chemin CHAR(32) NOT NULL COMMENT 'Fichier chiffré dans /donnees/pieces',
  type_mime VARCHAR(100) NOT NULL,
  taille_octets BIGINT UNSIGNED NOT NULL,
  duree SMALLINT UNSIGNED NULL DEFAULT NULL COMMENT 'En secondes, pour une note vocale',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY pieces_message_index (message_id),
  CONSTRAINT pieces_message_fk FOREIGN KEY (message_id) REFERENCES messages (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  utilisateur_id BIGINT UNSIGNED NOT NULL COMMENT 'Celui qui la reçoit',
  type ENUM('message','seance','annulation','facture','dossier') NOT NULL,
  titre VARCHAR(190) NOT NULL,
  texte VARCHAR(500) NOT NULL,
  lien VARCHAR(255) NULL DEFAULT NULL COMMENT 'Page à ouvrir',
  lue_le DATETIME NULL DEFAULT NULL COMMENT 'NULL : nouvelle',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY notifications_utilisateur_index (utilisateur_id, lue_le, created_at),
  CONSTRAINT notifications_utilisateur_fk FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages_contact (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom VARCHAR(190) NOT NULL,
  email VARCHAR(190) NOT NULL,
  sujet VARCHAR(190) NULL DEFAULT NULL,
  texte TEXT NOT NULL,
  traite_le DATETIME NULL DEFAULT NULL COMMENT 'NULL : pas encore traité',
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY messages_contact_traite_index (traite_le, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
