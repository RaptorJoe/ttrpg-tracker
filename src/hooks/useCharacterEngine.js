import { useState, useEffect } from 'react';
import { getSystemEngine } from '../engines';
import { collectActiveModifiers, getTargetAugment, aggregateDefenses } from '../utils/effectUtils';
import { loadSystemMarkdownReferences } from '../utils/parseReferenceMarkdown';

const DEFAULT_HEADER_SECTIONS = [
  { id: 'header_identity', type: 'CharacterHeader' },
  { id: 'header_attributes', type: 'AttributeGrid' },
  {
    id: 'header_status',
    type: 'StatusBar',
    sources: ['resources', 'pipTrackers'],
  },
  {
    id: 'header_stats_saves',
    type: 'SplitGrid',
    columns: [
      { id: 'col_stats', type: 'DerivedStats', title: 'Stats' },
      { id: 'col_saves', type: 'SaveGrid', title: 'Saves' },
      {
        id: 'col_conditions',
        type: 'Conditions',
        dataSource: 'conditions',
        title: 'Conditions',
      },
    ],
  },
];

/**
 * Bridges static systemConfig rules, system-specific calculation engines,
 * and thin characterData state into presentation-ready UI props.
 */
export const useCharacterEngine = (systemConfig, rawData) => {
  const [processedData, setProcessedData] = useState(null);

  useEffect(() => {
    if (!systemConfig || !rawData) {
      setProcessedData(null);
      return;
    }

    const mdReferenceDocs = loadSystemMarkdownReferences(systemConfig.referenceFiles);
    const combinedReferenceDocs = [...mdReferenceDocs, ...(systemConfig.referenceDocs || [])];

    const engine = getSystemEngine(systemConfig);
    const effectiveSystemConfig = engine.enrichSystemConfig
      ? engine.enrichSystemConfig(systemConfig)
      : systemConfig;
    const allowEquip = systemConfig?.inventory?.allowEquip ?? true;
    const unlockedAbilities = engine.filterActiveAbilities
      ? engine.filterActiveAbilities(rawData, { systemConfig })
      : Array.isArray(rawData.abilities)
        ? rawData.abilities
        : [];
    const effectiveRawData = {
      ...rawData,
      abilities: unlockedAbilities,
    };
    const activeModifiers = collectActiveModifiers(rawData, allowEquip);
    const defenses = aggregateDefenses(rawData, allowEquip);
    const equipmentProficiencies = engine.calcEquipmentProficiencies
      ? engine.calcEquipmentProficiencies(rawData, systemConfig)
      : {};

    // 1. Process Attributes (Scores, Modifiers, Active Condition Augments & Ledgers)
    const scoresMap = {};
    const modsMap = {};
    const maxAttrCap = Number.isFinite(Number(systemConfig.systemMetadata?.maxAttributeScore))
      ? Number(systemConfig.systemMetadata.maxAttributeScore)
      : 99;

    const attributes = (systemConfig.attributes || []).map((attr) => {
      const rawEntry = rawData.baseStats?.[attr.id] ?? rawData.baseAttributes?.[attr.id] ?? 10;
      const parsedScore = Number(
        typeof rawEntry === 'object' && rawEntry !== null ? rawEntry.total : rawEntry,
      );
      const baseScore = Number.isFinite(parsedScore) ? parsedScore : 10;

      // Collect permanent/active stat bonuses from Talents & Features
      const abilityBonuses = unlockedAbilities
        .filter((ab) => ab.isActive !== false)
        .flatMap((ab) => {
          const sourceLabel = ab.subChoiceLabel
            ? `${ab.name} (${ab.subChoiceLabel})`
            : ab.source
              ? `${ab.name} [${ab.source}]`
              : ab.name;
          const entries = [];

          const statBonusVal = Number(ab.statBonus?.[attr.id]) || 0;
          if (statBonusVal !== 0) {
            entries.push({ source: sourceLabel, value: statBonusVal });
          }

          (ab.effects || []).forEach((eff) => {
            if (eff.targetType === 'attribute' && eff.targetId === attr.id) {
              const effVal = Number(eff.value) || 0;
              if (effVal !== 0) {
                entries.push({ source: sourceLabel, value: effVal });
              }
            }
          });

          return entries;
        });

      const abilityBonusTotal = abilityBonuses.reduce((sum, b) => sum + b.value, 0);

      const aug = getTargetAugment(activeModifiers, 'attribute', attr.id);
      const override = rawData.overrides?.[attr.id];
      const isOverridden = override !== undefined && override !== null && override !== '';

      const uncappedScore = baseScore + abilityBonusTotal + aug.totalDelta;
      const finalScore = isOverridden
        ? Number(override.value ?? override)
        : Math.min(maxAttrCap, uncappedScore);

      const modNum = engine.calcModifier(finalScore, systemConfig);

      scoresMap[attr.id] = finalScore;
      modsMap[attr.id] = modNum;

      const ledger = isOverridden
        ? [
            {
              source: `Override (${override.source || 'Manual'})`,
              value: finalScore,
            },
          ]
        : [{ source: 'Base Score', value: baseScore }, ...abilityBonuses, ...aug.ledgerEntries];

      return {
        id: attr.id,
        name: attr.name,
        abbreviation: attr.abbreviation,
        colorTheme: attr.color,
        score: systemConfig.systemMetadata?.usesScores ? finalScore : null,
        baseScore,
        modifier: systemConfig.systemMetadata?.usesModifiers
          ? modNum >= 0
            ? `+${modNum}`
            : `${modNum}`
          : null,
        augmentValue: aug.augmentValue,
        augmentType: aug.augmentType,
        rollMode: aug.rollMode,
        activeEffects: aug.entries,
        isOverridden,
        ledger,
      };
    });

    const engineContext = {
      stats: scoresMap,
      mods: modsMap,
      systemConfig: effectiveSystemConfig,
    };

    // 2. Process Saving Throws (returns [] when systemMetadata.usesSaves === false)
    const usesSaves = systemConfig.systemMetadata?.usesSaves !== false;

    const saves = usesSaves
      ? (systemConfig.attributes || []).map((attr) => {
          const baseSave = engine.calcSave
            ? engine.calcSave(attr.id, effectiveRawData, engineContext)
            : {
                value: modsMap[attr.id] ?? 0,
                isProficient: Boolean(effectiveRawData.saves?.[attr.id]?.isProficient),
                ledger: [{ source: 'Modifier', value: modsMap[attr.id] ?? 0 }],
              };

          const aug = getTargetAugment(activeModifiers, 'save', attr.id);
          const override = rawData.overrides?.[`save_${attr.id}`];

          const finalNumeric =
            override !== undefined
              ? Number(override.value ?? override)
              : (Number(baseSave.value) || 0) + aug.totalDelta;

          const displayValue = finalNumeric >= 0 ? `+${finalNumeric}` : `${finalNumeric}`;

          const ledger =
            override !== undefined
              ? [
                  {
                    source: `Override (${override.source || 'Manual'})`,
                    value: finalNumeric,
                  },
                ]
              : [...(baseSave.ledger || []), ...aug.ledgerEntries];

          return {
            id: attr.id,
            name: `${attr.name} Save`,
            abbreviation: attr.abbreviation,
            colorTheme: attr.color,
            value: displayValue,
            rollFormula: `1d20${displayValue}`,
            isProficient: Boolean(baseSave.isProficient),
            augmentValue: aug.augmentValue,
            augmentType: aug.augmentType,
            ledger,
          };
        })
      : [];

    // 3. Process Derived Stats (delegates base math & formatting to system engine)
    const derivedStats = (systemConfig.derivedStats || []).map((stat) => {
      const override = rawData.overrides?.[stat.id];
      const baseCalc = engine.calcDerivedStat(stat.id, effectiveRawData, engineContext);
      const aug = getTargetAugment(activeModifiers, 'derivedStat', stat.id);

      const finalNumeric =
        override !== undefined
          ? Number(override.value ?? override)
          : (Number(baseCalc.value) || 0) + aug.totalDelta;

      const displayValue =
        typeof baseCalc.formatValue === 'function'
          ? baseCalc.formatValue(finalNumeric)
          : baseCalc.displayValue && aug.totalDelta === 0 && override === undefined
            ? baseCalc.displayValue
            : finalNumeric;

      const ledger =
        override !== undefined
          ? [
              {
                source: `Override (${override.source || 'Manual'})`,
                value: finalNumeric,
              },
            ]
          : [...(baseCalc.ledger || []), ...aug.ledgerEntries];

      return {
        id: stat.id,
        name: stat.name,
        icon: stat.icon,
        colorTheme: stat.color,
        value: displayValue,
        augmentValue: aug.augmentValue || baseCalc.augmentValue || null,
        augmentType: aug.augmentType || baseCalc.augmentType || null,
        ledger,
      };
    });

    // 4. Process Max Encumbrance / Gear Slots
    const maxEncumbrance = engine.calcMaxEncumbrance(
      effectiveRawData,
      scoresMap,
      modsMap,
      systemConfig,
    );

    // 5. Process Numerical Resources (HP, etc.)
    const resources = (systemConfig.resources || []).map((res) => {
      const resData = rawData.resources?.[res.id] || {};
      const override = rawData.overrides?.[res.id];

      const computedMax =
        res.hasMax && engine.calcResourceMax
          ? engine.calcResourceMax(res.id, effectiveRawData, engineContext)
          : null;

      const maxVal = res.hasMax
        ? override !== undefined
          ? Number(override.value ?? override)
          : (computedMax ?? resData.max ?? 10)
        : null;

      const rawCurrent = resData.current ?? maxVal ?? 0;
      const currentVal = maxVal !== null ? Math.min(rawCurrent, maxVal) : rawCurrent;
      const tempVal = res.hasTemp ? (resData.temp ?? 0) : null;

      const ledger =
        override !== undefined
          ? [
              {
                source: `Override (${override.source || 'Manual'})`,
                value: maxVal,
              },
            ]
          : engine.getResourceLedger
            ? engine.getResourceLedger(res.id, effectiveRawData, engineContext)
            : [
                { source: 'Current', value: currentVal },
                ...(maxVal !== null ? [{ source: 'Max', value: maxVal }] : []),
                ...(tempVal ? [{ source: 'Temp', value: tempVal }] : []),
              ];

      return {
        id: res.id,
        label: res.label,
        colorTheme: res.color,
        currentValue: currentVal,
        maxValue: maxVal,
        tempValue: tempVal,
        ledger,
      };
    });

    // 6. Process Pip Trackers (Luck Token, Death Timer, etc.)
    const hydratedAbilities = engine.buildAbilitiesList
      ? engine.buildAbilitiesList(effectiveRawData, engineContext)
      : unlockedAbilities;

    const systemPipTrackers = (systemConfig.pipTrackers || []).map((tracker) => {
      const resData = rawData.resources?.[tracker.id] || {};
      return {
        id: tracker.id,
        label: tracker.name,
        colorTheme: tracker.color,
        currentValue: resData.current ?? 0,
        maxValue: tracker.maxPips ?? resData.max ?? 1,
      };
    });

    const abilityPipTrackers = hydratedAbilities
      .filter((ab) => {
        const hasUses = Boolean(ab?.uses && Number(ab.uses.max) > 0);
        if (!hasUses) return false;
        const isPermanent = Boolean(ab.isForced) || Boolean(ab.slotKey);
        return isPermanent || ab.isActive !== false;
      })
      .map((ab) => ({
        id: `ability_use_${ab.id}`,
        abilityId: ab.id,
        label: ab.name,
        colorTheme: systemConfig.systemMetadata?.themeColor || 'var(--accent)',
        currentValue: Math.max(0, Number(ab.uses.current) || 0),
        maxValue: Math.max(1, Number(ab.uses.max) || 1),
      }));

    const itemPipTrackers = (rawData.inventory || [])
      .filter((it) => (!allowEquip || Boolean(it.equipped)) && Number(it?.uses?.max) > 0)
      .map((it) => ({
        id: `item_use_${it.id}`,
        itemId: it.id,
        label: it.uses.label ? `${it.name} (${it.uses.label})` : it.name,
        colorTheme: systemConfig.systemMetadata?.themeColor || 'var(--accent)',
        currentValue: Math.max(0, Number(it.uses.current) || 0),
        maxValue: Math.max(1, Number(it.uses.max) || 1),
      }));

    const pipTrackers = [...systemPipTrackers, ...abilityPipTrackers, ...itemPipTrackers];

    // 7. Widget Lookup Dictionary for Tab Header Widgets
    const widgetData = {};
    derivedStats.forEach((stat) => {
      widgetData[stat.id] = { type: 'MiniStat', ...stat };
    });
    resources.forEach((res) => {
      widgetData[res.id] = { type: 'Resource', ...res };
    });

    // 8. Engine-Computed Data Sources (evaluated before tabs so tabs can show alert badges)
    const rawLevel = Math.max(1, Number(rawData.descriptors?.level) || 1);
    const rawXp = Number(rawData.descriptors?.xp) || 0;

    const advancementSummary = engine.buildAdvancementSummary
      ? engine.buildAdvancementSummary(rawData, systemConfig, engineContext)
      : {
          currentLevel: rawLevel,
          xp: rawXp,
          xpLabel: `${rawXp} XP`,
          pendingCount: 0,
          sections: Array.isArray(rawData.advancement) ? rawData.advancement : [],
        };

    const computedCompanions = engine.buildCompanions
      ? engine.buildCompanions(rawData, engineContext)
      : Array.isArray(rawData?.companions)
        ? rawData.companions
        : [];

    const computedData = {
      advancement: advancementSummary,
      abilities: hydratedAbilities,
      weapons: engine.buildCombatWeapons
        ? engine.buildCombatWeapons(effectiveRawData, engineContext)
        : (rawData.inventory || []).filter((i) => (i.category || '').toLowerCase() === 'weapon'),
      spells: engine.buildCombatSpells
        ? engine.buildCombatSpells(effectiveRawData, engineContext)
        : rawData.spells || [],
      companions: computedCompanions,
    };

    // 9. Filter Visible Tabs & Attach Pending-Action Alert Flags
    const visibleTabs = (systemConfig.tabs || [])
      .filter((tab) => engine.checkVisibility(tab.visibilityCondition, rawData, engineContext))
      .map((tab) => {
        const hasPendingWidgets = (tab.widgets || []).some(
          (w) => (computedData[w.dataSource]?.pendingCount || 0) > 0,
        );
        return {
          ...tab,
          hasAlert: hasPendingWidgets,
        };
      });

    const rawHeaderSections = Array.isArray(systemConfig.headerSections)
      ? systemConfig.headerSections
      : DEFAULT_HEADER_SECTIONS;

    const visibleHeaderSections = rawHeaderSections.filter((sec) =>
      engine.checkVisibility(sec.visibilityCondition, rawData, engineContext),
    );

    // 10. Build Character Header Descriptors (delegates field resolution to system engine)
    const allDescriptorFields = (systemConfig.descriptorFields || []).map((field) => {
      const resolvedVal = engine.resolveDescriptor
        ? engine.resolveDescriptor(field.id, rawData, systemConfig, engineContext)
        : rawData.descriptors?.[field.id];

      return {
        id: field.id,
        label: field.label,
        value: resolvedVal !== undefined && resolvedVal !== '' ? resolvedVal : '—',
        inputType: field.inputType || field.type || 'text',
        showInHeader: Boolean(field.showInHeader),
        ...(field.min !== undefined ? { min: field.min } : {}),
        ...(field.max !== undefined ? { max: field.max } : {}),
        ...(field.fullWidth ? { fullWidth: true } : {}),
        ...(field.placeholder ? { placeholder: field.placeholder } : {}),
      };
    });

    const hasExplicitHeaderFlags = allDescriptorFields.some((f) => f.showInHeader);
    const headerDescriptorFields = hasExplicitHeaderFlags
      ? allDescriptorFields.filter((f) => f.showInHeader)
      : allDescriptorFields.slice(0, 3);

    const characterHeader = {
      characterName: rawData.identity?.characterName || rawData.characterName || 'Unnamed',
      portraitUrl: rawData.identity?.portraitUrl || rawData.portraitUrl || null,
      descriptorFields: headerDescriptorFields,
    };

    // 11. Quick Actions
    const quickActions = (systemConfig.quickActions || []).map((qa) => ({
      ...qa,
      ...(qa.rollFormula
        ? { resolvedFormula: engine.resolveRollFormula(qa.rollFormula, rawData, engineContext) }
        : {}),
    }));

    const combatBonuses = engine.calcCombatBonuses
      ? engine.calcCombatBonuses(effectiveRawData, engineContext)
      : null;

    setProcessedData({
      metadata: systemConfig.systemMetadata,
      systemConfig: effectiveSystemConfig,
      characterHeader,
      allDescriptorFields,
      attributes,
      saves,
      derivedStats,
      maxEncumbrance,
      resources,
      pipTrackers,
      widgetData: {
        ...widgetData,
        ...equipmentProficiencies,
      },
      computedData,
      combatBonuses,
      tabs: visibleTabs,
      headerSections: visibleHeaderSections,
      defenses,
      quickActions,
      resolveRollFormula: (formula) => engine.resolveRollFormula(formula, rawData, engineContext),
      referenceDocs: combinedReferenceDocs,
    });
  }, [systemConfig, rawData]);

  return processedData;
};
