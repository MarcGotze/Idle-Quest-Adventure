import { computed, ref, type ComputedRef, type Ref } from "vue";
import type {
  Ability,
  BattleState,
  Character,
  Equipment,
  Stats,
  Task,
} from "./types";
import { abilities } from "./data";
import { createMonster, generateLoot, rollDie } from "./utils";

type DungeonOptions = {
  battle: Ref<BattleState | null>;
  currentTask: Ref<Task | null>;
  effectiveStats: ComputedRef<Stats>;
  character: Ref<Character>;
  equipment: Ref<{ weapon: Equipment | null }>;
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
  equipment,
  addExp,
  count,
  inventory,
  pushLog,
  heroName,
  t,
}: DungeonOptions) {
  const cooldowns = ref<Record<string, number>>({});

  const abilitiesUnlocked = computed(() =>
    abilities.filter(
      (ability) => character.value.level >= ability.requiredLevel,
    ),
  );

  const isOnCooldown = (ability: Ability) =>
    (cooldowns.value[ability.id] ?? 0) > Date.now();

  const matchesWeapon = (ability: Ability) => {
    if (!ability.requiredWeapon) return true;
    const weaponName = equipment.value.weapon?.name;
    const map: Record<string, "melee" | "ranged" | "magic"> = {
      "items.rustySword": "melee",
      "items.bronzeDagger": "melee",
      "items.ironSpear": "melee",
      "items.warhammer": "melee",
      "items.knightBlade": "melee",
      "items.paladinGlaive": "melee",
      "items.hunterBow": "ranged",
      "items.recurveBow": "ranged",
      "items.longbow": "ranged",
      "items.oakStaff": "magic",
      "items.arcaneWand": "magic",
      "items.crystalScepter": "magic",
      "items.emberStaff": "magic",
      "items.archmageScepter": "magic",
    };
    const equippedType = weaponName ? map[weaponName] : undefined;
    return equippedType === ability.requiredWeapon;
  };

  const setCooldown = (ability: Ability) => {
    cooldowns.value = {
      ...cooldowns.value,
      [ability.id]: Date.now() + ability.cooldownMs,
    };
  };

  const finishBattleVictory = (monster: BattleState["monster"]) => {
    const goldGain = 18 + rollDie(14);
    const expGain = 24 + rollDie(18);
    count.value += goldGain;
    addExp(expGain);
    character.value.hp = Math.max(
      1,
      battle.value?.playerHp ?? character.value.hp,
    );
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
  };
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
      finishBattleVictory(monster);
      return;
    }
    battle.value.isPlayerTurn = false;
    setTimeout(resolveMonsterAttack, 500);
  };

  const useAbility = (abilityId: string) => {
    if (!battle.value || !battle.value.isPlayerTurn) return;
    const ability = abilities.find((entry) => entry.id === abilityId);
    if (!ability) return;
    if (character.value.level < ability.requiredLevel) return;
    if (!matchesWeapon(ability)) {
      battle.value.log.unshift(
        t("logs.abilityWrongWeapon", {
          name: heroName.value,
          ability: t(ability.nameKey),
        }),
      );
      return;
    }
    if (isOnCooldown(ability)) {
      battle.value.log.unshift(
        t("logs.abilityCooldown", {
          name: heroName.value,
          ability: t(ability.nameKey),
        }),
      );
      return;
    }
    if (character.value.mana < ability.manaCost) {
      battle.value.log.unshift(
        t("logs.abilityNoMana", {
          name: heroName.value,
          ability: t(ability.nameKey),
        }),
      );
      return;
    }

    const stats = effectiveStats.value;
    const monster = battle.value.monster;
    character.value.mana = Math.max(0, character.value.mana - ability.manaCost);
    setCooldown(ability);

    battle.value.log.unshift(
      t("logs.abilityUse", {
        name: heroName.value,
        ability: t(ability.nameKey),
      }),
    );

    if (ability.id === "healing-light") {
      const heal = 8 + stats.intelligence;
      battle.value.playerHp = Math.min(
        stats.hpMax,
        battle.value.playerHp + heal,
      );
      character.value.hp = battle.value.playerHp;
      battle.value.log.unshift(
        t("logs.abilityHeal", {
          name: heroName.value,
          heal,
        }),
      );
      battle.value.isPlayerTurn = false;
      setTimeout(resolveMonsterAttack, 500);
      return;
    }
    if (ability.id === "mana-shield") {
      const shield = 6 + Math.floor(stats.intelligence / 2);
      character.value.hp = Math.min(stats.hpMax, character.value.hp + shield);
      battle.value.playerHp = Math.min(
        stats.hpMax,
        battle.value.playerHp + shield,
      );
      battle.value.log.unshift(
        t("logs.abilityShield", {
          name: heroName.value,
          shield,
        }),
      );
      battle.value.isPlayerTurn = false;
      setTimeout(resolveMonsterAttack, 500);
      return;
    }

    let attackRoll = rollDie(20);
    let damage = 0;
    if (ability.id === "power-strike") {
      attackRoll += stats.strength + 2;
      damage = rollDie(10) + stats.strength;
    } else if (ability.id === "precise-shot") {
      attackRoll += stats.dexterity + 5;
      damage = rollDie(8) + Math.floor(stats.dexterity / 2);
    } else if (ability.id === "firebolt") {
      attackRoll += stats.intelligence + 3;
      damage = rollDie(12) + stats.intelligence;
    } else if (ability.id === "arcane-missile") {
      attackRoll += stats.intelligence + 4;
      damage = rollDie(10) + stats.intelligence;
    } else if (ability.id === "frost-nova") {
      attackRoll += stats.intelligence + 2;
      damage = rollDie(14) + Math.floor(stats.intelligence / 2);
    } else if (ability.id === "whirlwind") {
      attackRoll += stats.strength + 1;
      damage = rollDie(12) + stats.strength;
    } else if (ability.id === "shield-bash") {
      attackRoll += stats.strength + 3;
      damage = rollDie(8) + Math.floor(stats.strength / 2);
    } else if (ability.id === "volley") {
      attackRoll += stats.dexterity + 3;
      damage = rollDie(10) + stats.dexterity;
    }

    const defenseRoll = rollDie(20) + monster.defense;
    if (attackRoll >= defenseRoll) {
      monster.hp = Math.max(0, monster.hp - damage);
      battle.value.log.unshift(
        t("logs.abilityHit", {
          name: heroName.value,
          ability: t(ability.nameKey),
          monster: t(monster.name),
          damage,
        }),
      );
    } else {
      battle.value.log.unshift(
        t("logs.abilityMiss", {
          name: heroName.value,
          ability: t(ability.nameKey),
          monster: t(monster.name),
        }),
      );
    }

    if (monster.hp <= 0) {
      finishBattleVictory(monster);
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
    useAbility,
    abilitiesUnlocked,
    cooldowns,
    matchesWeapon,
  };
}
