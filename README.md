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

Tout tient dans `index.html` :

- **État** : un bloc `<script type="application/json" id="app-state">` contient groupes,
  membres (avec hash), verres et votes. Le JS rend toute l'interface depuis cet état.
- **Sauvegarde partagée** : le site est conçu pour être hébergé comme *Artifact* sur
  claude.ai avec la capacité `artifact` — à chaque action, la page régénère son propre
  HTML (état mis à jour) et le republie ; toutes les vues ouvertes se rechargent sur la
  nouvelle version. C'est ce qui rend les votes visibles par tout le monde **sans aucun
  serveur à soi**.
- **Session locale** : le groupe/nom courant est retenu dans `localStorage` pour revenir
  directement sur son profil.
- **Crypto** : `crypto.subtle` (SHA-256), disponible uniquement en HTTPS.

## Héberger sur GitHub Pages ?

Possible, avec deux réserves importantes :

1. **Le mot de passe « local » fonctionne** : la vérification des codes se fait entièrement
   dans le navigateur contre des hash embarqués, et GitHub Pages sert en HTTPS donc
   `crypto.subtle` marche. MAIS le dépôt et la page étant publics, n'importe qui peut lire
   le code source (il y verra les *hash*, pas les codes). Un visiteur déterminé peut
   contourner la porte via la console : ce verrou filtre les curieux, pas les attaquants.
   Ne jamais y mettre de données sensibles.
2. **Pas de sauvegarde partagée** : GitHub Pages est purement statique — la page ne peut
   pas se republier elle-même. Les votes ne seraient donc pas enregistrés (le site
   affiche alors un bandeau « Aperçu local »). Pour une version GitHub Pages pleinement
   fonctionnelle, il faut brancher un petit backend (Supabase, Firebase, ou un simple
   endpoint type Val Town) à la place de la fonction `saveNow()`.

Déploiement (une fois un backend branché, ou pour une démo statique) :

```bash
gh repo create comite-apero --public --source=. --push
gh api repos/{owner}/comite-apero/pages -X POST -f 'source[branch]=main' -f 'source[path]=/'
# → https://<votre-login>.github.io/comite-apero/
```

## Version de référence

La version « canonique » (avec sauvegarde partagée) vit sur claude.ai :
partager le lien de l'artifact **en mode édition** pour que les votes des amis
s'enregistrent.
