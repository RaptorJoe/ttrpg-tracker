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
export const collectActiveModifiers = (characterData = {}) => {
  const modifiers = [];
  const conditions = normalizeConditionsList(characterData.conditions);

  conditions.forEach((cond) => {
    if (cond.isActive === false) return;
    const mult = cond.scaleBySeverity && Number(cond.severity) > 0 ? Number(cond.severity) : 1;
    const sourceLabel =
      cond.severity && Number(cond.severity) > 0 ? `${cond.name} (${cond.severity})` : cond.name;

    (cond.effects || []).forEach((eff) => {
      const numericVal = (Number(eff.value) || 0) * mult;
      if (numericVal !== 0) {
        modifiers.push({
          source: sourceLabel,
          targetType: eff.targetType,
          targetId: eff.targetId,
          value: numericVal,
        });
      }
    });
  });

  (characterData.activeBuffs || []).forEach((buff) => {
    const numericVal = Number(buff.value) || 0;
    if (numericVal !== 0) {
      modifiers.push({
        source: buff.source || 'Active Effect',
        targetType: buff.targetType || 'derivedStat',
        targetId: buff.targetId,
        value: numericVal,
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
    return { totalDelta: 0, augmentValue: null, augmentType: null, ledgerEntries: [] };
  }

  const totalDelta = matching.reduce((sum, m) => sum + m.value, 0);
  const ledgerEntries = matching.map((m) => ({
    source: m.source,
    value: m.value >= 0 ? `+${m.value}` : `${m.value}`,
  }));

  if (totalDelta === 0) {
    return { totalDelta: 0, augmentValue: null, augmentType: null, ledgerEntries };
  }

  return {
    totalDelta,
    augmentValue: totalDelta > 0 ? `+${totalDelta}` : `${totalDelta}`,
    augmentType: totalDelta > 0 ? 'buff' : 'debuff',
    ledgerEntries,
  };
};

/**
 * Merges standalone granted resistances/immunities with those granted by active conditions.
 */
export const aggregateDefenses = (characterData = {}) => {
  const conditions = normalizeConditionsList(characterData.conditions);

  const buildList = (standaloneKey, conditionKey) => {
    const map = new Map();

    // 1. Standalone character resistances/immunities (e.g., Ancestry, Gear, Feature)
    (characterData[standaloneKey] || []).forEach((entry, idx) => {
      const label = typeof entry === 'string' ? entry : entry.type;
      if (!label) return;
      const key = label.trim().toLowerCase();
      map.set(key, {
        id: entry.id || `${standaloneKey}_${idx}`,
        type: label.trim(),
        source: entry.source || 'Granted',
        fromCondition: false,
      });
    });

    // 2. Active condition-derived resistances/immunities
    conditions.forEach((cond) => {
      if (cond.isActive === false) return;
      (cond[conditionKey] || []).forEach((label) => {
        if (!label) return;
        const key = label.trim().toLowerCase();
        if (map.has(key)) {
          const existing = map.get(key);
          existing.source = `${existing.source}, ${cond.name}`;
        } else {
          map.set(key, {
            id: `cond_def_${cond.id}_${key}`,
            type: label.trim(),
            source: cond.name,
            fromCondition: true,
          });
        }
      });
    });

    return [...map.values()];
  };

  return {
    resistances: buildList('resistances', 'resistances'),
    immunities: buildList('immunities', 'immunities'),
  };
};
