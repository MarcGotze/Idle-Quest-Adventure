import { ref, computed, onBeforeUnmount, type Ref } from "vue";
import type { Character } from "./types";

type IncomeOptions = {
  count: Ref<number>;
  character: Ref<Character>;
  pushLog: (message: string) => void;
  t: (key: string, params?: Record<string, any>) => string;
};

type IncomeSource = {
  name: string;
  goldPerSecond: number;
  cost: number;
  requiredLevel: number;
};

const foreman: IncomeSource = {
  name: "income.foreman",
  goldPerSecond: 5,
  cost: 300,
  requiredLevel: 3,
};

const merchant: IncomeSource = {
  name: "income.merchant",
  goldPerSecond: 15,
  cost: 1000,
  requiredLevel: 6,
};

export function useIncome({ count, character, pushLog, t }: IncomeOptions) {
  const isForemanHired = ref(false);
  const isMerchantHired = ref(false);
  let foremanInterval: ReturnType<typeof setInterval> | null = null;
  let merchantInterval: ReturnType<typeof setInterval> | null = null;

  const canHireForeman = computed(() => {
    return (
      !isForemanHired.value &&
      count.value >= foreman.cost &&
      character.value.level >= foreman.requiredLevel
    );
  });

  const canHireMerchant = computed(() => {
    return (
      !isMerchantHired.value &&
      count.value >= merchant.cost &&
      character.value.level >= merchant.requiredLevel
    );
  });

  const hireForeman = () => {
    if (isForemanHired.value) return false;
    if (count.value < foreman.cost) return false;
    if (character.value.level < foreman.requiredLevel) return false;
    count.value -= foreman.cost;
    isForemanHired.value = true;
    pushLog(t("logs.incomeForeman"));
    foremanInterval = setInterval(() => {
      count.value += foreman.goldPerSecond;
    }, 1000);
    return true;
  };

  const hireMerchant = () => {
    if (isMerchantHired.value) return false;
    if (count.value < merchant.cost) return false;
    if (character.value.level < merchant.requiredLevel) return false;
    count.value -= merchant.cost;
    isMerchantHired.value = true;
    pushLog(t("logs.incomeMerchant"));
    merchantInterval = setInterval(() => {
      count.value += merchant.goldPerSecond;
    }, 1000);
    return true;
  };

  onBeforeUnmount(() => {
    if (foremanInterval) clearInterval(foremanInterval);
    if (merchantInterval) clearInterval(merchantInterval);
  });

  return {
    foreman,
    merchant,
    isForemanHired,
    isMerchantHired,
    canHireForeman,
    canHireMerchant,
    hireForeman,
    hireMerchant,
  };
}
