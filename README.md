# Lisungi

**Étudier loin. Avancer ensemble.**
Plateforme d'entraide entre étudiants africains au Maroc : trouver un mentor, réserver une séance, échanger, apprendre une langue ou un instrument.

## Organisation

| Dossier | Contenu |
|---|---|
| `web/` | Le site : Next.js, TypeScript, Tailwind CSS |
| `maquettes/` | Les 20 écrans Figma de référence (ordinateur 1440 px, mobile 390 px) |

Le serveur (PHP + SQL) viendra dans un dossier `api/`, à côté de `web/`.

## Lancer le site

```bash
cd web
npm install
npm run dev     # http://localhost:3000
```

`npm run build` crée le site complet dans `web/out`. Ce sont des fichiers statiques : ils s'installent sur n'importe quel hébergement, y compris un hébergement PHP classique.

## Les pages

| Adresse | Page |
|---|---|
| `/` | Accueil |
| `/mentors` | Annuaire, recherche et filtres (`?pays=…&ville=…`) |
| `/mentors/[slug]` | Profil et choix du créneau |
| `/reservation` | Récapitulatif et paiement |
| `/tableau-de-bord` | Espace étudiant |
| `/messages` | Messagerie |
| `/loisirs` | Loisirs et langues |
| `/loisirs/[slug]` | Détail d'une activité |
| `/proposer` | Créer une offre |

## Où modifier quoi (dans `web/src`)

- **Couleurs et polices** : `app/globals.css`
- **Boutons, étiquettes, portraits** : `components/ui.tsx`
- **Menu et pied de page** : `components/Navigation.tsx`, `components/PiedDePage.tsx`
- **Mentors et activités** : `lib/donnees-demo.ts`

## Brancher PHP et SQL plus tard

Toutes les données passent par `web/src/lib/api.ts`, et leurs formes sont décrites dans `web/src/lib/types.ts` (elles préparent les tables SQL).

1. Créer l'API PHP dans `api/`, avec des réponses JSON qui respectent ces types.
2. Remplacer le contenu des fonctions de `api.ts` par des appels à cette API.
3. Charger les données dans le navigateur (ou reconstruire le site) pour afficher les changements : le site étant statique, il lit aujourd'hui les données au moment du `build`.

## Pas encore réel

Les données sont des exemples. Ces actions attendent le serveur : comptes et connexion, paiement, envoi des messages, facture, réservation d'un loisir, publication d'une offre.
