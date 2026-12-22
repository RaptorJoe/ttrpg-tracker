import { useCallback, useMemo } from 'react';
import { getSystemEngine } from '../engines';
import {
  adjustCharacterWealth,
  simplifyWealth,
  parseCostToBase,
  formatBaseToCoins,
  normalizeWealthMap,
  calculateTotalBaseValue,
} from '../utils/currencyUtils';
import { normalizeConditionsList } from '../utils/effectUtils';
import { applyDependentDescriptorRerolls } from '../utils/descriptorUtils';

const buildInventoryItemRecord = (itemData, count) => {
  const maxUses = Math.max(0, Math.floor(Number(itemData.maxUses ?? itemData.uses?.max) || 0));
  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: itemData.name || 'Unnamed Item',
    category: itemData.category || 'gear',
    type: itemData.type || '',
    quantity: count,
    slots: itemData.slots !== undefined ? Number(itemData.slots) : 1,
    perSlot: itemData.perSlot ? Number(itemData.perSlot) : undefined,
    weight: itemData.weight ?? itemData.slots ?? 0,
    value: itemData.value || itemData.cost || '',
    description: itemData.description || itemData.desc || '',
    equipped: Boolean(itemData.equipped),
    attackFormula: itemData.attackFormula || itemData.rollFormula || '',
    damage: itemData.damage || '',
    versatileDamage: itemData.versatileDamage || '',
    damageType: itemData.damageType || '',
    bonusDamage: itemData.bonusDamage || '',
    bonusDamageType: itemData.bonusDamageType || '',
    magicBonus: Number(itemData.magicBonus) || 0,
    isMagical: Boolean(
      itemData.isMagical ||
      Number(itemData.magicBonus) !== 0 ||
      (itemData.effects || []).length > 0,
    ),
    isCursed: Boolean(itemData.isCursed),
    baseAc:
      itemData.baseAc !== undefined && itemData.baseAc !== null && itemData.baseAc !== ''
        ? Number(itemData.baseAc)
        : null,
    addsDex: Boolean(itemData.addsDex),
    acBonus: Number(itemData.acBonus) || 0,
    benefit: itemData.benefit || '',
    curse: itemData.curse || '',
    alignmentRestriction: itemData.alignmentRestriction || '',
    personality: itemData.personality || null,
    range: itemData.range || '',
    hands: itemData.hands || '',
    properties: Array.isArray(itemData.properties) ? itemData.properties : [],
    effects: Array.isArray(itemData.effects) ? itemData.effects : [],
    resistances: Array.isArray(itemData.resistances) ? itemData.resistances : [],
    immunities: Array.isArray(itemData.immunities) ? itemData.immunities : [],
    ...(maxUses > 0
      ? {
          uses: {
            current: maxUses,
            max: maxUses,
            label: itemData.usesLabel || '',
          },
        }
      : {}),
    ammo: itemData.ammo ? { ...itemData.ammo } : null,
  };
};

export const useCharacterActions = (setCharacterData, systemConfig) => {
  const currencies = useMemo(
    () => systemConfig?.wealth?.currencies || systemConfig?.inventory?.currencies || [],
    [systemConfig],
  );

  const buildEvalContext = useCallback(
    (state) => {
      const engine = getSystemEngine(systemConfig);
      const stats = {};
      const mods = {};

      (systemConfig?.attributes || []).forEach((attr) => {
        const baseVal = Number(
          state?.baseStats?.[attr.id] ??
            state?.baseAttributes?.[attr.id] ??
            attr.defaultValue ??
            10,
        );
        const abilityBonus = (state?.abilities || [])
          .filter((ab) => ab.isActive !== false)
          .reduce((sum, ab) => sum + (Number(ab.statBonus?.[attr.id]) || 0), 0);
        const overrideVal = state?.overrides?.[attr.id];
        const total =
          overrideVal !== undefined && overrideVal !== null
            ? Number(overrideVal)
            : baseVal + abilityBonus;

        stats[attr.id] = total;
        mods[attr.id] = engine.calcModifier
          ? engine.calcModifier(total, systemConfig)
          : Math.floor((total - 10) / 2);
      });

      return { stats, mods, systemConfig };
    },
    [systemConfig],
  );

  // Helper to roll missing Level 2+ Hit Dice and compute Max HP delta
  const syncLevelAndHp = useCallback(
    (prevState, nextDescriptors, nextAbilities, { didClassChange = false } = {}) => {
      const engine = getSystemEngine(systemConfig);

      if (engine.syncLevelAndHp) {
        return engine.syncLevelAndHp(prevState, nextDescriptors, nextAbilities, systemConfig, {
          didClassChange,
        });
      }

      // Backward-compatible fallback for engines that define rollLevelHitDie without syncLevelAndHp
      const ref = systemConfig?.referenceData || {};
      const parsedNextLevel =
        nextDescriptors?.level !== undefined && nextDescriptors?.level !== ''
          ? Number(nextDescriptors.level)
          : 1;
      const targetLevel = Number.isFinite(parsedNextLevel) ? Math.max(0, parsedNextLevel) : 1;

      const baseHpRolls = didClassChange ? {} : { ...(prevState.hpRolls || {}) };
      if (engine.rollLevelHitDie && targetLevel >= 2) {
        const className = (nextDescriptors?.class || '').trim().toLowerCase();
        const ancestryName = (nextDescriptors?.ancestry || '').trim().toLowerCase();
        const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
        const ancestryDef = (ref.ancestries || []).find(
          (a) => a.name.toLowerCase() === ancestryName,
        );

        for (let lvl = 2; lvl <= targetLevel; lvl += 1) {
          if (!baseHpRolls[String(lvl)]) {
            baseHpRolls[String(lvl)] = engine.rollLevelHitDie(classDef, ancestryDef);
          }
        }
      }

      const prevEvalContext = buildEvalContext(prevState);

      const prevMaxHp = engine.calcResourceMax
        ? (engine.calcResourceMax('hp', prevState, prevEvalContext) ??
          prevState.resources?.hp?.max ??
          10)
        : (prevState.resources?.hp?.max ?? 10);

      const nextStateDraft = {
        ...prevState,
        descriptors: nextDescriptors,
        abilities: nextAbilities,
        ...(prevState.hpRolls !== undefined || engine.rollLevelHitDie
          ? { hpRolls: baseHpRolls }
          : {}),
      };
      const nextEvalContext = buildEvalContext(nextStateDraft);
      const nextMaxHp = engine.calcResourceMax
        ? (engine.calcResourceMax('hp', nextStateDraft, nextEvalContext) ?? prevMaxHp)
        : prevMaxHp;

      const hpDelta = nextMaxHp - prevMaxHp;
      const prevHp = prevState.resources?.hp || { current: nextMaxHp, max: nextMaxHp };
      const nextCurrentHp = Math.min(
        nextMaxHp,
        Math.max(0, (prevHp.current ?? nextMaxHp) + hpDelta),
      );

      return {
        ...(prevState.hpRolls !== undefined || engine.rollLevelHitDie
          ? { hpRolls: baseHpRolls }
          : {}),
        nextHpResource: {
          ...prevHp,
          current: nextCurrentHp,
          max: nextMaxHp,
        },
      };
    },
    [buildEvalContext, systemConfig],
  );

  // --- IDENTITY & DESCRIPTORS ---
  const handleUpdateHeader = useCallback(
    ({ characterName, portraitUrl, descriptors }) => {
      const engine = getSystemEngine(systemConfig);

      setCharacterData((prev) => {
        const prevDescriptors = prev.descriptors || {};
        const prevClass = (prevDescriptors.class || '').trim().toLowerCase();
        const mergedDescriptors = {
          ...prevDescriptors,
          ...(descriptors || {}),
        };
        const nextDescriptors = descriptors
          ? applyDependentDescriptorRerolls(prevDescriptors, mergedDescriptors, systemConfig)
          : mergedDescriptors;
        const nextClass = (nextDescriptors.class || '').trim().toLowerCase();
        const didClassChange = descriptors?.class !== undefined && prevClass !== nextClass;

        // Parse comma-separated languages string and sync custom entries
        let nextLanguages = prev.languages || {};
        if (descriptors?.languages !== undefined) {
          const parsedList = Array.from(
            new Set(
              String(descriptors.languages)
                .split(',')
                .map((l) => l.trim())
                .filter(Boolean),
            ),
          );

          if (engine.calcLanguageSummary) {
            const autoSummary = engine.calcLanguageSummary(
              { ...prev, descriptors: { ...nextDescriptors, languages: '' }, languages: {} },
              systemConfig,
            );
            const autoSet = new Set(autoSummary.automatic.map((l) => l.toLowerCase()));
            const existingChosenCommon = Array.isArray(prev.languages?.common)
              ? prev.languages.common
              : [];
            const existingChosenRare = Array.isArray(prev.languages?.rare)
              ? prev.languages.rare
              : [];
            const chosenSet = new Set(
              [...existingChosenCommon, ...existingChosenRare].map((l) => l.toLowerCase()),
            );

            const customList = parsedList.filter(
              (l) => !autoSet.has(l.toLowerCase()) && !chosenSet.has(l.toLowerCase()),
            );

            nextLanguages = {
              ...nextLanguages,
              common: existingChosenCommon.filter((l) =>
                parsedList.some((p) => p.toLowerCase() === l.toLowerCase()),
              ),
              rare: existingChosenRare.filter((l) =>
                parsedList.some((p) => p.toLowerCase() === l.toLowerCase()),
              ),
              custom: customList,
            };

            // Leave descriptors.languages empty if only automatic/chosen languages remain,
            // so future ancestry/class changes still update automatic languages cleanly
            nextDescriptors.languages = customList.length > 0 ? parsedList.join(', ') : '';
          } else {
            nextDescriptors.languages = parsedList.join(', ');
          }
        }

        let syncedAbilities = engine.syncForcedAbilities
          ? engine.syncForcedAbilities({ ...prev, descriptors: nextDescriptors }, systemConfig)
          : prev.abilities || [];

        if (didClassChange && engine.rerollClassTalents) {
          syncedAbilities = engine.rerollClassTalents(
            { ...prev, descriptors: nextDescriptors, abilities: syncedAbilities },
            systemConfig,
          );
        }

        const syncedSpells = engine.syncForcedSpells
          ? engine.syncForcedSpells({ ...prev, descriptors: nextDescriptors }, systemConfig, {
              clearClassSpells: didClassChange,
            })
          : prev.spells || [];

        const { hpRolls: nextHpRolls, nextHpResource } = syncLevelAndHp(
          prev,
          nextDescriptors,
          syncedAbilities,
          { didClassChange },
        );

        let nextCompanions = prev.companions || [];
        if (didClassChange) {
          const ref = systemConfig?.referenceData || {};
          const nextClassName = String(nextDescriptors?.class || '')
            .trim()
            .toLowerCase();
          const nextClassDef = (ref.classes || []).find(
            (c) => c.name.toLowerCase() === nextClassName,
          );
          if (nextClassDef?.startingCompanion?.catalogId && nextCompanions.length === 0) {
            const compTpl = (ref.companions || []).find(
              (c) => c.id === nextClassDef.startingCompanion.catalogId,
            );
            const engine = getSystemEngine(systemConfig);
            if (compTpl && engine.createCompanionFromTemplate) {
              nextCompanions = [
                engine.createCompanionFromTemplate(
                  compTpl,
                  {
                    scalesWithHalfLevel: nextClassDef.startingCompanion.scalesWithHalfLevel,
                    riderAcBonusHalfLevel: nextClassDef.startingCompanion.riderAcBonusHalfLevel,
                  },
                  { characterLevel: nextDescriptors?.level ?? prev.descriptors?.level ?? 1 },
                ),
              ];
            }
          }
        }

        return {
          ...prev,
          ...(prev.characterName !== undefined && characterName !== undefined
            ? { characterName }
            : {}),
          identity: {
            ...(prev.identity || {}),
            ...(characterName !== undefined ? { characterName } : {}),
            ...(portraitUrl !== undefined ? { portraitUrl } : {}),
          },
          descriptors: nextDescriptors,
          languages: nextLanguages,
          abilities: syncedAbilities,
          spells: syncedSpells,
          ...(nextHpRolls !== undefined ? { hpRolls: nextHpRolls } : {}),
          resources: {
            ...(prev.resources || {}),
            hp: nextHpResource,
          },
          ...(nextCompanions !== prev.companions ? { companions: nextCompanions } : {}),
        };
      });
    },
    [setCharacterData, systemConfig, syncLevelAndHp],
  );

  // --- ATTRIBUTES ---
  const handleAddAttributeEffect = useCallback(
    ({ attributeId, delta = 0, rollMode = null, reason = '', duration = '' }) => {
      const numericDelta = Number(delta) || 0;
      if (numericDelta === 0 && !rollMode) return;

      setCharacterData((prev) => ({
        ...prev,
        activeBuffs: [
          ...(prev.activeBuffs || []),
          {
            id: `attr_mod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            targetType: 'attribute',
            targetId: attributeId,
            value: numericDelta,
            rollMode: rollMode || null,
            source:
              reason.trim() || (numericDelta >= 0 ? 'Temporary Boost' : 'Temporary Reduction'),
            duration: duration.trim(),
          },
        ],
      }));
    },
    [setCharacterData],
  );

  const handleRemoveAttributeEffect = useCallback(
    (effectId) => {
      setCharacterData((prev) => ({
        ...prev,
        activeBuffs: (prev.activeBuffs || []).filter((b) => b.id !== effectId),
      }));
    },
    [setCharacterData],
  );

  const handleResetAttributeEffects = useCallback(
    (attributeId) => {
      setCharacterData((prev) => {
        const nextOverrides = { ...(prev.overrides || {}) };
        delete nextOverrides[attributeId];

        return {
          ...prev,
          overrides: nextOverrides,
          activeBuffs: (prev.activeBuffs || []).filter(
            (b) => !(b.targetType === 'attribute' && b.targetId === attributeId),
          ),
        };
      });
    },
    [setCharacterData],
  );

  // --- RESOURCES & PIPS ---
  const handleResourceChange = useCallback(
    (resourceId, delta) => {
      setCharacterData((prev) => {
        const engine = getSystemEngine(systemConfig);
        const currentObj = prev.resources?.[resourceId] || {
          current: 0,
          max: 10,
        };
        const computedMax = engine.calcResourceMax
          ? engine.calcResourceMax(resourceId, prev, buildEvalContext(prev))
          : null;
        const effectiveMax =
          computedMax !== null && computedMax !== undefined ? computedMax : currentObj.max;

        const rawNext = (currentObj.current ?? 0) + delta;
        const clamped =
          effectiveMax !== null && effectiveMax !== undefined
            ? Math.min(effectiveMax, Math.max(0, rawNext))
            : Math.max(0, rawNext);

        return {
          ...prev,
          resources: {
            ...prev.resources,
            [resourceId]: {
              ...currentObj,
              ...(effectiveMax !== undefined ? { max: effectiveMax } : {}),
              current: clamped,
            },
          },
        };
      });
    },
    [setCharacterData, systemConfig, buildEvalContext],
  );

  const handleTempChange = useCallback(
    (resourceId, delta) => {
      setCharacterData((prev) => {
        const currentObj = prev.resources?.[resourceId] || {
          current: 0,
          max: 10,
          temp: 0,
        };
        const nextTemp = Math.max(0, (currentObj.temp ?? 0) + delta);

        return {
          ...prev,
          resources: {
            ...prev.resources,
            [resourceId]: {
              ...currentObj,
              temp: nextTemp,
            },
          },
        };
      });
    },
    [setCharacterData],
  );

  const syncMaxHpResource = useCallback(
    (prevState, nextState) => {
      const engine = getSystemEngine(systemConfig);
      if (!engine.calcResourceMax) return nextState.resources;

      const prevEvalContext = buildEvalContext(prevState);
      const nextEvalContext = buildEvalContext(nextState);
      const prevMaxHp =
        engine.calcResourceMax('hp', prevState, prevEvalContext) ??
        prevState.resources?.hp?.max ??
        10;
      const nextMaxHp = engine.calcResourceMax('hp', nextState, nextEvalContext) ?? prevMaxHp;

      if (nextMaxHp === prevMaxHp && nextState.resources?.hp?.max === nextMaxHp) {
        return nextState.resources;
      }

      const hpDelta = nextMaxHp - prevMaxHp;
      const prevHp = prevState.resources?.hp || { current: nextMaxHp, max: nextMaxHp };
      const nextCurrentHp = Math.min(
        nextMaxHp,
        Math.max(0, (prevHp.current ?? nextMaxHp) + Math.max(0, hpDelta)),
      );

      return {
        ...(nextState.resources || {}),
        hp: {
          ...prevHp,
          current: nextCurrentHp,
          max: nextMaxHp,
        },
      };
    },
    [buildEvalContext, systemConfig],
  );

  // --- SAVES & SKILLS ---
  const handleSaveProficiencyToggle = useCallback(
    (saveId) => {
      setCharacterData((prev) => {
        const prevSave = prev.saves?.[saveId] || { isProficient: false };
        return {
          ...prev,
          saves: {
            ...prev.saves,
            [saveId]: {
              ...prevSave,
              isProficient: !prevSave.isProficient,
            },
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleSkillToggle = useCallback(
    (skillKey) => {
      setCharacterData((prev) => {
        const currentSkill = prev.skills?.[skillKey] || {};
        return {
          ...prev,
          skills: {
            ...prev.skills,
            [skillKey]: {
              ...currentSkill,
              profLevel: (currentSkill.profLevel || 0) > 0 ? 0 : 1,
            },
          },
        };
      });
    },
    [setCharacterData],
  );

  // --- INVENTORY & SHOPPING ---
  const findMatchingEquipLimit = (item, equipLimits = []) => {
    if (!item || !Array.isArray(equipLimits) || equipLimits.length === 0) return null;
    const itemCat = String(item.category || '')
      .trim()
      .toLowerCase();
    const itemProps = Array.isArray(item.properties)
      ? item.properties.map((p) => String(p).toLowerCase())
      : [];

    return (
      equipLimits.find((rule) => {
        if (rule.matchCategory && String(rule.matchCategory).toLowerCase() !== itemCat) {
          return false;
        }
        if (
          Array.isArray(rule.requireProperties) &&
          rule.requireProperties.some((req) => !itemProps.includes(String(req).toLowerCase()))
        ) {
          return false;
        }
        if (
          Array.isArray(rule.excludeProperties) &&
          rule.excludeProperties.some((ex) => itemProps.includes(String(ex).toLowerCase()))
        ) {
          return false;
        }
        if (rule.requireBaseAc === true && (item.baseAc === null || item.baseAc === undefined)) {
          return false;
        }
        if (rule.requireBaseAc === false && item.baseAc !== null && item.baseAc !== undefined) {
          return false;
        }
        return true;
      }) || null
    );
  };

  const applyInventoryEquipLimits = useCallback((inventory = [], activeIndex, equipLimits = []) => {
    if (
      activeIndex < 0 ||
      activeIndex >= inventory.length ||
      !Array.isArray(equipLimits) ||
      equipLimits.length === 0
    ) {
      return inventory;
    }

    const targetItem = inventory[activeIndex];
    if (!targetItem?.equipped) return inventory;

    const matchedRule = findMatchingEquipLimit(targetItem, equipLimits);
    if (!matchedRule || !(Number(matchedRule.max) > 0)) return inventory;

    const maxAllowed = Math.floor(Number(matchedRule.max));
    const equippedInSlot = inventory
      .map((item, idx) => ({ item, idx }))
      .filter(
        ({ item, idx }) =>
          idx !== activeIndex &&
          Boolean(item.equipped) &&
          findMatchingEquipLimit(item, equipLimits)?.id === matchedRule.id,
      );

    const overflow = equippedInSlot.length + 1 - maxAllowed;
    if (overflow <= 0) return inventory;

    const indicesToUnequip = new Set(equippedInSlot.slice(0, overflow).map((entry) => entry.idx));

    return inventory.map((item, idx) =>
      indicesToUnequip.has(idx) ? { ...item, equipped: false } : item,
    );
  }, []);

  const handleQuantityChange = useCallback(
    (itemId, nextQuantity) => {
      setCharacterData((prev) => ({
        ...prev,
        inventory: (prev.inventory || []).map((item, idx) =>
          (item.id ?? item.name ?? idx) === itemId
            ? { ...item, quantity: Math.max(0, nextQuantity) }
            : item,
        ),
      }));
    },
    [setCharacterData],
  );

  const handleEquipToggle = useCallback(
    (itemId, nextEquipped) => {
      setCharacterData((prev) => {
        const inv = prev.inventory || [];
        const targetIdx = inv.findIndex((item, idx) => (item.id ?? item.name ?? idx) === itemId);
        if (targetIdx === -1) return prev;

        const equipLimits = systemConfig?.inventory?.equipLimits || [];
        let updatedInventory = inv.map((item, idx) =>
          idx === targetIdx ? { ...item, equipped: Boolean(nextEquipped) } : item,
        );

        if (nextEquipped) {
          updatedInventory = applyInventoryEquipLimits(updatedInventory, targetIdx, equipLimits);
        }

        const nextState = {
          ...prev,
          inventory: updatedInventory,
        };

        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [
      setCharacterData,
      systemConfig?.inventory?.equipLimits,
      syncMaxHpResource,
      applyInventoryEquipLimits,
    ],
  );

  const handleAdjustWeaponAmmo = useCallback(
    (itemId, delta) => {
      setCharacterData((prev) => ({
        ...prev,
        inventory: (prev.inventory || []).map((item, idx) => {
          if ((item.id ?? item.name ?? idx) !== itemId || !item.ammo) return item;
          const nextCurrent = Math.max(0, (Number(item.ammo.current) || 0) + delta);
          return {
            ...item,
            ammo: {
              ...item.ammo,
              current: nextCurrent,
            },
          };
        }),
      }));
    },
    [setCharacterData],
  );

  const handleLootItem = useCallback(
    (itemData, qty = 1) => {
      const count = Math.max(1, parseInt(qty, 10) || 1);
      setCharacterData((prev) => {
        const list = prev.inventory || [];
        const equipLimits = systemConfig?.inventory?.equipLimits || [];
        const existingIdx = list.findIndex(
          (i) => i.name?.toLowerCase() === itemData.name?.toLowerCase(),
        );

        let nextInventory;
        let activeIdx = -1;

        if (existingIdx > -1) {
          activeIdx = existingIdx;
          nextInventory = list.map((it, idx) =>
            idx === existingIdx
              ? {
                  ...it,
                  quantity: (it.quantity || 1) + count,
                  ...(itemData.equipped !== undefined
                    ? { equipped: Boolean(itemData.equipped) }
                    : {}),
                }
              : it,
          );
        } else {
          const newRecord = buildInventoryItemRecord(itemData, count);
          nextInventory = [...list, newRecord];
          activeIdx = nextInventory.length - 1;
        }

        if (activeIdx > -1 && nextInventory[activeIdx]?.equipped) {
          nextInventory = applyInventoryEquipLimits(nextInventory, activeIdx, equipLimits);
        }

        const nextState = { ...prev, inventory: nextInventory };
        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [
      setCharacterData,
      systemConfig?.inventory?.equipLimits,
      syncMaxHpResource,
      applyInventoryEquipLimits,
    ],
  );

  const handleBuyItem = useCallback(
    (itemData, qty = 1) => {
      const count = Math.max(1, parseInt(qty, 10) || 1);
      const unitBase = parseCostToBase(itemData.value || itemData.cost, currencies);
      const totalBase = unitBase * count;
      const baseCurrency = currencies.find((c) => c.isBase) ||
        currencies[currencies.length - 1] || { id: 'cp' };

      let didSucceed = true;

      setCharacterData((prev) => {
        let nextWealth = prev.wealth;
        let nextBankWealth = prev.bankWealth;

        if (totalBase > 0 && currencies.length > 0) {
          const carriedMap = normalizeWealthMap(prev.wealth, currencies);
          const stashMap = normalizeWealthMap(prev.bankWealth, currencies);
          const carriedTotal = calculateTotalBaseValue(carriedMap, currencies);
          const stashTotal = calculateTotalBaseValue(stashMap, currencies);

          if (carriedTotal >= totalBase) {
            nextWealth = adjustCharacterWealth(
              prev.wealth,
              { [baseCurrency.id]: totalBase },
              'lose',
              currencies,
            );
          } else if (carriedTotal + stashTotal >= totalBase) {
            const remainderFromStash = totalBase - carriedTotal;
            nextWealth = adjustCharacterWealth(
              prev.wealth,
              { [baseCurrency.id]: carriedTotal },
              'lose',
              currencies,
            );
            nextBankWealth = adjustCharacterWealth(
              prev.bankWealth,
              { [baseCurrency.id]: remainderFromStash },
              'lose',
              currencies,
            );
          } else {
            didSucceed = false;
            return prev;
          }
        }

        // Unpack bundles/packs (e.g., Crawling Kit) or apply bundle multiples (e.g., Rations (3))
        const ref = systemConfig?.referenceData || {};
        const allCatalog = [
          ...(ref.items || []),
          ...(ref.gear || []),
          ...(ref.weapons || []),
          ...(ref.armor || []),
        ];

        const grants =
          Array.isArray(itemData.contents) && itemData.contents.length > 0
            ? itemData.contents
                .map((entry) => {
                  const child = allCatalog.find((c) => c.id === entry.itemId);
                  if (!child) return null;
                  const { slots: _ignoreSlots, ...cleanChild } = child;
                  return { item: cleanChild, addQty: (Number(entry.quantity) || 1) * count };
                })
                .filter(Boolean)
            : [
                {
                  item: itemData,
                  addQty: count * Math.max(1, Number(itemData.quantity) || 1),
                },
              ];

        let nextInventory = [...(prev.inventory || [])];
        grants.forEach(({ item, addQty }) => {
          const existingIdx = nextInventory.findIndex(
            (i) => i.name?.toLowerCase() === item.name?.toLowerCase(),
          );
          if (existingIdx > -1) {
            nextInventory[existingIdx] = {
              ...nextInventory[existingIdx],
              quantity: (Number(nextInventory[existingIdx].quantity) || 1) + addQty,
            };
          } else {
            nextInventory.push(buildInventoryItemRecord(item, addQty));
          }
        });

        return {
          ...prev,
          wealth: nextWealth,
          bankWealth: nextBankWealth,
          inventory: nextInventory,
        };
      });

      return didSucceed;
    },
    [setCharacterData, currencies, systemConfig],
  );

  const handleSellItem = useCallback(
    (itemId, sellQty = 1, percentage = 0.5) => {
      setCharacterData((prev) => {
        const list = prev.inventory || [];
        const idx = list.findIndex((item, i) => (item.id ?? item.name ?? i) === itemId);
        if (idx === -1) return prev;

        const target = list[idx];
        const currentQty = target.quantity ?? 1;
        const actualSellQty = Math.min(currentQty, Math.max(1, parseInt(sellQty, 10) || 1));
        const unitBase = parseCostToBase(target.value || target.cost, currencies);
        const payoutBase = Math.round(unitBase * actualSellQty * percentage);

        let nextWealth = prev.wealth;
        if (payoutBase > 0 && currencies.length > 0) {
          const baseCurrency =
            currencies.find((c) => c.isBase) || currencies[currencies.length - 1];
          const earnedCoins = adjustCharacterWealth(
            prev.wealth,
            { [baseCurrency.id]: payoutBase },
            'earn',
            currencies,
          );
          nextWealth = simplifyWealth(earnedCoins, currencies);
        }

        const remainingQty = currentQty - actualSellQty;
        const nextInventory =
          remainingQty > 0
            ? list.map((item, i) => (i === idx ? { ...item, quantity: remainingQty } : item))
            : list.filter((_, i) => i !== idx);

        return {
          ...prev,
          wealth: nextWealth,
          inventory: nextInventory,
        };
      });
    },
    [setCharacterData, currencies],
  );

  const handleUpdateItem = useCallback(
    (itemId, updatedFields) => {
      setCharacterData((prev) => ({
        ...prev,
        inventory: (prev.inventory || []).map((item, idx) => {
          const currentId = item.id ?? item.name ?? idx;
          if (currentId !== itemId) return item;
          const maxUses = Math.max(
            0,
            Math.floor(
              Number(updatedFields.maxUses ?? updatedFields.uses?.max ?? item.uses?.max) || 0,
            ),
          );
          const nextCurrentUses =
            maxUses > 0
              ? Math.min(
                  maxUses,
                  Number(updatedFields.uses?.current ?? item.uses?.current ?? maxUses),
                )
              : 0;
          return {
            ...item,
            ...updatedFields,
            id: item.id, // Preserve original id
            ...(maxUses > 0
              ? {
                  uses: {
                    ...(item.uses || {}),
                    ...(updatedFields.uses || {}),
                    current: nextCurrentUses,
                    max: maxUses,
                  },
                }
              : { uses: undefined }),
          };
        }),
      }));
    },
    [setCharacterData],
  );

  const handleRemoveItem = useCallback(
    (itemId) => {
      setCharacterData((prev) => {
        const inv = prev.inventory || [];
        const nextInventory = inv.filter((item, idx) => (item.id ?? item.name ?? idx) !== itemId);
        if (nextInventory.length === inv.length) return prev;

        const nextState = {
          ...prev,
          inventory: nextInventory,
        };

        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [setCharacterData, syncMaxHpResource],
  );

  // --- VAULT / BANK TRANSFERS (GEAR & WEALTH) ---
  const handleDepositItem = useCallback(
    (itemId, qty = null) => {
      setCharacterData((prev) => {
        const inv = prev.inventory || [];
        const bank = prev.bank || [];
        const idx = inv.findIndex((item, i) => (item.id ?? item.name ?? i) === itemId);
        if (idx === -1) return prev;

        const target = inv[idx];
        const currentQty = Math.max(1, Number(target.quantity) || 1);
        const moveQty =
          qty === null ? currentQty : Math.min(currentQty, Math.max(1, Number(qty) || 1));
        const remainingQty = currentQty - moveQty;

        const nextInventory =
          remainingQty > 0
            ? inv.map((item, i) => (i === idx ? { ...item, quantity: remainingQty } : item))
            : inv.filter((_, i) => i !== idx);

        const existingBankIdx = bank.findIndex(
          (b) => b.name?.toLowerCase() === target.name?.toLowerCase(),
        );
        let nextBank;
        if (existingBankIdx > -1) {
          nextBank = [...bank];
          nextBank[existingBankIdx] = {
            ...nextBank[existingBankIdx],
            quantity: (Number(nextBank[existingBankIdx].quantity) || 1) + moveQty,
          };
        } else {
          nextBank = [
            ...bank,
            {
              ...target,
              id: `bank_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              quantity: moveQty,
              equipped: false,
            },
          ];
        }

        return {
          ...prev,
          inventory: nextInventory,
          bank: nextBank,
        };
      });
    },
    [setCharacterData],
  );

  const handleWithdrawItem = useCallback(
    (vaultItemId, qty = null) => {
      setCharacterData((prev) => {
        const inv = prev.inventory || [];
        const bank = prev.bank || [];
        const idx = bank.findIndex((item, i) => (item.id ?? item.name ?? i) === vaultItemId);
        if (idx === -1) return prev;

        const target = bank[idx];
        const currentQty = Math.max(1, Number(target.quantity) || 1);
        const moveQty =
          qty === null ? currentQty : Math.min(currentQty, Math.max(1, Number(qty) || 1));
        const remainingQty = currentQty - moveQty;

        const nextBank =
          remainingQty > 0
            ? bank.map((item, i) => (i === idx ? { ...item, quantity: remainingQty } : item))
            : bank.filter((_, i) => i !== idx);

        const existingInvIdx = inv.findIndex(
          (item) => item.name?.toLowerCase() === target.name?.toLowerCase(),
        );
        let nextInventory;
        if (existingInvIdx > -1) {
          nextInventory = [...inv];
          nextInventory[existingInvIdx] = {
            ...nextInventory[existingInvIdx],
            quantity: (Number(nextInventory[existingInvIdx].quantity) || 1) + moveQty,
          };
        } else {
          nextInventory = [
            ...inv,
            {
              ...target,
              id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              quantity: moveQty,
              equipped: false,
            },
          ];
        }

        return {
          ...prev,
          inventory: nextInventory,
          bank: nextBank,
        };
      });
    },
    [setCharacterData],
  );

  const handleDepositWealth = useCallback(
    (currencyId, amount = null) => {
      setCharacterData((prev) => {
        const held = Math.max(0, Number(prev.wealth?.[currencyId]) || 0);
        if (held <= 0) return prev;
        const moveAmt =
          amount === null ? held : Math.min(held, Math.max(1, Math.floor(Number(amount) || 0)));
        if (moveAmt <= 0) return prev;

        return {
          ...prev,
          wealth: {
            ...(prev.wealth || {}),
            [currencyId]: held - moveAmt,
          },
          bankWealth: {
            ...(prev.bankWealth || {}),
            [currencyId]: (Number(prev.bankWealth?.[currencyId]) || 0) + moveAmt,
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleWithdrawWealth = useCallback(
    (currencyId, amount = null) => {
      setCharacterData((prev) => {
        const stored = Math.max(0, Number(prev.bankWealth?.[currencyId]) || 0);
        if (stored <= 0) return prev;
        const moveAmt =
          amount === null ? stored : Math.min(stored, Math.max(1, Math.floor(Number(amount) || 0)));
        if (moveAmt <= 0) return prev;

        return {
          ...prev,
          bankWealth: {
            ...(prev.bankWealth || {}),
            [currencyId]: stored - moveAmt,
          },
          wealth: {
            ...(prev.wealth || {}),
            [currencyId]: (Number(prev.wealth?.[currencyId]) || 0) + moveAmt,
          },
        };
      });
    },
    [setCharacterData],
  );

  // --- WEALTH ---
  const handleSetCurrency = useCallback(
    (currencyId, newValue) => {
      setCharacterData((prev) => ({
        ...prev,
        wealth: {
          ...(prev.wealth || {}),
          [currencyId]: Math.max(0, Number(newValue) || 0),
        },
      }));
    },
    [setCharacterData],
  );

  const handleAdjustCurrency = useCallback(
    (currencyId, delta) => {
      setCharacterData((prev) => {
        const currentVal = Number(prev.wealth?.[currencyId]) || 0;
        return {
          ...prev,
          wealth: {
            ...(prev.wealth || {}),
            [currencyId]: Math.max(0, currentVal + delta),
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleWealthBatchAdjust = useCallback(
    (adjustments, operation = 'earn') => {
      let didSucceed = true;
      setCharacterData((prev) => {
        const nextWealth = adjustCharacterWealth(prev.wealth, adjustments, operation, currencies);
        if (!nextWealth) {
          didSucceed = false;
          return prev;
        }
        return {
          ...prev,
          wealth: nextWealth,
        };
      });
      return didSucceed;
    },
    [setCharacterData, currencies],
  );

  const handleSimplifyWealth = useCallback(() => {
    setCharacterData((prev) => ({
      ...prev,
      wealth: simplifyWealth(prev.wealth, currencies),
    }));
  }, [setCharacterData, currencies]);
  // --- SESSION LOOT TRACKER ---
  const handleSetLootCurrency = useCallback(
    (currencyId, newValue) => {
      setCharacterData((prev) => ({
        ...prev,
        sessionLoot: {
          ...(prev.sessionLoot || {}),
          wealth: {
            ...(prev.sessionLoot?.wealth || {}),
            [currencyId]: Math.max(0, Number(newValue) || 0),
          },
        },
      }));
    },
    [setCharacterData],
  );

  const handleAdjustLootCurrency = useCallback(
    (currencyId, delta) => {
      setCharacterData((prev) => {
        const currentVal = Number(prev.sessionLoot?.wealth?.[currencyId]) || 0;
        return {
          ...prev,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            wealth: {
              ...(prev.sessionLoot?.wealth || {}),
              [currencyId]: Math.max(0, currentVal + delta),
            },
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleBulkAdjustLoot = useCallback(
    (adjustments, operation = 'earn') => {
      let didSucceed = true;
      setCharacterData((prev) => {
        const nextWealth = adjustCharacterWealth(
          prev.sessionLoot?.wealth || {},
          adjustments,
          operation,
          currencies,
        );
        if (!nextWealth) {
          didSucceed = false;
          return prev;
        }
        return {
          ...prev,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            wealth: nextWealth,
          },
        };
      });
      return didSucceed;
    },
    [setCharacterData, currencies],
  );

  const handleSimplifyLoot = useCallback(() => {
    setCharacterData((prev) => ({
      ...prev,
      sessionLoot: {
        ...(prev.sessionLoot || {}),
        wealth: simplifyWealth(prev.sessionLoot?.wealth || {}, currencies),
      },
    }));
  }, [setCharacterData, currencies]);

  const handleAddSessionLootItem = useCallback(
    (itemData, qty = 1) => {
      const count = Math.max(1, parseInt(qty, 10) || 1);
      setCharacterData((prev) => {
        const list = prev.sessionLoot?.inventory || [];
        const existingIdx = list.findIndex(
          (i) => i.name?.toLowerCase() === itemData.name?.toLowerCase(),
        );

        let nextList;
        if (existingIdx > -1) {
          nextList = [...list];
          nextList[existingIdx] = {
            ...nextList[existingIdx],
            quantity: (Number(nextList[existingIdx].quantity) || 1) + count,
          };
        } else {
          nextList = [...list, buildInventoryItemRecord(itemData, count)];
        }

        return {
          ...prev,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            inventory: nextList,
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleSessionLootQtyChange = useCallback(
    (itemId, nextQuantity) => {
      setCharacterData((prev) => {
        const list = prev.sessionLoot?.inventory || [];
        const cleanQty = Math.max(0, Number(nextQuantity) || 0);
        const nextList =
          cleanQty > 0
            ? list.map((item, idx) =>
                (item.id ?? item.name ?? idx) === itemId ? { ...item, quantity: cleanQty } : item,
              )
            : list.filter((item, idx) => (item.id ?? item.name ?? idx) !== itemId);

        return {
          ...prev,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            inventory: nextList,
          },
        };
      });
    },
    [setCharacterData],
  );

  // "Give" removes qty from the session loot list (handed to another party member)
  const handleGiveSessionLootItem = useCallback(
    (itemId, qty = null) => {
      setCharacterData((prev) => {
        const list = prev.sessionLoot?.inventory || [];
        const idx = list.findIndex((item, i) => (item.id ?? item.name ?? i) === itemId);
        if (idx === -1) return prev;

        const target = list[idx];
        const currentQty = Math.max(1, Number(target.quantity) || 1);
        const moveQty =
          qty === null ? currentQty : Math.min(currentQty, Math.max(1, Number(qty) || 1));
        const remaining = currentQty - moveQty;

        const nextList =
          remaining > 0
            ? list.map((item, i) => (i === idx ? { ...item, quantity: remaining } : item))
            : list.filter((_, i) => i !== idx);

        return {
          ...prev,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            inventory: nextList,
          },
        };
      });
    },
    [setCharacterData],
  );

  // "Take" moves qty from session loot into either 'inventory' (Backpack) or 'bank' (Vault)
  const handleTakeSessionLootItem = useCallback(
    (itemId, destination = 'inventory', qty = null) => {
      setCharacterData((prev) => {
        const lootList = prev.sessionLoot?.inventory || [];
        const idx = lootList.findIndex((item, i) => (item.id ?? item.name ?? i) === itemId);
        if (idx === -1) return prev;

        const target = lootList[idx];
        const currentQty = Math.max(1, Number(target.quantity) || 1);
        const moveQty =
          qty === null ? currentQty : Math.min(currentQty, Math.max(1, Number(qty) || 1));
        const remaining = currentQty - moveQty;

        const nextLootList =
          remaining > 0
            ? lootList.map((item, i) => (i === idx ? { ...item, quantity: remaining } : item))
            : lootList.filter((_, i) => i !== idx);

        const targetKey = destination === 'bank' ? 'bank' : 'inventory';
        const destList = prev[targetKey] || [];
        const existingDestIdx = destList.findIndex(
          (i) => i.name?.toLowerCase() === target.name?.toLowerCase(),
        );

        let nextDestList;
        if (existingDestIdx > -1) {
          nextDestList = [...destList];
          nextDestList[existingDestIdx] = {
            ...nextDestList[existingDestIdx],
            quantity: (Number(nextDestList[existingDestIdx].quantity) || 1) + moveQty,
          };
        } else {
          nextDestList = [
            ...destList,
            {
              ...target,
              id: `${targetKey}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              quantity: moveQty,
              equipped: false,
            },
          ];
        }

        return {
          ...prev,
          [targetKey]: nextDestList,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            inventory: nextLootList,
          },
        };
      });
    },
    [setCharacterData],
  );

  // Claims (or marks given) one split wealth share from the session loot pool
  const handleClaimLootWealthShare = useCallback(
    (shareCoinMap, destination = 'pouch') => {
      setCharacterData((prev) => {
        if (!currencies.length) return prev;

        const baseCurrency = currencies.find((c) => c.isBase) || currencies[currencies.length - 1];
        const shareBase = Object.entries(shareCoinMap || {}).reduce((sum, [cid, count]) => {
          const mult = Number(currencies.find((c) => c.id === cid)?.exchange) || 1;
          return sum + (Number(count) || 0) * mult;
        }, 0);

        if (shareBase <= 0) return prev;

        const deductedLoot = adjustCharacterWealth(
          prev.sessionLoot?.wealth || {},
          { [baseCurrency.id]: shareBase },
          'lose',
          currencies,
        );
        if (!deductedLoot) return prev;

        let nextPersonalWealth = prev.wealth;
        let nextBankWealth = prev.bankWealth;

        if (destination === 'pouch') {
          nextPersonalWealth = adjustCharacterWealth(
            prev.wealth || {},
            shareCoinMap,
            'earn',
            currencies,
          );
        } else if (destination === 'vault') {
          nextBankWealth = adjustCharacterWealth(
            prev.bankWealth || {},
            shareCoinMap,
            'earn',
            currencies,
          );
        }
        // destination === 'give' simply deducts from sessionLoot without adding to self

        return {
          ...prev,
          wealth: nextPersonalWealth,
          bankWealth: nextBankWealth,
          sessionLoot: {
            ...(prev.sessionLoot || {}),
            wealth: deductedLoot,
          },
        };
      });
    },
    [setCharacterData, currencies],
  );
  const handleResetSessionLoot = useCallback(() => {
    setCharacterData((prev) => {
      const zeroedWealth = {};
      currencies.forEach((curr) => {
        zeroedWealth[curr.id] = 0;
      });

      return {
        ...prev,
        sessionLoot: {
          wealth: zeroedWealth,
          inventory: [],
        },
      };
    });
  }, [setCharacterData, currencies]);

  // --- ABILITIES ---
  const handleAddAbility = useCallback(
    (abilityData) => {
      setCharacterData((prev) => {
        const list = prev.abilities || [];
        const maxUses = Math.max(
          0,
          Math.floor(Number(abilityData.maxUses ?? abilityData.uses?.max) || 0),
        );
        const currentLvl = Math.max(0, Number(prev.descriptors?.level ?? 1));
        const shouldTrack =
          abilityData.trackInAdvancement !== false &&
          abilityData.grantedAtLevel !== '' &&
          abilityData.grantedAtLevel !== null &&
          abilityData.grantedAtLevel !== undefined;

        const grantedAtLevel = shouldTrack
          ? Number(abilityData.grantedAtLevel ?? currentLvl)
          : null;

        const grantedDate =
          abilityData.grantedDate ||
          (abilityData.logToJournal || shouldTrack ? new Date().toLocaleDateString() : '');

        const mergedStatBonus = { ...(abilityData.statBonus || {}) };
        const remainingEffects = [];

        (abilityData.effects || []).forEach((eff) => {
          if (eff.targetType === 'attribute') {
            const val = Number(eff.value) || 0;
            if (val !== 0) {
              mergedStatBonus[eff.targetId] = (Number(mergedStatBonus[eff.targetId]) || 0) + val;
            }
            if (eff.rollMode) {
              remainingEffects.push({ ...eff, value: 0 });
            }
          } else {
            remainingEffects.push(eff);
          }
        });

        const newAbility = {
          id: `ab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          catalogId: abilityData.id || null,
          name: abilityData.name || 'Unnamed Ability',
          category: abilityData.category || 'Boon',
          source: abilityData.source || '',
          costText: abilityData.costText || (maxUses > 0 ? `${maxUses}/Day` : ''),
          rollFormula: abilityData.rollFormula || '',
          description: abilityData.description || '',
          isActive: abilityData.isActive ?? true,
          isForced: false,
          ...(grantedAtLevel !== null ? { grantedAtLevel } : {}),
          ...(grantedDate ? { grantedDate } : {}),
          ...(Object.keys(mergedStatBonus).length > 0 ? { statBonus: mergedStatBonus } : {}),
          ...(remainingEffects.length > 0 ? { effects: remainingEffects } : {}),
          ...(Array.isArray(abilityData.resistances) && abilityData.resistances.length > 0
            ? { resistances: abilityData.resistances }
            : {}),
          ...(Array.isArray(abilityData.immunities) && abilityData.immunities.length > 0
            ? { immunities: abilityData.immunities }
            : {}),
          ...(abilityData.extraHpDie ? { extraHpDie: abilityData.extraHpDie } : {}),
          ...(maxUses > 0 ? { uses: { current: maxUses, max: maxUses } } : {}),
        };

        const nextState = {
          ...prev,
          abilities: [newAbility, ...list],
        };

        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [setCharacterData, syncMaxHpResource],
  );

  const handleUpdateItemUses = useCallback(
    (itemId, nextCurrent) => {
      setCharacterData((prev) => ({
        ...prev,
        inventory: (prev.inventory || []).map((it, idx) => {
          if ((it.id ?? it.name ?? idx) !== itemId || !it.uses) return it;
          const prevMax = Math.max(1, Number(it.uses.max) || 1);
          const clamped = Math.min(prevMax, Math.max(0, Number(nextCurrent) || 0));
          return {
            ...it,
            uses: {
              ...it.uses,
              current: clamped,
              max: prevMax,
            },
          };
        }),
      }));
    },
    [setCharacterData],
  );

  const handleUpdateAbilityUses = useCallback(
    (abilityId, nextCurrent) => {
      setCharacterData((prev) => {
        const engine = getSystemEngine(systemConfig);
        const hydrated = engine.buildAbilitiesList
          ? engine.buildAbilitiesList(prev, buildEvalContext(prev))
          : prev.abilities || [];
        const targetHydrated = hydrated.find((ab, idx) => (ab.id ?? ab.name ?? idx) === abilityId);

        return {
          ...prev,
          abilities: (prev.abilities || []).map((ab, idx) => {
            if ((ab.id ?? ab.name ?? idx) !== abilityId) return ab;
            const incoming = Math.max(0, Number(nextCurrent) || 0);
            const resolvedMax = Math.max(
              1,
              Number(targetHydrated?.uses?.max) || Number(ab.uses?.max) || 1,
              incoming,
            );
            return {
              ...ab,
              uses: {
                ...(ab.uses || {}),
                current: Math.min(resolvedMax, incoming),
                max: resolvedMax,
              },
            };
          }),
        };
      });
    },
    [setCharacterData, systemConfig, buildEvalContext],
  );

  const handleToggleAbility = useCallback(
    (abilityId) => {
      setCharacterData((prev) => ({
        ...prev,
        abilities: (prev.abilities || []).map((ab, idx) =>
          (ab.id ?? ab.name ?? idx) === abilityId
            ? { ...ab, isActive: !(ab.isActive ?? true) }
            : ab,
        ),
      }));
    },
    [setCharacterData],
  );

  const handleRemoveAbility = useCallback(
    (abilityId) => {
      setCharacterData((prev) => {
        const prevAbilities = prev.abilities || [];
        const targetIndex = prevAbilities.findIndex(
          (ab, idx) => (ab.id ?? ab.name ?? idx) === abilityId,
        );
        if (targetIndex === -1) return prev;

        const targetAbility = prevAbilities[targetIndex];
        const nextAbilities = prevAbilities.filter((_, idx) => idx !== targetIndex);

        // Clean up any bonus HP die roll stored for this ability
        let nextHpRolls = prev.hpRolls;
        const boonRollKey = `boon_${targetAbility.id}`;
        if (prev.hpRolls && Object.prototype.hasOwnProperty.call(prev.hpRolls, boonRollKey)) {
          nextHpRolls = { ...prev.hpRolls };
          delete nextHpRolls[boonRollKey];
        }

        // Clean up any legacy milestone log entry linked to this ability
        const expectedMilestone = `${targetAbility.category || 'Boon'}: ${targetAbility.name}`;
        const nextAdvancement = Array.isArray(prev.advancement)
          ? prev.advancement.filter((entry) => {
              if (
                entry.abilityId &&
                (entry.abilityId === targetAbility.id || entry.abilityId === abilityId)
              ) {
                return false;
              }
              if (
                !entry.abilityId &&
                targetAbility.name &&
                (entry.milestone === expectedMilestone || entry.milestone === targetAbility.name)
              ) {
                return false;
              }
              return true;
            })
          : prev.advancement;

        // Clean up any activeBuffs linked to this ability
        const nextActiveBuffs = Array.isArray(prev.activeBuffs)
          ? prev.activeBuffs.filter(
              (b) => b.abilityId !== targetAbility.id && b.abilityId !== abilityId,
            )
          : prev.activeBuffs;

        const nextState = {
          ...prev,
          abilities: nextAbilities,
          ...(nextHpRolls !== prev.hpRolls ? { hpRolls: nextHpRolls } : {}),
          advancement: nextAdvancement,
          ...(nextActiveBuffs !== prev.activeBuffs ? { activeBuffs: nextActiveBuffs } : {}),
        };

        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [setCharacterData, syncMaxHpResource],
  );

  // --- SPELLS ---
  const handleAddSpell = useCallback(
    (spellData) => {
      setCharacterData((prev) => {
        const list = prev.spells || [];
        const newSpell = {
          id: `sp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          catalogId: spellData.id || null,
          name: spellData.name || 'Unnamed Spell',
          level: Number(spellData.level) || 0, // 0 = Cantrip / Novice
          school: spellData.school || '',
          castingTime: spellData.castingTime || '',
          range: spellData.range || '',
          dc: spellData.dc || '',
          duration: spellData.duration || '',
          costText: spellData.costText || '',
          rollFormula: spellData.rollFormula || '',
          effectFormula: spellData.effectFormula || '',
          effectLabel: spellData.effectLabel || '',
          description: spellData.description || '',
          isPrepared: spellData.isPrepared ?? true,
        };

        return {
          ...prev,
          spells: [newSpell, ...list],
        };
      });
    },
    [setCharacterData],
  );

  const handleToggleSpellPrepared = useCallback(
    (spellId) => {
      setCharacterData((prev) => ({
        ...prev,
        spells: (prev.spells || []).map((sp, idx) =>
          (sp.id ?? sp.name ?? idx) === spellId
            ? { ...sp, isPrepared: !(sp.isPrepared ?? true) }
            : sp,
        ),
      }));
    },
    [setCharacterData],
  );

  const handleRemoveSpell = useCallback(
    (spellId) => {
      setCharacterData((prev) => ({
        ...prev,
        spells: (prev.spells || []).filter((sp, idx) => (sp.id ?? sp.name ?? idx) !== spellId),
      }));
    },
    [setCharacterData],
  );

  // --- CONDITIONS ---
  const handleAddCondition = useCallback(
    (conditionData) => {
      setCharacterData((prev) => {
        const list = normalizeConditionsList(prev.conditions);
        const newEntry = {
          id: `cond_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          catalogId: conditionData.id || null,
          name: conditionData.name || 'Custom Condition',
          type: conditionData.type || 'debuff',
          description: conditionData.description || '',
          isActive: true,
          severity: conditionData.hasSeverity ? Number(conditionData.severity) || 1 : null,
          maxSeverity: conditionData.maxSeverity || null,
          scaleBySeverity: Boolean(conditionData.scaleBySeverity),
          effects: conditionData.effects || [],
          resistances: conditionData.resistances || [],
          immunities: conditionData.immunities || [],
        };

        return {
          ...prev,
          conditions: [newEntry, ...list],
        };
      });
    },
    [setCharacterData],
  );

  const handleToggleCondition = useCallback(
    (conditionId) => {
      setCharacterData((prev) => {
        const list = normalizeConditionsList(prev.conditions);
        return {
          ...prev,
          conditions: list.map((cond, idx) =>
            (cond.id ?? cond.name ?? idx) === conditionId
              ? { ...cond, isActive: !(cond.isActive ?? true) }
              : cond,
          ),
        };
      });
    },
    [setCharacterData],
  );

  const handleAdjustConditionSeverity = useCallback(
    (conditionId, delta) => {
      setCharacterData((prev) => {
        const list = normalizeConditionsList(prev.conditions);
        return {
          ...prev,
          conditions: list.map((cond, idx) => {
            if ((cond.id ?? cond.name ?? idx) !== conditionId) return cond;
            const current = Number(cond.severity) || 1;
            const max = cond.maxSeverity ? Number(cond.maxSeverity) : 99;
            const next = Math.min(max, Math.max(1, current + delta));
            return { ...cond, severity: next };
          }),
        };
      });
    },
    [setCharacterData],
  );

  const handleRemoveCondition = useCallback(
    (conditionId) => {
      setCharacterData((prev) => {
        const list = normalizeConditionsList(prev.conditions);
        return {
          ...prev,
          conditions: list.filter((cond, idx) => (cond.id ?? cond.name ?? idx) !== conditionId),
        };
      });
    },
    [setCharacterData],
  );

  // --- RESISTANCES & IMMUNITIES ---
  const handleAddDefense = useCallback(
    (category, defenseData) => {
      const label = typeof defenseData === 'string' ? defenseData : defenseData?.type;
      if (!label?.trim()) return;

      setCharacterData((prev) => {
        const existing = prev[category] || [];
        const newDefense = {
          id: `def_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: label.trim(),
          source: defenseData?.source?.trim() || 'Granted',
        };
        return {
          ...prev,
          [category]: [...existing, newDefense],
        };
      });
    },
    [setCharacterData],
  );

  const handleRemoveDefense = useCallback(
    (category, defenseId) => {
      setCharacterData((prev) => ({
        ...prev,
        [category]: (prev[category] || []).filter(
          (item, idx) => (item.id ?? item.type ?? idx) !== defenseId,
        ),
      }));
    },
    [setCharacterData],
  );

  // --- ADVANCEMENT & XP ---
  const handleAdjustXp = useCallback(
    (delta) => {
      setCharacterData((prev) => ({
        ...prev,
        descriptors: {
          ...(prev.descriptors || {}),
          xp: Math.max(0, (Number(prev.descriptors?.xp) || 0) + delta),
        },
      }));
    },
    [setCharacterData],
  );

  const handleLevelUp = useCallback(() => {
    const maxLevel = Number.isFinite(Number(systemConfig?.systemMetadata?.maxLevel))
      ? Number(systemConfig.systemMetadata.maxLevel)
      : 99;

    setCharacterData((prev) => {
      const currentLevel = Math.max(0, Number(prev.descriptors?.level ?? 1));
      const nextLevel = Math.min(maxLevel, currentLevel + 1);
      const nextDescriptors = {
        ...(prev.descriptors || {}),
        level: nextLevel,
        xp: 0,
      };

      const { hpRolls: nextHpRolls, nextHpResource } = syncLevelAndHp(
        prev,
        nextDescriptors,
        prev.abilities || [],
      );

      return {
        ...prev,
        descriptors: nextDescriptors,
        ...(nextHpRolls !== undefined ? { hpRolls: nextHpRolls } : {}),
        resources: {
          ...(prev.resources || {}),
          hp: nextHpResource,
        },
      };
    });
  }, [setCharacterData, systemConfig, syncLevelAndHp]);
  const handleAddAdvancementLog = useCallback(
    (entry) => {
      setCharacterData((prev) => {
        const existing = Array.isArray(prev.advancement)
          ? prev.advancement
          : prev.advancement
            ? [prev.advancement]
            : [];

        return {
          ...prev,
          advancement: [
            ...existing,
            {
              id: `adv_${Date.now()}`,
              date: new Date().toLocaleDateString(),
              ...entry,
            },
          ],
        };
      });
    },
    [setCharacterData],
  );

  // --- NOTES ---
  const handleAddNote = useCallback(() => {
    const newId = `note_${Date.now()}`;
    const newEntry = {
      id: newId,
      title: 'New Note',
      content: '',
      isNew: true,
    };

    setCharacterData((prev) => {
      const existing = Array.isArray(prev.notes)
        ? prev.notes
        : Object.entries(prev.notes || {}).map(([k, v]) =>
            typeof v === 'string' ? { id: k, title: k, content: v } : { id: k, ...v },
          );

      return {
        ...prev,
        notes: [newEntry, ...existing],
      };
    });
  }, [setCharacterData]);

  const handleSaveNote = useCallback(
    (noteId, updates) => {
      const patch =
        typeof updates === 'string'
          ? { content: updates, isNew: false }
          : { ...updates, isNew: false };

      setCharacterData((prev) => {
        if (Array.isArray(prev.notes)) {
          return {
            ...prev,
            notes: prev.notes.map((n, idx) =>
              (n.id ?? n.title ?? idx) === noteId ? { ...n, ...patch } : n,
            ),
          };
        }

        const existingObj = prev.notes?.[noteId];
        const baseObj =
          typeof existingObj === 'string'
            ? { id: noteId, title: noteId, content: existingObj }
            : existingObj || { id: noteId };

        return {
          ...prev,
          notes: {
            ...(prev.notes || {}),
            [noteId]: {
              ...baseObj,
              ...patch,
            },
          },
        };
      });
    },
    [setCharacterData],
  );

  const handleDeleteNote = useCallback(
    (noteId) => {
      setCharacterData((prev) => {
        if (Array.isArray(prev.notes)) {
          return {
            ...prev,
            notes: prev.notes.filter((n, idx) => (n.id ?? n.title ?? idx) !== noteId),
          };
        }
        const nextNotes = { ...(prev.notes || {}) };
        delete nextNotes[noteId];
        return { ...prev, notes: nextNotes };
      });
    },
    [setCharacterData],
  );

  // --- ADVANCEMENT ---
  const handleResolveAdvancement = useCallback(
    (action) => {
      const engine = getSystemEngine(systemConfig);
      if (!engine.resolveAdvancementAction) return;

      setCharacterData((prev) => engine.resolveAdvancementAction(prev, action, systemConfig));
    },
    [setCharacterData, systemConfig],
  );

  // --- COMPANIONS & MOUNTS ---
  const handleAddCompanion = useCallback(
    (companionData) => {
      setCharacterData((prev) => {
        const engine = getSystemEngine(systemConfig);
        const list = Array.isArray(prev.companions) ? prev.companions : [];
        const record = engine.createCompanionFromTemplate
          ? engine.createCompanionFromTemplate(companionData, companionData, {
              characterLevel: prev.descriptors?.level ?? 1,
            })
          : {
              id: `comp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              ...companionData,
              hp: {
                current: Number(companionData.hp?.max ?? companionData.hp ?? 1),
                max: Number(companionData.hp?.max ?? companionData.hp ?? 1),
              },
              inventory: [],
            };
        return {
          ...prev,
          companions: [...list, record],
        };
      });
    },
    [setCharacterData, systemConfig],
  );

  const handleUpdateCompanion = useCallback(
    (companionId, patch) => {
      setCharacterData((prev) => ({
        ...prev,
        companions: (prev.companions || []).map((c) => {
          if (c.id !== companionId) return c;
          const nextHp =
            patch.hp && typeof patch.hp === 'object' ? { ...(c.hp || {}), ...patch.hp } : c.hp;
          return {
            ...c,
            ...patch,
            ...(nextHp ? { hp: nextHp } : {}),
          };
        }),
      }));
    },
    [setCharacterData],
  );

  const handleRemoveCompanion = useCallback(
    (companionId) => {
      setCharacterData((prev) => ({
        ...prev,
        companions: (prev.companions || []).filter((c) => c.id !== companionId),
      }));
    },
    [setCharacterData],
  );

  const handleTransferItemToCompanion = useCallback(
    (invItemId, companionId, qty = 1) => {
      setCharacterData((prev) => {
        const inv = prev.inventory || [];
        const itemIdx = inv.findIndex((it, i) => (it.id ?? it.name ?? i) === invItemId);
        if (itemIdx === -1) return prev;

        const target = inv[itemIdx];
        const available = Math.max(1, Number(target.quantity) || 1);
        const moveQty = Math.min(available, Math.max(1, Number(qty) || 1));
        const remaining = available - moveQty;

        const nextInventory =
          remaining > 0
            ? inv.map((it, i) => (i === itemIdx ? { ...it, quantity: remaining } : it))
            : inv.filter((_, i) => i !== itemIdx);

        const nextCompanions = (prev.companions || []).map((comp) => {
          if (comp.id !== companionId) return comp;
          const bag = Array.isArray(comp.inventory) ? comp.inventory : [];
          const existingIdx = bag.findIndex(
            (b) => b.name?.toLowerCase() === target.name?.toLowerCase(),
          );
          const nextBag =
            existingIdx > -1
              ? bag.map((b, i) =>
                  i === existingIdx ? { ...b, quantity: (Number(b.quantity) || 1) + moveQty } : b,
                )
              : [
                  ...bag,
                  {
                    ...target,
                    id: `cbag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    quantity: moveQty,
                    equipped: false,
                  },
                ];
          return { ...comp, inventory: nextBag };
        });

        const nextState = {
          ...prev,
          inventory: nextInventory,
          companions: nextCompanions,
        };
        return {
          ...nextState,
          resources: syncMaxHpResource(prev, nextState),
        };
      });
    },
    [setCharacterData, syncMaxHpResource],
  );

  const handleRetrieveItemFromCompanion = useCallback(
    (companionId, compItemId, qty = 1) => {
      setCharacterData((prev) => {
        let movedItem = null;
        let moveQty = 1;

        const nextCompanions = (prev.companions || []).map((comp) => {
          if (comp.id !== companionId) return comp;
          const bag = Array.isArray(comp.inventory) ? comp.inventory : [];
          const idx = bag.findIndex((b, i) => (b.id ?? b.name ?? i) === compItemId);
          if (idx === -1) return comp;

          const target = bag[idx];
          const available = Math.max(1, Number(target.quantity) || 1);
          moveQty = Math.min(available, Math.max(1, Number(qty) || 1));
          movedItem = target;
          const remaining = available - moveQty;

          const nextBag =
            remaining > 0
              ? bag.map((b, i) => (i === idx ? { ...b, quantity: remaining } : b))
              : bag.filter((_, i) => i !== idx);
          return { ...comp, inventory: nextBag };
        });

        if (!movedItem) return prev;

        const inv = prev.inventory || [];
        const existingIdx = inv.findIndex(
          (it) => it.name?.toLowerCase() === movedItem.name?.toLowerCase(),
        );
        const nextInventory =
          existingIdx > -1
            ? inv.map((it, i) =>
                i === existingIdx ? { ...it, quantity: (Number(it.quantity) || 1) + moveQty } : it,
              )
            : [
                ...inv,
                {
                  ...movedItem,
                  id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  quantity: moveQty,
                  equipped: false,
                },
              ];

        return {
          ...prev,
          inventory: nextInventory,
          companions: nextCompanions,
        };
      });
    },
    [setCharacterData],
  );

  // --- CALLBACKS ---
  const widgetCallbacks = useMemo(
    () => ({
      onUpdateHeader: handleUpdateHeader,
      onAddAttributeEffect: handleAddAttributeEffect,
      onRemoveAttributeEffect: handleRemoveAttributeEffect,
      onResetAttributeEffects: handleResetAttributeEffects,
      onSkillToggle: handleSkillToggle,
      onQuantityChange: handleQuantityChange,
      onEquipToggle: handleEquipToggle,
      onAdjustWeaponAmmo: handleAdjustWeaponAmmo,
      onLootItem: handleLootItem,
      onUpdateItem: handleUpdateItem,
      onBuyItem: handleBuyItem,
      onSellItem: handleSellItem,
      onRemoveItem: handleRemoveItem,
      onDepositItem: handleDepositItem,
      onWithdrawItem: handleWithdrawItem,
      onDepositWealth: handleDepositWealth,
      onWithdrawWealth: handleWithdrawWealth,
      onSetCurrency: handleSetCurrency,
      onAdjustCurrency: handleAdjustCurrency,
      onBulkAdjust: handleWealthBatchAdjust,
      onSimplify: handleSimplifyWealth,
      onWealthChange: handleSetCurrency,
      onWealthBatchAdjust: handleWealthBatchAdjust,
      onSimplifyWealth: handleSimplifyWealth,
      onAddAbility: handleAddAbility,
      onToggleAbility: handleToggleAbility,
      onRemoveAbility: handleRemoveAbility,
      onUpdateAbilityUses: handleUpdateAbilityUses,
      onUpdateItemUses: handleUpdateItemUses,
      onAddSpell: handleAddSpell,
      onToggleSpellPrepared: handleToggleSpellPrepared,
      onRemoveSpell: handleRemoveSpell,
      onAddCondition: handleAddCondition,
      onToggleCondition: handleToggleCondition,
      onAdjustConditionSeverity: handleAdjustConditionSeverity,
      onRemoveCondition: handleRemoveCondition,
      onAddDefense: handleAddDefense,
      onRemoveDefense: handleRemoveDefense,
      onAdjustXp: handleAdjustXp,
      onLevelUp: handleLevelUp,
      onAddAdvancementLog: handleAddAdvancementLog,
      onAddNote: handleAddNote,
      onSaveNote: handleSaveNote,
      onDeleteNote: handleDeleteNote,
      onAddCompanion: handleAddCompanion,
      onUpdateCompanion: handleUpdateCompanion,
      onRemoveCompanion: handleRemoveCompanion,
      onTransferItemToCompanion: handleTransferItemToCompanion,
      onRetrieveItemFromCompanion: handleRetrieveItemFromCompanion,
      onResolveAdvancement: handleResolveAdvancement,
      formatCoinValue: (baseAmount) => formatBaseToCoins(baseAmount, currencies),
      parseCoinValue: (costInput) => parseCostToBase(costInput, currencies),
      onSetLootCurrency: handleSetLootCurrency,
      onAdjustLootCurrency: handleAdjustLootCurrency,
      onBulkAdjustLoot: handleBulkAdjustLoot,
      onSimplifyLoot: handleSimplifyLoot,
      onAddSessionLootItem: handleAddSessionLootItem,
      onSessionLootQtyChange: handleSessionLootQtyChange,
      onGiveSessionLootItem: handleGiveSessionLootItem,
      onTakeSessionLootItem: handleTakeSessionLootItem,
      onClaimLootWealthShare: handleClaimLootWealthShare,
      onResetSessionLoot: handleResetSessionLoot,
    }),
    [
      handleUpdateHeader,
      handleAddAttributeEffect,
      handleRemoveAttributeEffect,
      handleResetAttributeEffects,
      handleSkillToggle,
      handleQuantityChange,
      handleEquipToggle,
      handleAdjustWeaponAmmo,
      handleLootItem,
      handleUpdateItem,
      handleBuyItem,
      handleSellItem,
      handleRemoveItem,
      handleDepositItem,
      handleWithdrawItem,
      handleDepositWealth,
      handleWithdrawWealth,
      handleSetCurrency,
      handleAdjustCurrency,
      handleWealthBatchAdjust,
      handleSimplifyWealth,
      handleAddAbility,
      handleToggleAbility,
      handleRemoveAbility,
      handleUpdateAbilityUses,
      handleUpdateItemUses,
      handleAddSpell,
      handleToggleSpellPrepared,
      handleRemoveSpell,
      handleAddCondition,
      handleToggleCondition,
      handleAdjustConditionSeverity,
      handleRemoveCondition,
      handleAddDefense,
      handleRemoveDefense,
      handleAdjustXp,
      handleLevelUp,
      handleAddAdvancementLog,
      handleAddNote,
      handleSaveNote,
      handleDeleteNote,
      handleAddCompanion,
      handleUpdateCompanion,
      handleRemoveCompanion,
      handleTransferItemToCompanion,
      handleRetrieveItemFromCompanion,
      handleResolveAdvancement,
      handleSetLootCurrency,
      handleAdjustLootCurrency,
      handleBulkAdjustLoot,
      handleSimplifyLoot,
      handleAddSessionLootItem,
      handleSessionLootQtyChange,
      handleGiveSessionLootItem,
      handleTakeSessionLootItem,
      handleClaimLootWealthShare,
      handleResetSessionLoot,
      currencies,
    ],
  );
  return {
    onUpdateHeader: handleUpdateHeader,
    onResourceChange: handleResourceChange,
    onTempChange: handleTempChange,
    onSaveProficiencyToggle: handleSaveProficiencyToggle,
    widgetCallbacks,
  };
};
