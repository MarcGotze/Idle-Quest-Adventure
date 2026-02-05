<template>
  <div
    v-if="open && currentAdventure"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6"
    @click="emit('close')"
  >
    <div
      v-if="purchaseNotice"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-6"
      @click.stop
    >
      <div
        class="w-full max-w-sm rounded-2xl border border-emerald-300/30 bg-slate-900/95 p-5 text-center text-sm text-emerald-100 shadow-2xl"
      >
        <div class="text-base font-semibold text-emerald-100">
          {{ $t("modal.purchaseTitle") }}
        </div>
        <p class="mt-2 text-emerald-100/80">
          {{ purchaseNotice }}
        </p>
        <button
          type="button"
          class="mt-4 inline-flex items-center justify-center rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-emerald-950"
          @click="purchaseNotice = null"
        >
          {{ $t("actions.close") }}
        </button>
      </div>
    </div>
    <div
      class="no-scrollbar max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-emerald-300/20 bg-slate-900/95 p-6 shadow-2xl"
      @click.stop
    >
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold text-emerald-100">
          {{ t(currentAdventure.titleKey) }}
        </h2>
        <button
          type="button"
          class="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-200 hover:bg-emerald-400/30"
          @click="emit('close')"
        >
          {{ $t("actions.close") }}
        </button>
      </div>
      <div class="mt-4 flex flex-col gap-6">
        <img
          :src="displayImage"
          :alt="displayImageAlt"
          class="h-80 w-full rounded-2xl border border-slate-800 bg-slate-950/40 object-contain p-3 md:h-[28rem]"
          loading="lazy"
        />
        <p class="text-sm text-emerald-100/80">
          {{ displayText }}
        </p>
        <div
          class="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-100/80"
        >
          <span
            >{{ $t("modal.summary.gold") }} :
            <strong class="text-emerald-100">{{ gold }}</strong></span
          >
          <span
            >{{ $t("modal.summary.level") }} :
            <strong class="text-emerald-100">{{
              character.level
            }}</strong></span
          >
          <span
            >{{ $t("modal.summary.hp") }} :
            <strong class="text-emerald-100">{{ character.hp }}</strong> /
            {{ effectiveStats.hpMax }}</span
          >
          <span
            >{{ $t("modal.summary.mana") }} :
            <strong class="text-emerald-100">{{ character.mana }}</strong> /
            {{ effectiveStats.manaMax }}</span
          >
        </div>
        <div
          v-if="purchaseNotice"
          class="rounded-2xl border border-emerald-400/30 bg-emerald-500/20 p-3 text-xs text-emerald-100"
        >
          {{ purchaseNotice }}
        </div>
        <div
          v-if="currentTask"
          class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100"
        >
          <div class="font-semibold">{{ currentTask.name }}</div>
          <p class="text-xs text-emerald-100/70">
            {{ currentTask.description }}
          </p>
          <p class="mt-1 text-xs">
            {{
              $t("modal.taskRemaining", {
                time: formatDuration(taskRemainingMs),
              })
            }}
          </p>
        </div>

        <div v-if="adventureKey === 'tavern'" class="flex flex-col gap-3">
          <button
            type="button"
            :class="primaryActionClass"
            :disabled="isBusy"
            @click="startTavernQuest"
          >
            {{ $t("modal.tavernQuestTitle") }}
          </button>
          <button
            type="button"
            :class="secondaryActionClass"
            :disabled="isBusy"
            @click="restInTavern"
          >
            {{ $t("modal.tavernRestTitle") }}
          </button>
          <p class="text-xs text-emerald-100/70">
            {{ $t("modal.tavernQuestHint") }}
          </p>
        </div>

        <div v-if="adventureKey === 'blacksmith'" class="flex flex-col gap-4">
          <div
            class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3"
          >
            <div
              class="text-xs font-semibold uppercase tracking-widest text-emerald-200/70"
            >
              {{ $t("modal.blacksmithShop") }}
            </div>
            <div class="mt-3 grid gap-2 md:grid-cols-2">
              <div
                v-for="item in shopItems"
                :key="item.id"
                class="flex flex-col gap-2 rounded-lg border border-emerald-400/20 bg-slate-950/40 p-2"
              >
                <div class="flex items-center justify-between gap-2">
                  <span :class="rarityClass(item.rarity)">{{
                    t(item.name)
                  }}</span>
                  <span class="text-[10px] text-emerald-200/70"
                    >{{ item.price }} {{ $t("currency.gold") }}</span
                  >
                </div>
                <p class="text-[10px] text-emerald-100/70">
                  {{
                    $t("modal.bonus", {
                      bonuses: formatBonuses(item.bonuses, t),
                    })
                  }}
                </p>
                <p
                  v-if="item.requirements"
                  class="text-[10px] text-emerald-100/60"
                >
                  {{
                    $t("modal.requirements", {
                      requirements: formatRequirements(item.requirements, t),
                    })
                  }}
                </p>
                <button
                  type="button"
                  :class="tinyPrimaryActionClass"
                  :disabled="isBusy || gold < item.price"
                  @click="handleBuyEquipment(item)"
                >
                  {{ $t("actions.buy") }}
                </button>
              </div>
            </div>
          </div>
          <div class="grid gap-3 md:grid-cols-2">
            <div
              class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3"
            >
              <div
                class="text-xs font-semibold uppercase tracking-widest text-emerald-200/70"
              >
                {{ $t("modal.equipped") }}
              </div>
              <ul class="mt-2 text-xs text-emerald-100/80">
                <li>
                  {{ $t("stats.weapon") }} :
                  {{
                    equipment.weapon
                      ? t(equipment.weapon.name)
                      : $t("stats.noneFeminine")
                  }}
                  <span v-if="equipment.weapon" class="text-emerald-200/70">
                    ({{ formatBonuses(equipment.weapon.bonuses, t) }})
                  </span>
                </li>
                <li>
                  {{ $t("stats.armor") }} :
                  {{
                    equipment.armor
                      ? t(equipment.armor.name)
                      : $t("stats.noneFeminine")
                  }}
                  <span v-if="equipment.armor" class="text-emerald-200/70">
                    ({{ formatBonuses(equipment.armor.bonuses, t) }})
                  </span>
                </li>
                <li>
                  {{ $t("stats.trinket") }} :
                  {{
                    equipment.trinket
                      ? t(equipment.trinket.name)
                      : $t("stats.none")
                  }}
                  <span v-if="equipment.trinket" class="text-emerald-200/70">
                    ({{ formatBonuses(equipment.trinket.bonuses, t) }})
                  </span>
                </li>
              </ul>
            </div>
            <div
              class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3"
            >
              <div
                class="text-xs font-semibold uppercase tracking-widest text-emerald-200/70"
              >
                {{ $t("modal.inventory") }}
              </div>
              <p
                v-if="inventory.length === 0"
                class="mt-2 text-xs text-emerald-100/60"
              >
                {{ $t("modal.inventoryEmpty") }}
              </p>
              <ul v-else class="mt-2 flex flex-col gap-2 text-xs">
                <li
                  v-for="item in inventory"
                  :key="item.id"
                  class="flex flex-col gap-1 rounded-lg border border-emerald-400/20 bg-slate-950/40 px-2 py-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span :class="rarityClass(item.rarity)">{{
                      t(item.name)
                    }}</span>
                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        :class="tinySecondaryActionClass"
                        :disabled="isBusy || !canEquip(item)"
                        @click="equipItem(item)"
                      >
                        {{ $t("actions.equip") }}
                      </button>
                      <button
                        type="button"
                        :class="tinyMutedActionClass"
                        :disabled="isBusy"
                        @click="sellEquipment(item)"
                      >
                        {{ $t("actions.sell") }}
                      </button>
                    </div>
                  </div>
                  <p class="text-[10px] text-emerald-100/70">
                    {{
                      $t("modal.bonus", {
                        bonuses: formatBonuses(item.bonuses, t),
                      })
                    }}
                  </p>
                  <p
                    v-if="item.requirements"
                    class="text-[10px] text-emerald-100/60"
                  >
                    {{
                      $t("modal.requirements", {
                        requirements: formatRequirements(item.requirements, t),
                      })
                    }}
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div v-if="adventureKey === 'library'" class="flex flex-col gap-3">
          <button
            type="button"
            :class="primaryActionClass"
            :disabled="isBusy || gold < libraryCost"
            @click="studyMagic"
          >
            {{ $t("modal.libraryStudy", { cost: libraryCost }) }}
          </button>
          <p class="text-xs text-emerald-100/70">
            {{ $t("modal.libraryHint") }}
          </p>
        </div>

        <div v-if="adventureKey === 'castle'" class="flex flex-col gap-3">
          <div
            v-if="castleQuest.active"
            class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100"
          >
            <div class="text-sm font-semibold text-emerald-100">
              {{ t(castleStep.titleKey) }}
            </div>
            <p class="mt-1 text-xs text-emerald-100/70">
              {{ t(castleStep.textKey) }}
            </p>

            <div
              v-if="castleStep.type === 'choice'"
              class="mt-3 flex flex-wrap gap-2"
            >
              <button
                v-for="option in castleStep.options"
                :key="option.id"
                type="button"
                :class="smallPrimaryActionClass"
                @click="chooseCastleOption(option.id)"
              >
                {{ t(option.labelKey) }}
              </button>
            </div>

            <div
              v-else-if="castleStep.type === 'roll'"
              class="mt-3 flex flex-wrap gap-2"
            >
              <button
                type="button"
                :class="smallPrimaryActionClass"
                @click="rollCastleStep"
              >
                {{
                  $t("castleQuest.actions.roll", {
                    stat: $t(`stats.${castleStep.stat}`),
                    dc: castleStep.dc,
                  })
                }}
              </button>
              <p
                v-if="castleQuest.lastRoll"
                class="text-xs text-emerald-100/70"
              >
                {{
                  $t("castleQuest.rollResult", {
                    total: castleQuest.lastRoll.total,
                    dc: castleQuest.lastRoll.dc,
                    outcome: castleQuest.lastRoll.success
                      ? $t("castleQuest.success")
                      : $t("castleQuest.failure"),
                  })
                }}
              </p>
            </div>

            <div
              v-else-if="castleStep.type === 'puzzle'"
              class="mt-3 flex flex-wrap gap-2"
            >
              <button
                v-for="option in castleStep.options"
                :key="option.id"
                type="button"
                :class="smallPrimaryActionClass"
                @click="chooseCastleOption(option.id)"
              >
                {{ t(option.labelKey) }}
              </button>
            </div>

            <div
              v-else-if="castleStep.type === 'combat'"
              class="mt-3 flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                :class="smallPrimaryActionClass"
                @click="resolveCastleCombat"
              >
                {{ $t("castleQuest.actions.fight") }}
              </button>
            </div>

            <div v-else-if="castleStep.type === 'reward'" class="mt-3">
              <button
                type="button"
                :class="smallPrimaryActionClass"
                @click="completeCastleQuest"
              >
                {{ $t("castleQuest.actions.claim") }}
              </button>
            </div>

            <div v-else-if="castleStep.type === 'fail'" class="mt-3">
              <button
                type="button"
                :class="smallSecondaryActionClass"
                @click="endCastleQuest"
              >
                {{ $t("castleQuest.actions.close") }}
              </button>
            </div>

            <ul
              v-if="castleQuest.log.length"
              class="mt-3 flex max-h-28 flex-col gap-1 overflow-auto text-xs text-emerald-100/70"
            >
              <li v-for="(line, index) in castleQuest.log" :key="index">
                {{ line }}
              </li>
            </ul>
          </div>

          <button
            v-else
            type="button"
            :class="primaryActionClass"
            :disabled="isBusy || character.level < 3"
            @click="startCastleQuest"
          >
            {{ $t("modal.castleQuest") }}
          </button>
          <p v-if="character.level < 3" class="text-xs text-emerald-100/60">
            {{ $t("modal.castleReq") }}
          </p>
          <p v-else class="text-xs text-emerald-100/70">
            {{ $t("modal.castleHint") }}
          </p>
        </div>

        <div v-if="adventureKey === 'dungeon'" class="flex flex-col gap-4">
          <div
            v-if="battle"
            class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100"
          >
            <div
              class="flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div class="flex items-center gap-3">
                <img
                  :src="monsterImage"
                  :alt="t(battle!.monster.name)"
                  class="h-16 w-16 rounded-xl border border-slate-800 bg-slate-950/40 object-contain p-2"
                  loading="lazy"
                />
                <div class="text-xs">
                  <div class="font-semibold text-emerald-100">
                    {{ $t("modal.monster") }} :
                    {{ t(battle!.monster.name) }} ({{ $t("stats.level") }}
                    {{ battle!.monster.level }})
                  </div>
                  <div class="text-emerald-100/80">
                    {{ $t("modal.monsterHp") }} : {{ battle!.monster.hp }} /
                    {{ battle!.monster.hpMax }}
                  </div>
                  <div class="text-emerald-100/80">
                    {{ $t("modal.yourHp") }} : {{ battle!.playerHp }} /
                    {{ effectiveStats.hpMax }}
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                :class="smallPrimaryActionClass"
                :disabled="!battle!.isPlayerTurn"
                @click="playerAttack"
              >
                {{ $t("actions.attack") }}
              </button>
              <button
                type="button"
                :class="smallSecondaryActionClass"
                @click="fleeBattle"
              >
                {{ $t("actions.flee") }}
              </button>
            </div>
            <div class="mt-4">
              <div
                class="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70"
              >
                {{ $t("modal.abilitiesTitle") }}
              </div>
              <p
                v-if="abilities.length === 0"
                class="mt-2 text-xs text-emerald-100/60"
              >
                {{ $t("modal.abilitiesEmpty") }}
              </p>
              <div v-else class="mt-2 grid gap-2 md:grid-cols-2">
                <button
                  v-for="ability in abilities"
                  :key="ability.id"
                  type="button"
                  :class="tinySecondaryActionClass"
                  :disabled="
                    !battle!.isPlayerTurn ||
                    isAbilityOnCooldown(ability.id) ||
                    character.mana < ability.manaCost ||
                    !abilityMatchesWeapon(ability)
                  "
                  @click="useAbility(ability.id)"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-semibold">{{
                      t(ability.nameKey)
                    }}</span>
                    <span class="text-[10px] text-emerald-200/70">
                      <template v-if="ability.type === 'spell'">
                        {{
                          $t("modal.abilityMana", { cost: ability.manaCost })
                        }}
                      </template>
                      <template v-else>
                        {{ $t("modal.abilitySkill") }}
                      </template>
                    </span>
                  </div>
                  <div class="text-[10px] text-emerald-100/60">
                    {{ t(ability.descriptionKey) }}
                  </div>
                  <div
                    v-if="ability.requiredWeapon"
                    class="text-[10px] text-emerald-100/50"
                  >
                    {{ requiredWeaponLabel(ability.requiredWeapon) }}
                  </div>
                  <div
                    v-if="isAbilityOnCooldown(ability.id)"
                    class="text-[10px] text-emerald-100/60"
                  >
                    {{
                      $t("modal.abilityCooldown", {
                        time: abilityCooldownRemaining(ability.id),
                      })
                    }}
                  </div>
                </button>
              </div>
            </div>
            <ul
              class="mt-3 flex max-h-32 flex-col gap-1 overflow-auto text-xs text-emerald-100/80"
            >
              <li v-for="(line, index) in battle!.log" :key="index">
                {{ line }}
              </li>
            </ul>
          </div>
          <button
            v-else
            type="button"
            :class="primaryActionClass"
            :disabled="isBusy"
            @click="startDungeonBattle"
          >
            {{ $t("modal.dungeonFight") }}
          </button>
        </div>

        <div
          class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs text-emerald-100/70"
        >
          <div
            class="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/70"
          >
            {{ $t("modal.battleLog") }}
          </div>
          <ul class="mt-2 flex flex-col gap-1">
            <li v-if="activityLog.length === 0">
              {{ $t("modal.battleEmpty") }}
            </li>
            <li v-for="(line, index) in activityLog" :key="index">
              {{ line }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type {
  Ability,
  BattleState,
  Equipment,
  Stats,
  Task,
} from "../composables/adventurer/types";
import { formatBonuses, formatRequirements } from "../utils/stats";

type AdventureKey = "tavern" | "blacksmith" | "library" | "castle" | "dungeon";

type CastleQuestState = {
  active: boolean;
  stepId: string | null;
  log: string[];
  lastRoll: {
    stat: "strength" | "dexterity" | "intelligence" | "charisma";
    roll: number;
    total: number;
    dc: number;
    success: boolean;
  } | null;
  monster: {
    name: string;
    level: number;
    hpMax: number;
    hp: number;
    attack: number;
    defense: number;
  } | null;
};

type CastleStep =
  | {
      id: string;
      type: "choice";
      titleKey: string;
      textKey: string;
      options: Array<{ id: string; labelKey: string; next: string }>;
    }
  | {
      id: string;
      type: "roll";
      titleKey: string;
      textKey: string;
      stat: "strength" | "dexterity" | "intelligence" | "charisma";
      dc: number;
    }
  | {
      id: string;
      type: "puzzle";
      titleKey: string;
      textKey: string;
      options: Array<{ id: string; labelKey: string; correct: boolean }>;
    }
  | {
      id: string;
      type: "combat";
      titleKey: string;
      textKey: string;
      monsterKey: string;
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

const props = defineProps<{
  open: boolean;
  adventureKey: AdventureKey | null;
  gold: number;
  character: {
    level: number;
    exp: number;
    expToNext: number;
    hp: number;
    mana: number;
  };
  effectiveStats: Stats;
  equipment: {
    weapon: Equipment | null;
    armor: Equipment | null;
    trinket: Equipment | null;
  };
  inventory: Equipment[];
  shopItems: Equipment[];
  activityLog: string[];
  currentTask: Task | null;
  taskRemainingMs: number;
  battle: BattleState | null;
  startTavernQuest: () => boolean;
  restInTavern: () => boolean;
  studyMagic: () => boolean;
  startCastleQuest: () => boolean;
  castleQuest: CastleQuestState;
  castleStep: CastleStep;
  chooseCastleOption: (optionId: string) => void;
  rollCastleStep: () => void;
  resolveCastleCombat: () => void;
  completeCastleQuest: () => void;
  endCastleQuest: () => void;
  buyEquipment: (item: Equipment) => boolean;
  sellEquipment: (item: Equipment) => boolean;
  equipItem: (item: Equipment) => boolean;
  canEquip: (item: Equipment) => boolean;
  startDungeonBattle: () => boolean;
  playerAttack: () => void;
  fleeBattle: () => void;
  abilities: Ability[];
  abilityCooldowns: Record<string, number>;
  useAbility: (abilityId: string) => void;
  abilityMatchesWeapon: (ability: Ability) => boolean;
}>();

const emit = defineEmits<{ close: [] }>();

const adventureData: Record<
  AdventureKey,
  { titleKey: string; textKey: string; image: string }
> = {
  tavern: {
    titleKey: "adventure.tavern.title",
    image: "/Sprites/Tavern.png",
    textKey: "adventure.tavern.text",
  },
  blacksmith: {
    titleKey: "adventure.blacksmith.title",
    image: "/Sprites/Blacksmith.png",
    textKey: "adventure.blacksmith.text",
  },
  library: {
    titleKey: "adventure.library.title",
    image: "/Sprites/Library.png",
    textKey: "adventure.library.text",
  },
  castle: {
    titleKey: "adventure.castle.title",
    image: "/Sprites/Castle.png",
    textKey: "adventure.castle.text",
  },
  dungeon: {
    titleKey: "adventure.dungeon.title",
    image: "/Sprites/Dungeon.png",
    textKey: "adventure.dungeon.text",
  },
};

const monsterSpriteMap: Record<string, string> = {
  "monsters.caveGhoul": "/Sprites/Ghoul.png",
  "monsters.giantRat": "/Sprites/GiantRat.png",
  "monsters.thiefSkeleton": "/Sprites/ThiefSkeleton.png",
  "monsters.cryptSpider": "/Sprites/CryptSpider.png",
  "monsters.darkGoblin": "/Sprites/DarkGoblin.png",
};

const monsterAmbienceMap: Record<string, string> = {
  "monsters.caveGhoul": "monsters.ambience.caveGhoul",
  "monsters.giantRat": "monsters.ambience.giantRat",
  "monsters.thiefSkeleton": "monsters.ambience.thiefSkeleton",
  "monsters.cryptSpider": "monsters.ambience.cryptSpider",
  "monsters.darkGoblin": "monsters.ambience.darkGoblin",
  "monsters.wanderer": "monsters.ambience.wanderer",
};

const currentAdventure = computed(() => {
  if (!props.adventureKey) return null;
  return adventureData[props.adventureKey];
});

const monsterImage = computed(() => {
  const key = props.battle?.monster.name;
  if (key && monsterSpriteMap[key]) return monsterSpriteMap[key];
  return "/Sprites/Dungeon.png";
});

const displayImage = computed(() => {
  if (props.adventureKey === "dungeon" && props.battle) {
    return monsterImage.value;
  }
  return currentAdventure.value?.image ?? "/Sprites/Dungeon.png";
});

const displayImageAlt = computed(() => {
  if (props.adventureKey === "dungeon" && props.battle) {
    return t(props.battle.monster.name);
  }
  return currentAdventure.value ? t(currentAdventure.value.titleKey) : "";
});

const displayText = computed(() => {
  if (props.adventureKey === "dungeon" && props.battle) {
    const key = props.battle.monster.name;
    const ambienceKey = monsterAmbienceMap[key] ?? "monsters.ambience.wanderer";
    return t(ambienceKey);
  }
  return currentAdventure.value ? t(currentAdventure.value.textKey) : "";
});

const { t } = useI18n();

const isBusy = computed(() => Boolean(props.currentTask || props.battle));

const libraryCost = 10;
const shopItems = props.shopItems;

const primaryActionClass =
  "inline-flex items-center justify-center rounded-full bg-emerald-400 px-5 py-2 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-400/30 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryActionClass =
  "inline-flex items-center justify-center rounded-full bg-emerald-400/20 px-5 py-2 text-sm font-semibold text-emerald-100 shadow-lg shadow-emerald-400/10 transition hover:-translate-y-0.5 hover:bg-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-50";
const smallPrimaryActionClass =
  "inline-flex items-center justify-center rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-emerald-950 shadow-lg shadow-emerald-400/30 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50";
const smallSecondaryActionClass =
  "inline-flex items-center justify-center rounded-full bg-emerald-400/20 px-4 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/30";
const tinyPrimaryActionClass =
  "inline-flex items-center justify-center rounded-full bg-emerald-400 px-3 py-1 text-[10px] font-semibold text-emerald-950 shadow-lg shadow-emerald-400/30 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50";
const tinySecondaryActionClass =
  "rounded-full bg-emerald-400/20 px-2 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-50";
const tinyMutedActionClass =
  "rounded-full bg-slate-800/60 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50";

const formatDuration = (ms: number) => {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return t("time.secondsShort", { count: seconds });
  return t("time.minutesSecondsShort", { minutes, seconds });
};

const rarityClass = (rarity: Equipment["rarity"]) => {
  if (rarity === "rare") return "text-purple-300";
  if (rarity === "uncommon") return "text-emerald-200";
  return "text-slate-200";
};

const abilityCooldownRemaining = (abilityId: string) => {
  const endsAt = props.abilityCooldowns[abilityId] ?? 0;
  const remaining = Math.ceil((endsAt - Date.now()) / 1000);
  return remaining > 0 ? remaining : 0;
};

const isAbilityOnCooldown = (abilityId: string) =>
  abilityCooldownRemaining(abilityId) > 0;

const requiredWeaponLabel = (required: Ability["requiredWeapon"]) => {
  if (required === "magic") return t("modal.abilityRequiresMagic");
  if (required === "ranged") return t("modal.abilityRequiresRanged");
  if (required === "melee") return t("modal.abilityRequiresMelee");
  return "";
};

const purchaseNotice = ref<string | null>(null);
let purchaseTimeout: ReturnType<typeof setTimeout> | null = null;

const handleBuyEquipment = (item: Equipment) => {
  const purchased = props.buyEquipment(item);
  if (!purchased) return;
  purchaseNotice.value = t("modal.purchaseNotice", { item: t(item.name) });
  if (purchaseTimeout) clearTimeout(purchaseTimeout);
  purchaseTimeout = setTimeout(() => {
    purchaseNotice.value = null;
  }, 3500);
};
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
