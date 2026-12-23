# Lisungi

**Étudier loin. Avancer ensemble.**
Plateforme d'entraide entre étudiants africains au Maroc : trouver un mentor, réserver une séance, échanger, apprendre une langue ou un instrument.

## Organisation

| Dossier | Contenu |
|---|---|
| `web/` | Le site : Next.js, TypeScript, Tailwind CSS |
| `maquettes/` | Les 30 écrans actuels, en deux formats : `ordinateur/` (1440 px) et `mobile/` (390 px) |
| `emails/` | L'e-mail envoyé au mentor quand son dossier est validé |
| `base/` et `compose.yml` | Les tables MySQL et l’environnement Docker (voir `base/LISEZMOI.md`) |

Le serveur (PHP + SQL) viendra dans un dossier `api/`, à côté de `web/`.

## Lancer le site

```bash
cd web
npm install
npm run dev     # http://localhost:3000
```

Pour le voir sur un téléphone du même Wi-Fi, ouvre l'adresse « Network » affichée par `npm run dev` (par exemple `http://192.168.1.20:3000`).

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

## Brancher PHP et SQL plus tard

Les mentors, les activités et l'espace étudiant passent par `web/src/lib/api.ts`, et leurs formes sont décrites dans `web/src/lib/types.ts` (elles préparent les tables SQL).

1. Créer l'API PHP dans `api/`, avec des réponses JSON qui respectent ces types.
2. Remplacer le contenu des fonctions de `api.ts` par des appels à cette API.
3. Charger les données dans le navigateur (ou reconstruire le site) pour afficher les changements : le site étant statique, il lit aujourd'hui les données au moment du `build`.

## Pas encore réel

Toutes les données sont des exemples : mentors, étudiants, messages, séances, montants. Les écrans existent, mais rien n'est enregistré.

Ces fonctions attendent le serveur :

- la création de compte, la connexion et la protection des espaces : aujourd'hui, toutes les pages s'ouvrent sans compte, même `/admin` ;
- la connexion avec Google ;
- l'envoi des messages ;
- la réservation et le paiement ;
- l'envoi des e-mails ;
- l'envoi de fichiers et la validation des dossiers ;
- la publication d'une offre.
