/**
 * Normalizes character conditions into an array regardless of whether saved
 * as an array of active instances or a legacy dictionary.
 */
export const normalizeConditionsList = (rawConditions) => {
  if (Array.isArray(rawConditions)) return rawConditions;
  if (!rawConditions || typeof rawConditions !== 'object') return [];

  return Object.entries(rawConditions)
    .filter(([, val]) => val && (val.active || val.isActive))
    .map(([key, val]) => ({
      id: key,
      name: val.name || key.charAt(0).toUpperCase() + key.slice(1),
      isActive: true,
      severity: val.severity ?? null,
      description: val.description || '',
      effects: val.effects || [],
      resistances: val.resistances || [],
      immunities: val.immunities || [],
    }));
};

/**
 * Extracts all active mechanical modifiers from enabled conditions and activeBuffs.
 *
 * @param {Object} characterData - Live character save state.
 * @returns {Array<{ source: string, targetType: string, targetId?: string, value: number }>}
 */
export const collectActiveModifiers = (characterData = {}, options = {}, allowEquip = true) => {
  const modifiers = [];
  const conditions = normalizeConditionsList(characterData.conditions);
  const activeAbilityList = Array.isArray(options.abilities)
    ? options.abilities
    : Array.isArray(characterData?.abilities)
      ? characterData.abilities
      : [];

  // 1. Active Conditions
  conditions.forEach((cond) => {
    if (cond.isActive === false) return;
    const mult = cond.scaleBySeverity && Number(cond.severity) > 0 ? Number(cond.severity) : 1;
    const sourceLabel =
      cond.severity && Number(cond.severity) > 0 ? `${cond.name} (${cond.severity})` : cond.name;

    (cond.effects || []).forEach((eff) => {
      const numericVal = (Number(eff.value) || 0) * mult;
      if (numericVal !== 0 || eff.rollMode) {
        modifiers.push({
          source: sourceLabel,
          targetType: eff.targetType,
          targetId: eff.targetId,
          value: numericVal,
          rollMode: eff.rollMode || null,
        });
      }
    });
  });

  // 2. Active Boons / Abilities with structured effects[]
  activeAbilityList.forEach((ab) => {
    if (ab.isActive === false) return;
    const sourceLabel = ab.source ? `${ab.name} [${ab.source}]` : ab.name || 'Boon';
    (ab.effects || []).forEach((eff) => {
      if (eff.when || eff.formula) return; // Handled dynamically by system engine
      const numericVal = Number(eff.value) || 0;
      if (numericVal !== 0 || eff.rollMode) {
        modifiers.push({
          source: sourceLabel,
          targetType: eff.targetType,
          targetId: eff.targetId,
          value: numericVal,
          rollMode: eff.rollMode || null,
        });
      }
    });
  });

  // 3. Equipped (or Carried when allowEquip is false) Magic Items with structured effects[]
  (characterData.inventory || []).forEach((item) => {
    const isActiveItem = !allowEquip || Boolean(item.equipped);
    if (!isActiveItem) return;
    const sourceLabel = item.name || 'Magic Item';
    (item.effects || []).forEach((eff) => {
      const numericVal = Number(eff.value) || 0;
      if (numericVal !== 0 || eff.rollMode) {
        modifiers.push({
          source: sourceLabel,
          targetType: eff.targetType,
          targetId: eff.targetId,
          value: numericVal,
          rollMode: eff.rollMode || null,
        });
      }
    });
  });

  // 4. Temporary Attribute / Stat Buffs
  (characterData.activeBuffs || []).forEach((buff) => {
    const numericVal = Number(buff.value) || 0;
    if (numericVal !== 0 || buff.rollMode) {
      modifiers.push({
        id: buff.id,
        source: buff.source || 'Active Effect',
        targetType: buff.targetType || 'derivedStat',
        targetId: buff.targetId,
        value: numericVal,
        rollMode: buff.rollMode || null,
        duration: buff.duration || '',
      });
    }
  });

  return modifiers;
};

/**
 * Computes net modifier delta, augmentType ('buff' | 'debuff' | null),
 * formatted augmentValue, and ledger entries for a specific target.
 *
 * @param {Array} allModifiers - Output from collectActiveModifiers.
 * @param {string} targetType - 'attribute' | 'derivedStat' | 'skill' | 'save'.
 * @param {string} targetId - Specific stat/skill ID (e.g., 'str', 'ac', 'stealth').
 */
export const getTargetAugment = (allModifiers = [], targetType, targetId) => {
  const wildcardMap = {
    skill: 'allSkills',
    save: 'allSaves',
    attribute: 'allAttributes',
  };

  const matching = allModifiers.filter(
    (m) =>
      (m.targetType === targetType && m.targetId === targetId) ||
      (wildcardMap[targetType] && m.targetType === wildcardMap[targetType]),
  );

  if (matching.length === 0) {
    return {
      totalDelta: 0,
      augmentValue: null,
      augmentType: null,
      rollMode: null,
      ledgerEntries: [],
      entries: [],
    };
  }

  const hasAdv = matching.some((m) => m.rollMode === 'advantage');
  const hasDis = matching.some((m) => m.rollMode === 'disadvantage');
  const rollMode = hasAdv && !hasDis ? 'advantage' : hasDis && !hasAdv ? 'disadvantage' : null;

  const totalDelta = matching.reduce((sum, m) => sum + (Number(m.value) || 0), 0);
  const ledgerEntries = matching
    .filter((m) => (Number(m.value) || 0) !== 0)
    .map((m) => ({
      source: m.source,
      value: m.value >= 0 ? `+${m.value}` : `${m.value}`,
    }));

  if (totalDelta === 0) {
    return {
      totalDelta: 0,
      augmentValue: null,
      augmentType: null,
      rollMode,
      ledgerEntries,
      entries: matching,
    };
  }

  return {
    totalDelta,
    augmentValue: totalDelta > 0 ? `+${totalDelta}` : `${totalDelta}`,
    augmentType: totalDelta > 0 ? 'buff' : 'debuff',
    rollMode,
    ledgerEntries,
    entries: matching,
  };
};
/**
 * Merges standalone granted resistances/immunities with those granted by active conditions.
 */
export const aggregateDefenses = (characterData = {}, allowEquip = true) => {
  const conditions = normalizeConditionsList(characterData.conditions);
  const activeAbilities = (characterData.abilities || []).filter((ab) => ab.isActive !== false);
  const activeItems = (characterData.inventory || []).filter(
    (item) => !allowEquip || Boolean(item.equipped),
  );

  const buildList = (key) => {
    const map = new Map();
    const addEntry = (typeLabel, sourceLabel) => {
      const clean = String(typeLabel || '').trim();
      if (!clean) return;
      const norm = clean.toLowerCase();
      if (!map.has(norm)) {
        map.set(norm, { id: `${key}_${norm}`, type: clean, sources: [] });
      }
      if (sourceLabel && !map.get(norm).sources.includes(sourceLabel)) {
        map.get(norm).sources.push(sourceLabel);
      }
    };

    (characterData[key] || []).forEach((d) =>
      addEntry(typeof d === 'string' ? d : d.type, d.source || 'Granted'),
    );
    conditions.forEach((c) => {
      if (c.isActive !== false) {
        (c[key] || []).forEach((t) => addEntry(t, c.name));
      }
    });
    activeAbilities.forEach((ab) => {
      (ab[key] || []).forEach((t) => addEntry(t, ab.name));
    });
    activeItems.forEach((it) => {
      (it[key] || []).forEach((t) => addEntry(t, it.name));
    });

    return Array.from(map.values()).map((entry) => ({
      ...entry,
      source: entry.sources.join(', '),
    }));
  };

  return {
    resistances: buildList('resistances'),
    immunities: buildList('immunities'),
  };
};
