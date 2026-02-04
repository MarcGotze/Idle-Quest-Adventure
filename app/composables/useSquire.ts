import { ref, computed, onBeforeUnmount, watch } from "vue";
import { useI18n } from "vue-i18n";

export function useSquire(count: any) {
  const squire = ref(false);
  const isSquireHired = ref(false);
  const squireLevel = ref(1);
  const disabled = computed(() => count.value < 50 || isSquireHired.value);
  const squireIncome = computed(() => Math.max(1, squireLevel.value));
  const upgradeCost = computed(() => 60 + squireLevel.value * 40);
  const canUpgrade = computed(
    () => isSquireHired.value && count.value >= upgradeCost.value,
  );
  let squireInterval: ReturnType<typeof setInterval> | null = null;
  const { t } = useI18n();
  const squireLineKeys = Array.from(
    { length: 20 },
    (_, index) => `squire.lines.${index}`,
  );
  const squireQuestLineKeys = Array.from(
    { length: 12 },
    (_, index) => `squire.questLines.${index}`,
  );
  const squireLine = ref(t("squire.intro"));
  let squireLineTimeout: ReturnType<typeof setTimeout> | null = null;
  const squireTaskEndsAt = ref<number | null>(null);
  const squireTaskTicker = ref(0);
  let squireTaskTimeout: ReturnType<typeof setTimeout> | null = null;
  let squireTaskInterval: ReturnType<typeof setInterval> | null = null;
  const squireSickEndsAt = ref<number | null>(null);
  const squireSickTicker = ref(0);
  let squireSickTimeout: ReturnType<typeof setTimeout> | null = null;
  let squireSickInterval: ReturnType<typeof setInterval> | null = null;
  let squireSickScheduleTimeout: ReturnType<typeof setTimeout> | null = null;

  const squireTaskRemainingMs = computed(() => {
    if (!squireTaskEndsAt.value) return 0;
    return Math.max(0, squireTaskEndsAt.value - squireTaskTicker.value);
  });
  const isSquireQuesting = computed(() => Boolean(squireTaskEndsAt.value));
  const isSquireSick = computed(() => Boolean(squireSickEndsAt.value));
  const squireSickRemainingMs = computed(() => {
    if (!squireSickEndsAt.value) return 0;
    return Math.max(0, squireSickEndsAt.value - squireSickTicker.value);
  });

  const checkUnlock = () => {
    if (count.value >= 20) {
      squire.value = true;
    }
  };

  const hireSquire = () => {
    if (isSquireHired.value) return;
    if (count.value >= 50) {
      count.value -= 50;
      isSquireHired.value = true;
      squireInterval = setInterval(() => {
        if (!isSquireSick.value) {
          count.value += squireIncome.value;
        }
      }, 1000);
      scheduleSickCheck();
    }
  };

  const upgradeSquire = () => {
    if (!canUpgrade.value) return false;
    count.value -= upgradeCost.value;
    squireLevel.value += 1;
    squireLine.value = t("squire.upgradeLine", { level: squireLevel.value });
    return true;
  };

  const clearSquireTask = () => {
    if (squireTaskTimeout) clearTimeout(squireTaskTimeout);
    if (squireTaskInterval) clearInterval(squireTaskInterval);
    squireTaskTimeout = null;
    squireTaskInterval = null;
    squireTaskEndsAt.value = null;
  };

  const clearSquireSick = () => {
    if (squireSickTimeout) clearTimeout(squireSickTimeout);
    if (squireSickInterval) clearInterval(squireSickInterval);
    squireSickTimeout = null;
    squireSickInterval = null;
    squireSickEndsAt.value = null;
    if (isSquireHired.value) {
      pickRandomLine();
    }
  };

  const triggerSquireSick = () => {
    if (!isSquireHired.value || isSquireSick.value) return;
    if (isSquireQuesting.value) {
      scheduleSickCheck(10000);
      return;
    }
    const durationMs = 10000;
    squireSickEndsAt.value = Date.now() + durationMs;
    squireSickTicker.value = Date.now();
    squireSickInterval = setInterval(() => {
      squireSickTicker.value = Date.now();
    }, 500);
    squireLine.value = t("squire.sickLine");
    squireSickTimeout = setTimeout(() => {
      clearSquireSick();
      scheduleSickCheck();
    }, durationMs);
  };

  const scheduleSickCheck = (delayMs?: number) => {
    if (!isSquireHired.value) return;
    if (squireSickScheduleTimeout) clearTimeout(squireSickScheduleTimeout);
    const delay = delayMs ?? 60000 + Math.floor(Math.random() * 60000);
    squireSickScheduleTimeout = setTimeout(() => {
      triggerSquireSick();
    }, delay);
  };

  const startSquireQuest = () => {
    if (!isSquireHired.value || isSquireQuesting.value || isSquireSick.value) {
      return false;
    }
    const durationMs = 20000;
    squireTaskEndsAt.value = Date.now() + durationMs;
    squireTaskTicker.value = Date.now();
    squireTaskInterval = setInterval(() => {
      squireTaskTicker.value = Date.now();
    }, 500);
    squireLine.value = t("squire.questStart");
    pickRandomLine();
    squireTaskTimeout = setTimeout(() => {
      clearSquireTask();
      const reward =
        10 +
        squireLevel.value * 12 +
        Math.floor(Math.random() * (6 + squireLevel.value * 3));
      count.value += reward;
      squireLine.value = t("squire.questComplete", { gold: reward });
    }, durationMs);
    return true;
  };

  const pickRandomLine = () => {
    if (isSquireSick.value) return;
    const sourceKeys = isSquireQuesting.value
      ? squireQuestLineKeys
      : squireLineKeys;
    if (sourceKeys.length === 0) return;
    const nextIndex = Math.floor(Math.random() * sourceKeys.length);
    const nextKey = sourceKeys[nextIndex];
    squireLine.value = nextKey ? t(nextKey) : squireLine.value;
  };

  const scheduleNextLine = () => {
    if (!isSquireHired.value) return;
    const delay = 5000 + Math.floor(Math.random() * 5000);
    squireLineTimeout = setTimeout(() => {
      pickRandomLine();
      scheduleNextLine();
    }, delay);
  };

  const stopSquireLines = () => {
    if (squireLineTimeout) {
      clearTimeout(squireLineTimeout);
      squireLineTimeout = null;
    }
  };

  watch(
    () => isSquireHired.value,
    (hired) => {
      stopSquireLines();
      if (hired) {
        pickRandomLine();
        scheduleNextLine();
        scheduleSickCheck();
      } else {
        if (squireSickScheduleTimeout) {
          clearTimeout(squireSickScheduleTimeout);
          squireSickScheduleTimeout = null;
        }
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (squireInterval) clearInterval(squireInterval);
    stopSquireLines();
    clearSquireTask();
    clearSquireSick();
    if (squireSickScheduleTimeout) clearTimeout(squireSickScheduleTimeout);
  });

  return {
    squire,
    isSquireHired,
    squireLevel,
    squireIncome,
    upgradeCost,
    canUpgrade,
    disabled,
    hireSquire,
    checkUnlock,
    squireLine,
    isSquireQuesting,
    isSquireSick,
    squireSickRemainingMs,
    squireTaskRemainingMs,
    startSquireQuest,
    upgradeSquire,
  };
}
