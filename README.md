# Musée des Souvenirs du Futur — Nuit de l'Info 2026
## Pitch vidéo
[▶ Regarder notre pitch (180 secondes)](https://drive.google.com/drive/u/0/folders/1pK06Ug7OeF0E17JOSsphLZ71rtfw8cJx)

Site officiel du musée des réussites de l'Humanité (2006 → 2046), en React + Vite.
Faire défiler la page = voyager dans le temps : chaque section porte le style de son époque,
du cabinet d'estampes sépia (2006) à la salle de jeu lumineuse (2046).

Effet 2006 : la gravure s'effrite en sable au défilement (canvas, `SandPlate.jsx`) et se reforme en remontant, avec des grains perdus et un petit tas de sable.

## Lancer
```bash
npm install
npm run dev      # développement
npm run build    # production dans dist/ (chemins relatifs : déployable n'importe où)
```

## Défi CGI « All in sur l'expérience utilisateur » : la Roulette du Futur
- **Jetons de mémoire** : +3 par nouvelle découverte (frise, salles, visite, curiosités). Aucun argent réel.
- **Roulette** : on mise sur une salle ; gains équitables = 1 / probabilité (pas d'avantage maison).
- **IA embarquée** (`src/ai.js`, rien ne quitte le navigateur) :
  - *bandit manchot bayésien* : une loi Beta par salle, nourrie par les pièces vues et les avis
    « Ça me parle / Pas pour moi ». La taille des cases de la roue = ce que l'IA croit de vos goûts.
  - *recommandeur TF-IDF* : dans la salle tirée, choisit la pièce la plus proche de ce que vous avez aimé,
    et explique pourquoi (pièce jumelle + mots en commun).
  - *croupière Lumen* : conseille une mise en expliquant risque et gain.
  - transparence : tableau « Ce que l'IA sait de vous », mode équitable, bouton « Faire tout oublier ».
- **Bonus casino** : sons synthétisés (Web Audio), code Konami (↑↑↓↓←→←→BA = jackpot),
  7 clics sur le logo, bouton « Au hasard », avatars-jetons, page 404 « Zéro ! » (`public/404.html`).

## Blackjack du Futur (même salle, sélecteur Roulette / Blackjack)
- Vous jouez à la même table que deux joueurs IA : **Ada** (stratégie de base) et **Turing** (audacieux, tire sous 18).
  Chacun mise sa pile de jetons ; le croupier retourne sa carte cachée à la fin : vous, eux ou la maison gagnent.
- Les 4 couleurs sont 4 salles du musée, chaque carte est une pièce (année en bas) ; votre carte maîtresse ouvre sa pièce.
- **IA Lumen** (`src/blackjack.js`) : conseil de stratégie de base expliqué, risque exact de sauter calculé sur les cartes
  inconnues, chance que le croupier saute estimée par simulation Monte-Carlo (600 mains).

## Accessibilité
Navigation clavier complète, lecteur d'écran (aria-live, rôles), taille du texte, contraste renforcé,
espacement de lecture, animations réduites (et `prefers-reduced-motion`), mémoire figée, sons désactivables.
La roue a une alternative textuelle (boutons de mise + tableau des probabilités).

## Structure
- `src/data.js` : contenu (faits réels jusqu'en 2026, fiction après)
- `src/memory.jsx` : état partagé (mémoire, jetons, intérêts, préférences)
- `src/ai.js` : bandit bayésien + TF-IDF ; `src/sound.js` : sons
- `src/components/` : une section par fichier
