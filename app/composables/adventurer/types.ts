export type Stats = {
  strength: number;
  dexterity: number;
  intelligence: number;
  charisma: number;
  hpMax: number;
  manaMax: number;
};

export type Character = {
  class: string;
  level: number;
  exp: number;
  expToNext: number;
  strength: number;
  dexterity: number;
  intelligence: number;
  charisma: number;
  hp: number;
  hpMax: number;
  mana: number;
  manaMax: number;
};

export type EquipmentSlot = "weapon" | "armor" | "trinket";

export type Equipment = {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: "common" | "uncommon" | "rare";
  bonuses: Partial<Stats>;
  price: number;
  requirements?: Partial<Stats>;
};

export type AbilityType = "skill" | "spell";

export type Ability = {
  id: string;
  type: AbilityType;
  nameKey: string;
  descriptionKey: string;
  requiredLevel: number;
  manaCost: number;
  cooldownMs: number;
  requiredWeapon: "melee" | "ranged" | "magic" | null;
};

export type Task = {
  name: string;
  endsAt: number;
  durationMs: number;
  description: string;
};

export type Monster = {
  name: string;
  level: number;
  hpMax: number;
  hp: number;
  attack: number;
  defense: number;
};

export type BattleState = {
  monster: Monster;
  playerHp: number;
  log: string[];
  isPlayerTurn: boolean;
};
