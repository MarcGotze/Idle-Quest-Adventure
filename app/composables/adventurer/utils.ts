import type { Equipment, Monster } from "./types";
import { lootTable, monsterNames } from "./data";

export const rollDie = (sides: number) => Math.floor(Math.random() * sides) + 1;

export const generateLoot = (boostRare = false): Equipment => {
  const roll = Math.random();
  const pool = lootTable.filter((item) => {
    if (boostRare && item.rarity === "rare") return roll > 0.4;
    if (item.rarity === "rare") return roll > 0.75;
    if (item.rarity === "uncommon") return roll > 0.45;
    return true;
  });
  const fallback = lootTable[0];
  if (!fallback) {
    return {
      id: `fallback-${Date.now()}`,
      name: "items.fallback",
      slot: "weapon",
      rarity: "common",
      bonuses: { strength: 1 },
      price: 10,
    };
  }
  const selection = pool[Math.floor(Math.random() * pool.length)] ?? fallback;
  return { ...selection, id: `${selection.id}-${Date.now()}` };
};

export const createMonster = (baseLevel: number): Monster => {
  const level = baseLevel + rollDie(3) - 1;
  const hpMax = 12 + level * 6;
  const fallbackName = "monsters.wanderer";
  const name =
    monsterNames[Math.floor(Math.random() * monsterNames.length)] ??
    fallbackName;
  return {
    name,
    level,
    hpMax,
    hp: hpMax,
    attack: 2 + level,
    defense: 1 + Math.floor(level / 2),
  };
};
