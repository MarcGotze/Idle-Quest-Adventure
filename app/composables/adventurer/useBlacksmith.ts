import type { ComputedRef, Ref } from "vue";
import type { Equipment, Stats } from "./types";
import { lootTable } from "./data";

type EquipmentSlots = {
  weapon: Equipment | null;
  armor: Equipment | null;
  trinket: Equipment | null;
};

type BlacksmithOptions = {
  count: Ref<number>;
  equipment: Ref<EquipmentSlots>;
  inventory: Ref<Equipment[]>;
  effectiveStats: ComputedRef<Stats>;
  pushLog: (message: string) => void;
  clampVitals: () => void;
  t: (key: string, params?: Record<string, any>) => string;
};

export function useBlacksmith({
  count,
  equipment,
  inventory,
  effectiveStats,
  pushLog,
  clampVitals,
  t,
}: BlacksmithOptions) {
  const shopItems = lootTable;

  const meetsRequirements = (item: Equipment) => {
    if (!item.requirements) return true;
    const stats = effectiveStats.value;
    return Object.entries(item.requirements).every(([key, value]) => {
      const statKey = key as keyof Stats;
      return stats[statKey] >= (value ?? 0);
    });
  };

  const canEquip = (item: Equipment) => meetsRequirements(item);

  const equipItem = (item: Equipment) => {
    if (!canEquip(item)) {
      pushLog(t("logs.requirementsMissing"));
      return false;
    }
    const current = equipment.value[item.slot];
    if (current) inventory.value.push(current);
    equipment.value[item.slot] = item;
    inventory.value = inventory.value.filter((entry) => entry.id !== item.id);
    pushLog(t("logs.blacksmithEquip", { item: t(item.name) }));
    clampVitals();
    return true;
  };

  const buyEquipment = (item: Equipment) => {
    if (count.value < item.price) return false;
    count.value -= item.price;
    const purchased = { ...item, id: `${item.id}-${Date.now()}` };
    inventory.value.push(purchased);
    pushLog(t("logs.blacksmithObtain", { item: t(purchased.name) }));
    return true;
  };

  const sellEquipment = (item: Equipment) => {
    const sellPrice = Math.max(1, Math.floor(item.price * 0.5));
    inventory.value = inventory.value.filter((entry) => entry.id !== item.id);
    count.value += sellPrice;
    pushLog(
      t("logs.blacksmithSell", {
        item: t(item.name),
        gold: sellPrice,
      }),
    );
    return true;
  };

  return {
    shopItems,
    canEquip,
    equipItem,
    buyEquipment,
    sellEquipment,
  };
}
