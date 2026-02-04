import type { Equipment } from "./types";

export const lootTable: Equipment[] = [
  {
    id: "rusty-sword",
    name: "items.rustySword",
    slot: "weapon",
    rarity: "common",
    bonuses: { strength: 1 },
    price: 20,
  },
  {
    id: "oak-staff",
    name: "items.oakStaff",
    slot: "weapon",
    rarity: "common",
    bonuses: { intelligence: 1, manaMax: 2 },
    price: 22,
  },
  {
    id: "leather-armor",
    name: "items.leatherArmor",
    slot: "armor",
    rarity: "common",
    bonuses: { dexterity: 1, hpMax: 2 },
    price: 28,
  },
  {
    id: "iron-armor",
    name: "items.ironArmor",
    slot: "armor",
    rarity: "uncommon",
    bonuses: { strength: 1, hpMax: 4 },
    price: 55,
    requirements: { strength: 3 },
  },
  {
    id: "charm-luck",
    name: "items.luckCharm",
    slot: "trinket",
    rarity: "uncommon",
    bonuses: { charisma: 2 },
    price: 60,
    requirements: { charisma: 3 },
  },
  {
    id: "sage-ring",
    name: "items.sageRing",
    slot: "trinket",
    rarity: "rare",
    bonuses: { intelligence: 2, manaMax: 5 },
    price: 120,
    requirements: { intelligence: 4 },
  },
];

export const monsterNames = [
  "monsters.caveGhoul",
  "monsters.giantRat",
  "monsters.thiefSkeleton",
  "monsters.cryptSpider",
  "monsters.darkGoblin",
];
