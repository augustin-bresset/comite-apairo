# 🥂 Comité Apéro

Un QG privé pour organiser des verres entre amis à Paris — accès sur code secret, votes
d'heure et de quartier sur une carte des 20 arrondissements, le tout dans **un seul
fichier HTML** sans framework ni dépendance.

## Le principe

- **Un code = une bande.** Le site héberge plusieurs groupes d'amis. Chaque groupe a son
  code secret d'accès ; le code tapé à l'entrée détermine dans quel QG on atterrit.
  Les codes ne sont jamais stockés en clair (hash SHA-256 + sel).
- **Accès limité** : 12 places par groupe.
- **Identité légère** : chacun donne un nom, protégeable par un petit code personnel
  (haché lui aussi, avec sel individuel). Pour revenir, on clique sur son nom et on tape
  son code. ⚠️ Consigne affichée sur le site : un code *simple et inédit*, jamais un vrai
  mot de passe réutilisé ailleurs — c'est un site d'apéro, pas un coffre-fort.
- **Les verres** : n'importe quel membre crée un verre (titre + date). Chaque verre a sa
  page tableau de bord : bouton « J'y serai », vote d'heure par approbation (18h → 22h+),
  vote de quartier sur une **carte SVG stylisée de Paris** (Seine animée, bois de
  Boulogne/Vincennes, tour Eiffel, halos sur les zones votées), et propositions de bars
  précis. Les bars proposés sont mémorisés par groupe et resurgissent dans les verres
  suivants.
- **Design dynamique par groupe** : chaque bande a sa couleur d'accent et ses particules
  de fond (symboles mathématiques flottants pour « Bières & Maths », bulles pour les
  autres).

## Groupes configurés

| Groupe | Code d'accès | Thème |
|---|---|---|
| Bières & Maths | `PINTE314` | ambre + bleu craie, π ∑ ∫ flottants |
| Le Comité | `PASTIS51` | orange spritz + or pastis, bulles |

Pour ajouter/renommer un groupe : dupliquer une entrée dans le bloc JSON
`<script id="app-state">` de `index.html` et remplacer `gateHash` par
`sha256("<gateSalt>:<CODE_EN_MAJUSCULES>")` (ex. en Python :
`python3 -c "import hashlib; print(hashlib.sha256('porte-bm:PINTE314'.encode()).hexdigest())"`).

## Architecture

**Stack : Vite + React**, build **mono-fichier** (`vite-plugin-singlefile`) pour rester
déployable à la fois comme Artifact claude.ai et sur GitHub Pages.

```
index.html            gabarit Vite (contient le bloc d'état initial)
src/                  composants React (Gate, Lobby, Shell, VerreView, ParisMap…)
src/data/geometry.js  polygones d'arrondissements (Voronoï découpé dans l'ellipse)
scripts/postbuild.mjs docs/index.html (Pages) + dist/artifact.html (claude.ai)
docs/                 build servi par GitHub Pages
legacy/index-v3.html  ancienne version mono-fichier vanilla (référence)
```

`npm install` puis `npm run build` pour reconstruire.

- **État** : un bloc `<script type="application/json" id="app-state">` contient groupes,
  membres (avec hash), verres et votes. React rend toute l'interface depuis cet état.
- **Sauvegarde partagée** : le site est conçu pour être hébergé comme *Artifact* sur
  claude.ai avec la capacité `artifact` — à chaque action, la page régénère son propre
  HTML (état mis à jour) et le republie ; toutes les vues ouvertes se rechargent sur la
  nouvelle version. C'est ce qui rend les votes visibles par tout le monde **sans aucun
  serveur à soi**.
- **Session locale** : le groupe/nom courant est retenu dans `localStorage` pour revenir
  directement sur son profil.
- **Crypto** : `crypto.subtle` (SHA-256), disponible uniquement en HTTPS.

## Héberger sur GitHub Pages (avec Supabase)

Le fichier `index.html` embarque un **double adaptateur de stockage** :

- ouvert comme Artifact sur claude.ai → la page se republie elle-même (comportement
  historique, rien à configurer) ;
- ouvert n'importe où ailleurs (GitHub Pages, un simple `python3 -m http.server`…) →
  l'état partagé vit dans une table **Supabase** : lecture au chargement, écriture avec
  détection de conflit (compare-and-set sur un numéro de version), et synchronisation
  des autres visiteurs par sondage toutes les 7 s.

### Mise en place (5 minutes)

1. Créer un projet sur [supabase.com](https://supabase.com) (offre gratuite).
2. Ouvrir **SQL Editor** → coller le contenu de `supabase-schema.sql` → **Run**.
   Cela crée la table `apero_state` avec l'état actuel du site en donnée initiale.
3. Dans **Project Settings → API**, copier l'**URL du projet** et la clé **anon
   (public)**, puis les renseigner en haut du script dans `index.html` :

   ```js
   var SUPABASE = {
     url: 'https://xxxxxxxx.supabase.co',
     anonKey: 'eyJ…'
   };
   ```

4. Déployer :

   ```bash
   gh repo create comite-apero --public --source=. --push
   gh api repos/{owner}/comite-apero/pages -X POST -f 'source[branch]=main' -f 'source[path]=/'
   # → https://<votre-login>.github.io/comite-apero/
   ```

### À savoir

- La clé anon est **publique par design** (elle finit dans le HTML servi) ; ce qui
  protège la base, ce sont les policies RLS. Ici elles autorisent lecture + mise à jour
  à quiconque possède l'URL + la clé : c'est le même niveau de confiance que la porte à
  code — ça filtre les curieux, pas un attaquant motivé. Aucune donnée sensible.
- La vérification des codes (accès et noms) reste 100 % navigateur contre des hash
  SHA-256 ; GitHub Pages est en HTTPS donc `crypto.subtle` fonctionne.
- L'instance claude.ai et l'instance GitHub Pages ont des **données séparées** (la CSP
  des artifacts interdit les appels réseau externes, donc l'artifact ne peut pas parler
  à Supabase). Choisir l'une comme QG officiel.

## Version de référence

La version « canonique » (avec sauvegarde partagée) vit sur claude.ai :
partager le lien de l'artifact **en mode édition** pour que les votes des amis
s'enregistrent.
