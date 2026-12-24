# Lisungi

**Étudier loin. Avancer ensemble.**
Plateforme d'entraide entre étudiants africains au Maroc : trouver un mentor, réserver une séance, échanger, apprendre une langue ou un instrument.

## Organisation

| Dossier | Contenu |
|---|---|
| `web/` | Le site : Next.js, TypeScript, Tailwind CSS |
| `maquettes/` | Les 30 écrans actuels, en deux formats : `ordinateur/` (1440 px) et `mobile/` (390 px) |
| `api/` | Le serveur PHP : comptes, connexion, dossiers des mentors |
| `api/emails/` | Les e-mails envoyés aux mentors : dossier reçu, accepté, à corriger |
| `base/` et `compose.yml` | Les tables MySQL et l’environnement Docker (voir `base/LISEZMOI.md`) |

## Lancer le vrai site (Docker)

1. Copie `.env.exemple` en `.env` et remplis les deux mots de passe.
2. `docker compose up -d --build`, puis ouvre http://localhost:8080.
3. Crée ton compte super admin, une seule fois : `docker compose exec api php creer-admin.php`.

Après un `git pull`, relance la commande 2. Pour tout arrêter : `docker compose stop`. **N'utilise jamais `docker compose down -v`** : cela efface la base et les diplômes.

## Voir la vitrine (sans serveur, avec des exemples)

```bash
cd web
npm install
npm run dev     # http://localhost:3000
```

Pour le voir sur un téléphone du même Wi-Fi : `npm run telephone`, puis ouvre sur le téléphone l'adresse affichée.

`npm run build` crée le site complet dans `web/out`. Ce sont des fichiers statiques : ils s'installent sur n'importe quel hébergement, y compris un hébergement PHP classique.

## Les pages

| Adresse | Page |
|---|---|
| `/` | Accueil |
| `/qui-sommes-nous` | Qui sommes-nous |
| `/contact` | Contact |
| `/confidentialite` | Politique de confidentialité |
| `/mentors` | Annuaire, recherche et filtres (`?pays=…&ville=…`) |
| `/mentors/[slug]` | Profil et choix du créneau |
| `/loisirs` | Loisirs et langues |
| `/loisirs/[slug]` | Détail d'une activité |
| `/connexion` | Connexion (`?mentor=…` pour écrire à un mentor) |
| `/inscription` | Inscription étudiant, étape 1 |
| `/inscription/profil` | Inscription étudiant, étape 2 (`?via=google` après Google) |
| `/inscription/mentor` | Inscription mentor, étape 1 |
| `/inscription/mentor/dossier` | Dossier du mentor |
| `/inscription/mentor/verification` | Dossier envoyé, en attente de validation |
| `/tableau-de-bord` | Espace étudiant |
| `/espace-etudiant/messages` | Messagerie de l'étudiant |
| `/reservation` | Récapitulatif et paiement |
| `/espace-mentor` | Espace mentor |
| `/espace-mentor/messages` | Messagerie du mentor |
| `/espace-mentor/proposer` | Créer une offre |
| `/parametres` | Paramètres du compte |
| `/admin` | Espace super admin |
| `/admin/mentors` | Dossiers des mentors |
| `/admin/dossier` | Voir un dossier |

## Les trois rôles

- **Étudiant** : il crée son compte, cherche un mentor, lui écrit et réserve une séance.
- **Mentor** : il crée son compte et envoie son dossier. Son espace s'ouvre quand le super admin a validé ce dossier.
- **Super admin** : il suit l'activité et examine les dossiers des mentors.

## Où modifier quoi (dans `web/src`)

- **Couleurs et polices** : `app/globals.css`
- **Boutons, étiquettes, portraits** : `components/ui.tsx`
- **Menu et pied de page** : `components/Navigation.tsx`, `components/PiedDePage.tsx`
- **Mentors et activités** : `lib/donnees-demo.ts`
- **Exemples des espaces (comptes, messages, dossiers)** : `lib/demo-espaces.ts`

## Deux versions du même site

- **Avec Docker** (`NEXT_PUBLIC_SERVEUR=1`) : vrais comptes, espaces protégés, base MySQL.
- **Vitrine** (`npm run dev`, GitHub Pages) : exemples seulement, rien n'est enregistré, toutes les pages s'ouvrent sans compte.

## Ce qui est réel avec Docker

- créer un compte étudiant ou mentor, se connecter, se déconnecter ;
- envoyer un dossier de mentor avec ses diplômes ; le valider ou le refuser ;
- les espaces fermés selon le rôle, les notifications et les e-mails ;
- l'annuaire, le profil et les offres des mentors ;
- la réservation d'une séance : demande, réponse du mentor, annulation ;
- l'admin : étudiants, mentors (ajouter, modifier, bloquer, supprimer) et séances ;
- le mot de passe oublié, par un lien envoyé par e-mail ;
- les loisirs : les offres de langues, d'instruments et de loisirs des mentors ;
- la messagerie privée, avec photos, fichiers et notes vocales, chiffrée (la clé est dans le volume `donnees_api` : sauvegarder les deux volumes) ;
- le formulaire de contact, reçu dans l'admin et par e-mail ;
- les paramètres du compte et la langue (français, anglais).

## Pas encore réel

- la connexion avec Google ;
- le paiement et les factures.
