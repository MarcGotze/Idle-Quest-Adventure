<template>
  <div class="min-h-screen bg-slate-950 text-slate-100 p-6">
    <img
      src="/Sprites/Logo.png"
      alt="Logo"
      class="absolute h-62 top-4 right-4"
      loading="lazy"
    />
    <div class="mt-4 ml-4 flex justify-left">
      <div class="text-4xl font-bold tabular-nums">
        {{ count }} {{ $t("currency.gold") }}
      </div>
    </div>

    <div class="flex flex-row gap-6 mt-4 ml-4">
      <!-- Character Sheet Section -->
      <div
        v-if="isAdventurerHired"
        class="max-w-xs min-w-[260px] rounded-2xl border border-yellow-700/40 bg-yellow-900/10 shadow-lg p-6 flex flex-col gap-3 self-start"
      >
        <div class="flex items-center gap-3 mb-2">
          <div>
            <h2 class="text-lg font-bold text-yellow-200 tracking-wide">
              {{ $t("character.sheet") }}
            </h2>
            <span class="text-xs text-yellow-300/80">{{
              $t(character.class)
            }}</span>
          </div>
        </div>
        <div class="flex flex-col gap-2 text-yellow-100">
          <div class="flex justify-between items-center gap-2">
            <span class="font-semibold"
              >{{ $t("character.name.label") }} :</span
            >
            <div class="flex items-center gap-2">
              <span v-if="isNameLocked">{{ characterName }}</span>
              <template v-else>
                <input
                  v-model="characterName"
                  type="text"
                  :placeholder="$t('character.name.placeholder')"
                  class="w-36 rounded-lg border border-yellow-700/40 bg-slate-950/40 px-2 py-1 text-xs text-yellow-100 placeholder:text-yellow-400/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/40"
                />
                <button
                  type="button"
                  class="rounded-lg bg-yellow-300/80 px-2 py-1 text-[10px] font-semibold text-slate-900 shadow hover:bg-yellow-300"
                  @click="lockName"
                >
                  {{ $t("actions.validate") }}
                </button>
              </template>
            </div>
          </div>
        </div>
        <div class="mt-2 flex flex-col gap-1 text-yellow-100">
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.level") }} :</span>
            <span>{{ character.level }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.exp") }} :</span>
            <span>{{ character.exp }} / {{ character.expToNext }}</span>
          </div>
        </div>
        <div class="mt-2 flex flex-col gap-1 text-yellow-100">
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.strength") }} :</span>
            <span>{{ effectiveStats.strength }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.dexterity") }} :</span>
            <span>{{ effectiveStats.dexterity }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.intelligence") }} :</span>
            <span>{{ effectiveStats.intelligence }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.charisma") }} :</span>
            <span>{{ effectiveStats.charisma }}</span>
          </div>
        </div>
        <div class="mt-2 flex flex-col gap-1 text-yellow-100">
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.hp") }} :</span>
            <span>{{ character.hp }} / {{ effectiveStats.hpMax }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-semibold">{{ $t("stats.mana") }} :</span>
            <span>{{ character.mana }} / {{ effectiveStats.manaMax }}</span>
          </div>
        </div>
        <div class="mt-3 flex flex-col gap-2 text-yellow-100">
          <div
            class="text-xs font-semibold uppercase tracking-widest text-yellow-300/70"
          >
            {{ $t("stats.equipment") }}
          </div>
          <div class="flex flex-col gap-1 text-xs">
            <div class="flex justify-between">
              <span>{{ $t("stats.weapon") }} :</span>
              <span>
                {{
                  equipment.weapon
                    ? $t(equipment.weapon.name)
                    : $t("stats.noneFeminine")
                }}
                <span v-if="equipment.weapon" class="text-yellow-300/70">
                  ({{ formatBonuses(equipment.weapon.bonuses, t) }})
                </span>
              </span>
            </div>
            <div class="flex justify-between">
              <span>{{ $t("stats.armor") }} :</span>
              <span>
                {{
                  equipment.armor
                    ? $t(equipment.armor.name)
                    : $t("stats.noneFeminine")
                }}
                <span v-if="equipment.armor" class="text-yellow-300/70">
                  ({{ formatBonuses(equipment.armor.bonuses, t) }})
                </span>
              </span>
            </div>
            <div class="flex justify-between">
              <span>{{ $t("stats.trinket") }} :</span>
              <span>
                {{
                  equipment.trinket
                    ? $t(equipment.trinket.name)
                    : $t("stats.none")
                }}
                <span v-if="equipment.trinket" class="text-yellow-300/70">
                  ({{ formatBonuses(equipment.trinket.bonuses, t) }})
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Professions Section -->
      <div
        class="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl"
      >
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-semibold">{{ $t("professions.title") }}</h1>
        </div>

        <p class="mt-2 text-sm text-slate-400">
          {{ $t("professions.description") }}
        </p>

        <div class="mt-8 flex items-center justify-between">
          <button type="button" :class="primaryButtonClass" @click="fieldsWork">
            <span>{{ $t("work.fields") }}</span>
            <span class="text-emerald-700">{{ $t("work.fieldsReward") }}</span>
          </button>
        </div>

        <div
          v-if="isAdventurerHired"
          class="mt-8 flex items-center justify-between"
        >
          <button type="button" :class="primaryButtonClass" @click="guardWork">
            <span>{{ $t("work.guard") }}</span>
            <span class="text-emerald-700">{{ $t("work.guardReward") }}</span>
          </button>
        </div>

        <div
          v-if="squire && !isSquireHired"
          class="mt-8 flex items-center justify-between"
        >
          <button
            type="button"
            :class="primaryButtonClass"
            @click="hireSquire"
            :disabled="disabled"
          >
            <span>{{ $t("squire.hire") }}</span>
            <span class="text-emerald-700">{{ $t("squire.cost") }}</span>
          </button>
        </div>

        <div class="mt-8 border-t border-slate-800/60 pt-6">
          <div class="flex items-center gap-2">
            <h2 class="text-lg font-semibold">{{ $t("investments.title") }}</h2>
            <p class="text-xs text-slate-400">
              {{ $t("investments.subtitle") }}
            </p>
          </div>
          <div class="mt-4 flex flex-col gap-3">
            <button
              type="button"
              class="inline-flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-xs font-semibold text-emerald-100 shadow-lg shadow-emerald-400/10 transition hover:-translate-y-0.5 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!canHireForeman"
              @click="hireForeman"
            >
              <span>
                {{ $t(foreman.name) }} (+{{ foreman.goldPerSecond }}
                {{ $t("currency.goldPerSecond") }})
              </span>
              <span class="text-emerald-200/80">
                {{
                  $t("investments.requirements", {
                    cost: foreman.cost,
                    level: foreman.requiredLevel,
                  })
                }}
              </span>
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-xs font-semibold text-emerald-100 shadow-lg shadow-emerald-400/10 transition hover:-translate-y-0.5 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!canHireMerchant"
              @click="hireMerchant"
            >
              <span>
                {{ $t(merchant.name) }} (+{{ merchant.goldPerSecond }}
                {{ $t("currency.goldPerSecond") }})
              </span>
              <span class="text-emerald-200/80">
                {{
                  $t("investments.requirements", {
                    cost: merchant.cost,
                    level: merchant.requiredLevel,
                  })
                }}
              </span>
            </button>
          </div>
        </div>
      </div>
      <div
        v-if="isSquireHired"
        class="overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/10 w-xs self-start"
      >
        <div class="flex items-center justify-between px-4 py-3">
          <div>
            <p class="text-sm font-semibold text-emerald-200">
              {{ $t("squire.hired") }}
            </p>
            <p class="text-xs text-emerald-300/80">
              {{
                $t("squire.reward", {
                  amount: squireIncome,
                })
              }}
            </p>
          </div>
          <span
            class="rounded-full bg-emerald-400/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200"
          >
            {{ isSquireSick ? $t("status.inactive") : $t("status.active") }}
          </span>
        </div>
        <div class="border-t border-emerald-400/20 bg-slate-950/40 p-4">
          <div class="flex items-center justify-between">
            <span class="text-emerald-200/80">{{ $t("squire.level") }}</span>
            <span class="font-semibold">{{ squireLevel }}</span>
          </div>
          <div class="flex items-center gap-4">
            <img
              :src="
                isSquireSick
                  ? '/Sprites/SquireSick.png'
                  : isSquireQuesting
                    ? '/Sprites/SquireQuest.png'
                    : '/Sprites/Squire.gif'
              "
              :alt="
                isSquireSick
                  ? $t('squire.sick')
                  : isSquireQuesting
                    ? $t('squire.questing')
                    : $t('squire.hired')
              "
              class="h-28 w-28 rounded-xl border border-slate-800 bg-slate-950/60 p-2 shadow-lg"
              loading="lazy"
            />
            <div
              class="min-h-[96px] w-56 rounded-xl border border-emerald-300/30 bg-emerald-900/20 p-3 text-xs text-emerald-100 shadow-inner"
            >
              <p class="text-emerald-200/70">{{ squireLine }}</p>
            </div>
          </div>
          <div class="mt-4 flex flex-col gap-2 text-xs text-emerald-100">
            <button
              type="button"
              class="inline-flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[11px] font-semibold text-emerald-100 shadow-lg shadow-emerald-400/10 transition hover:-translate-y-0.5 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="!canUpgrade"
              @click="upgradeSquire"
            >
              <span>{{ $t("squire.upgrade") }}</span>
              <span class="text-emerald-200/80">
                {{ $t("squire.upgradeCost", { cost: upgradeCost }) }}
              </span>
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[11px] font-semibold text-emerald-100 shadow-lg shadow-emerald-400/10 transition hover:-translate-y-0.5 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="isSquireQuesting || isSquireSick"
              @click="startSquireQuest"
            >
              <span>{{ $t("squire.sendQuest") }}</span>
              <span class="text-emerald-200/80">
                {{ $t("squire.questDuration") }}
              </span>
            </button>
            <p v-if="isSquireQuesting" class="text-emerald-200/70">
              {{
                $t("squire.questRemaining", {
                  time: Math.ceil(squireTaskRemainingMs / 1000),
                })
              }}
            </p>
            <p v-if="isSquireSick" class="text-emerald-200/70">
              {{
                $t("squire.sickRemaining", {
                  time: Math.ceil(squireSickRemainingMs / 1000),
                })
              }}
            </p>
          </div>
        </div>
      </div>
      <div
        v-if="isForemanHired || isMerchantHired"
        class="flex flex-col gap-4 self-start"
      >
        <div
          v-if="isForemanHired"
          class="overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/10 w-xs"
        >
          <div class="flex items-center justify-between px-4 py-3">
            <div>
              <p class="text-sm font-semibold text-emerald-200">
                {{ $t(foreman.name) }} {{ $t("investments.hired") }}
              </p>
              <p class="text-xs text-emerald-300/80">
                {{
                  $t("investments.perSecond", { amount: foreman.goldPerSecond })
                }}
              </p>
            </div>
            <span
              class="rounded-full bg-emerald-400/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200"
            >
              {{ $t("status.active") }}
            </span>
          </div>
        </div>
        <div
          v-if="isMerchantHired"
          class="overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/10 w-xs"
        >
          <div class="flex items-center justify-between px-4 py-3">
            <div>
              <p class="text-sm font-semibold text-emerald-200">
                {{ $t(merchant.name) }} {{ $t("investments.hired") }}
              </p>
              <p class="text-xs text-emerald-300/80">
                {{
                  $t("investments.perSecond", {
                    amount: merchant.goldPerSecond,
                  })
                }}
              </p>
            </div>
            <span
              class="rounded-full bg-emerald-400/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200"
            >
              {{ $t("status.active") }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Adventures Section -->
    <div v-if="isSquireHired" class="flex flex-row gap-6 mt-4 ml-4">
      <div
        class="w-full rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl"
        :class="isAdventurerHired ? 'max-w-[45.8rem]' : 'max-w-md'"
      >
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-semibold">{{ $t("adventures.title") }}</h1>
        </div>

        <p
          v-if="isAdventurerHired && !isNameLocked"
          class="mt-2 text-sm text-slate-400"
        >
          {{ $t("adventures.promptName") }}
        </p>
        <p v-else class="mt-2 text-sm text-slate-400">
          {{ $t("adventures.description") }}
        </p>

        <div
          v-if="adventurer && !isAdventurerHired"
          class="mt-8 flex items-center justify-between"
        >
          <button
            type="button"
            :class="primaryButtonClass"
            @click="hireAdventurer"
            :disabled="advDisabled"
          >
            <span>{{ $t("adventures.buyLicense") }}</span>
            <span class="text-emerald-700">{{
              $t("adventures.licenseCost")
            }}</span>
          </button>
        </div>

        <div
          v-if="isNameLocked && isAdventurerHired"
          class="mt-8 flex items-center gap-4"
        >
          <button
            v-for="button in adventureButtons"
            :key="button.key"
            type="button"
            :class="primaryButtonClass"
            @click="openAdventureModal(button.key)"
          >
            <span>{{ $t(button.label) }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <AdventureModal
    :open="isAdventureModalOpen"
    :adventureKey="adventureKey"
    :gold="count"
    :character="character"
    :effectiveStats="effectiveStats"
    :equipment="equipment"
    :inventory="inventory"
    :shopItems="shopItems"
    :activityLog="activityLog"
    :currentTask="currentTask"
    :taskRemainingMs="taskRemainingMs"
    :battle="battle"
    :startTavernQuest="startTavernQuest"
    :restInTavern="restInTavern"
    :studyMagic="studyMagic"
    :startCastleQuest="startCastleQuest"
    :castleQuest="castleQuest"
    :castleStep="castleStep"
    :chooseCastleOption="chooseCastleOption"
    :rollCastleStep="rollCastleStep"
    :resolveCastleCombat="resolveCastleCombat"
    :completeCastleQuest="completeCastleQuest"
    :endCastleQuest="endCastleQuest"
    :buyEquipment="buyEquipment"
    :sellEquipment="sellEquipment"
    :equipItem="equipItem"
    :canEquip="canEquip"
    :startDungeonBattle="startDungeonBattle"
    :playerAttack="playerAttack"
    :fleeBattle="fleeBattle"
    :abilities="abilitiesUnlocked"
    :abilityCooldowns="abilityCooldowns"
    :useAbility="useAbility"
    :abilityMatchesWeapon="abilityMatchesWeapon"
    @close="closeAdventureModal"
  />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import AdventureModal from "./AdventureModal.vue";
import { useSquire } from "../composables/useSquire";
import { useAdventurer } from "../composables/useAdventurer";
import { formatBonuses } from "../utils/stats";

const count = ref(0);
const {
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
  squireTaskRemainingMs,
  squireSickRemainingMs,
  startSquireQuest,
  upgradeSquire,
} = useSquire(count);
const {
  adventurer,
  isAdventurerHired,
  disabled: advDisabled,
  checkUnlock: advCheckUnlock,
  hireAdventurer,
  character,
  characterName,
  isNameLocked,
  lockName,
  equipment,
  inventory,
  foreman,
  merchant,
  isForemanHired,
  isMerchantHired,
  canHireForeman,
  canHireMerchant,
  hireForeman,
  hireMerchant,
  shopItems,
  effectiveStats,
  activityLog,
  currentTask,
  taskRemainingMs,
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
  battle,
  startDungeonBattle,
  playerAttack,
  fleeBattle,
  useAbility,
  abilitiesUnlocked,
  abilityCooldowns,
  abilityMatchesWeapon,
} = useAdventurer(count);

const { t } = useI18n();

type AdventureKey = "tavern" | "blacksmith" | "library" | "castle" | "dungeon";

const primaryButtonClass =
  "inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-400/30 transition hover:-translate-y-0.5 hover:bg-emerald-300 active:translate-y-0 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-emerald-400 disabled:shadow-none";

const adventureButtons: Array<{ key: AdventureKey; label: string }> = [
  { key: "tavern", label: "adventures.tavern" },
  { key: "blacksmith", label: "adventures.blacksmith" },
  { key: "library", label: "adventures.library" },
  { key: "castle", label: "adventures.castle" },
  { key: "dungeon", label: "adventures.dungeon" },
];

const fieldsWork = () => {
  count.value += 1;
  checkUnlock();
  advCheckUnlock();
};

const guardWork = () => {
  count.value += 5;
  checkUnlock();
  advCheckUnlock();
};

const adventureKey = ref<AdventureKey | null>(null);
const isAdventureModalOpen = ref(false);

const openAdventureModal = (key: AdventureKey) => {
  adventureKey.value = key;
  isAdventureModalOpen.value = true;
};

const closeAdventureModal = () => {
  isAdventureModalOpen.value = false;
  adventureKey.value = null;
};
</script>
