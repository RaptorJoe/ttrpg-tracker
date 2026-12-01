# System Engine Interface Contract (`EngineInterface.md`)

This document defines the contract between **system-specific calculation engines** (`src/engines/<system>Engine.js`), the **engine registry & fallback** (`src/engines/index.js`), and the **character engine hook** (`src/useCharacterEngine.js`).

Use this guide whenever you create a new TTRPG system engine or extend an existing one.

---

## Core Design Rules

1. **Inherit or fall back cleanly:** Any method omitted on a custom engine falls back to `defaultEngine` in `src/engines/index.js`. You only need to implement functions where your TTRPG's math or rules differ from the default behavior.
2. **Keep `useCharacterEngine.js` system-blind:** Never put game-specific IDs (like `'shadowdark_v1'`, `'initiative'`, or `'title'`) or game-specific level/XP caps inside `useCharacterEngine.js`. Expose those rules through config fields or engine methods instead.
3. **Return structured objects, not raw UI strings where ledgers are needed:** Functions that compute stats, encumbrance, resources, or advancement should return structured objects (such as `{ value, displayValue, formatValue, augmentValue, augmentType, ledger }`) so the hook can apply buffs, debuffs, manual overrides, and breakdown ledgers consistently.
4. **Keep UI modules "dumb":** Pre-compute derived lists, attack/spell bonuses, and interactive progression controls in the engine (and surface them via `uiData.computedData`) rather than forcing React modules to evaluate system rules.

---

## Shared Context & Input Shapes

Most engine hooks receive a combination of:

* **`rawData` (Object):** The character's thin save state (`identity`, `descriptors`, `baseStats`, `saves`, `resources`, `skills`, `wealth`, `inventory`, `abilities`, `spells`, `actions`, `conditions`, `advancement`, `overrides`, `activeBuffs`, `hpRolls`).
* **`systemConfig` (Object):** The active system's configuration JSON (`systemMetadata`, `descriptorFields`, `attributes`, `derivedStats`, `resources`, `pipTrackers`, `wealth`, `inventory`, `tabs`, `headerSections`, `quickActions`, `referenceData`).
* **`context` / `engineContext` (Object):** Computed runtime lookup maps built by `useCharacterEngine`:
  * `stats`: `{ [attributeId]: number }` (after condition augments and overrides)
  * `mods`: `{ [attributeId]: number }` (numeric modifiers from `engine.calcModifier`)
  * `systemConfig`: Reference to the active `systemConfig`

---

## Engine Method Reference

### 1. Required / Core Calculation Methods

#### `calcModifier(score, systemConfig)`
Converts a raw attribute score into a numeric modifier.

* **Parameters:**
  * `score` (`number`): Final numeric score for the attribute.
  * `systemConfig` (`object`): Active system configuration (useful if the system stores modifier lookup tables in `systemConfig.referenceData`).
* **Returns:** `number` (e.g., `-4` to `+4`, or `Math.floor((score - 10) / 2)` in `defaultEngine`).

#### `calcDerivedStat(statId, rawData, context)`
Calculates a derived stat (such as Armor Class, Initiative, Movement, or Defense).

* **Parameters:**
  * `statId` (`string`): ID from `systemConfig.derivedStats[]` (e.g., `"ac"`, `"initiative"`, `"movement"`).
  * `rawData` (`object`): Character save state.
  * `context` (`object`): `{ stats, mods, systemConfig }`.
* **Returns:** Object with:
  * `value` (`number`): Numeric base value used when buffs, debuffs, or overrides adjust the stat.
  * `displayValue` (`number | string`, optional): Formatted display value when no numeric delta/override changes it (e.g., `"Near (30 ft)"`).
  * `formatValue` (`(num: number) => string | number`, optional): Formatter function applied when a final numeric value must be formatted (e.g., `(n) => (n >= 0 ? \`+${n}\` : \`${n}\`)`).
  * `augmentValue` (`number | string | null`, optional): Badge text/value (e.g., `"ADV"`).
  * `augmentType` (`"buff" | "debuff" | null`, optional): Visual augment style.
  * `ledger` (`Array<{ source: string, value: number | string }>`): Breakdown rows for the ledger modal.

#### `calcMaxEncumbrance(rawData, stats, mods, systemConfig)`
Calculates maximum carrying capacity, gear slots, or bulk limit.

* **Parameters:**
  * `rawData` (`object`): Character save state.
  * `stats` (`object`): `{ [attrId]: number }`.
  * `mods` (`object`): `{ [attrId]: number }`.
  * `systemConfig` (`object`): Active system configuration.
* **Returns:** `{ value: number, ledger: Array<{ source: string, value: number | string }> }`.

#### `calcSave(saveId, rawData, context)`
Calculates a saving throw or defense check modifier.

* **Parameters:**
  * `saveId` (`string`): Attribute or save identifier (e.g., `"str"`, `"dex"`, `"con"`).
  * `rawData` (`object`): Character save state.
  * `context` (`object`): `{ stats, mods, systemConfig }`.
* **Returns:**
  ```js
  {
    value: number,
    displayValue: string,
    isProficient: boolean,
    ledger: Array<{ source: string, value: number | string }>
  }
  ```

#### `resolveDescriptor(fieldId, rawData, systemConfig, context)`
Resolves a character header descriptor field—either returning a manual value from `rawData.descriptors[fieldId]` or deriving it automatically (such as a class/level/alignment title).

* **Parameters:**
  * `fieldId` (`string`): Field ID from `systemConfig.descriptorFields[]`.
  * `rawData` (`object`): Character save state.
  * `systemConfig` (`object`): Active system configuration.
  * `context` (`object`, optional): `{ stats, mods, systemConfig }`.
* **Returns:** `string | number` (empty string `""` if unresolved so `useCharacterEngine` displays `"—"`).

#### `resolveRollFormula(formula, rawData, context)`
Replaces stat/modifier/formula tokens (such as `STR_MOD`, `CAST_MOD`, or `MAX(STR_MOD,DEX_MOD)`) with resolved numeric values before rolling or displaying a formula.

* **Parameters:**
  * `formula` (`string`): Raw formula string.
  * `rawData` (`object`): Character save state.
  * `context` (`object`): `{ stats, mods, systemConfig }`.
* **Returns:** `string` (resolved formula with cleaned signs like `1d20-1` instead of `1d20+-1`).

#### `checkVisibility(condition, rawData, context)`
Evaluates whether a tab, header section, or conditional element should be visible for the current character.

* **Parameters:**
  * `condition` (`string | undefined`): Condition key defined on the tab or section (e.g., `"hasSpellcasting"`).
  * `rawData` (`object`): Character save state.
  * `context` (`object`, optional): `{ stats, mods, systemConfig }`.
* **Returns:** `boolean` (`true` when no condition is set or when the condition is satisfied).

---

### 2. Resource & Progression Methods

#### `calcResourceMax(resId, rawData, context)`
Computes a dynamic maximum value for a resource pool (such as HP derived from level, hit die, and CON modifier).

* **Parameters:**
  * `resId` (`string`): Resource ID from `systemConfig.resources[]` (e.g., `"hp"`).
  * `rawData` (`object`): Character save state.
  * `context` (`object`): `{ stats, mods, systemConfig }`.
* **Returns:** `number | null` (`null` if the resource's max should fall back to `rawData.resources[resId]?.max`).

#### `getResourceLedger(resId, rawData, context)`
Builds the line-by-line calculation ledger for a resource pool.

* **Parameters:**
  * `resId` (`string`): Resource ID from `systemConfig.resources[]`.
  * `rawData` (`object`): Character save state.
  * `context` (`object`): `{ stats, mods, systemConfig }`.
* **Returns:** `Array<{ source: string, value: number | string }>`.

#### `buildAdvancementSummary(rawData, systemConfig, context)`
Builds the structured level/milestone/XP progression view model surfaced under `uiData.computedData.advancement`.

* **Parameters:**
  * `rawData` (`object`): Character save state.
  * `systemConfig` (`object`): Active system configuration.
  * `context` (`object`, optional): `{ stats, mods, systemConfig }`.
* **Returns:**
  ```js
  {
    currentLevel: number,
    xp: number,
    nextLevelXp?: number,
    xpLabel: string,
    sections: Array<{
      id: string,
      level?: number,
      milestone: string,
      subtitle?: string | null,
      date?: string | null,
      items: Array<{ label: string, detail?: string, badge?: string }>
    }>
  }
  ```

---

### 3. Character Creation & Sync Hooks (Optional)

These hooks are called during character creation, randomization, or descriptor updates when present on the engine:

| Method | Signature | Purpose |
| :--- | :--- | :--- |
| `generateRandomName` | `(systemConfig, descriptors?) => string` | Generates a system-appropriate character name when none is entered. |
| `syncForcedAbilities` | `(rawData, systemConfig) => Array<object>` | Adds or prunes mandatory ancestry/class features/traits when descriptors change while keeping learned/custom abilities. |
| `randomizeNewCharacter` | `(systemConfig, options?) => object \| null` | Rolls a complete randomized starting character payload (`characterName`, `descriptors`, `baseStats`, `resources`, `wealth`, `abilities`, `spells`, `inventory`, etc.). Set to `null` on `defaultEngine` when a system has no custom generator. |

---

### 4. System-Specific Helpers (e.g., `shadowDarkEngine`)

A system engine may also export specialized helpers for its own actions, downtime mechanics, or combat/spell builders—such as `calcHitPoints`, `rollAbilityScores`, `rollLevelHitDie`, `buildCombatWeapons`, `buildCombatSpells`, `calcCombatBonuses`, `resolveAdvancementAction`, `resolveCarouse`, or `resolveRest`.

When exposing collections or derived view models to generic UI widgets (`Weapons`, `Spells`, `Actions`, `Advancement`), prefer attaching the pre-resolved output to `uiData.computedData[dataSource]` inside `useCharacterEngine` so UI components do not have to duplicate system rules.

---

## Registering a New Engine in `src/engines/index.js`

1. Create `src/engines/<mySystem>Engine.js` exporting `<mySystem>Engine` with `id: '<system_id>'`.
2. Set `"systemMetadata": { "id": "<system_id>", ... }` in `src/systems/<mySystem>Config.json`.
3. Import `<mySystem>Engine` in `src/engines/index.js` and add `[ '<system_id>': <mySystem>Engine ]` to `ENGINE_REGISTRY`.
4. Ensure `getSystemEngine(systemConfig)` merges or falls back to `defaultEngine` for any method not defined on `<mySystem>Engine`.