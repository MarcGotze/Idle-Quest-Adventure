import type { Stats } from "../composables/adventurer/types";

type Translator = (key: string, params?: Record<string, any>) => string;

const buildStatLabels = (t: Translator): Record<keyof Stats, string> => ({
  strength: t("stats.short.strength"),
  dexterity: t("stats.short.dexterity"),
  intelligence: t("stats.short.intelligence"),
  charisma: t("stats.short.charisma"),
  hpMax: t("stats.short.hpMax"),
  manaMax: t("stats.short.manaMax"),
});

export const formatBonuses = (bonuses: Partial<Stats>, t: Translator) => {
  const labels = buildStatLabels(t);
  return Object.entries(bonuses)
    .filter(([, value]) => (value ?? 0) !== 0)
    .map(([key, value]) => `${labels[key as keyof Stats]} +${value}`)
    .join(" · ");
};

export const formatRequirements = (
  requirements: Partial<Stats>,
  t: Translator,
) => {
  const labels = buildStatLabels(t);
  return Object.entries(requirements)
    .map(([key, value]) => `${labels[key as keyof Stats]} ${value}`)
    .join(" · ");
};
