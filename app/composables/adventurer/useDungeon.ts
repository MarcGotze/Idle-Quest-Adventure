import type { ComputedRef, Ref } from "vue";
import type { BattleState, Character, Equipment, Stats, Task } from "./types";
import { createMonster, generateLoot, rollDie } from "./utils";

type DungeonOptions = {
  battle: Ref<BattleState | null>;
  currentTask: Ref<Task | null>;
  effectiveStats: ComputedRef<Stats>;
  character: Ref<Character>;
  addExp: (amount: number) => void;
  count: Ref<number>;
  inventory: Ref<Equipment[]>;
  pushLog: (message: string) => void;
  heroName: ComputedRef<string>;
  t: (key: string, params?: Record<string, any>) => string;
};

export function useDungeon({
  battle,
  currentTask,
  effectiveStats,
  character,
  addExp,
  count,
  inventory,
  pushLog,
  heroName,
  t,
}: DungeonOptions) {
  const startDungeonBattle = () => {
    if (battle.value || currentTask.value) return false;
    const monster = createMonster(character.value.level);
    const stats = effectiveStats.value;
    battle.value = {
      monster,
      playerHp: stats.hpMax,
      log: [
        t("logs.battleSpawn", {
          monster: t(monster.name),
          name: heroName.value,
        }),
      ],
      isPlayerTurn: true,
    };
    return true;
  };

  const resolveMonsterAttack = () => {
    if (!battle.value) return;
    const stats = effectiveStats.value;
    const monster = battle.value.monster;
    const attackRoll = rollDie(20) + monster.attack;
    const defenseRoll = rollDie(20) + stats.dexterity;
    if (attackRoll >= defenseRoll) {
      const damage = rollDie(6) + monster.attack;
      battle.value.playerHp = Math.max(0, battle.value.playerHp - damage);
      battle.value.log.unshift(
        t("logs.battleMonsterHit", {
          monster: t(monster.name),
          damage,
          name: heroName.value,
        }),
      );
    } else {
      battle.value.log.unshift(
        t("logs.battleEvade", {
          monster: t(monster.name),
          name: heroName.value,
        }),
      );
    }
    character.value.hp = Math.max(0, battle.value.playerHp);
    if (battle.value.playerHp <= 0) {
      character.value.hp = Math.max(1, Math.floor(stats.hpMax * 0.3));
      pushLog(t("logs.dungeonDefeat", { name: heroName.value }));
      battle.value = null;
    } else {
      battle.value.isPlayerTurn = true;
    }
  };

  const playerAttack = () => {
    if (!battle.value || !battle.value.isPlayerTurn) return;
    const stats = effectiveStats.value;
    const monster = battle.value.monster;
    const attackRoll = rollDie(20) + stats.strength;
    const defenseRoll = rollDie(20) + monster.defense;
    if (attackRoll >= defenseRoll) {
      const damage = rollDie(6) + Math.floor(stats.strength / 2);
      monster.hp = Math.max(0, monster.hp - damage);
      battle.value.log.unshift(
        t("logs.battleHit", {
          monster: t(monster.name),
          damage,
          name: heroName.value,
        }),
      );
    } else {
      battle.value.log.unshift(
        t("logs.battleMiss", {
          monster: t(monster.name),
          name: heroName.value,
        }),
      );
    }
    if (monster.hp <= 0) {
      const goldGain = 18 + rollDie(14);
      const expGain = 24 + rollDie(18);
      count.value += goldGain;
      addExp(expGain);
      character.value.hp = Math.max(1, battle.value.playerHp);
      if (Math.random() < 0.4) {
        const loot = generateLoot(true);
        inventory.value.push(loot);
        pushLog(
          t("logs.dungeonLoot", {
            item: t(loot.name),
            name: heroName.value,
          }),
        );
      }
      pushLog(
        t("logs.victory", {
          gold: goldGain,
          exp: expGain,
          name: heroName.value,
        }),
      );
      battle.value = null;
      return;
    }
    battle.value.isPlayerTurn = false;
    setTimeout(resolveMonsterAttack, 500);
  };

  const fleeBattle = () => {
    if (!battle.value) return;
    pushLog(t("logs.dungeonRetreat", { name: heroName.value }));
    battle.value = null;
  };

  return {
    startDungeonBattle,
    playerAttack,
    fleeBattle,
  };
}
