import { ref, computed, type ComputedRef, type Ref } from "vue";
import type { Character, Equipment, Monster, Stats } from "./types";
import { createMonster, generateLoot, rollDie } from "./utils";

type CastleStat = "strength" | "dexterity" | "intelligence" | "charisma";

type CastleChoice = {
  id: string;
  labelKey: string;
  next: string;
  logKey?: string;
};

type CastleStep =
  | {
      id: string;
      type: "choice";
      titleKey: string;
      textKey: string;
      options: CastleChoice[];
    }
  | {
      id: string;
      type: "roll";
      titleKey: string;
      textKey: string;
      stat: CastleStat;
      dc: number;
      successNext: string;
      failNext: string;
      successLogKey: string;
      failLogKey: string;
    }
  | {
      id: string;
      type: "puzzle";
      titleKey: string;
      textKey: string;
      options: Array<{
        id: string;
        labelKey: string;
        correct: boolean;
      }>;
      successNext: string;
      failNext: string;
      successLogKey: string;
      failLogKey: string;
    }
  | {
      id: string;
      type: "combat";
      titleKey: string;
      textKey: string;
      monsterKey: string;
      successNext: string;
      failNext: string;
      successLogKey: string;
      failLogKey: string;
    }
  | {
      id: string;
      type: "reward";
      titleKey: string;
      textKey: string;
      logKey: string;
    }
  | {
      id: string;
      type: "fail";
      titleKey: string;
      textKey: string;
      logKey: string;
    };

type CastleOptions = {
  isBlocked: () => boolean;
  count: Ref<number>;
  addExp: (amount: number) => void;
  pushLog: (message: string) => void;
  inventory: Ref<Equipment[]>;
  character: Ref<Character>;
  effectiveStats: ComputedRef<Stats>;
  heroName: ComputedRef<string>;
  t: (key: string, params?: Record<string, any>) => string;
};

export function useCastle({
  isBlocked,
  count,
  addExp,
  pushLog,
  inventory,
  character,
  effectiveStats,
  heroName,
  t,
}: CastleOptions) {
  const castleQuest = ref<{
    active: boolean;
    stepId: string | null;
    log: string[];
    lastRoll: {
      stat: CastleStat;
      roll: number;
      total: number;
      dc: number;
      success: boolean;
    } | null;
    monster: Monster | null;
  }>({
    active: false,
    stepId: null,
    log: [],
    lastRoll: null,
    monster: null,
  });

  const steps = {
    intro: {
      id: "intro",
      type: "choice",
      titleKey: "castleQuest.intro.title",
      textKey: "castleQuest.intro.text",
      options: [
        {
          id: "hall",
          labelKey: "castleQuest.intro.choiceHall",
          next: "courtRoll",
          logKey: "castleQuest.logs.chooseHall",
        },
        {
          id: "library",
          labelKey: "castleQuest.intro.choiceLibrary",
          next: "libraryRoll",
          logKey: "castleQuest.logs.chooseLibrary",
        },
      ],
    },
    courtRoll: {
      id: "courtRoll",
      type: "roll",
      titleKey: "castleQuest.courtRoll.title",
      textKey: "castleQuest.courtRoll.text",
      stat: "charisma",
      dc: 13,
      successNext: "puzzle",
      failNext: "combat",
      successLogKey: "castleQuest.logs.courtSuccess",
      failLogKey: "castleQuest.logs.courtFail",
    },
    libraryRoll: {
      id: "libraryRoll",
      type: "roll",
      titleKey: "castleQuest.libraryRoll.title",
      textKey: "castleQuest.libraryRoll.text",
      stat: "intelligence",
      dc: 13,
      successNext: "puzzle",
      failNext: "combat",
      successLogKey: "castleQuest.logs.librarySuccess",
      failLogKey: "castleQuest.logs.libraryFail",
    },
    puzzle: {
      id: "puzzle",
      type: "puzzle",
      titleKey: "castleQuest.puzzle.title",
      textKey: "castleQuest.puzzle.text",
      options: [
        {
          id: "moon",
          labelKey: "castleQuest.puzzle.optionMoon",
          correct: false,
        },
        {
          id: "crown",
          labelKey: "castleQuest.puzzle.optionCrown",
          correct: true,
        },
        {
          id: "river",
          labelKey: "castleQuest.puzzle.optionRiver",
          correct: false,
        },
      ],
      successNext: "reward",
      failNext: "combat",
      successLogKey: "castleQuest.logs.puzzleSuccess",
      failLogKey: "castleQuest.logs.puzzleFail",
    },
    combat: {
      id: "combat",
      type: "combat",
      titleKey: "castleQuest.combat.title",
      textKey: "castleQuest.combat.text",
      monsterKey: "monsters.thiefSkeleton",
      successNext: "reward",
      failNext: "fail",
      successLogKey: "castleQuest.logs.combatSuccess",
      failLogKey: "castleQuest.logs.combatFail",
    },
    reward: {
      id: "reward",
      type: "reward",
      titleKey: "castleQuest.reward.title",
      textKey: "castleQuest.reward.text",
      logKey: "castleQuest.logs.reward",
    },
    fail: {
      id: "fail",
      type: "fail",
      titleKey: "castleQuest.fail.title",
      textKey: "castleQuest.fail.text",
      logKey: "castleQuest.logs.fail",
    },
  } satisfies Record<string, CastleStep>;

  const getStep = (id: string | null): CastleStep => {
    if (id && id in steps) {
      return steps[id as keyof typeof steps];
    }
    return steps.intro;
  };

  const castleStep = computed<CastleStep>(() =>
    getStep(castleQuest.value.stepId),
  );

  const pushQuestLog = (message: string) => {
    castleQuest.value.log.unshift(message);
    if (castleQuest.value.log.length > 6) castleQuest.value.log.pop();
  };

  const startCastleQuest = () => {
    if (character.value.level < 3) return false;
    if (isBlocked() || castleQuest.value.active) return false;
    castleQuest.value.active = true;
    castleQuest.value.stepId = "intro";
    castleQuest.value.log = [
      t("castleQuest.logs.start", { name: heroName.value }),
    ];
    castleQuest.value.lastRoll = null;
    castleQuest.value.monster = null;
    return true;
  };

  const chooseCastleOption = (optionId: string) => {
    const step = castleStep.value;
    if (step.type === "choice") {
      const option = step.options.find((entry) => entry.id === optionId);
      if (!option) return;
      if (option.logKey) {
        pushQuestLog(t(option.logKey, { name: heroName.value }));
      }
      castleQuest.value.stepId = option.next;
      castleQuest.value.lastRoll = null;
      return;
    }
    if (step.type === "puzzle") {
      const option = step.options.find((entry) => entry.id === optionId);
      if (!option) return;
      pushQuestLog(
        t(option.correct ? step.successLogKey : step.failLogKey, {
          name: heroName.value,
        }),
      );
      castleQuest.value.stepId = option.correct
        ? step.successNext
        : step.failNext;
      castleQuest.value.lastRoll = null;
    }
  };

  const rollCastleStep = () => {
    const step = castleStep.value;
    if (step.type !== "roll") return;
    const roll = rollDie(20);
    const total = roll + (effectiveStats.value[step.stat] ?? 0);
    const success = total >= step.dc;
    castleQuest.value.lastRoll = {
      stat: step.stat,
      roll,
      total,
      dc: step.dc,
      success,
    };
    pushQuestLog(
      t(success ? step.successLogKey : step.failLogKey, {
        name: heroName.value,
      }),
    );
    castleQuest.value.stepId = success ? step.successNext : step.failNext;
  };

  const resolveCastleCombat = () => {
    const step = castleStep.value;
    if (step.type !== "combat") return;
    if (!castleQuest.value.monster) {
      const generated = createMonster(character.value.level);
      generated.name = step.monsterKey;
      castleQuest.value.monster = generated;
    }
    const monster = castleQuest.value.monster;
    if (!monster) return;
    const roll = rollDie(20);
    const total = roll + effectiveStats.value.strength;
    const dc = 12 + monster.defense;
    const success = total >= dc;
    castleQuest.value.lastRoll = {
      stat: "strength",
      roll,
      total,
      dc,
      success,
    };
    if (success) {
      pushQuestLog(t(step.successLogKey, { name: heroName.value }));
      castleQuest.value.stepId = step.successNext;
    } else {
      const damage = 6 + monster.attack;
      character.value.hp = Math.max(1, character.value.hp - damage);
      pushQuestLog(t(step.failLogKey, { name: heroName.value }));
      castleQuest.value.stepId = step.failNext;
    }
  };

  const completeCastleQuest = () => {
    const step = castleStep.value;
    if (step.type !== "reward") return;
    const goldGain = 35 + rollDie(20);
    const expGain = 35 + rollDie(20);
    count.value += goldGain;
    addExp(expGain);
    if (Math.random() < 0.45) {
      const loot = generateLoot(true);
      inventory.value.push(loot);
      pushLog(
        t("logs.castleLoot", {
          item: t(loot.name),
          name: heroName.value,
        }),
      );
    }
    pushLog(
      t("logs.questCompleted", {
        gold: goldGain,
        exp: expGain,
        name: heroName.value,
      }),
    );
    pushQuestLog(
      t(step.logKey, {
        gold: goldGain,
        exp: expGain,
        name: heroName.value,
      }),
    );
    castleQuest.value.active = false;
    castleQuest.value.stepId = null;
    castleQuest.value.lastRoll = null;
    castleQuest.value.monster = null;
  };

  const endCastleQuest = () => {
    const step = castleStep.value;
    if (step.type !== "fail") return;
    pushQuestLog(t(step.logKey, { name: heroName.value }));
    castleQuest.value.active = false;
    castleQuest.value.stepId = null;
    castleQuest.value.lastRoll = null;
    castleQuest.value.monster = null;
  };

  return {
    castleQuest,
    castleStep,
    startCastleQuest,
    chooseCastleOption,
    rollCastleStep,
    resolveCastleCombat,
    completeCastleQuest,
    endCastleQuest,
  };
}
