import type { Ref, ComputedRef } from "vue";
import type { Character, Equipment, Stats } from "./types";
import { generateLoot, rollDie } from "./utils";

type TavernOptions = {
  startTask: (
    name: string,
    durationMs: number,
    description: string,
    onComplete: () => void,
  ) => boolean;
  count: Ref<number>;
  addExp: (amount: number) => void;
  pushLog: (message: string) => void;
  inventory: Ref<Equipment[]>;
  character: Ref<Character>;
  effectiveStats: ComputedRef<Stats>;
  t: (key: string, params?: Record<string, any>) => string;
};

export function useTavern({
  startTask,
  count,
  addExp,
  pushLog,
  inventory,
  character,
  effectiveStats,
  t,
}: TavernOptions) {
  const restInTavern = () => {
    const cost = 6;
    if (count.value < cost) return false;
    const duration = 4000 + rollDie(3) * 1000;
    count.value -= cost;
    return startTask(
      t("modal.tavernRestTitle"),
      duration,
      t("modal.tavernRestDesc"),
      () => {
        character.value.hp = effectiveStats.value.hpMax;
        pushLog(t("logs.tavernRest"));
      },
    );
  };

  const startTavernQuest = () => {
    const duration = 6000 + rollDie(4) * 1000;
    return startTask(
      t("modal.tavernQuestTitle"),
      duration,
      t("modal.tavernQuestDesc"),
      () => {
        const goldGain = 12 + rollDie(8);
        const expGain = 14 + rollDie(10);
        count.value += goldGain;
        addExp(expGain);
        if (Math.random() < 0.2) {
          const loot = generateLoot();
          inventory.value.push(loot);
          pushLog(t("logs.bonusLoot", { item: t(loot.name) }));
        }
        pushLog(t("logs.questCompleted", { gold: goldGain, exp: expGain }));
      },
    );
  };

  return { startTavernQuest, restInTavern };
}
