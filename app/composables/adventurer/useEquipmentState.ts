import { ref, computed } from "vue";
import type { Equipment, Stats } from "./types";

type EquipmentSlots = {
  weapon: Equipment | null;
  armor: Equipment | null;
  trinket: Equipment | null;
};

export function useEquipmentState() {
  const equipment = ref<EquipmentSlots>({
    weapon: null,
    armor: null,
    trinket: null,
  });
  const inventory = ref<Equipment[]>([]);

  const equipmentBonuses = computed<Stats>(() => {
    const bonuses: Stats = {
      strength: 0,
      dexterity: 0,
      intelligence: 0,
      charisma: 0,
      hpMax: 0,
      manaMax: 0,
    };
    const items = [
      equipment.value.weapon,
      equipment.value.armor,
      equipment.value.trinket,
    ].filter(Boolean) as Equipment[];
    for (const item of items) {
      for (const [key, value] of Object.entries(item.bonuses)) {
        const statKey = key as keyof Stats;
        bonuses[statKey] += value ?? 0;
      }
    }
    return bonuses;
  });

  return {
    equipment,
    inventory,
    equipmentBonuses,
  };
}
