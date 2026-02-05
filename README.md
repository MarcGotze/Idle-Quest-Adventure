# Idle Quest Adventure — Documentation

Un idle game médiéval en Vue/Nuxt avec progression du personnage, métiers, aventures, équipements, loot et combats au tour par tour.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Développement](#développement)
- [Structure du projet](#structure-du-projet)
- [Gameplay](#gameplay)
	- [Ressources](#ressources)
	- [Progression du héros](#progression-du-héros)
	- [Métiers et revenus passifs](#métiers-et-revenus-passifs)
	- [Aventures](#aventures)
	- [Équipements](#équipements)
	- [Loot](#loot)
	- [Combats (Donjon)](#combats-donjon)
- [Configuration rapide](#configuration-rapide)
- [Dépannage](#dépannage)

## Fonctionnalités

- Compteur d’or et revenus passifs.
- Héros avec stats, niveau, PV/Mana, expérience.
- Actions “Métiers” pour générer de l’or.
- Système d’aventures via modales (taverne, forgeron, bibliothèque, château, donjon).
- Équipements avec rareté, bonus de stats et prérequis.
- Inventaire, achat, équipement, vente.
- Quêtes “idle” (tâches temporisées).
- Combats au tour par tour avec jets de dés.
- Quêtes royales narratives (choix, jets, énigmes, combat).
- Système de compétences et magies avec mana, cooldowns et prérequis d’armes.
- Titres du héros qui évoluent avec le niveau.
- Ambiances dynamiques (monstres, quêtes courtes) et logs personnalisés.

## Prérequis

- Node.js 18+
- pnpm (recommandé) ou npm/yarn/bun

## Installation

```bash
pnpm install
```

## Développement

```bash
pnpm dev
```

L’application démarre sur http://localhost:3001

## Structure du projet

Principaux fichiers :

- [app/components/Home.vue](app/components/Home.vue) — écran principal et UI.
- [app/components/AdventureModal.vue](app/components/AdventureModal.vue) — modales d’aventure.
- [app/composables/useAdventurer.ts](app/composables/useAdventurer.ts) — orchestrateur gameplay du héros.
- [app/composables/useSquire.ts](app/composables/useSquire.ts) — squire et revenu passif.

Modules gameplay (découpés par thème) :

- [app/composables/adventurer/useCharacter.ts](app/composables/adventurer/useCharacter.ts)
- [app/composables/adventurer/useEquipmentState.ts](app/composables/adventurer/useEquipmentState.ts)
- [app/composables/adventurer/useTasks.ts](app/composables/adventurer/useTasks.ts)
- [app/composables/adventurer/useBlacksmith.ts](app/composables/adventurer/useBlacksmith.ts)
- [app/composables/adventurer/useTavern.ts](app/composables/adventurer/useTavern.ts)
- [app/composables/adventurer/useLibrary.ts](app/composables/adventurer/useLibrary.ts)
- [app/composables/adventurer/useCastle.ts](app/composables/adventurer/useCastle.ts)
- [app/composables/adventurer/useDungeon.ts](app/composables/adventurer/useDungeon.ts)
- [app/composables/adventurer/useIncome.ts](app/composables/adventurer/useIncome.ts)
- [app/composables/adventurer/data.ts](app/composables/adventurer/data.ts)
- [app/composables/adventurer/types.ts](app/composables/adventurer/types.ts)
- [app/composables/adventurer/utils.ts](app/composables/adventurer/utils.ts)

Assets :

- [public/Sprites](public/Sprites) — images de lieux et sprites.

## Gameplay

### Ressources

- Or : utilisé pour embaucher, acheter, étudier et investir.
- Expérience : augmente le niveau du héros.

### Progression du héros

- Le héros commence avec 10 PV.
- À chaque niveau, stats et PV/Mana max augmentent.
- Le titre du héros évolue avec le niveau (roturier → légende).
- Les bonus d’équipement s’ajoutent aux stats affichées.

### Métiers et revenus passifs

- Travaux manuels : +1 Gold.
- Videur de taverne : +5 Gold (débloqué après embauche aventurier).
- Squire : +1 Gold / seconde (achat unique).
- Investissements : revenus passifs plus élevés avec coût/niveau requis.
	- Contremaître (+5 Gold/s)
	- Marchand itinérant (+15 Gold/s)

### Aventures

Les aventures se jouent via la modale :

- **Taverne** : quêtes courtes + possibilité de se reposer (récupère tous les PV).
- **Forgeron** : boutique d’équipements, inventaire, achat, équipement et vente.
- **Bibliothèque** : étude magique pour gagner de l’XP et améliorer l’intelligence.
- **Château** : quêtes plus longues et plus lucratives (niveau requis).
- **Château** : quêtes royales interactives (choix, jets, énigmes, combat, récompense).
- **Donjon** : combat tour par tour, récompenses et loot.

### Équipements

- Slots : arme, armure, accessoire.
- Rareté par couleur :
	- Commun (gris)
	- Inhabituel (vert)
	- Rare (violet)
- Bonus affichés dans la fiche perso et la boutique.
- Pré requis de stats possibles (FOR/DEX/INT/CHA/PV/MANA).
- Achat/Vente : la revente vaut 50% du prix.
- Les compétences/magies nécessitent une arme adaptée (corps à corps, distance, magie).
- Un achat affiche une modale d’info rappelant d’équiper l’objet.

### Loot

- Loot aléatoire sur certaines quêtes et combats.
- Les probabilités favorisent les objets communs, avec une chance rare.

### Combats (Donjon)

- Combat au tour par tour avec jets de dés.
- Les dégâts et chances de toucher dépendent des stats du héros.
- En cas de défaite, le héros revient avec une partie de ses PV.
- Compétences et sorts utilisables en combat (mana, cooldowns, prérequis d’armes).

## Configuration rapide

Les réglages de gameplay sont centralisés :

- Équipements/raretés/prix : [app/composables/adventurer/data.ts](app/composables/adventurer/data.ts)
- Revenus passifs : [app/composables/adventurer/useIncome.ts](app/composables/adventurer/useIncome.ts)
- Quêtes et durées : modules dédiés (taverne, château, bibliothèque).

## Dépannage

- Si les sprites ne s’affichent pas : vérifier [public/Sprites](public/Sprites).
- Si l’UI ne se met pas à jour : relancer `pnpm dev`.
- Les erreurs de types se trouvent dans l’onglet “Problems” de VS Code.

## Crédits & génération

- Environ 80% du code a été généré par IA.
- Les images ont été générées par Gemini.
