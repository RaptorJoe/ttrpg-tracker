# Component & Data Schema (`ComponentSchema.md`)

This document defines the contract connecting three layers of the app so a system author can create a new TTRPG configuration and calculation engine without rewriting presentation modules[cite: 2, 3]:

1. **System Config (`<system>Config.json`)** — Declares system capabilities, descriptors, attributes, derived stats, resources, pip trackers, wealth rules, top-of-sheet `headerSections`, tab `widgets`, and `referenceData`[cite: 2, 3].
2. **Calculation Engine (`engines/<system>Engine.js` + `useCharacterEngine`)** — Turns thin `characterData` + `systemConfig` into UI-ready props (`uiData`, including `computedData` and `widgetData`)[cite: 2, 3].
3. **UI Modules & Routers (`src/modules/` & `src/components/`)** — Render presentation and dispatch callbacks/modals without hardcoding game rules[cite: 2, 3].

---

## Quick Start: Adding a New System

1. **Create `<system>Config.json`** with `systemMetadata.id` (e.g., `"shadowdark_v1"` or `"generic5e_v2"`), feature flags (`usesScores`, `usesModifiers`), fields, `headerSections`, `tabs[].widgets[]`, and `referenceData`[cite: 2, 3].
2. **Create `engines/<system>Engine.js`** (or rely on `defaultEngine` in `engines/index.js`) and register it in `ENGINE_REGISTRY` under `systemMetadata.id`[cite: 2, 3].
3. **Return normalized data from `useCharacterEngine`:** Any system-computed collection or view model placed on `uiData.computedData[widget.dataSource]` is automatically preferred by `WidgetRouter` ahead of `characterData[widget.dataSource]`[cite: 2].
4. **Use `WidgetRouter` & `HeaderLayoutRenderer`:** Place `wrapper: { title, defaultExpanded }` only when a collapsible section frame is desired; set `wrapper: null` to render directly inside the tab or header area[cite: 2].

---

## 1. System Configuration Schema (`<system>Config.json`)

### `systemMetadata`

| Field               | Type             | Required | Description                                                                                                       |
| :------------------ | :--------------- | :------- | :---------------------------------------------------------------------------------------------------------------- |
| `id`                | String           | Yes      | Unique engine lookup key matched by `getSystemEngine(systemConfig)` (e.g., `"shadowdark_v1"`, `"generic5e_v2"`).  |
| `name`              | String           | Yes      | Human-readable system name shown in the UI.                                                                       |
| `version`           | String           | No       | Config version string (e.g., `"2.0"`).                                                                            |
| `usesScores`        | Boolean          | No       | When `true`, raw attribute scores are shown; when `false`, score boxes are hidden.                                |
| `usesModifiers`     | Boolean          | No       | When `true`, calculated attribute modifiers are shown; when `false`, modifier displays are hidden.                |
| `maxAttributeScore` | Number           | No       | Maximum allowed attribute score for validation/clamping (e.g., `18` for Shadowdark; defaults to `99` if omitted). |
| `globalRollToggles` | Array of Strings | No       | Roll modifiers surfaced in dice/roll UI (e.g., `["Advantage", "Disadvantage"]`).                                  |

### `descriptorFields[]`

Defines character identity/biographical fields rendered in `CharacterHeader`[cite: 2].

| Field         | Type             | Required | Description                                                                                            |
| :------------ | :--------------- | :------- | :----------------------------------------------------------------------------------------------------- |
| `id`          | String           | Yes      | Key read from `characterData.descriptors` and passed to `engine.resolveDescriptor`.                    |
| `label`       | String           | Yes      | Display label above the value or form input.                                                           |
| `inputType`   | String           | No       | Edit control type (`"text"` or `"number"`). Defaults to `"text"`.                                      |
| `min`         | Number           | No       | Minimum numeric value when `inputType` is `"number"`.                                                  |
| `fullWidth`   | Boolean          | No       | Spans full width in edit mode when `true` (useful for multi-value or text fields).                     |
| `placeholder` | String           | No       | Input placeholder text; defaults to `label`.                                                           |
| `options`     | Array of Strings | No       | Explicit select options; if omitted, dropdown values may be sourced from `systemConfig.referenceData`. |

### `attributes[]`, `derivedStats[]`, `resources[]`, & `pipTrackers[]`

| Collection       | Key Fields                                  | Purpose                                                                                                     |
| :--------------- | :------------------------------------------ | :---------------------------------------------------------------------------------------------------------- |
| `attributes[]`   | `id`, `name`, `abbreviation`, `color`       | Core stats processed into scores, modifiers, augments, and calculation ledgers[cite: 2, 3].                 |
| `derivedStats[]` | `id`, `name`, `icon`, `color`               | Computed values (e.g., AC, Initiative, Speed) rendered via `MiniStatCard` / `widgetData`[cite: 2, 3].       |
| `resources[]`    | `id`, `label`, `hasMax`, `hasTemp`, `color` | Tracked pools (e.g., HP, slots) rendered via `ResourceTracker` / `widgetData`[cite: 2, 3].                  |
| `pipTrackers[]`  | `id`, `name`, `maxPips`, `color`            | Pip/tick counters (e.g., Luck, Death Timer, Hit Dice) rendered via `PipTracker` / `widgetData`[cite: 2, 3]. |

### `wealth` & `wealth.currencies[]`

| Object / Field        | Type             | Required | Description                                                                            |
| :-------------------- | :--------------- | :------- | :------------------------------------------------------------------------------------- |
| `wealth.trackWealth`  | Boolean          | No       | Enables/disables wealth tracking features (defaults to `true`).                        |
| `wealth.currencies[]` | Array of Objects | Yes      | Currency denominations sorted descending by `exchange` at render time.                 |
| `currency.id`         | String           | Yes      | Key matching `characterData.wealth` (e.g., `"gp"`, `"sp"`, `"cp"`).                    |
| `currency.name`       | String           | Yes      | Display name (e.g., `"Gold"`).                                                         |
| `currency.symbol`     | String           | No       | Short unit label/suffix (e.g., `"gp"`).                                                |
| `currency.color`      | String           | No       | Accent color for currency display/inputs.                                              |
| `currency.exchange`   | Number           | Yes      | Value in base currency units per 1 unit of this coin (e.g., `100` if `1 gp = 100 cp`). |
| `currency.isBase`     | Boolean          | No       | Marks the base unit (`exchange: 1`) used for total value display.                      |

### `quickActions[]`

| Field   | Type   | Required | Description                                                                                               |
| :------ | :----- | :------- | :-------------------------------------------------------------------------------------------------------- |
| `id`    | String | Yes      | Action identifier bound by the engine/action layer (e.g., `"short_rest"`, `"long_rest"`, `"initiative"`). |
| `label` | String | Yes      | Button text displayed in `GlobalActionBar`.                                                               |
| `icon`  | String | No       | Optional icon or emoji rendered alongside `label`.                                                        |

---

## 2. Layout Routing Schemas: `headerSections[]` & `tabs[].widgets[]`

### Top-of-Sheet Layout (`systemConfig.headerSections[]`)

Controls the blocks rendered above `TabNavigator` via `HeaderLayoutRenderer`[cite: 2]. If omitted, `useCharacterEngine` falls back to its default header layout[cite: 2].

| Field                 | Type             | Required | Description                                                                                                                   |
| :-------------------- | :--------------- | :------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | String           | Yes      | Unique key for React rendering.                                                                                               |
| `type`                | String           | Yes      | Section/widget type (`"CharacterHeader"`, `"AttributeGrid"`, `"SaveGrid"`, `"StatusBar"`, or any `WidgetRouter` widget type). |
| `title`               | String           | No       | Optional section heading above the block.                                                                                     |
| `layout`              | String           | No       | Layout hint (`"grid"`, `"row"`, or `"stack"`).                                                                                |
| `sources`             | Array of Strings | No       | For `"StatusBar"`, selects which pools to render (e.g., `["resources", "derivedStats", "pipTrackers"]`).                      |
| `noBorder`            | Boolean          | No       | When `true`, suppresses the bottom border on `"StatusBar"`.                                                                   |
| `visibilityCondition` | String           | No       | Engine-evaluated visibility flag controlling whether the section renders.                                                     |
| `wrapper`             | Object / Null    | No       | `{ "title": String, "defaultExpanded": Boolean }` to wrap in `SectionWrapper`, or `null` for bare rendering.                  |

### Tab & Widget Layout (`systemConfig.tabs[]` & `tabs[].widgets[]`)

This is the canonical tab layout schema used by `TabNavigator` and `WidgetRouter` (superseding legacy `sectionIds` / `headerWidgets` tables)[cite: 2].

#### `Tab Configuration Object` (`tabs[]`)

| Field                 | Type             | Required | Description                                                           |
| :-------------------- | :--------------- | :------- | :-------------------------------------------------------------------- |
| `id`                  | String           | Yes      | Unique tab identifier (e.g., `"combat"`, `"skills"`, `"inventory"`).  |
| `label`               | String           | Yes      | Label shown on the tab navigation control.                            |
| `widgets`             | Array of Objects | Yes      | Ordered list of widget objects rendered inside the tab.               |
| `visibilityCondition` | String           | No       | Optional condition flag evaluated by the engine to show/hide the tab. |

#### `Widget Configuration Object` (`tabs[].widgets[]`)

| Field        | Type          | Required | Description                                                                                                                                                                                     |
| :----------- | :------------ | :------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | String        | Yes      | Unique widget key for React reconciliation.                                                                                                                                                     |
| `type`       | String        | Yes      | Registered component name in `WidgetRouter` (`"SkillGrid"`, `"Inventory"`, `"Actions"`, `"Abilities"`, `"Spells"`, `"Conditions"`, `"Notes"`, `"Advancement"`, `"Weapons"`, `"WealthTracker"`). |
| `dataSource` | String        | Yes      | Key resolved from `uiData.computedData?.[widget.dataSource] ?? characterData?.[widget.dataSource]`.                                                                                             |
| `filter`     | Object        | No       | Key-value filter applied when `dataSource` resolves to an array (e.g., `{ "equipped": true }`).                                                                                                 |
| `wrapper`    | Object / Null | No       | `{ "title": String, "defaultExpanded": Boolean }` to frame in `SectionWrapper`; `null` renders without a wrapper.                                                                               |

---

## 3. Calculation Engine Output (`uiData`) & Shared Data Shapes

### Engine Output (`uiData` from `useCharacterEngine`)

| Property          | Type             | Description                                                                                                     |
| :---------------- | :--------------- | :-------------------------------------------------------------------------------------------------------------- |
| `metadata`        | Object           | Pass-through of `systemConfig.systemMetadata`[cite: 2].                                                         |
| `characterHeader` | Object           | `{ characterName, portraitUrl, descriptorFields }` with engine-resolved descriptors[cite: 2].                   |
| `attributes`      | Array of Objects | Processed attributes with `score`, `modifier`, `augmentValue`, `augmentType`, and `ledger`[cite: 2].            |
| `derivedStats`    | Array of Objects | Computed stats (`id`, `name`, `icon`, `value`, `colorTheme`, `augmentValue`, `augmentType`, `ledger`)[cite: 2]. |
| `resources`       | Array of Objects | Resource states (`id`, `label`, `colorTheme`, `currentValue`, `maxValue`, `tempValue`)[cite: 2].                |
| `pipTrackers`     | Array of Objects | Pip tracker states (`id`, `label`, `currentValue`, `maxValue`, `colorTheme`)[cite: 2].                          |
| `widgetData`      | Object           | Lookup map keyed by stat/resource/tracker `id` for `TabNavigator` / header widgets[cite: 2].                    |
| `computedData`    | Object           | Optional dictionary of engine-computed collections/view models keyed by `widget.dataSource`[cite: 2].           |
| `headerSections`  | Array of Objects | Visible top-of-sheet sections after `engine.checkVisibility`[cite: 2].                                          |
| `tabs`            | Array of Objects | Visible tabs after `engine.checkVisibility`[cite: 2].                                                           |
| `quickActions`    | Array of Objects | Quick action definitions with bound handlers[cite: 2].                                                          |
| `referenceDocs`   | Array of Objects | System reference documents from `systemConfig.referenceData` / `referenceDocs`[cite: 2].                        |

### Shared Shapes: `ledger[]`, `augment`, & `prerequisites`

- **Ledger entry (`ledger[]`):** `{ source: String, value: Number | String }` — breakdown rows shown in breakdown/ledger views for calculated stats[cite: 2, 3].
- **Augment fields:** `augmentValue` (`Number | String | null`), `augmentType` (`"buff" | "debuff" | null`), and `isOverridden` (`Boolean`) indicate temporary modifiers or manual overrides[cite: 2, 3].
- **Prerequisites (`prerequisites`):** Optional rule object on catalog entries (`minLevel`, `descriptors`, `minStats`, `minModifiers`, `skills`, `abilities`, `customText`) evaluated against character state[cite: 2].

---

## 4. UI Modules & Routers Prop Contracts

### Routers & Shell Components

| Module                 | Key Props                                                                                                                                                 | Role                                                                                                                                                                                                                |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AppLayout`            | `sidebar`, `mainContent`, `referenceDrawer`                                                                                                               | Root layout frame positioning sidebar, main sheet, and reference drawer[cite: 2].                                                                                                                                   |
| `Sidebar`              | `characterList`, `activeCharacterId`, `onCharacterSelect`, `onOpenReferences`, `colorTheme`                                                               | Character switcher, settings/actions entry, and reference drawer trigger[cite: 2].                                                                                                                                  |
| `TabNavigator`         | `tabs`, `activeTabId`, `onTabChange`, `widgetData`, `colorTheme`, `children`                                                                              | Renders active tab navigation and hosts tab widget content[cite: 2].                                                                                                                                                |
| `HeaderLayoutRenderer` | `sections`, `uiData`, `characterData`, `systemConfig`, `onUpdateHeader`, `onResourceChange`, `onTempChange`, `onSaveProficiencyToggle`, `widgetCallbacks` | Renders `systemConfig.headerSections` blocks above `TabNavigator`[cite: 2].                                                                                                                                         |
| `WidgetRouter`         | `colorTheme`, `widget`, `characterData`, `systemConfig`, `uiData`, `widgetCallbacks`                                                                      | Resolves `widget.type`, reads `uiData.computedData?.[dataSource] ?? characterData?.[dataSource]`, applies `widget.filter`, optionally wraps in `SectionWrapper`, and opens roll/action modals via context[cite: 2]. |
| `SectionWrapper`       | `title`, `isCollapsible`, `defaultExpanded`, `colorTheme`, `children`                                                                                     | Optional collapsible container used when `widget.wrapper` or `section.wrapper` is set[cite: 2].                                                                                                                     |
| `ReferenceViewer`      | `isOpen`, `title`, `content`, `referenceList`, `onSelectDoc`, `onClose`                                                                                   | Slide-out or modal viewer for rules and reference entries[cite: 2].                                                                                                                                                 |

### Core Cards & Interactive Modules

| Module                             | Key Props                                                                                                          | Role                                                                                                                  |
| :--------------------------------- | :----------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `AttributeCard`                    | `name`, `abbreviation`, `score`, `modifier`, `augmentValue`, `augmentType`, `isOverridden`, `colorTheme`, `onRoll` | Displays raw score and/or modifier; adapts layout when one is omitted[cite: 2].                                       |
| `MiniStatCard`                     | `name`, `value`, `icon`, `augmentValue`, `augmentType`, `isOverridden`, `colorTheme`, `ledger`                     | Compact read/breakdown tile for derived stats[cite: 2].                                                               |
| `ResourceTracker`                  | `label`, `currentValue`, `maxValue`, `tempValue`, `colorTheme`, `onValueChange`                                    | Adjusts numeric pools with optional max ceiling and temporary buffer[cite: 2].                                        |
| `PipTracker`                       | `label`, `currentValue`, `maxValue`, `colorTheme`, `onValueChange`                                                 | Clickable pip/mark counter for finite tracks[cite: 2].                                                                |
| `SkillGrid`                        | `data`, `systemConfig`, `colorTheme`, `onSkillToggle`, `onRoll`, `onTrigger`                                       | Grid of skills with proficiency toggles, sorting, and roll triggers[cite: 2].                                         |
| `Inventory`                        | `data`, `vaultItems`, `maxEncumbranceOverride`, `systemConfig`, `...widgetCallbacks`                               | Gear/item list with quantity, equip state, and encumbrance handling[cite: 2].                                         |
| `Actions` / `Abilities` / `Spells` | `data`, `characterData`, `systemConfig`, `colorTheme`, `onTrigger`, plus add/toggle/remove callbacks               | Renders actions, abilities, or tier-grouped spells with roll/cast triggers and catalog/prerequisite support[cite: 2]. |
| `Conditions`                       | `data`, `characterData`, `systemConfig`, `colorTheme`, `...widgetCallbacks`                                        | Active conditions, severity controls, and defenses[cite: 2].                                                          |
| `WealthTracker`                    | `data`, `currencies`, `onSetCurrency`, `onAdjustCurrency`, `onBulkAdjust`, `onSimplify`                            | Multi-denomination currency tracker with base valuation and adjustments[cite: 2].                                     |
| `Notes` / `Advancement`            | `data`, `characterData`, `systemConfig`, `...widgetCallbacks`                                                      | Editable notes and progression/milestone history[cite: 2].                                                            |
