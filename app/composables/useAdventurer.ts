import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import type { BattleState } from "./adventurer/types";
import { useEquipmentState } from "./adventurer/useEquipmentState";
import { useCharacter } from "./adventurer/useCharacter";
import { useTasks } from "./adventurer/useTasks";
import { useBlacksmith } from "./adventurer/useBlacksmith";
import { useTavern } from "./adventurer/useTavern";
import { useLibrary } from "./adventurer/useLibrary";
import { useCastle } from "./adventurer/useCastle";
import { useDungeon } from "./adventurer/useDungeon";
import { useIncome } from "./adventurer/useIncome";

export function useAdventurer(count: any) {
  const adventurer = ref(false);
  const isAdventurerHired = ref(false);
  const disabled = computed(() => count.value < 100 || isAdventurerHired.value);
  const characterName = ref("");
  const isNameLocked = ref(false);
  const { equipment, inventory, equipmentBonuses } = useEquipmentState();
  const activityLog = ref<string[]>([]);
  const battle = ref<BattleState | null>(null);
  const { t } = useI18n();

  const heroName = computed(() => {
    const trimmed = characterName.value.trim();
    if (isNameLocked.value && trimmed) return trimmed;
    return t("logs.heroFallback");
  });

  const pushLog = (message: string) => {
    activityLog.value.unshift(message);
    if (activityLog.value.length > 5) activityLog.value.pop();
  };

  const lockName = () => {
    const trimmed = characterName.value.trim();
    if (!trimmed) return;
    characterName.value = trimmed;
    isNameLocked.value = true;
    pushLog(t("logs.nameChosen", { name: characterName.value }));
  };

  const checkUnlock = () => {
    if (count.value >= 80) {
      adventurer.value = true;
    }
  };

  const hireAdventurer = () => {
    if (isAdventurerHired.value) return;
    if (count.value >= 100) {
      count.value -= 100;
      isAdventurerHired.value = true;
    }
  };

  const { character, effectiveStats, addExp, clampVitals } = useCharacter({
    pushLog,
    equipmentBonuses,
    t,
  });

  const { currentTask, taskRemainingMs, startTask } = useTasks({
    isBlocked: () => Boolean(battle.value),
  });

  const { shopItems, canEquip, equipItem, buyEquipment, sellEquipment } =
    useBlacksmith({
      count,
      equipment,
      inventory,
      effectiveStats,
      pushLog,
      clampVitals,
      t,
    });

  const { startTavernQuest, restInTavern } = useTavern({
    startTask,
    count,
    addExp,
    pushLog,
    inventory,
    character,
    effectiveStats,
    heroName,
    t,
  });

  const { studyMagic } = useLibrary({
    startTask,
    count,
    addExp,
    pushLog,
    character,
    heroName,
    t,
  });

  const {
    castleQuest,
    castleStep,
    startCastleQuest,
    chooseCastleOption,
    rollCastleStep,
    resolveCastleCombat,
    completeCastleQuest,
    endCastleQuest,
  } = useCastle({
    isBlocked: () => Boolean(currentTask.value || battle.value),
    count,
    addExp,
    pushLog,
    inventory,
    character,
    effectiveStats,
    heroName,
    t,
  });

  const {
    startDungeonBattle,
    playerAttack,
    fleeBattle,
    useAbility,
    abilitiesUnlocked,
    cooldowns,
    matchesWeapon,
  } = useDungeon({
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
  });

  const {
    foreman,
    merchant,
    isForemanHired,
    isMerchantHired,
    canHireForeman,
    canHireMerchant,
    hireForeman,
    hireMerchant,
  } = useIncome({ count, character, pushLog, t });

  return {
    adventurer,
    isAdventurerHired,
    disabled,
    hireAdventurer,
    checkUnlock,
    character,
    characterName,
    isNameLocked,
    lockName,
    equipment,
    inventory,
    effectiveStats,
    activityLog,
    currentTask,
    taskRemainingMs,
    shopItems,
    startTavernQuest,
    restInTavern,
    studyMagic,
    startCastleQuest,
    castleQuest,
    castleStep,
    chooseCastleOption,
    rollCastleStep,
    resolveCastleCombat,
    completeCastleQuest,
    endCastleQuest,
    buyEquipment,
    sellEquipment,
    equipItem,
    canEquip,
    foreman,
    merchant,
    isForemanHired,
    isMerchantHired,
    canHireForeman,
    canHireMerchant,
    hireForeman,
    hireMerchant,
    battle,
    startDungeonBattle,
    playerAttack,
    fleeBattle,
    useAbility,
    abilitiesUnlocked,
    abilityCooldowns: cooldowns,
    abilityMatchesWeapon: matchesWeapon,
  };
}
