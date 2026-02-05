import { ref, computed, watch, type ComputedRef } from "vue";
import type { Character, Stats } from "./types";

type CharacterOptions = {
  pushLog: (message: string) => void;
  equipmentBonuses: ComputedRef<Stats>;
  t: (key: string, params?: Record<string, any>) => string;
};

const getClassKey = (level: number) => {
  if (level >= 20) return "classes.legend";
  if (level >= 16) return "classes.hero";
  if (level >= 12) return "classes.champion";
  if (level >= 8) return "classes.knight";
  if (level >= 5) return "classes.veteran";
  if (level >= 3) return "classes.adventurer";
  return "classes.commoner";
};

export function useCharacter({
  pushLog,
  equipmentBonuses,
  t,
}: CharacterOptions) {
  const character = ref<Character>({
    class: getClassKey(1),
    level: 1,
    exp: 0,
    expToNext: 100,
    strength: 1,
    dexterity: 1,
    intelligence: 1,
    charisma: 1,
    hp: 10,
    hpMax: 10,
    mana: 1,
    manaMax: 1,
  });

  const effectiveStats = computed(() => {
    const base = character.value;
    const bonus = equipmentBonuses.value;
    return {
      strength: base.strength + bonus.strength,
      dexterity: base.dexterity + bonus.dexterity,
      intelligence: base.intelligence + bonus.intelligence,
      charisma: base.charisma + bonus.charisma,
      hpMax: base.hpMax + bonus.hpMax,
      manaMax: base.manaMax + bonus.manaMax,
    };
  });

  const clampVitals = () => {
    const stats = effectiveStats.value;
    if (character.value.hp > stats.hpMax) character.value.hp = stats.hpMax;
    if (character.value.mana > stats.manaMax) {
      character.value.mana = stats.manaMax;
    }
  };

  watch(effectiveStats, clampVitals, { deep: true });

  const addExp = (amount: number) => {
    character.value.exp += amount;
    while (character.value.exp >= character.value.expToNext) {
      character.value.exp -= character.value.expToNext;
      character.value.level += 1;
      character.value.class = getClassKey(character.value.level);
      character.value.expToNext = Math.round(character.value.expToNext * 1.35);
      character.value.strength += 1;
      character.value.dexterity += 1;
      character.value.intelligence += 1;
      character.value.charisma += 1;
      character.value.hpMax += 5;
      character.value.manaMax += 3;
      character.value.hp = character.value.hpMax;
      character.value.mana = character.value.manaMax;
      pushLog(t("logs.levelUp"));
    }
  };

  return {
    character,
    effectiveStats,
    addExp,
    clampVitals,
  };
}
