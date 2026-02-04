import type { Ref } from "vue";
import type { Character } from "./types";
import { rollDie } from "./utils";

type LibraryOptions = {
  startTask: (
    name: string,
    durationMs: number,
    description: string,
    onComplete: () => void,
  ) => boolean;
  count: Ref<number>;
  addExp: (amount: number) => void;
  pushLog: (message: string) => void;
  character: Ref<Character>;
  t: (key: string, params?: Record<string, any>) => string;
};

export function useLibrary({
  startTask,
  count,
  addExp,
  pushLog,
  character,
  t,
}: LibraryOptions) {
  const studyMagic = () => {
    const cost = 10;
    if (count.value < cost) return false;
    count.value -= cost;
    const duration = 7000 + rollDie(4) * 1000;
    return startTask(
      t("modal.libraryStudy", { cost }),
      duration,
      t("modal.libraryHint"),
      () => {
        const expGain = 18 + rollDie(12);
        addExp(expGain);
        if (Math.random() < 0.35) {
          character.value.intelligence += 1;
          character.value.manaMax += 2;
          character.value.mana = character.value.manaMax;
          pushLog(t("logs.arcaneBoost"));
        }
        pushLog(t("logs.studyCompleted", { exp: expGain }));
      },
    );
  };

  return { studyMagic };
}
