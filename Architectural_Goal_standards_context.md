# TTRPG Character Tracker — Architectural Goals, Standards & Context

This document serves as the persistent architectural blueprint and coding standard for the system-agnostic TTRPG Character Tracker app. Keep this in context alongside the latest `repomix` output, `ComponentSchema.md`, and `EngineInterface.md`.

---

## 1. Core Architectural Pillars

### A. Thin State (`characterSave` / `rawData`)
* **Save only player decisions and mutable state:** Identity, selected descriptors (`class`, `ancestry`, `level`, `xp`), `baseStats`, proficiencies, current/temp resource values, pip counts, wealth, inventory items, learned abilities/spells, active conditions/buffs, manual `overrides`, `notes`, and `advancementLog`[cite: 1].
* **Never persist derived data:** Do not store calculated modifiers, AC, encumbrance limits, CSS colors, tab layouts, or system formulas in character save files[cite: 1].
* **Prefer dictionaries for $O(1)$ lookups:** Core stats, proficiencies, resources, conditions, and overrides are keyed by `id` (e.g., `baseStats.str`, `resources.hp`); dynamic user lists (`inventory`, `abilities`, `spells`, `notes`, `advancementLog`) are arrays[cite: 1].

### B. Declarative System Configs (`src/systems/<system>Config.json`)
* **Data, not code:** System JSON files declare `systemMetadata` (`id`, `name`, `usesScores`, `usesModifiers`, `maxAttributeScore`, `globalRollToggles`), `descriptorFields`, `attributes`, `derivedStats`, `resources`, `pipTrackers`, `wealth`, `quickActions`, `headerSections`, `tabs[].widgets[]`, `referenceFiles` (`.md`), and `referenceData`[cite: 1, 2, 3].
* **Zero hardcoded rules in configs:** Configs supply tables, catalogs, prerequisites, and layout definitions; calculation logic lives in the matching system engine[cite: 1, 2].

### C. System-Specific Engines + Generic Orchestrator (`src/engines/` + `useCharacterEngine.js`)
* **Per-system math isolation:** Every system with custom math implements `src/engines/<system>Engine.js` and registers under `systemMetadata.id` in `src/engines/index.js`, falling back to `defaultEngine`[cite: 2, 4].
* **Strict engine interface parity:** Every hook called by `useCharacterEngine` or `useCharacterActions` (`calcModifier`, `calcDerivedStat`, `calcMaxEncumbrance`, `resolveDescriptor`, `resolveRollFormula`, `checkVisibility`, `buildAdvancementSummary`, `buildAbilitiesList`, `buildCombatWeapons`, `buildCombatSpells`, `syncForcedAbilities`, `resolveRest`, `resolveCarouse`, `generateRandomName`, `randomizeNewCharacter`) must have a safe default on `defaultEngine`[cite: 2, 4].
* **`useCharacterEngine` stays 100% system-agnostic:** Never check `systemMetadata.id === '...'` or hardcode system stat/descriptor IDs (like `'initiative'`, `'title'`, or max level `10`) inside `useCharacterEngine.js`[cite: 2]. Delegate formatting (`formatValue`), descriptor derivation (`resolveDescriptor`), and derived collections (`computedData`) to the active engine[cite: 2].

### D. Dumb Presentation Modules & Dynamic Routers (`src/modules/` & `src/components/`)
* **Zero game math or mutations in UI components:** Modules render props, manage only transient local UI state (search text, open/closed accordion, draft input before blur/save), and emit callbacks from `useCharacterActions`[cite: 1].
* **Data-driven layout routing:**
  * `HeaderLayoutRenderer` renders `systemConfig.headerSections` above the tabs[cite: 2].
  * `TabNavigator` renders visible `systemConfig.tabs`[cite: 1, 2].
  * `WidgetRouter` resolves `widget.type` from its component registry, reads `uiData.computedData?.[widget.dataSource] ?? characterData?.[widget.dataSource]`, applies `widget.filter` if the source is an array, and wraps in `SectionWrapper` only when `widget.wrapper` is non-null[cite: 1, 2].
* **No system-specific branching in generic modules:** `Weapons`, `Spells`, `Abilities`, and `Advancement` consume engine-prepared entries/controls from `uiData.computedData` rather than branching on system-specific bonus shapes or hardcoded action types[cite: 2].

---

## 2. Codebase Conventions & Standards

### File Organization
* `src/main.jsx` — Pure DOM mount + `index.css` reset only[cite: 1].
* `src/App.jsx` — Global providers (`ThemeProvider`, `ModalProvider`), storage/action hook wiring, shell (`AppLayout`, `Sidebar`, `HeaderLayoutRenderer`, `TabNavigator`, `ReferenceViewer`), and global modals[cite: 1, 2].
* `src/contexts/` — Keep React Context definitions and non-component helpers separate from Provider `.jsx` files where required by Vite Fast Refresh (`react-refresh/only-export-components`)[cite: 6].
* `src/engines/` — `index.js` (`defaultEngine` + `getSystemEngine`) and `<system>Engine.js` implementations[cite: 2, 4].
* `src/hooks/` — `useCharacterEngine.js` (read/compute pipeline), `useCharacterActions.js` (memoized state mutations), `useCharacterStorage.js` (Guest LocalStorage + Firebase Firestore sync)[cite: 1, 2, 4].
* `src/modules/` — Consolidated, self-contained feature modules (`AttributeCard`, `MiniStatCard`, `ResourceTracker`, `PipTracker`, `SkillGrid`, `Inventory`, `Weapons`, `Actions`, `Abilities`, `Spells`, `Conditions`, `WealthTracker`, `Notes`, `Advancement`)[cite: 1, 2].
* `src/utils/` — Pure utilities (`diceRoller.js`, `effectUtils.js`, `prerequisiteUtils.js`, `currencyUtils.js`, `parseReferenceMarkdown.js`, `characterPersistence.js`, `legacyCharacterExport.js`)[cite: 1, 2, 3].

### Styling Standard (Hybrid CSS Tokens + Component Stylesheets)
* **`index.css`:** Browser resets only[cite: 1].
* **`App.css`:** Global design tokens (`--bg-app`, `--bg-panel`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--border-color`, `--accent`, `--spacing-*`, `--radius-*`) plus `.theme-light`, `.theme-dark`, and `.compact-mode` modifiers[cite: 1].
* **Component `.css` + Dynamic CSS Variables:** Scope component rules in colocated CSS files and pass system/stat accent colors via a single root CSS custom property (e.g., `style={{ '--theme-color': colorTheme }}`) rather than large inline `style={{}}` objects[cite: 1].

### React & Defensive Coding Standards
* **Memoization & Referential Stability:** Wrap state mutation handlers in `useCallback` (`useCharacterActions`) and expensive catalog/list derivations in `useMemo`[cite: 1, 2].
* **Graceful Degradation:** Guard all optional config/save properties (`systemConfig?.attributes || []`, `rawData?.resources?.[id] || {}`). Missing fields should hide or default cleanly rather than throwing[cite: 1, 2].
* **Transparent Math (`ledger` & `overrides`):** Every calculated stat/attribute/derived stat must emit a `ledger` array (`[{ source, value }]`) so right-click/long-press `LedgerModal` always explains how a value was derived, and manual `overrides` bypass formulas cleanly[cite: 1, 2].

---

## 3. Additional Artifacts Worth Keeping in Notebook Context

1. **Latest `repomix` Snapshot (Single Active Copy):** Replace older repomix uploads whenever major refactors land so file paths, exports, and prop signatures stay grounded in actual code[cite: 2].
2. **`ComponentSchema.md`:** Canonical contract for `<system>Config.json` fields, `headerSections`, `tabs[].widgets[]`, `uiData` outputs, and module props[cite: 2, 4].
3. **`EngineInterface.md`:** Method-by-method specification for `defaultEngine` vs. custom `<system>Engine.js` modules so new TTRPG engines can be written without reading `useCharacterEngine.js` line by line.
4. **System Reference Markdown Files (`src/systems/references/*.md`):** Keeping active system `.md` rules files in context makes adding new catalog items, prerequisite rules, and reference tables consistent with existing data structures[cite: 3].