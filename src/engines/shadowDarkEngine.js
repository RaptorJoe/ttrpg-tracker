import { rollDie, rollDice } from '../utils/diceRoller';
import { pickWeightedOption } from '../utils/descriptorUtils';
import {
  normalizeWealthMap,
  calculateTotalBaseValue,
  simplifyBaseToCoins,
  parseCostToBase,
  formatBaseToCoins,
  adjustCharacterWealth,
} from '../utils/currencyUtils';
import {
  shadowdarkTreasureTables,
  shadowdarkGemstones,
  shadowdarkUniqueFeatures,
  shadowdarkLuxuryItems,
  shadowdarkMagicItemTables,
  shadowdarkMagicItems,
} from '../systems/shadowdarkTreasureData';
import {
  generateRandomMagicItem,
  generateRandomTreasure,
  generateRandomLuxuryOrGem,
} from '../utils/treasureGenerator';

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const parseHitDieSides = (hitDieStr = '1d6') => {
  const match = String(hitDieStr).match(/d(\d+)/i);
  return match ? Number(match[1]) : 6;
};

const buildSyllableName = (syllableTable) => {
  if (!syllableTable) return 'Torin';
  const pre = (pickRandom(syllableTable.prefixes) || '').replace(/-$/, '');
  const mid1 = pickRandom(syllableTable.syllable2) || '';
  const useMid2 = Math.random() < 0.5;
  const mid2 = useMid2 ? pickRandom(syllableTable.syllable3) || '' : '';
  const suf = (pickRandom(syllableTable.suffixes) || '').replace(/^-/, '');
  const raw = `${pre}${mid1}${mid2}${suf}`;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
};

/**
 * Generates a random First + Last Name (or Epithet) from Shadowdark's name tables.
 */
export const generateRandomName = (systemConfig, descriptors = {}) => {
  const namesRef = systemConfig?.referenceData?.names;
  if (!namesRef) return 'Unnamed Adventurer';

  const ancestryInput = (descriptors?.ancestry || '').trim().toLowerCase();
  const ancestryKey = Object.keys(namesRef.byAncestry || {}).find(
    (k) => k.toLowerCase() === ancestryInput,
  );

  const ancestryPool = ancestryKey ? namesRef.byAncestry[ancestryKey] : null;
  const firstName =
    Array.isArray(ancestryPool) && ancestryPool.length > 0
      ? pickRandom(ancestryPool)
      : buildSyllableName(namesRef.bySyllable);

  const identifiers = namesRef.bySyllable?.identifiers || [];
  const useIdentifier = identifiers.length > 0 && Math.random() < 0.5;
  const lastName = useIdentifier ? pickRandom(identifiers) : buildSyllableName(namesRef.bySyllable);

  return `${firstName} ${lastName}`.trim();
};

const withTreasureReferenceData = (systemConfig = {}) => ({
  ...systemConfig,
  referenceData: {
    ...(systemConfig.referenceData || {}),
    treasureTables: systemConfig?.referenceData?.treasureTables || shadowdarkTreasureTables,
    gemstones: systemConfig?.referenceData?.gemstones || shadowdarkGemstones,
    uniqueFeatures: systemConfig?.referenceData?.uniqueFeatures || shadowdarkUniqueFeatures,
    luxuryItems: systemConfig?.referenceData?.luxuryItems || shadowdarkLuxuryItems,
    magicItemTables: systemConfig?.referenceData?.magicItemTables || shadowdarkMagicItemTables,
    magicItems: systemConfig?.referenceData?.magicItems || shadowdarkMagicItems,
  },
});

export const enrichSystemConfig = withTreasureReferenceData;

export const rollRandomTreasure = (systemConfig, tableKey = '0-3') =>
  generateRandomTreasure(withTreasureReferenceData(systemConfig), tableKey);

export const rollRandomMagicItem = (systemConfig, options = {}) =>
  generateRandomMagicItem(withTreasureReferenceData(systemConfig), options);

export const rollRandomLuxuryOrGem = (systemConfig, kind = 'luxury') =>
  generateRandomLuxuryOrGem(withTreasureReferenceData(systemConfig), kind);

// Warlock Advancement BS
const getSelectedPatron = (rawData, ref = {}) => {
  const patronAbility = (rawData?.abilities || []).find(
    (ab) => (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'feat_warlock_patron',
  );
  if (!patronAbility?.subChoice) return null;
  return (ref.patrons || []).find((p) => p.id === patronAbility.subChoice) || null;
};

const getSubTableGrantFromEntry = (entry) => {
  const grant = entry?.subTableGrant;
  if (!grant || !grant.table) return null;
  return {
    subTable: grant.table,
    count: Math.max(1, Number(grant.count) || 1),
    anyPatron: Boolean(grant.anyPatron),
    patronId: grant.patronId || null,
    badge: grant.badge || 'Sub-Table',
  };
};

const getSubTableEntries = (subTableType, rawData, ref = {}, options = {}) => {
  if (subTableType === 'corruption') return ref.corruptionTable || [];
  if (subTableType === 'blackLotus') return ref.blackLotusTable || [];
  if (subTableType === 'patronBoon') {
    if (options.patronId) {
      const explicitPatron = (ref.patrons || []).find((p) => p.id === options.patronId);
      return explicitPatron?.boonTable || [];
    }
    if (options.anyPatron) {
      return (ref.patrons || []).flatMap((p) =>
        (p.boonTable || []).map((b) => ({
          ...b,
          name: `${b.name} (${p.name})`,
        })),
      );
    }
    const patron = getSelectedPatron(rawData, ref);
    return patron?.boonTable || [];
  }
  return [];
};

const rollSubTableEntry = (entries = [], existingAbilities = [], excludeAbilityId = null) => {
  if (!Array.isArray(entries) || entries.length === 0) return null;

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const totalWeight = entries.reduce((sum, e) => sum + (Number(e.weighting) || 1), 0);
    let cursor = Math.random() * totalWeight;
    let picked = entries[entries.length - 1];

    for (const entry of entries) {
      cursor -= Number(entry.weighting) || 1;
      if (cursor <= 0) {
        picked = entry;
        break;
      }
    }

    const isDup =
      Boolean(picked?.rerollIfDuplicate) &&
      hasDuplicateAbility(
        existingAbilities,
        picked.id,
        picked.name,
        excludeAbilityId,
        picked?.maxCopies ?? 1,
      );

    if (!isDup || attempt === 24) {
      return picked;
    }
  }

  return entries[entries.length - 1];
};

export const onDescriptorChange = (changedFieldId, _newValue, nextDescriptors, systemConfig) => {
  if (changedFieldId === 'ancestry' || changedFieldId === 'race') {
    return {
      ...nextDescriptors,
      trinket: rollRandomTrinket(systemConfig, nextDescriptors?.ancestry),
    };
  }
  return nextDescriptors;
};

const getAvailableEntries = (items = [], allowedNames) => {
  const list = Array.isArray(items) ? items : [];
  if (allowedNames === null || allowedNames === undefined) {
    return list;
  }
  if (!Array.isArray(allowedNames) || allowedNames.length === 0) {
    return list;
  }
  const allowedSet = new Set(
    allowedNames
      .map((n) =>
        String(n || '')
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean),
  );
  const filtered = list.filter((item) =>
    allowedSet.has(
      String(item?.name || '')
        .trim()
        .toLowerCase(),
    ),
  );
  return filtered.length > 0 ? filtered : list;
};

const pickWeightedEntry = (entries = []) => {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) return null;
  const pickedName = pickWeightedOption(list);
  if (!pickedName) return list[0];
  return (
    list.find(
      (item) =>
        String(item?.name || item?.text || item?.label || item)
          .trim()
          .toLowerCase() === pickedName.trim().toLowerCase(),
    ) || list[0]
  );
};

export const rollRandomTrinket = (systemConfig, ancestryName = '') => {
  const trinketsRef = systemConfig?.referenceData?.trinkets;
  if (!trinketsRef) return '';

  if (Array.isArray(trinketsRef)) {
    return pickWeightedOption(trinketsRef);
  }

  const normalized = String(ancestryName || '')
    .trim()
    .toLowerCase();
  const matchedKey = normalized
    ? Object.keys(trinketsRef).find((k) => k.toLowerCase() === normalized)
    : null;
  const pool = matchedKey ? trinketsRef[matchedKey] : Object.values(trinketsRef).flat();

  return pickWeightedOption(pool);
};

const findClassDef = (ref = {}, className = '') => {
  const normalized = String(className || '')
    .trim()
    .toLowerCase();
  if (!normalized) return null;
  return (
    (ref.classes || []).find(
      (c) =>
        String(c?.name || '')
          .trim()
          .toLowerCase() === normalized,
    ) || null
  );
};

/**
 * Looks up the Shadowdark modifier (-4 to +4) from a 3–18+ stat score.
 */
export const calcModifier = (score, systemConfig) => {
  const numericScore = Number(score) || 10;
  const table = systemConfig?.referenceData?.statModifiers;

  const bracket = table.find((row) => numericScore >= row.min && numericScore <= row.max);

  if (bracket) return bracket.mod;
  return numericScore <= 3 ? -4 : 4;
};

/**
 * Rolls 3d6 in order for all attributes.
 * Per Shadowdark rules, if no rolled stat is 14 or higher, the entire array
 * is rerolled until at least one stat is 14+.
 */
export const rollAbilityScores = (systemConfig) => {
  const attributes = systemConfig?.attributes || [];

  const rollOnce = () => {
    const stats = {};
    attributes.forEach((attr) => {
      stats[attr.id] = rollDice(3, 6).total;
    });
    return stats;
  };

  let stats = rollOnce();
  let attempts = 1;

  while (
    attributes.length > 0 &&
    !Object.values(stats).some((val) => val >= 14) &&
    attempts < 100
  ) {
    stats = rollOnce();
    attempts += 1;
  }

  return stats;
};

/**
 * Rolls a single level's Hit Die (used for Levels 2+), applying Dwarf "Stout"
 * advantage if the character's ancestry grants hpRollAdvantage.
 */
export const rollLevelHitDie = (classDef, ancestryDef) => {
  const sides = parseHitDieSides(classDef?.hitDie || '1d6');
  const hasAdvantage = Boolean(ancestryDef?.hpRollAdvantage);

  const roll1 = rollDie(sides);
  const roll2 = hasAdvantage ? rollDie(sides) : null;
  const total = hasAdvantage ? Math.max(roll1, roll2) : roll1;

  return {
    sides,
    rolls: hasAdvantage ? [roll1, roll2] : [roll1],
    advantage: hasAdvantage,
    total,
  };
};

const rollBonusHpDie = (dieSpec, classDef, ancestryDef) => {
  const sides =
    dieSpec === 'class'
      ? parseHitDieSides(classDef?.hitDie || '1d6')
      : parseHitDieSides(dieSpec || '1d6');
  const hasAdvantage = Boolean(ancestryDef?.hpRollAdvantage);
  const roll1 = rollDie(sides);
  const roll2 = hasAdvantage ? rollDie(sides) : null;
  const total = hasAdvantage ? Math.max(roll1, roll2) : roll1;

  return {
    sides,
    rolls: hasAdvantage ? [roll1, roll2] : [roll1],
    advantage: hasAdvantage,
    total,
  };
};

/**
 * Calculates Shadowdark Max HP and its full line-by-line Calculation Ledger:
 * - Level 0: CON modifier (minimum 1)
 * - Level 1: Max of Class Hit Die + CON modifier (minimum 1) + Ancestry flat bonus (e.g., Dwarf Stout +2)
 * - Level 2+: Adds each subsequent level's rolled Hit Die (rolled with advantage for Dwarf Stout)
 */
export const calcHitPoints = (rawData, context) => {
  const { mods, systemConfig } = context;
  const ref = systemConfig?.referenceData || {};
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();

  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

  let conMod = mods?.con;
  if (typeof conMod !== 'number') {
    const baseCon = Number(rawData?.baseStats?.con ?? rawData?.baseAttributes?.con ?? 10);
    const abilityConBonus = (rawData?.abilities || [])
      .filter((ab) => ab.isActive !== false)
      .reduce((sum, ab) => sum + (Number(ab.statBonus?.con) || 0), 0);
    const effectiveCon =
      rawData?.overrides?.con !== undefined && rawData?.overrides?.con !== null
        ? Number(rawData.overrides.con)
        : baseCon + abilityConBonus;
    conMod = calcModifier(effectiveCon, systemConfig);
  }

  // Level 0 Gauntlet Commoner
  if (level === 0) {
    const lv0Hp = Math.max(1, conMod);
    return {
      maxHp: lv0Hp,
      ledger: [{ source: 'Level 0 Base (CON Mod, min 1)', value: lv0Hp }],
    };
  }

  const sides = parseHitDieSides(classDef?.hitDie || '1d6');
  const ledger = [];

  // 1. Level 1: Maximum of Class Hit Die + CON modifier (minimum 1)
  const level1DieMax = sides;
  const level1Base = Math.max(1, level1DieMax + conMod);

  ledger.push({
    source: `Level 1 Max Hit Die (${classDef?.name || 'Class'} d${sides})`,
    value: level1DieMax,
  });

  if (conMod !== 0) {
    ledger.push({ source: 'CON Modifier (Level 1)', value: conMod });
  }

  if (level1DieMax + conMod < 1) {
    ledger.push({
      source: 'Minimum Level 1 Base Adjustment',
      value: 1 - (level1DieMax + conMod),
    });
  }

  let totalMaxHp = level1Base;

  // 2. Stacked Ancestry Flat Bonus (e.g., Dwarf Stout: +2 HP)
  if (ancestryDef?.hpBonus) {
    totalMaxHp += ancestryDef.hpBonus;
    ledger.push({
      source: `${ancestryDef.name} (${ancestryDef.traitName || 'Ancestry Bonus'})`,
      value: ancestryDef.hpBonus,
    });
  }

  // 3. Levels 2 through current level: Rolled Hit Die per level
  const storedRolls = rawData?.hpRolls || {};
  for (let lvl = 2; lvl <= level; lvl += 1) {
    const entry = storedRolls[String(lvl)];
    if (entry && typeof entry.total === 'number') {
      totalMaxHp += entry.total;
      const rollDetail = entry.advantage
        ? `d${entry.sides || sides} adv: [${(entry.rolls || []).join(', ')}]`
        : `d${entry.sides || sides}: [${entry.total}]`;
      ledger.push({
        source: `Level ${lvl} Hit Die Roll (${rollDetail})`,
        value: entry.total,
      });
    } else {
      ledger.push({
        source: `Level ${lvl} Hit Die (Pending Roll d${sides})`,
        value: 0,
      });
    }
  }

  // 4. Bonus HP Dice from Boons, Mutations & Talents (e.g., Iron Vitality, Dorsal Hump)
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const label = ab.subChoiceLabel ? `${ab.name} (${ab.subChoiceLabel})` : ab.name;

    if (ab.extraHpDie) {
      const boonRollKey = `boon_${ab.id}`;
      const entry = storedRolls[boonRollKey];
      const dieSides = ab.extraHpDie === 'class' ? sides : parseHitDieSides(ab.extraHpDie);
      if (entry && typeof entry.total === 'number') {
        totalMaxHp += entry.total;
        const rollDetail = entry.advantage
          ? `d${entry.sides || dieSides} adv: [${(entry.rolls || []).join(', ')}]`
          : `d${entry.sides || dieSides}: [${entry.total}]`;
        ledger.push({
          source: `${label} (${rollDetail})`,
          value: entry.total,
        });
      } else {
        ledger.push({
          source: `${label} (d${dieSides})`,
          value: 0,
        });
      }
    }

    (ab.effects || []).forEach((eff) => {
      if (eff.targetType === 'resource' && eff.targetId === 'hp') {
        const val = Number(eff.value) || 0;
        if (val !== 0) {
          totalMaxHp += val;
          ledger.push({ source: label, value: val });
        }
      }
    });
  });

  // 5. Flat Max HP Effects from Equipped / Carried Items
  (rawData?.inventory || []).forEach((item) => {
    if (allowEquip && !item.equipped) return;
    (item.effects || []).forEach((eff) => {
      if (eff.targetType === 'resource' && eff.targetId === 'hp') {
        const val = Number(eff.value) || 0;
        if (val !== 0) {
          totalMaxHp += val;
          ledger.push({ source: item.name, value: val });
        }
      }
    });
  });

  // 6. Active Buffs / Conditions targeting Max HP
  (rawData?.activeBuffs || []).forEach((buff) => {
    if (buff.targetType === 'resource' && buff.targetId === 'hp') {
      const val = Number(buff.value) || 0;
      if (val !== 0) {
        totalMaxHp += val;
        ledger.push({ source: buff.source || 'Active Effect', value: val });
      }
    }
  });

  return {
    maxHp: Math.max(1, totalMaxHp),
    ledger,
  };
};

/**
 * Calculates max value for system-driven numerical resources (e.g., HP).
 */
export const calcResourceMax = (resId, rawData, context) => {
  if (resId === 'hp') {
    return calcHitPoints(rawData, context).maxHp;
  }
  return null;
};

/**
 * Builds a calculation ledger for resources (e.g., HP breakdown)
 * for display in LedgerModal on right-click / long-press.
 */
export const getResourceLedger = (resId, rawData, context) => {
  const resData = rawData?.resources?.[resId] || {};
  const current = resData.current ?? 0;
  const temp = resData.temp ?? 0;

  if (resId !== 'hp') {
    const max = resData.max;
    return [
      { source: 'Current Value', value: current },
      ...(max !== null && max !== undefined ? [{ source: 'Maximum', value: max }] : []),
    ];
  }

  const { ledger } = calcHitPoints(rawData, context);
  return [...ledger, ...(temp > 0 ? [{ source: 'Temporary HP', value: temp }] : [])];
};

/**
 * Resolves computed descriptor fields for Shadowdark (e.g., auto-deriving
 * Title from Class + Level + Alignment unless manually overridden).
 */
export const resolveDescriptor = (fieldId, rawData, systemConfig) => {
  const manualVal = rawData?.descriptors?.[fieldId];
  if (manualVal !== undefined && manualVal !== '') return manualVal;

  if (fieldId === 'languages') {
    return calcLanguageSummary(rawData, systemConfig).allKnown.join(', ');
  }

  if (fieldId !== 'title') return '';

  const className = rawData?.descriptors?.class?.trim();
  const alignment = rawData?.descriptors?.alignment?.trim();
  const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);

  if (!className || !alignment) return '';

  const classDef = (systemConfig?.referenceData?.classes || []).find(
    (c) => c.name.toLowerCase() === className.toLowerCase(),
  );
  if (!classDef?.titles) return '';

  const bracketKey = Object.keys(classDef.titles).find((range) => {
    const [min, max] = range.split('-').map(Number);
    return level >= min && level <= (max || min);
  });
  if (!bracketKey) return '';

  const alignmentKey = Object.keys(classDef.titles[bracketKey]).find(
    (k) => k.toLowerCase() === alignment.toLowerCase(),
  );
  return alignmentKey ? classDef.titles[bracketKey][alignmentKey] : '';
};

/**
 * Calculates Shadowdark Armor Class from carried armor & shields:
 * - Unarmored: 10 + DEX mod
 * - Leather: 11 + DEX mod | Chainmail: 13 + DEX mod | Plate mail: 15 (no DEX)
 * - Shield: +2 AC
 * - Fighter "Armor Specialization" talent: +1 AC when wearing armor
 */
const normalizeArmorName = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/\bmithral\b/g, '')
    .replace(/[,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getConditionalAcBonuses = (itemName, rawData, context = {}) => {
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const armorCatalog = ref.armor || [];
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const normalizedItem = normalizeArmorName(itemName);
  if (!normalizedItem) return [];

  const matches = [];

  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;

    const acEffects = getAbilityActiveEffects(ab, ref).filter(
      (eff) =>
        eff.targetType === 'derivedStat' && eff.targetId === 'ac' && eff.when?.matchesSelfChoice,
    );
    if (acEffects.length === 0) return;

    const selectedLabel = String(ab.subChoiceLabel || chosenOpt?.label || '').trim();
    const selectedId = String(ab.subChoice || '')
      .trim()
      .toLowerCase();
    if (!selectedLabel && !selectedId) return;

    const catMatch = armorCatalog.find((c) => c.id?.toLowerCase() === selectedId);
    const targetName = normalizeArmorName(
      (catMatch?.name || selectedLabel || selectedId).replace(/\s*\(\+\d+\s*ac\)\s*$/i, ''),
    );

    if (
      normalizedItem === targetName ||
      (targetName.length > 0 && normalizedItem.includes(targetName))
    ) {
      acEffects.forEach((eff) => {
        const bonus = evaluateEffectValue(eff, rawData, { mods, systemConfig });
        if (bonus !== 0) {
          matches.push({
            source: `${ab.name} (${catMatch?.name || selectedLabel})`,
            value: bonus,
          });
        }
      });
    }
  });

  return matches;
};

const calcArmorClass = (rawData, mods, systemConfig) => {
  const dexMod = mods.dex || 0;
  const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
  const armorCatalog = systemConfig?.referenceData?.armor || [];
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  const activeArmorItems = inventory
    .filter((invItem) => {
      if (allowEquip && !invItem.equipped) return false;
      const cat = (invItem.category || '').toLowerCase();
      return (
        cat === 'armor' ||
        armorCatalog.some((c) => c.name.toLowerCase() === invItem.name?.toLowerCase())
      );
    })
    .map((invItem) => {
      const catMatch = armorCatalog.find(
        (cat) => cat.name.toLowerCase() === invItem.name?.toLowerCase(),
      );
      return {
        name: invItem.name,
        category:
          invItem.baseAc !== undefined && invItem.baseAc !== null
            ? 'Armor'
            : catMatch?.category || (Number(invItem.acBonus) > 0 ? 'Shield' : 'Armor'),
        baseAc: invItem.baseAc ?? catMatch?.baseAc ?? null,
        addsDex: invItem.addsDex ?? catMatch?.addsDex ?? true,
        acBonus: Number(invItem.acBonus ?? catMatch?.acBonus ?? 0),
        magicBonus: Number(invItem.magicBonus) || 0,
      };
    });

  const bodyArmors = activeArmorItems.filter((a) => a.category === 'Armor' && a.baseAc !== null);
  const shields = activeArmorItems.filter((a) => a.category === 'Shield' || a.baseAc === null);

  let baseAc = 10;
  let addsDex = true;
  let armorSource = 'Unarmored Base';
  let bodyMagicBonus = 0;

  if (bodyArmors.length > 0) {
    const bestArmor = [...bodyArmors].sort((a, b) => {
      const aTotal = Number(a.baseAc) + (a.addsDex ? dexMod : 0) + a.magicBonus;
      const bTotal = Number(b.baseAc) + (b.addsDex ? dexMod : 0) + b.magicBonus;
      return bTotal - aTotal;
    })[0];

    baseAc = Number(bestArmor.baseAc);
    addsDex = Boolean(bestArmor.addsDex);
    armorSource = bestArmor.name;
    bodyMagicBonus = bestArmor.magicBonus;
  }

  let totalAc = baseAc;
  const ledger = [{ source: armorSource, value: baseAc }];

  if (bodyMagicBonus !== 0) {
    totalAc += bodyMagicBonus;
    ledger.push({ source: `${armorSource} (Magic Bonus)`, value: bodyMagicBonus });
  }

  if (addsDex && dexMod !== 0) {
    totalAc += dexMod;
    ledger.push({ source: 'DEX Modifier', value: dexMod });
  }

  shields.forEach((sh) => {
    const baseShield = sh.acBonus !== 0 ? sh.acBonus : sh.magicBonus === 0 ? 2 : 0;
    if (baseShield !== 0) {
      totalAc += baseShield;
      ledger.push({ source: sh.name, value: baseShield });
    }
    if (sh.magicBonus !== 0) {
      totalAc += sh.magicBonus;
      ledger.push({ source: `${sh.name} (Magic Bonus)`, value: sh.magicBonus });
    }
  });

  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];

  const ref = systemConfig?.referenceData || {};

  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;

    const acEffects = getAbilityActiveEffects(ab, ref).filter(
      (eff) =>
        eff.targetType === 'derivedStat' && eff.targetId === 'ac' && eff.when?.matchesSelfChoice,
    );
    if (acEffects.length === 0) return;

    const selectedLabel = String(ab.subChoiceLabel || chosenOpt?.label || '')
      .trim()
      .toLowerCase();
    const selectedId = String(ab.subChoice || '')
      .trim()
      .toLowerCase();
    if (!selectedLabel && !selectedId) return;

    // Resolve catalog name if stored by id (e.g., "arm_chainmail" -> "chainmail")
    const catMatch = armorCatalog.find((c) => c.id?.toLowerCase() === selectedId);

    const targetName = normalizeArmorName(
      (catMatch?.name || selectedLabel || selectedId).replace(/\s*\(\+\d+\s*ac\)\s*$/i, ''),
    );

    const isWearingSelected = activeArmorItems.some((item) => {
      const itemName = normalizeArmorName(item.name);
      return itemName === targetName || (targetName.length > 0 && itemName.includes(targetName));
    });

    if (isWearingSelected) {
      acEffects.forEach((eff) => {
        const bonus = evaluateEffectValue(eff, rawData, { mods, systemConfig });
        if (bonus !== 0) {
          totalAc += bonus;
          ledger.push({
            source: `${ab.name} (${catMatch?.name || ab.subChoiceLabel})`,
            value: bonus,
          });
        }
      });
    }
  });

  const activeCompanions = buildCompanions(rawData, { systemConfig });
  activeCompanions.forEach((comp) => {
    if (comp.isMounted && comp.riderAcBonus > 0) {
      totalAc += comp.riderAcBonus;
      ledger.push({
        source: `Mounted (${comp.name})`,
        value: comp.riderAcBonus,
      });
    }
  });

  return { value: totalAc, ledger };
};

export const calcEquipmentProficiencies = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);

  const normalizeList = (raw) => {
    const arr = Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : [];
    return arr
      .map((entry) => String(entry ?? '').trim())
      .filter((entry) => entry.length > 0 && entry.toLowerCase() !== 'none');
  };

  const weapons = normalizeList(classDef?.weaponsAllowed);
  const armor = normalizeList(classDef?.armorAllowed);
  const weaponCatalog = ref.weapons || [];
  const armorCatalog = ref.armor || [];

  (rawData?.abilities || []).forEach((ab) => {
    if (ab.isActive === false) return;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;

    [ab.grantProficiency, tpl?.grantProficiency, chosenOpt?.grantProficiency]
      .filter(Boolean)
      .forEach((gp) => {
        if (gp.fromSubChoice && ab.subChoice) {
          const isArmor = armorCatalog.some(
            (a) =>
              a.id === ab.subChoice ||
              a.name.toLowerCase() === String(ab.subChoiceLabel || '').toLowerCase(),
          );
          const label = ab.subChoiceLabel || ab.subChoice;
          if (isArmor) {
            if (!armor.includes(label)) armor.push(label);
          } else if (
            weaponCatalog.some(
              (w) => w.id === ab.subChoice || w.name.toLowerCase() === label.toLowerCase(),
            )
          ) {
            if (!weapons.includes(label)) weapons.push(label);
          }
        }
        normalizeList(gp.weapons).forEach((w) => {
          if (!weapons.includes(w)) weapons.push(w);
        });
        normalizeList(gp.armor).forEach((a) => {
          if (!armor.includes(a)) armor.push(a);
        });
      });

    [ab.grantsWeapons, tpl?.grantsWeapons, chosenOpt?.grantsWeapons].forEach((list) => {
      normalizeList(list).forEach((w) => {
        if (!weapons.includes(w)) weapons.push(w);
      });
    });
    [ab.grantsArmor, tpl?.grantsArmor, chosenOpt?.grantsArmor].forEach((list) => {
      normalizeList(list).forEach((a) => {
        if (!armor.includes(a)) armor.push(a);
      });
    });
  });

  return {
    allowed_weapons: {
      name: 'Allowed Weapons',
      value: weapons.length > 0 ? weapons.join(', ') : 'None',
    },
    allowed_armor: {
      name: 'Allowed Armor',
      value: armor.length > 0 ? armor.join(', ') : 'None',
    },
  };
};

const formatAbilityOrigin = (ab, tpl = null) => {
  if (ab.slotKey) {
    const lvlMatch = ab.slotKey.match(/^lvl_(\d+)_talent_(\d+)$/);
    if (lvlMatch) {
      const [, lvl, idx] = lvlMatch;
      return idx === '1' && lvl === '1' ? 'Lv 1 Ambitious Talent' : `Lv ${lvl} Talent`;
    }
    if (ab.slotKey.startsWith('bonus_talent_')) return 'Bonus Talent';
    if (ab.slotKey.includes('_patron_boon')) return 'Patron Boon';
  }

  const cat = String(ab.category || tpl?.category || '').trim();
  const catLower = cat.toLowerCase();
  if (catLower === 'class feature') return 'Class Feature';
  if (catLower === 'ancestry trait' || catLower === 'ancestry') return 'Ancestry';

  const src = String(ab.source || tpl?.source || '').trim();
  if (cat && src && catLower !== src.toLowerCase()) {
    return `${cat} • ${src}`;
  }
  return cat || src || '';
};

const formatLedgerSource = (ab, detailOverride = '') => {
  const origin = formatAbilityOrigin(ab);
  const sub = detailOverride || ab.subChoiceLabel || '';
  const baseLabel = sub ? `${ab.name} (${sub})` : ab.name;
  return origin ? `${baseLabel} [${origin}]` : baseLabel;
};

/**
 * Computes active talent bonuses for weapons (attack/damage) and spells
 * (spellcasting check bonus & per-spell advantage).
 */
export const calcCombatBonuses = (rawData, systemConfig = {}) => {
  const ref = systemConfig?.referenceData || {};
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;
  const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const halfLevel = Math.floor(level / 2);

  let meleeAttackBonus = 0;
  let meleeDamageBonus = 0;
  let rangedAttackBonus = 0;
  let rangedDamageBonus = 0;
  let spellcastBonus = 0;
  let backstabExtraDice = 0;

  const meleeAttackEntries = [];
  const meleeDamageEntries = [];
  const rangedAttackEntries = [];
  const rangedDamageEntries = [];
  const spellcastEntries = [];
  const weaponMasteries = [];
  const advantagedSpellIds = new Set();

  const applyCombatEffect = (eff, sourceLabel) => {
    if (!eff || eff.targetType !== 'combat') return;
    const val = Number(eff.value) || 0;
    if (val === 0) return;

    if (eff.targetId === 'allAttack') {
      meleeAttackBonus += val;
      rangedAttackBonus += val;
      meleeAttackEntries.push({ source: sourceLabel, value: val });
      rangedAttackEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'allDamage') {
      meleeDamageBonus += val;
      rangedDamageBonus += val;
      meleeDamageEntries.push({ source: sourceLabel, value: val });
      rangedDamageEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'meleeAttack') {
      meleeAttackBonus += val;
      meleeAttackEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'meleeDamage') {
      meleeDamageBonus += val;
      meleeDamageEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'rangedAttack') {
      rangedAttackBonus += val;
      rangedAttackEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'rangedDamage') {
      rangedDamageBonus += val;
      rangedDamageEntries.push({ source: sourceLabel, value: val });
    } else if (eff.targetId === 'spellcast') {
      spellcastBonus += val;
      spellcastEntries.push({ source: sourceLabel, value: val });
    }
  };

  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const sourceLabel = formatLedgerSource(ab);

    getAbilityActiveEffects(ab, ref).forEach((eff) => {
      if (eff.when) return; // conditional weapon effects handled per-weapon in buildCombatWeapons
      applyCombatEffect(eff, sourceLabel);
    });

    // Keep existing hardcoded Shadowdark class/ancestry combat rules:
    if (catId === 'trait_halforc_mighty') {
      meleeAttackBonus += 1;
      meleeDamageBonus += 1;
      meleeAttackEntries.push({ source: ab.name, value: 1 });
      meleeDamageEntries.push({ source: ab.name, value: 1 });
    }
    if (catId === 'trait_elf_farsight') {
      if (ab.subChoice === 'ranged') {
        rangedAttackBonus += 1;
        rangedAttackEntries.push({ source: `${ab.name} (+1 Ranged)`, value: 1 });
      }
      if (ab.subChoice === 'spellcast') {
        spellcastBonus += 1;
        spellcastEntries.push({ source: `${ab.name} (+1 Spellcasting)`, value: 1 });
      }
    }
    if (
      (catId === 'feat_fighter_weapon_mastery' || catId === 'tal_fighter_2_weapon_mastery') &&
      ab.subChoiceLabel
    ) {
      weaponMasteries.push({
        weaponNameLower: ab.subChoiceLabel.toLowerCase(),
        bonus: 1 + halfLevel,
        source: `${ab.name} (${ab.subChoiceLabel})`,
      });
    }
    if (catId === 'tal_fighter_3_6_attacks' || catId === 'tal_thief_10_11_attacks') {
      meleeAttackBonus += 1;
      rangedAttackBonus += 1;
      meleeAttackEntries.push({ source: ab.name, value: 1 });
      rangedAttackEntries.push({ source: ab.name, value: 1 });
    }
    if (catId === 'tal_priest_3_6_melee_ranged') {
      if (ab.subChoice === 'melee') {
        meleeAttackBonus += 1;
        meleeAttackEntries.push({ source: ab.name, value: 1 });
      }
      if (ab.subChoice === 'ranged') {
        rangedAttackBonus += 1;
        rangedAttackEntries.push({ source: ab.name, value: 1 });
      }
    }
    if (catId === 'feat_thief_backstab') backstabExtraDice += 1 + halfLevel;
    if (catId === 'tal_thief_3_5_backstab') backstabExtraDice += 1;
    if (catId === 'tal_priest_7_9_spellcasting') {
      spellcastBonus += 1;
      spellcastEntries.push({ source: ab.name, value: 1 });
    }
    if (catId === 'tal_wizard_3_7_stat_or_cast' && ab.subChoice === 'cast_1') {
      spellcastBonus += 1;
      spellcastEntries.push({ source: ab.name, value: 1 });
    }
    if (
      (catId === 'tal_wizard_8_9_signature_spell' || catId === 'tal_priest_2_blessing') &&
      ab.subChoice
    ) {
      advantagedSpellIds.add(ab.subChoice);
    }
  });

  // Equipped / Active Magic Items combat effects
  inventory.forEach((item) => {
    if (allowEquip && !item.equipped) return;
    (item.effects || []).forEach((eff) => applyCombatEffect(eff, item.name));
  });

  return {
    meleeAttackBonus,
    meleeDamageBonus,
    rangedAttackBonus,
    rangedDamageBonus,
    spellcastBonus,
    backstabExtraDice,
    meleeAttackEntries,
    meleeDamageEntries,
    rangedAttackEntries,
    rangedDamageEntries,
    spellcastEntries,
    weaponMasteries,
    advantagedSpellIds,
  };
};

/**
 * Calculates max gear slots:
 * - Base: 10 or STR score, whichever is higher
 * - Fighter "Hauler" feature: adds positive CON modifier
 */
export const calcMaxEncumbrance = (rawData, stats, mods, systemConfig) => {
  const defaultMax = systemConfig?.inventory?.defaultMax ?? 10;
  const strScore = Number(stats?.str) || 10;
  const baseSlots = Math.max(defaultMax, strScore);

  const ledger = [
    {
      source:
        strScore > defaultMax
          ? `Strength Score (${strScore})`
          : `Base Capacity (min ${defaultMax})`,
      value: baseSlots,
    },
  ];

  let totalSlots = baseSlots;

  const conMod = mods?.con || 0;
  const ref = systemConfig?.referenceData || {};
  (rawData?.abilities || []).forEach((ab) => {
    if (ab.isActive === false) return;
    getAbilityActiveEffects(ab, ref).forEach((eff) => {
      if (eff.targetType === 'derivedStat' && eff.targetId === 'maxEncumbrance') {
        const val = evaluateEffectValue(eff, rawData, { mods: { con: conMod }, systemConfig });
        if (val !== 0) {
          totalSlots += val;
          ledger.push({ source: ab.name, value: val });
        }
      }
    });
  });

  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  (rawData?.inventory || []).forEach((item) => {
    if (allowEquip && !item.equipped) return;
    (item.effects || []).forEach((eff) => {
      if (eff.targetType === 'derivedStat' && eff.targetId === 'maxEncumbrance') {
        const val = Number(eff.value) || 0;
        if (val !== 0) {
          totalSlots += val;
          ledger.push({ source: item.name, value: val });
        }
      }
    });
  });

  return { value: totalSlots, ledger };
};

/**
 * Calculates all Shadowdark derived stats (AC, Initiative, Movement).
 */
const hasAdvantageFlag = (rawData, targetFlag, ref = {}) => {
  return (rawData?.abilities || []).some((ab) => {
    if (ab.isActive === false) return false;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;
    const flags = [
      ...(Array.isArray(ab.advantageOn) ? ab.advantageOn : []),
      ...(Array.isArray(tpl?.advantageOn) ? tpl.advantageOn : []),
      ...(Array.isArray(chosenOpt?.advantageOn) ? chosenOpt.advantageOn : []),
    ];
    return flags.includes(targetFlag);
  });
};

export const calcDerivedStat = (statId, rawData, context = {}) => {
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};

  if (statId === 'ac') {
    return calcArmorClass(rawData, mods, systemConfig);
  }

  if (statId === 'initiative') {
    const dexMod = mods.dex || 0;
    const hasInitAdv = hasAdvantageFlag(rawData, 'initiative', ref);
    const ledger = [{ source: 'DEX Modifier', value: dexMod }];
    if (hasInitAdv) {
      ledger.push({ source: 'Class / Talent Feature', value: 'Advantage' });
    }

    return {
      value: dexMod,
      formatValue: (num) => (num >= 0 ? `+${num}` : `${num}`),
      augmentValue: hasInitAdv ? 'ADV' : null,
      augmentType: hasInitAdv ? 'buff' : null,
      rollMode: hasInitAdv ? 'advantage' : null,
      ledger,
    };
  }

  if (statId === 'movement') {
    return {
      value: 30,
      displayValue: 'Near (30 ft)',
      ledger: [{ source: 'Standard Movement', value: 'Near (30 ft)' }],
    };
  }

  const fallback = Number(rawData?.derivedStats?.[statId] ?? 0);
  return {
    value: fallback,
    ledger: [{ source: 'Base Value', value: fallback }],
  };
};

/**
 * Calculates Saving Throw modifier (in Shadowdark, saves use the raw stat modifier,
 * plus proficiency bonus if toggled on).
 */
export const calcSave = (saveId, rawData, context = {}) => {
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const baseMod = mods?.[saveId] ?? 0;
  const isProficient = Boolean(rawData?.saves?.[saveId]?.isProficient);
  const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const profBonus = isProficient ? Math.max(1, Math.floor(level / 2)) : 0;
  const total = baseMod + profBonus;
  const hasSaveAdv = hasAdvantageFlag(rawData, `save:${saveId}`, ref);

  const ledger = [
    { source: `${saveId.toUpperCase()} Modifier`, value: baseMod },
    ...(isProficient ? [{ source: 'Proficiency', value: profBonus }] : []),
    ...(hasSaveAdv ? [{ source: 'Feature / Talent', value: 'Advantage' }] : []),
  ];

  return {
    value: total,
    formatValue: (num) => (num >= 0 ? `+${num}` : `${num}`),
    augmentValue: hasSaveAdv ? 'ADV' : null,
    augmentType: hasSaveAdv ? 'buff' : null,
    rollMode: hasSaveAdv ? 'advantage' : null,
    ledger,
  };
};

/**
 * Resolves automatic languages (Ancestry + Class) and open language slots
 * (Human +1 Common, Wizard +2 Common & +2 Rare, +1 per positive INT modifier).
 */
const extractLanguageNames = (list = []) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => (typeof entry === 'string' ? entry : entry?.name || entry?.label || ''))
    .map((s) => String(s).trim())
    .filter(Boolean);
};

const getLanguagePools = (systemConfig = {}) => {
  const langRef = systemConfig?.referenceData?.languages;
  if (Array.isArray(langRef)) {
    return {
      common: extractLanguageNames(langRef),
      rare: [],
    };
  }
  return {
    common: extractLanguageNames(langRef?.common),
    rare: extractLanguageNames(langRef?.rare),
  };
};
export const calcLanguageSummary = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const { common: commonPool, rare: rarePool } = getLanguagePools(systemConfig);

  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();

  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);

  const intScore = Number(rawData?.baseStats?.int ?? 10);
  const intMod = calcModifier(intScore, systemConfig);

  const defaultLang = commonPool.includes('Common') ? 'Common' : commonPool[0] || '';
  const automatic = new Set(defaultLang ? [defaultLang] : []);
  (ancestryDef?.languages || []).forEach((lang) => automatic.add(lang));
  (classDef?.languages || []).forEach((lang) => automatic.add(lang));

  const chosenCommon = Array.isArray(rawData?.languages?.common) ? rawData.languages.common : [];
  const chosenRare = Array.isArray(rawData?.languages?.rare) ? rawData.languages.rare : [];
  const customFromArray = Array.isArray(rawData?.languages?.custom) ? rawData.languages.custom : [];
  const customFromDescriptor =
    typeof rawData?.descriptors?.languages === 'string' && rawData.descriptors.languages.trim()
      ? rawData.descriptors.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const allFeatureTemplates = [...(ancestryDef?.traits || []), ...(classDef?.features || [])];

  let bonusCommonSlots =
    Math.max(0, intMod) +
    Number(ancestryDef?.bonusLanguages?.common || 0) +
    Number(classDef?.bonusLanguages?.common || 0);
  let bonusRareSlots =
    Number(ancestryDef?.bonusLanguages?.rare || 0) + Number(classDef?.bonusLanguages?.rare || 0);
  const excludedRare = new Set();

  allFeatureTemplates.forEach((tpl) => {
    if (tpl?.bonusLanguageSlots?.common) {
      bonusCommonSlots += Number(tpl.bonusLanguageSlots.common) || 0;
    }
    if (tpl?.bonusLanguageSlots?.rare) {
      bonusRareSlots += Number(tpl.bonusLanguageSlots.rare) || 0;
    }
    const subCfg = tpl?.subChoice;
    if (subCfg?.languagePool === 'rare' && Array.isArray(subCfg.excludeLanguages)) {
      subCfg.excludeLanguages.forEach((l) => excludedRare.add(String(l).toLowerCase()));
    }
  });

  const allKnown = Array.from(
    new Set([
      ...automatic,
      ...chosenCommon,
      ...chosenRare,
      ...customFromArray,
      ...customFromDescriptor,
    ]),
  ).sort((a, b) => a.localeCompare(b));

  const filteredRarePool = rarePool.filter(
    (l) => !excludedRare.has(String(l).toLowerCase()) && !allKnown.includes(l),
  );
  const filteredCommonPool = commonPool.filter((l) => !allKnown.includes(l));

  return {
    automatic: Array.from(automatic).sort((a, b) => a.localeCompare(b)),
    chosenCommon: [...chosenCommon].sort((a, b) => a.localeCompare(b)),
    chosenRare: [...chosenRare].sort((a, b) => a.localeCompare(b)),
    allKnown,
    bonusCommonSlots,
    bonusRareSlots,
    missingCommonSlots: Math.max(0, bonusCommonSlots - chosenCommon.length),
    missingRareSlots: Math.max(0, bonusRareSlots - chosenRare.length),
    availableCommonOptions: filteredCommonPool,
    availableRareOptions: filteredRarePool,
  };
};

/**
 * Enriches inventory weapons, armor, magic items, and feature-granted signature weapons
 * with resolved Shadowdark attack bonuses, damage formulas, die overrides, and Ledgers.
 */
export const buildCombatWeapons = (rawData, context = {}) => {
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const usesModifiers = systemConfig?.systemMetadata?.usesModifiers !== false;
  const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const bonuses = calcCombatBonuses(rawData, systemConfig);

  const strMod = mods.str ?? 0;
  const dexMod = mods.dex ?? 0;
  const formatSigned = (n) => (n > 0 ? `+${n}` : n < 0 ? `${n}` : '');

  // 1. Collect declarative grantWeapon, weaponDieOverride, and conditional weapon effects
  const virtualWeapons = [];
  const dieOverrides = [];
  const conditionalWeaponEffects = [];

  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;
    if (inventory.some((it) => it.grantedByAbilityId === ab.id)) return;

    [ab.grantWeapon, tpl?.grantWeapon, chosenOpt?.grantWeapon].filter(Boolean).forEach((gw) => {
      if (inventory.some((it) => it.grantedByAbilityId === ab.id)) return;
      const resolvedName = gw.fromSubChoice
        ? `${ab.name} (${ab.subChoiceLabel || gw.name})`
        : gw.name;
      if (!resolvedName) return;

      let magicBonus = Number(gw.magicBonus) || 0;
      if (gw.magicBonusByLevel && typeof gw.magicBonusByLevel === 'object') {
        Object.entries(gw.magicBonusByLevel).forEach(([lvlKey, bonusVal]) => {
          if (level >= Number(lvlKey)) {
            magicBonus = Number(bonusVal) || 0;
          }
        });
      }

      virtualWeapons.push({
        id: `virt_${ab.id}`,
        name: resolvedName,
        category: 'Weapon',
        type: gw.attackType === 'ranged' ? 'Ranged' : 'Melee',
        attackType: gw.attackType || 'melee',
        damage: gw.damage || '1d6',
        damageType: gw.damageType || 'Physical',
        range: gw.range || 'Close',
        properties: Array.isArray(gw.properties)
          ? gw.properties
          : gw.properties
            ? [gw.properties]
            : [],
        magicBonus,
        isMagical: magicBonus > 0,
        equipped: true,
        isVirtual: true,
        sourceFeature: ab.name,
      });
    });

    [ab.weaponDieOverride, tpl?.weaponDieOverride, chosenOpt?.weaponDieOverride]
      .filter(Boolean)
      .forEach((wdo) => {
        const targetWeapon = wdo.fromSubChoice ? ab.subChoiceLabel : wdo.weaponName;
        if (targetWeapon && wdo.die) {
          dieOverrides.push({
            weaponName: String(targetWeapon).trim().toLowerCase(),
            die: String(wdo.die).trim(),
            source: ab.name,
          });
        }
      });

    getAbilityActiveEffects(ab, ref).forEach((eff) => {
      if (
        eff.targetType === 'combat' &&
        (eff.targetId === 'weaponAttack' || eff.targetId === 'weaponDamage')
      ) {
        conditionalWeaponEffects.push({
          source: ab.name,
          eff,
          selfChoiceLabel: ab.subChoiceLabel || '',
        });
      }
    });
  });

  const combinedItems = [
    ...virtualWeapons,
    ...inventory.filter((item) => {
      const cat = (item.category || '').toLowerCase();
      return cat === 'weapon' || cat === 'armor' || cat === 'magic item';
    }),
  ];

  return combinedItems.map((item) => {
    const cat = (item.category || '').toLowerCase();

    // 2. Armor & Shields
    if (cat === 'armor') {
      const armorMatch = (ref.armor || []).find(
        (a) => a.name.toLowerCase() === (item.name || '').toLowerCase(),
      );
      const properties = Array.isArray(item.properties)
        ? item.properties
        : Array.isArray(armorMatch?.properties)
          ? armorMatch.properties
          : [];

      const baseAc = item.baseAc ?? armorMatch?.baseAc ?? null;
      const addsDex = Boolean(item.addsDex ?? armorMatch?.addsDex);
      const acBonus = Number(item.acBonus ?? armorMatch?.acBonus ?? 0);
      const magicBonus = Number(item.magicBonus) || 0;

      const specBonuses = getConditionalAcBonuses(item.name, rawData, { mods, systemConfig });
      const specTotal = specBonuses.reduce((sum, b) => sum + b.value, 0);

      let acDisplay = '';
      const acLedger = [];

      if (baseAc !== null && baseAc !== undefined) {
        const total = Number(baseAc) + (addsDex ? dexMod : 0) + magicBonus + specTotal;
        acDisplay = `${total} AC`;
        acLedger.push({ source: `${item.name} Base`, value: Number(baseAc) });
        if (magicBonus !== 0) {
          acLedger.push({ source: 'Magic Enhancement', value: formatSigned(magicBonus) });
        }
        if (addsDex && dexMod !== 0) {
          acLedger.push({ source: 'DEX Modifier', value: dexMod });
        }
        specBonuses.forEach((b) =>
          acLedger.push({ source: b.source, value: formatSigned(b.value) }),
        );
      } else if (acBonus !== 0 || magicBonus !== 0 || specTotal !== 0) {
        const totalBonus = acBonus + magicBonus + specTotal;
        acDisplay = `${formatSigned(totalBonus)} AC`;
        if (acBonus !== 0) {
          acLedger.push({ source: `${item.name} Base`, value: formatSigned(acBonus) });
        }
        if (magicBonus !== 0) {
          acLedger.push({ source: 'Magic Enhancement', value: formatSigned(magicBonus) });
        }
        specBonuses.forEach((b) =>
          acLedger.push({ source: b.source, value: formatSigned(b.value) }),
        );
      } else if (item.acText || armorMatch?.acText) {
        acDisplay = item.acText || armorMatch.acText;
      }

      return {
        ...item,
        isArmor: true,
        type: baseAc !== null ? 'Body Armor' : 'Shield / Upgrade',
        properties,
        acDisplay: acDisplay || 'Armor',
        acLedger,
      };
    }

    // 3. Weapons & Magic Items
    const itemNameLower = String(item.name || '')
      .trim()
      .toLowerCase();
    const propsLower = (Array.isArray(item.properties) ? item.properties : [item.properties || ''])
      .join(' ')
      .toLowerCase();
    const typeLower = String(item.type || item.attackType || '').toLowerCase();
    const isRangedOnly = typeLower === 'ranged';
    const isFinesse = propsLower.includes('finesse');

    // Determine governing stat modifier
    let statMod = strMod;
    let statLabel = 'STR Modifier';
    if (isRangedOnly) {
      statMod = dexMod;
      statLabel = 'DEX Modifier';
    } else if (isFinesse && dexMod > strMod) {
      statMod = dexMod;
      statLabel = 'DEX Modifier (Finesse)';
    }

    const magicBonus = Number(item.magicBonus) || 0;
    const globalAtkBonus = isRangedOnly
      ? bonuses.rangedAttackBonus || 0
      : bonuses.meleeAttackBonus || 0;
    const globalDmgBonus = isRangedOnly
      ? bonuses.rangedDamageBonus || 0
      : bonuses.meleeDamageBonus || 0;

    let condAtkBonus = 0;
    let condDmgBonus = 0;
    const condAtkLedger = [];
    const condDmgLedger = [];

    conditionalWeaponEffects.forEach(({ source, eff, selfChoiceLabel }) => {
      if (!matchesEffectCondition(eff.when, { weaponName: item.name, selfChoiceLabel })) return;
      const val = evaluateEffectValue(eff, rawData, { mods, systemConfig });
      if (val === 0) return;
      if (eff.targetId === 'weaponAttack') {
        condAtkBonus += val;
        condAtkLedger.push({ source, value: val });
      } else if (eff.targetId === 'weaponDamage') {
        condDmgBonus += val;
        condDmgLedger.push({ source, value: val });
      }
    });

    const totalAttackBonus = statMod + magicBonus + globalAtkBonus + condAtkBonus;
    const totalDamageBonus = magicBonus + globalDmgBonus + condDmgBonus;

    // Apply weaponDieOverride if this weapon matches a chosen override (e.g., Heavy Draw 1d10)
    const matchedOverride = dieOverrides.find((ov) => itemNameLower.includes(ov.weaponName));
    const baseDie = matchedOverride ? matchedOverride.die : item.damage || '1d6';

    const attackFormula = `1d20${formatSigned(totalAttackBonus)}`;
    const attackDisplay = usesModifiers
      ? totalAttackBonus >= 0
        ? `+${totalAttackBonus}`
        : `${totalAttackBonus}`
      : attackFormula;

    const bonusDamageExtra = item.bonusDamage
      ? ` + ${item.bonusDamage}${item.bonusDamageType ? ` ${item.bonusDamageType}` : ''}`
      : '';
    const resolvedDamage = baseDie
      ? `${resolveRollFormula(baseDie, rawData, context)}${formatSigned(totalDamageBonus)}${bonusDamageExtra}`
      : '';

    const resolvedVersatile = item.versatileDamage
      ? `${resolveRollFormula(item.versatileDamage, rawData, context)}${formatSigned(totalDamageBonus)}${bonusDamageExtra}`
      : '';

    const attackLedger = [
      { source: statLabel, value: statMod },
      ...(magicBonus !== 0
        ? [{ source: `${item.name} (Magic)`, value: formatSigned(magicBonus) }]
        : []),
      ...(isRangedOnly ? bonuses.rangedAttackEntries || [] : bonuses.meleeAttackEntries || []),
      ...condAtkLedger,
    ];

    const damageLedger = [
      ...(baseDie
        ? [
            {
              source: matchedOverride ? `Base Die (${matchedOverride.source})` : 'Weapon Die',
              value: baseDie,
            },
          ]
        : []),
      ...(magicBonus !== 0
        ? [{ source: `${item.name} (Magic)`, value: formatSigned(magicBonus) }]
        : []),
      ...(isRangedOnly ? bonuses.rangedDamageEntries || [] : bonuses.meleeDamageEntries || []),
      ...condDmgLedger,
      ...(item.bonusDamage
        ? [
            {
              source: item.bonusDamageType ? `Bonus (${item.bonusDamageType})` : 'Bonus Damage',
              value: item.bonusDamage,
            },
          ]
        : []),
    ];

    return {
      ...item,
      rawDamage: item.damage || '1d6',
      rawVersatileDamage: item.versatileDamage || '',
      attackFormula,
      attackDisplay,
      damage: resolvedDamage,
      damageDisplay: resolvedDamage,
      versatileDamage: resolvedVersatile,
      versatileDamageDisplay: resolvedVersatile,
      attackLedger,
      damageLedger,
    };
  });
};

/**
 * Enriches known spells with resolved Shadowdark spellcasting bonuses,
 * itemized Calculation Ledgers, Advantage flags, and structured metadata chips.
 */
const getClassCastingStat = (classDef, mods = {}) => {
  const explicitStat = String(classDef?.castingStat || classDef?.spellcastingStat || '')
    .trim()
    .toLowerCase();
  if (explicitStat && mods[explicitStat] !== undefined) {
    return {
      statKey: explicitStat,
      label: explicitStat.toUpperCase(),
      mod: Number(mods[explicitStat]) || 0,
    };
  }
  const intMod = Number(mods.int) || 0;
  const wisMod = Number(mods.wis) || 0;
  const chaMod = Number(mods.cha) || 0;
  const candidates = [
    { statKey: 'int', label: 'INT', mod: intMod },
    { statKey: 'wis', label: 'WIS', mod: wisMod },
    { statKey: 'cha', label: 'CHA', mod: chaMod },
  ];
  candidates.sort((a, b) => b.mod - a.mod);
  return candidates[0];
};

const extractSpellEffect = (spell, catalogMatch, level) => {
  const explicitFormula = spell.effectFormula || catalogMatch?.effectFormula || '';
  const explicitLabel = spell.effectLabel || catalogMatch?.effectLabel || '';
  if (explicitFormula) {
    return { effectFormula: explicitFormula, effectLabel: explicitLabel || 'Effect' };
  }

  const desc = spell.description || catalogMatch?.description || '';
  if (!desc) return { effectFormula: '', effectLabel: '' };

  // Level-scaled healing (e.g., Cure Wounds: "number of d6s equal to 1 + half your level")
  const scaledHealMatch = desc.match(/number of (d\d+)s equal to 1 \+ half your level/i);
  if (scaledHealMatch) {
    const diceCount = 1 + Math.floor(Math.max(1, level) / 2);
    return {
      effectFormula: `${diceCount}${scaledHealMatch[1]}`,
      effectLabel: 'Heal',
    };
  }

  // Standard healing dice (e.g., Mass Cure: "regain 2d6 hit points")
  const healMatch = desc.match(/(?:regain|heals?)\s+(\d*d\d+(?:\s*[+-]\s*\d+)?)\s+hit points/i);
  if (healMatch) {
    const raw = healMatch[1].replace(/\s+/g, '');
    return {
      effectFormula: raw.startsWith('d') ? `1${raw}` : raw,
      effectLabel: 'Heal',
    };
  }

  // Direct damage dice (e.g., Magic Missile "1d4 damage", Burning Hands "1d6 damage", Wrath "additional d8 damage")
  const dmgMatch = desc.match(
    /(?:take|dealing|deals(?:\s+an\s+additional)?)\s+(\d*d\d+(?:\s*[+-]\s*\d+)?)\s+damage/i,
  );
  if (dmgMatch) {
    const raw = dmgMatch[1].replace(/\s+/g, '');
    return {
      effectFormula: raw.startsWith('d') ? `1${raw}` : raw,
      effectLabel: 'Damage',
    };
  }

  return { effectFormula: '', effectLabel: '' };
};

const buildKnownSpellEntry = (tpl, overrides = {}) => ({
  id: overrides.id || `sp_${tpl.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
  catalogId: tpl.id,
  name: tpl.name,
  level: Number(tpl.level) || 1,
  castingTime: tpl.castingTime || '1 Action',
  range: tpl.range || '',
  duration: tpl.duration || '',
  description: tpl.description || '',
  isPrepared: true,
  ...overrides,
});

const matchesSpellClassAndAlignment = (sp, classLower, alignmentLower = '') => {
  const prereqDesc = sp.prerequisites?.descriptors || {};
  const allowedClasses = (prereqDesc.class || []).map((c) => c.toLowerCase());
  if (classLower && !allowedClasses.includes(classLower)) return false;

  const byClass = prereqDesc.alignmentByClass;
  const classAlignments =
    byClass && typeof byClass === 'object'
      ? Object.entries(byClass).find(([k]) => k.toLowerCase() === classLower)?.[1]
      : null;

  const rawAlignments = classAlignments ?? prereqDesc.alignment ?? [];
  const allowedAlignments = (Array.isArray(rawAlignments) ? rawAlignments : [rawAlignments]).map(
    (a) => String(a).toLowerCase(),
  );

  if (
    allowedAlignments.length > 0 &&
    alignmentLower &&
    !allowedAlignments.includes(alignmentLower)
  ) {
    return false;
  }
  return true;
};

export const buildCombatSpells = (rawData, context) => {
  const { mods = {}, systemConfig = {} } = context || {};
  const ref = systemConfig?.referenceData || {};
  const spells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const bonuses = calcCombatBonuses(rawData, systemConfig);

  const charLevel = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const classDef = findClassDef(ref, rawData?.descriptors?.class);
  const defaultCast = getClassCastingStat(classDef, mods);

  return spells.map((sp) => {
    const catalogMatch = (ref.spells || []).find(
      (s) => s.id === sp.catalogId || s.name.toLowerCase() === (sp.name || '').toLowerCase(),
    );

    const spellStatOverride = String(sp.castingStat || '')
      .trim()
      .toLowerCase();
    const { label: statLabel, mod: statMod } =
      spellStatOverride && mods[spellStatOverride] !== undefined
        ? {
            statKey: spellStatOverride,
            label: spellStatOverride.toUpperCase(),
            mod: Number(mods[spellStatOverride]) || 0,
          }
        : defaultCast;

    const tier = Number(sp.level ?? catalogMatch?.level ?? 1) || 0;
    const castingTime = sp.castingTime || catalogMatch?.castingTime || '1 Action';
    const range = sp.range || catalogMatch?.range || '';
    const duration = sp.duration || catalogMatch?.duration || '';
    const dc = sp.dc || (tier > 0 ? `DC ${10 + tier}` : '');

    // Bake 1d20 + caster's effective casting modifier directly into the engine
    const totalCastMod = statMod + bonuses.spellcastBonus;
    const signedCast = totalCastMod >= 0 ? `+${totalCastMod}` : `${totalCastMod}`;
    const resolvedCastFormula = sp.rollFormula
      ? resolveRollFormula(sp.rollFormula, rawData, context)
      : `1d20${signedCast}`;

    const castLedger = [
      { source: `${statLabel} Modifier`, value: statMod },
      ...bonuses.spellcastEntries,
    ];

    const hasAdvantage =
      bonuses.advantagedSpellIds.has(sp.catalogId) ||
      bonuses.advantagedSpellIds.has(sp.id) ||
      Boolean(sp.hasAdvantage || catalogMatch?.hasAdvantage);

    const { effectFormula, effectLabel } = extractSpellEffect(sp, catalogMatch, charLevel);

    return {
      ...sp,
      level: tier,
      castingTime,
      range,
      dc,
      duration,
      hasAdvantage,
      castDisplay: signedCast,
      rollFormula: resolvedCastFormula,
      castLedger,
      effectFormula,
      effectLabel,
    };
  });
};

/**
 * Replaces Shadowdark tokens (STR_MOD, CAST_MOD, MAX(STR_MOD,DEX_MOD), etc.)
 * with live numeric modifiers for DiceTray rolls.
 */
const evalSafeMath = (expr) => {
  const cleaned = String(expr || '').replace(/[^0-9+\-*/().\s]/g, '');
  if (!cleaned.trim() || !/[0-9]/.test(cleaned)) return null;
  try {
    // Evaluate simple numeric expressions like "1 + 2" or "(4 / 2)"
    const val = Function(`"use strict"; return (${cleaned});`)();
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
};

export const resolveRollFormula = (formula, rawData, context = {}) => {
  if (!formula || typeof formula !== 'string') return formula;
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const classDef = findClassDef(ref, rawData?.descriptors?.class);
  const { mod: castMod } = getClassCastingStat(classDef, mods);
  const level = Math.max(0, Number(rawData?.descriptors?.level ?? 1));

  let resolved = formula
    .replace(/\bLEVEL\b/g, String(level))
    .replace(/\bCAST_MOD\b/g, String(castMod))
    .replace(/\bSTR_MOD\b/g, String(mods.str || 0))
    .replace(/\bDEX_MOD\b/g, String(mods.dex || 0))
    .replace(/\bCON_MOD\b/g, String(mods.con || 0))
    .replace(/\bINT_MOD\b/g, String(mods.int || 0))
    .replace(/\bWIS_MOD\b/g, String(mods.wis || 0))
    .replace(/\bCHA_MOD\b/g, String(mods.cha || 0));

  // Resolve FLOOR(...), CEIL(...), MAX(...), MIN(...) iteratively
  let prev;
  do {
    prev = resolved;
    resolved = resolved
      .replace(/FLOOR\(\s*([^()]+)\s*\)/gi, (_, inner) => {
        const v = evalSafeMath(inner);
        return v !== null ? String(Math.floor(v)) : inner;
      })
      .replace(/CEIL\(\s*([^()]+)\s*\)/gi, (_, inner) => {
        const v = evalSafeMath(inner);
        return v !== null ? String(Math.ceil(v)) : inner;
      })
      .replace(/MAX\(\s*([^(),]+)\s*,\s*([^(),]+)\s*\)/gi, (_, a, b) => {
        const va = evalSafeMath(a);
        const vb = evalSafeMath(b);
        return va !== null && vb !== null ? String(Math.max(va, vb)) : `${a},${b}`;
      })
      .replace(/MIN\(\s*([^(),]+)\s*,\s*([^(),]+)\s*\)/gi, (_, a, b) => {
        const va = evalSafeMath(a);
        const vb = evalSafeMath(b);
        return va !== null && vb !== null ? String(Math.min(va, vb)) : `${a},${b}`;
      });
  } while (resolved !== prev);

  // If pure arithmetic (no dice terms), collapse to a single number
  if (!/d\d+/i.test(resolved)) {
    const collapsed = evalSafeMath(resolved);
    if (collapsed !== null) return String(collapsed);
  }

  // Normalize signs and fold standalone flat modifiers (e.g., "1d20+4+1" -> "1d20+5")
  const compact = resolved
    .replace(/\s+/g, '')
    .replace(/\+\s*-/g, '-')
    .replace(/-\s*-/g, '+');
  const terms = compact.match(/[+-]?[^+-]+/g);
  if (terms && terms.length > 1) {
    const diceTerms = [];
    let flatSum = 0;

    terms.forEach((term) => {
      if (/^[+-]?\d+$/.test(term)) {
        flatSum += Number(term);
      } else {
        diceTerms.push(term);
      }
    });

    if (diceTerms.length > 0) {
      const flatSuffix = flatSum > 0 ? `+${flatSum}` : flatSum < 0 ? `${flatSum}` : '';
      return `${diceTerms.join('')}${flatSuffix}`;
    }
  }

  return compact;
};

const evaluateEffectValue = (eff, rawData, context = {}) => {
  if (!eff) return 0;
  if (eff.formula !== undefined && eff.formula !== null && eff.formula !== '') {
    const resolved = resolveRollFormula(String(eff.formula), rawData, context);
    const num = Number(resolved);
    return Number.isFinite(num) ? num : 0;
  }
  return Number(eff.value) || 0;
};

const matchesEffectCondition = (when, state = {}) => {
  if (!when || typeof when !== 'object') return true;
  if (when.unarmored && state.hasBodyArmor) return false;
  if (when.armored && !state.hasBodyArmor && !state.hasShield) return false;
  if (when.hasShield && !state.hasShield) return false;
  if (when.weaponFromSelf) {
    const target = String(state.selfChoiceLabel || '')
      .trim()
      .toLowerCase();
    const current = String(state.weaponName || '')
      .trim()
      .toLowerCase();
    if (!target || !current || !current.includes(target)) return false;
  }
  if (when.weaponName) {
    const target = String(when.weaponName).trim().toLowerCase();
    const current = String(state.weaponName || '')
      .trim()
      .toLowerCase();
    if (!current.includes(target)) return false;
  }
  return true;
};

// Collects all active effect objects from abilities AND their chosen subChoice option
const findAbilityTemplate = (ab, ref = {}) => {
  if (!ab) return null;
  const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
  const nameLower = String(ab.name || '')
    .trim()
    .toLowerCase();

  const matchEntry = (entry) =>
    Boolean(entry) &&
    ((catId && (entry.id === catId || entry.talentId === catId)) ||
      (nameLower &&
        String(entry.name || '')
          .trim()
          .toLowerCase() === nameLower));

  for (const a of ref.abilities || []) {
    if (matchEntry(a)) return a;
  }
  for (const anc of ref.ancestries || []) {
    for (const tr of anc.traits || []) {
      if (matchEntry(tr)) return tr;
    }
  }
  for (const cls of ref.classes || []) {
    for (const ft of cls.features || []) {
      if (matchEntry(ft)) return ft;
    }
    for (const tl of cls.talentTable || []) {
      if (matchEntry(tl)) return tl;
    }
  }
  for (const p of ref.patrons || []) {
    for (const bn of p.boonTable || []) {
      if (matchEntry(bn)) return bn;
    }
  }
  for (const c of ref.corruptionTable || []) {
    if (matchEntry(c)) return c;
  }
  for (const b of ref.blackLotusTable || []) {
    if (matchEntry(b)) return b;
  }
  return null;
};

const getAbilityActiveEffects = (ab, ref = {}) => {
  if (!ab || ab.isActive === false) return [];
  const tpl = findAbilityTemplate(ab, ref);
  const chosenOpt = ab.subChoice
    ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
    : null;

  if (Array.isArray(ab.effects) && ab.effects.length > 0) return ab.effects;
  if (Array.isArray(chosenOpt?.effects) && chosenOpt.effects.length > 0) return chosenOpt.effects;
  if (Array.isArray(tpl?.effects) && tpl.effects.length > 0) return tpl.effects;
  return [];
};

/**
 * Evaluates optional tab/section visibility conditions.
 */
export const checkVisibility = (condition, rawData, context = {}) => {
  if (!condition) return true;
  if (condition === 'hasSpellcasting') {
    const ref = context?.systemConfig?.referenceData || {};
    const classDef = findClassDef(ref, rawData?.descriptors?.class);
    const hasCasterClass = Boolean(classDef?.castingStat || classDef?.spellcastingStat);
    return hasCasterClass || (rawData?.spells || []).length > 0;
  }
  return true;
};

export const resolveAbilityMaxUses = (tpl, rawData, context = {}) => {
  if (!tpl) return 0;
  if (tpl.usesFormula) {
    const resolved = resolveRollFormula(String(tpl.usesFormula), rawData, context);
    const num = Number(resolved);
    if (Number.isFinite(num)) return Math.max(0, Math.floor(num));
  }
  const fixed = Number(tpl.usesPerDay ?? tpl.uses?.max ?? 0);
  return Number.isFinite(fixed) && fixed > 0 ? Math.floor(fixed) : 0;
};

export const getAbilityUnlockLevel = (ab, allAbilities = []) => {
  if (
    ab?.grantedAtLevel !== undefined &&
    ab?.grantedAtLevel !== null &&
    ab?.grantedAtLevel !== ''
  ) {
    const n = Number(ab.grantedAtLevel);
    if (Number.isFinite(n)) return n;
  }

  const slotKey = String(ab?.slotKey || '');

  // Bonus talent slots (e.g. "bonus_talent_ab_tal_paladin_12_paragon_...") inherit parent's level
  if (slotKey.startsWith('bonus_talent_')) {
    const parentId = slotKey.replace('bonus_talent_', '');
    const parent = allAbilities.find((other) => other.id === parentId);
    if (parent && parent.id !== ab.id) {
      return getAbilityUnlockLevel(parent, allAbilities);
    }
  }

  // Sub-table slots (e.g. "ab_tal_..._sub_0") inherit parent's level
  const subMatch = slotKey.match(/^(ab_.+)_sub_\d+$/);
  if (subMatch) {
    const parent = allAbilities.find((other) => other.id === subMatch[1]);
    if (parent && parent.id !== ab.id) {
      return getAbilityUnlockLevel(parent, allAbilities);
    }
  }

  // Matches slot keys like "lvl_1_talent_0", "lvl_7_patron_boon", "talent_3", etc.
  const explicitLvlMatch = slotKey.match(/^lvl_(\d+)_/i);
  if (explicitLvlMatch) return Number(explicitLvlMatch[1]);

  const lvlMatch = slotKey.match(/(?:^|[_-])(\d{1,2})(?:$|[_-])/);
  if (lvlMatch) return Number(lvlMatch[1]);

  return 0;
};

export const filterActiveAbilities = (rawData) => {
  const level = Math.max(0, Number(rawData?.descriptors?.level ?? 1));
  const rawAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  return rawAbilities.filter((ab) => getAbilityUnlockLevel(ab, rawAbilities) <= level);
};

export const getMaxSpellTierAtLevel = (classDef, level) => {
  const lvl = Math.max(0, Number(level ?? 1));
  const table = classDef?.knownSpellsByLevel;
  if (!table || lvl < 1) return 0;

  const row = table[String(lvl)];
  if (!Array.isArray(row)) return 0;

  let highestUnlocked = 0;
  row.forEach((count, idx) => {
    if (Number(count) > 0) highestUnlocked = idx + 1;
  });
  return highestUnlocked;
};

export const buildAbilitiesList = (rawData, context = {}) => {
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const level = Math.max(0, Number(rawData?.descriptors?.level ?? 1));
  const rawAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const abilities = rawAbilities.filter((ab) => getAbilityUnlockLevel(ab, rawAbilities) <= level);
  const classDef = findClassDef(ref, rawData?.descriptors?.class);
  const { label: castLabel, mod: castMod } = getClassCastingStat(classDef, mods);
  const halfLevel = Math.floor(level / 2);

  // Delver
  const keenScavengerCount = Math.min(
    2,
    abilities.filter(
      (ab) =>
        ab.isActive !== false &&
        (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_delver_10_11_scavenger',
    ).length,
  );
  const scavengerRange = `${Math.max(3, 5 - keenScavengerCount)}–6`;
  const trustyBonus = 1 + halfLevel;

  // St. Ydris Knight
  const darkConduitCount = abilities.filter(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_kydris_2_possession',
  ).length;
  const demonicPossessionBonus = 1 + halfLevel + darkConduitCount;

  // Pit Fighter
  const crowdPleaserCount = abilities.filter(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_pf_10_11_flourish',
  ).length;
  const flourishFormula = `${1 + crowdPleaserCount}d6`;

  // Sea Wolf
  const hasDuality = abilities.some(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_sw_10_11_duality',
  );

  // Seer
  const threadsOfFateCount = abilities.filter(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_seer_10_11_destined',
  ).length;
  const destinedDieSteps = ['1d6', '1d8', '1d10', '1d12'];
  const destinedFormula =
    destinedDieSteps[Math.min(destinedDieSteps.length - 1, threadsOfFateCount)];

  // Ranger
  const herbalistAdvIds = new Set();
  const herbalistAdvNames = [];
  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const id = ab.catalogId || ab.id?.replace(/^ab_/, '');
    if (id === 'tal_ranger_10_11_herbalism' && ab.subChoice) {
      if (!herbalistAdvIds.has(ab.subChoice)) {
        herbalistAdvIds.add(ab.subChoice);
        const cleanName = String(ab.subChoiceLabel || ab.subChoice).replace(/\s*\(DC\s*\d+\)/i, '');
        herbalistAdvNames.push(cleanName);
      }
    }
  });

  // Thief
  const lethalBackstabCount = abilities.filter(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_thief_3_5_backstab',
  ).length;
  const backstabDiceCount = 1 + halfLevel + lethalBackstabCount;
  const equippedWeapon = (rawData?.inventory || []).find(
    (item) => item?.equipped && item?.damage && /d\d+/i.test(String(item.damage)),
  );
  const backstabDieSides = String(equippedWeapon?.damage || '').match(/d(\d+)/i)?.[1] || '6';
  const backstabFormula = `${backstabDiceCount}d${backstabDieSides}`;

  // 1. Aggregate cross-ability modifiers (abilityMod) from active talents/sub-choices
  const modMap = new Map();
  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const tpl = findAbilityTemplate(ab, ref);
    const chosenOpt = ab.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ab.subChoice)
      : null;

    const activeMod = ab.abilityMod || chosenOpt?.abilityMod || tpl?.abilityMod;
    if (activeMod && activeMod.targetAbilityId) {
      const cur = modMap.get(activeMod.targetAbilityId) || {
        usesBonus: 0,
        rollBonus: 0,
        rollEntries: [],
        extraDice: [],
      };
      cur.usesBonus += Number(activeMod.usesBonus) || 0;
      const rBonus = Number(activeMod.rollBonus) || 0;
      if (rBonus !== 0) {
        cur.rollBonus += rBonus;
        cur.rollEntries.push({
          source: formatLedgerSource(ab),
          value: rBonus > 0 ? `+${rBonus}` : `${rBonus}`,
        });
      }
      if (activeMod.extraDice) cur.extraDice.push(String(activeMod.extraDice));
      modMap.set(activeMod.targetAbilityId, cur);
    }
  });

  const tokenMap = {
    CAST_MOD: [`${castLabel} Modifier`, castMod],
    STR_MOD: ['STR Modifier', Number(mods.str) || 0],
    DEX_MOD: ['DEX Modifier', Number(mods.dex) || 0],
    CON_MOD: ['CON Modifier', Number(mods.con) || 0],
    INT_MOD: ['INT Modifier', Number(mods.int) || 0],
    WIS_MOD: ['WIS Modifier', Number(mods.wis) || 0],
    CHA_MOD: ['CHA Modifier', Number(mods.cha) || 0],
  };

  // Pre-count stackable copies per catalogId so primary never clamps current prematurely
  const stackCountByCatId = new Map();
  abilities.forEach((ab) => {
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const tpl = findAbilityTemplate(ab, ref) || ab;
    const baseMaxUses = resolveAbilityMaxUses(tpl, rawData, context);
    const canStack =
      Boolean(catId) &&
      baseMaxUses > 0 &&
      !(ab.rerollIfDuplicate || tpl.rerollIfDuplicate) &&
      tpl.stackUsesOnDuplicate !== false &&
      ab.stackUsesOnDuplicate !== false;
    if (canStack) {
      stackCountByCatId.set(catId, (stackCountByCatId.get(catId) || 0) + 1);
    }
  });

  // 2. Hydrate abilities and collapse duplicate daily-use talents into stacked uses
  const seenStackableByCatId = new Map();
  const output = [];

  abilities.forEach((ab) => {
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const tpl = findAbilityTemplate(ab, ref) || ab;
    const mod = modMap.get(catId) || {
      usesBonus: 0,
      rollBonus: 0,
      rollEntries: [],
      extraDice: [],
    };

    const baseMaxUses = resolveAbilityMaxUses(tpl, rawData, context);
    const canStackUses =
      Boolean(catId) &&
      baseMaxUses > 0 &&
      !(ab.rerollIfDuplicate || tpl.rerollIfDuplicate) &&
      tpl.stackUsesOnDuplicate !== false &&
      ab.stackUsesOnDuplicate !== false;

    const stackCount = canStackUses ? stackCountByCatId.get(catId) || 1 : 1;
    const totalMaxUses = baseMaxUses > 0 ? baseMaxUses * stackCount + mod.usesBonus : 0;

    if (canStackUses && seenStackableByCatId.has(catId)) {
      const primary = seenStackableByCatId.get(catId);
      const nextSeen = primary._seenCount + 1;
      const savedPrimaryMax = primary._savedMaxUses;
      const maxAtThisCopy = baseMaxUses * nextSeen + mod.usesBonus;

      // Only add uses for newly added copies not yet reflected in primary's saved max
      if (maxAtThisCopy > savedPrimaryMax) {
        const addedCur =
          ab.uses?.current !== undefined
            ? Math.min(baseMaxUses, Math.max(0, Number(ab.uses.current)))
            : baseMaxUses;
        const prevCur = primary.uses?.current !== undefined ? Number(primary.uses.current) : 0;
        primary.uses = {
          ...(primary.uses || {}),
          max: totalMaxUses,
          current: Math.min(totalMaxUses, Math.max(0, prevCur + addedCur)),
        };
      }

      primary._seenCount = nextSeen;
      primary.stackCount = stackCount;
      primary.costText = `${totalMaxUses}/Day`;
      return;
    }

    let nextUses = ab.uses;
    if (totalMaxUses > 0) {
      const prevCur = ab.uses?.current;
      const cur =
        prevCur === undefined || prevCur === null
          ? totalMaxUses
          : Math.min(totalMaxUses, Math.max(0, Number(prevCur)));
      nextUses = { ...(ab.uses || {}), current: cur, max: totalMaxUses };
    }

    const isScavenger = catId === 'feat_delver_scavenger';
    const isDemonicPossession = catId === 'feat_kydris_possession';
    const isHawkEye = catId === 'feat_ka_hawk_eye';
    const isTrustyGear = catId === 'feat_delver_trusty_gear' || catId === 'tal_delver_2_slots_gear';

    const extraEffectChips = [];
    if (isDemonicPossession) {
      extraEffectChips.push(`+${demonicPossessionBonus} Atk & Dmg (3 Rounds)`);
    }
    if (isHawkEye) {
      extraEffectChips.push(`+${1 + halfLevel} Ranged Atk & Dmg`);
    }
    if (isTrustyGear) {
      extraEffectChips.push(`+${trustyBonus} Checks / Attacks`);
    }
    if (catId === 'feat_sw_old_gods' && hasDuality) {
      extraEffectChips.push('Duality: Choose 2/Day');
    }

    const referenceTableHeaders = ab.referenceTableHeaders || tpl.referenceTableHeaders || null;
    let referenceTable = Array.isArray(tpl.referenceTable) ? tpl.referenceTable : null;
    if (catId === 'feat_ranger_herbalism' && referenceTable) {
      referenceTable = referenceTable.map((row) => ({
        ...row,
        hasAdvantage: herbalistAdvIds.has(row.id),
      }));
      if (herbalistAdvNames.length > 0) {
        extraEffectChips.push(`ADV: ${herbalistAdvNames.join(', ')}`);
      }
    }

    const resolvedCostText = isScavenger
      ? `${scavengerRange} on d6`
      : isDemonicPossession
        ? `${totalMaxUses || 3}/Day`
        : totalMaxUses > 0 && !ab.costText
          ? `${totalMaxUses}/Day`
          : ab.costText || tpl.costText || '';

    const resolvedDescription =
      isScavenger && keenScavengerCount > 0
        ? `When you expend the last of a consumable item you've carried since your last rest, roll a d6. On a ${scavengerRange}, you regain one use of that item.`
        : ab.description || tpl.description || '';

    const rollLabel = isScavenger ? `${scavengerRange} on d6` : '';

    // Prefer template formula if it still has tokens (e.g. "1d20+CHA_MOD") so we can itemize them
    const rawFormula =
      tpl.rollFormula && /_MOD\b/.test(tpl.rollFormula)
        ? tpl.rollFormula
        : ab.rollFormula || tpl.rollFormula || '';

    const ledger = [];
    let formulaWithMods = rawFormula;

    if (rawFormula) {
      Object.entries(tokenMap).forEach(([token, [label, val]]) => {
        if (new RegExp(`\\b${token}\\b`).test(rawFormula)) {
          ledger.push({
            source: label,
            value: val >= 0 ? `+${val}` : `${val}`,
          });
        }
      });

      if (mod.rollBonus !== 0) {
        formulaWithMods = `${rawFormula}${mod.rollBonus > 0 ? `+${mod.rollBonus}` : mod.rollBonus}`;
        ledger.push(...mod.rollEntries);
      }
    }

    let resolvedRollFormula = formulaWithMods
      ? resolveRollFormula(formulaWithMods, rawData, context)
      : '';

    if (catId === 'feat_pf_flourish') {
      resolvedRollFormula = flourishFormula;
      extraEffectChips.push(`Heal ${flourishFormula} HP`);
    }
    if (catId === 'feat_seer_destined') {
      resolvedRollFormula = destinedFormula;
      extraEffectChips.push(`+${destinedFormula} on Luck Token`);
    }
    if (catId === 'feat_thief_backstab') {
      resolvedRollFormula = backstabFormula;
      extraEffectChips.push(`+${backstabFormula} Dmg (Unaware)`);
    }

    const entry = {
      ...ab,
      originBadge: formatAbilityOrigin(ab, tpl),
      ...(nextUses ? { uses: nextUses } : {}),
      ...(resolvedRollFormula ? { rollFormula: resolvedRollFormula } : {}),
      ...(rollLabel ? { rollLabel } : {}),
      ...(extraEffectChips.length > 0 ? { extraEffectChips } : {}),
      ...(ledger.length > 0 ? { rollLedger: ledger } : {}),
      ...(resolvedCostText ? { costText: resolvedCostText } : {}),
      ...(resolvedDescription ? { description: resolvedDescription } : {}),
      ...(referenceTable ? { referenceTable } : {}),
      ...(referenceTableHeaders ? { referenceTableHeaders } : {}),
    };

    if (canStackUses) {
      entry.stackCount = stackCount;
      entry._seenCount = 1;
      entry._savedMaxUses = Number(ab.uses?.max) || 0;
      seenStackableByCatId.set(catId, entry);
    }

    output.push(entry);
  });

  return output;
};

/**
 * Automatically grants abilities/traits mandated by the character's current
 * Ancestry and Class, removing any outdated auto-granted abilities when
 * Ancestry or Class changes while preserving manually learned talents/feats.
 */
export const syncForcedAbilities = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const existingAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];

  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();

  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);

  // 1. Collect all managed trait/feature IDs across all ancestries & classes
  const allPossibleForcedIds = new Set();
  (ref.ancestries || []).forEach((anc) => {
    (anc.traits || []).forEach((t) => allPossibleForcedIds.add(t.id));
  });
  (ref.classes || []).forEach((cls) => {
    (cls.features || []).forEach((f) => allPossibleForcedIds.add(f.id));
  });

  // 2. Collect templates mandated by the current Ancestry + Class
  const activeTemplates = [
    ...(ancestryDef?.traits || []).map((t) => ({
      ...t,
      source: ancestryDef.name,
      category: t.category || 'Ancestry Trait',
    })),
    ...(classDef?.features || []).map((f) => ({
      ...f,
      source: classDef.name,
      category: f.category || 'Class Feature',
    })),
  ];

  const activeForcedIds = new Set(activeTemplates.map((t) => t.id));

  // 3. Remove outdated ancestry/class abilities; keep current & manual/rolled ones
  const preservedAbilities = existingAbilities.filter((ab) => {
    const refId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const isManagedForced = Boolean(ab.isForced) || allPossibleForcedIds.has(refId);
    if (!isManagedForced) return true;
    return activeForcedIds.has(refId);
  });

  const alreadyPresentIds = new Set(
    preservedAbilities.map((ab) => ab.catalogId || ab.id?.replace(/^ab_/, '')),
  );

  // 4. Add missing forced traits/features from the colocated definitions
  const newlyForcedAbilities = activeTemplates
    .filter((tpl) => !alreadyPresentIds.has(tpl.id))
    .map((tpl) => ({
      id: `ab_${tpl.id}`,
      catalogId: tpl.id,
      name: tpl.name,
      category: tpl.category,
      source: tpl.source || 'Shadowdark Core',
      costText: tpl.costText || '',
      rollFormula: tpl.rollFormula || '',
      description: tpl.description || '',
      isActive: true,
      isForced: true,
    }));

  return [...newlyForcedAbilities, ...preservedAbilities];
};

export const syncForcedSpells = (rawData, systemConfig, { clearClassSpells = false } = {}) => {
  const ref = systemConfig?.referenceData || {};
  const existingSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const level = Math.max(0, Number(rawData?.descriptors?.level ?? 1));

  const allForcedIds = new Set();
  (ref.classes || []).forEach((c) => {
    (c.forcedSpells || []).forEach((id) => allForcedIds.add(id));
  });

  const preservedSpells = existingSpells.filter((sp) => {
    if (sp.isForced || allForcedIds.has(sp.catalogId)) return false;
    if (!clearClassSpells) return true;
    if (sp.grantedByTalent) return false;
    return !sp.catalogId;
  });

  const classDef = findClassDef(ref, className);
  const forcedIds =
    level >= 1 && Array.isArray(classDef?.forcedSpells) ? classDef.forcedSpells : [];
  if (forcedIds.length === 0) return preservedSpells;

  const spellCatalog = ref.spells || [];
  const grantedSpells = forcedIds
    .map((spellId) => spellCatalog.find((s) => s.id === spellId))
    .filter(Boolean)
    .map((tpl) =>
      buildKnownSpellEntry(tpl, {
        id: `sp_${tpl.id}_innate`,
        level: tpl.level ?? 1,
        range: tpl.range || 'Near',
        isForced: true,
      }),
    );

  return [...grantedSpells, ...preservedSpells];
};
const matchesRollRange = (rangeExpr, rollTotal) => {
  if (rangeExpr === undefined || rangeExpr === null) return false;
  const parts = String(rangeExpr)
    .split('-')
    .map((n) => Number(n.trim()));
  if (parts.length === 1) return rollTotal === parts[0];
  return rollTotal >= parts[0] && rollTotal <= parts[1];
};

const resolveTalentEntry = (row, classDef, ref = {}) => {
  if (!row) return null;
  const abilities = ref.abilities || [];
  const classSlug = (classDef?.name || '').trim().toLowerCase();
  const rollSlug = String(row.roll || '').replace('-', '_');
  const rollPrefix = classSlug && rollSlug ? `tal_${classSlug}_${rollSlug}` : '';
  const id = row.id || row.talentId || rollPrefix;

  const catalogMatch =
    abilities.find((ab) => ab.id === row.id || ab.id === row.talentId) ||
    (rollPrefix ? abilities.find((ab) => ab.id?.startsWith(rollPrefix)) : null);

  const resolvedName =
    row.name ||
    row.effect ||
    row.label ||
    row.title ||
    catalogMatch?.name ||
    `${classDef?.name || 'Class'} Talent (${row.roll})`;

  const resolvedDescription =
    row.description ||
    row.details ||
    catalogMatch?.description ||
    (row.name && row.effect ? row.effect : '');

  return {
    id,
    name: resolvedName,
    category: row.category || catalogMatch?.category || 'Class Talent',
    source: classDef?.name || 'Shadowdark Core',
    costText: row.costText || catalogMatch?.costText || '',
    rollFormula: row.rollFormula || catalogMatch?.rollFormula || '',
    description: resolvedDescription,
    subChoice: row.subChoice || catalogMatch?.subChoice || null,
    ...(row.rerollIfDuplicate || catalogMatch?.rerollIfDuplicate
      ? { rerollIfDuplicate: true }
      : {}),
    ...(row.maxCopies || catalogMatch?.maxCopies
      ? { maxCopies: Number(row.maxCopies ?? catalogMatch.maxCopies) }
      : {}),
    ...(row.grantsTalentSlot || catalogMatch?.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
    ...(row.effects ? { effects: row.effects } : {}),
  };
};

const resolveConfigSubChoice = (ability, ancestryDef, classDef, rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const catId = ability.catalogId || ability.id?.replace(/^ab_/, '');

  // 1. Check Ancestry traits
  const matchedTrait = (ancestryDef?.traits || []).find(
    (t) => t.id === catId || t.name?.toLowerCase() === ability.name?.toLowerCase(),
  );

  // 2. Check Class features
  const matchedFeature = !matchedTrait
    ? (classDef?.features || []).find(
        (f) => f.id === catId || f.name?.toLowerCase() === ability.name?.toLowerCase(),
      )
    : null;

  // 3. Check Class talent table
  const matchedTalentRow =
    !matchedTrait && !matchedFeature
      ? (classDef?.talentTable || []).find(
          (r) =>
            (r.talentId || r.id) === catId || r.name?.toLowerCase() === ability.name?.toLowerCase(),
        )
      : null;

  // 4. Check Patron Boons, Corruption, Black Lotus & Universal Abilities
  const allPatronBoons = (ref.patrons || []).flatMap((p) => p.boonTable || []);
  const matchedSubTableOrCatalog =
    !matchedTrait && !matchedFeature && !matchedTalentRow
      ? [
          ...allPatronBoons,
          ...(ref.corruptionTable || []),
          ...(ref.blackLotusTable || []),
          ...(ref.abilities || []),
        ].find(
          (entry) =>
            entry.id === catId || entry.name?.toLowerCase() === ability.name?.toLowerCase(),
        )
      : null;

  const subCfg =
    matchedTrait?.subChoice ||
    matchedFeature?.subChoice ||
    matchedTalentRow?.subChoice ||
    matchedSubTableOrCatalog?.subChoice ||
    null;

  if (!subCfg) return null;

  const ownedSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const charLevel = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const unlockLevel = getAbilityUnlockLevel(ability, rawData?.abilities || []);
  const effectiveLevel = unlockLevel > 0 ? Math.min(unlockLevel, charLevel) : charLevel;

  if (subCfg.sourcePool === 'knownSpells') {
    const knownTierCap = getMaxSpellTierAtLevel(classDef, effectiveLevel);
    const eligibleSpells =
      knownTierCap > 0
        ? ownedSpells.filter((sp) => (Number(sp.level) || 1) <= knownTierCap)
        : ownedSpells;

    return {
      prompt: subCfg.prompt,
      options: eligibleSpells.map((sp) => ({
        id: sp.id,
        label: sp.name,
        detail: `Tier ${sp.level} • ${sp.description || ''}`.trim(),
      })),
    };
  }

  if (subCfg.sourcePool === 'availableClassSpells') {
    const anyClass = Boolean(subCfg.anyClass);
    const targetClassName = String(subCfg.spellClass || classDef?.name || '').trim();
    const targetClassLower = targetClassName.toLowerCase();
    const targetClassDef = targetClassName ? findClassDef(ref, targetClassName) : classDef;
    const alignmentLower = String(rawData?.descriptors?.alignment || '')
      .trim()
      .toLowerCase();

    // Highest spell tier unlocked at the talent's effectiveLevel (min. 1)
    let tierCap = null;
    if (subCfg.maxTier) {
      tierCap = Number(subCfg.maxTier);
    } else if (subCfg.halfLevelTier) {
      const knownCap = getMaxSpellTierAtLevel(targetClassDef, effectiveLevel);
      const halfCap = Math.max(1, Math.floor(effectiveLevel / 2));
      tierCap = knownCap > 0 ? Math.min(knownCap, halfCap) : halfCap;
    } else if (!anyClass && targetClassDef?.knownSpellsByLevel) {
      tierCap = Math.max(1, getMaxSpellTierAtLevel(targetClassDef, effectiveLevel));
    }

    const options = (ref.spells || [])
      .filter((sp) => {
        if (tierCap !== null && Number(sp.level) > tierCap) return false;
        if (!anyClass && !matchesSpellClassAndAlignment(sp, targetClassLower, alignmentLower)) {
          return false;
        }
        return !ownedSpells.some((owned) => (owned.catalogId || owned.name) === (sp.id || sp.name));
      })
      .sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''), undefined, {
          sensitivity: 'base',
        }),
      )
      .map((sp) => {
        const spellClasses = sp.prerequisites?.descriptors?.class || [];
        return {
          id: sp.id,
          spellId: sp.id,
          label: `[Tier ${sp.level}] ${sp.name}`,
          detail: [spellClasses.length > 0 ? spellClasses.join(' / ') : '', sp.description || '']
            .filter(Boolean)
            .join(' • '),
        };
      });

    return { prompt: subCfg.prompt, options };
  }
  if (subCfg.sourcePool === 'weapons') {
    return {
      prompt: subCfg.prompt,
      options: (ref.weapons || []).map((w) => ({
        id: w.id,
        label: w.name,
        detail: `${w.damage || ''} ${w.damageType || ''} (${w.range || 'Close'})`.trim(),
      })),
    };
  }

  if (subCfg.sourcePool === 'weaponsAndArmor') {
    return {
      prompt: subCfg.prompt,
      options: [
        ...(ref.weapons || []).map((w) => ({
          id: w.id,
          label: w.name,
          detail: `Weapon — ${w.damage || ''} (${w.range || 'Close'})`.trim(),
        })),
        ...(ref.armor || []).map((a) => ({
          id: a.id,
          label: a.name,
          detail: `Armor — Base AC ${a.baseAc ?? `+${a.acBonus || 0}`}`,
        })),
      ],
    };
  }

  if (subCfg.sourcePool === 'allowedWeapons') {
    const profSummary = calcEquipmentProficiencies(rawData, systemConfig);
    const allowedText = String(profSummary?.allowed_weapons?.value || '').toLowerCase();
    const allowAllWeapons = allowedText === 'all weapons';
    const allowedList = allowedText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedWeapons = (ref.weapons || []).filter((w) => {
      if (allowAllWeapons) return true;
      const wName = String(w.name || '').toLowerCase();
      return allowedList.some((allowed) => wName === allowed || wName.includes(allowed));
    });

    return {
      prompt: subCfg.prompt,
      options: allowedWeapons.map((w) => ({
        id: w.id,
        label: w.name,
        detail: `${w.damage || ''} ${w.damageType || ''} (${w.range || 'Close'})`.trim(),
      })),
    };
  }

  if (subCfg.sourcePool === 'allowedWeaponsAndGear') {
    const profSummary = calcEquipmentProficiencies(rawData, systemConfig);
    const allowedText = String(profSummary?.allowed_weapons?.value || '').toLowerCase();
    const allowAllWeapons = allowedText === 'all weapons';
    const allowedList = allowedText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedWeapons = (ref.weapons || []).filter((w) => {
      if (allowAllWeapons) return true;
      const wName = String(w.name || '').toLowerCase();
      return allowedList.some((allowed) => wName === allowed || wName.includes(allowed));
    });

    const gearItems = (ref.items || ref.gear || []).filter(
      (g) => (g.category || '').toLowerCase() === 'adventuring gear',
    );

    return {
      prompt: subCfg.prompt,
      options: [
        ...allowedWeapons.map((w) => ({
          id: w.id,
          label: w.name,
          detail: `Weapon — ${w.damage || ''} ${w.damageType || ''} (${w.range || 'Close'})`.trim(),
        })),
        ...gearItems.map((g) => ({
          id: g.id,
          label: g.name,
          detail: `Gear — ${g.description || g.category || 'Adventuring Gear'}`,
        })),
      ],
    };
  }

  if (subCfg.sourcePool === 'allowedArmor') {
    const profSummary = calcEquipmentProficiencies(rawData, systemConfig);
    const allowedText = String(profSummary?.allowed_armor?.value || '').toLowerCase();
    const allowAllArmor = allowedText.includes('all armor');
    const allowedList = allowedText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedArmors = (ref.armor || []).filter((a) => {
      const aName = String(a.name || '').toLowerCase();
      if (aName.includes('mithral')) return false;
      if (allowAllArmor) return true;
      const aCat = String(a.category || '').toLowerCase();
      return allowedList.some(
        (allowed) =>
          aName === allowed ||
          aName.includes(allowed) ||
          (allowed === 'shields' && aCat === 'shield'),
      );
    });

    return {
      prompt: subCfg.prompt,
      options: allowedArmors
        .sort((a, b) =>
          String(a.name || '').localeCompare(String(b.name || ''), undefined, {
            sensitivity: 'base',
          }),
        )
        .map((a) => ({
          id: a.id,
          label: a.name,
          detail:
            a.category === 'Shield'
              ? `Grants AC bonus when wielding ${a.name} (+${a.acBonus || 2} AC base).`
              : `Grants AC bonus when wearing ${a.name} (AC ${a.baseAc ?? 10}${a.addsDex ? ' + DEX' : ''}).`,
        })),
    };
  }

  if (subCfg.sourcePool === 'unproficientEquipment') {
    const ownedAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
    const allowedWeapons = new Set(
      (classDef?.weaponsAllowed || []).map((w) => String(w).trim().toLowerCase()),
    );
    const allowedArmor = new Set(
      (classDef?.armorAllowed || []).map((a) => String(a).trim().toLowerCase()),
    );

    // Include any weapon/armor proficiencies already granted by prior abilities
    ownedAbilities.forEach((ab) => {
      if (ab.isActive === false) return;
      (Array.isArray(ab.grantsWeapons) ? ab.grantsWeapons : []).forEach((w) =>
        allowedWeapons.add(String(w).trim().toLowerCase()),
      );
      (Array.isArray(ab.grantsArmor) ? ab.grantsArmor : []).forEach((a) =>
        allowedArmor.add(String(a).trim().toLowerCase()),
      );
    });

    const hasAllWeapons = [...allowedWeapons].some((w) => w.includes('all'));
    const hasAllArmor = [...allowedArmor].some((a) => a.includes('all'));

    const weaponOptions = hasAllWeapons
      ? []
      : (ref.weapons || [])
          .filter(
            (w) =>
              !allowedWeapons.has(
                String(w.name || '')
                  .trim()
                  .toLowerCase(),
              ),
          )
          .map((w) => ({
            id: w.id,
            label: `${w.name} (Weapon)`,
            detail: `${w.damage || ''} ${w.damageType || ''} (${w.range || 'Close'})`.trim(),
            grantsWeapons: [w.name],
          }));

    const armorOptions = hasAllArmor
      ? []
      : (ref.armor || [])
          .filter(
            (a) =>
              !allowedArmor.has(
                String(a.name || '')
                  .trim()
                  .toLowerCase(),
              ),
          )
          .map((a) => ({
            id: a.id,
            label: `${a.name} (Armor)`,
            detail: a.acText || (a.baseAc ? `AC ${a.baseAc}` : 'Armor'),
            grantsArmor: [a.name],
          }));

    return {
      prompt: subCfg.prompt,
      options: [...armorOptions, ...weaponOptions].sort((a, b) =>
        a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }),
      ),
    };
  }

  if (subCfg.sourcePool === 'patrons') {
    return {
      prompt: subCfg.prompt,
      options: (ref.patrons || []).map((p) => ({
        id: p.id,
        label: p.name,
        detail: p.description || '',
      })),
    };
  }

  return subCfg;
};

export const rerollClassTalents = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const existingAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];

  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();

  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);

  // Collect all talent IDs across all classes so old class talents are cleanly stripped
  const allClassTalentIds = new Set();
  (ref.classes || []).forEach((cls) => {
    (cls.talentTable || []).forEach((row) => {
      const resolved = resolveTalentEntry(row, cls, ref);
      if (resolved?.id) allClassTalentIds.add(resolved.id);
      if (row.id) allClassTalentIds.add(row.id);
      if (row.talentId) allClassTalentIds.add(row.talentId);
    });
  });

  // Keep forced ancestry/class features and custom/agnostic abilities; strip old class talents
  const nonClassTalents = existingAbilities.filter((ab) => {
    if (ab.isForced) return true;
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const isOldClassTalent =
      Boolean(ab.slotKey) || ab.category === 'Class Talent' || allClassTalentIds.has(catId);
    return !isOldClassTalent;
  });

  if (level < 1 || !Array.isArray(classDef?.talentTable) || classDef.talentTable.length === 0) {
    return nonClassTalents;
  }

  // Roll fresh 2d6 talents for every earned odd level (1, 3, 5, 7, 9)
  const earnedOddLevels = [1, 3, 5, 7, 9].filter((l) => l <= level);
  const newlyRolledTalents = [];

  earnedOddLevels.forEach((lvl) => {
    const rollsForLevel = lvl === 1 && ancestryDef?.extraTalentAtLevel1 ? 2 : 1;

    for (let s = 0; s < rollsForLevel; s += 1) {
      const tRoll = rollDice(2, 6).total;
      const matchedRow = classDef.talentTable.find((row) => matchesRollRange(row.roll, tRoll));
      const talentTemplate = resolveTalentEntry(matchedRow, classDef, ref);

      if (talentTemplate) {
        newlyRolledTalents.push({
          id: `ab_${talentTemplate.id}_lvl${lvl}_${s}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          catalogId: talentTemplate.id,
          slotKey: `lvl_${lvl}_talent_${s}`,
          rolled2d6: tRoll,
          name: talentTemplate.name,
          category: talentTemplate.category || 'Class Talent',
          source: talentTemplate.source || classDef.name,
          rollFormula: talentTemplate.rollFormula || '',
          description: talentTemplate.description || '',
          isActive: true,
          isForced: false,
        });
      }
    }
  });

  return [...nonClassTalents, ...newlyRolledTalents];
};

const hasDuplicateAbility = (
  abilities = [],
  candidateId,
  candidateName = '',
  excludeAbilityId = null,
  maxAllowedCopies = 1,
) => {
  const normId = String(candidateId || '')
    .trim()
    .toLowerCase();
  const normName = String(candidateName || '')
    .trim()
    .toLowerCase();
  if (!normId && !normName) return false;

  const existingCount = abilities.filter((ab) => {
    if (excludeAbilityId && ab.id === excludeAbilityId) return false;
    const abCatId = String(ab.catalogId || ab.id?.replace(/^ab_/, '') || '')
      .trim()
      .toLowerCase();
    const abName = String(ab.name || '')
      .trim()
      .toLowerCase();
    return (normId && abCatId === normId) || (normName && abName === normName);
  }).length;

  return existingCount >= Math.max(1, Number(maxAllowedCopies) || 1);
};

export const createCompanionFromTemplate = (template, overrides = {}, context = {}) => {
  const baseMaxHp = Math.max(1, Number(overrides.baseMaxHp ?? overrides.maxHp ?? template.hp) || 1);
  const charLevel = Math.max(0, Number(context?.characterLevel ?? 1));
  const bonusLevels = overrides.scalesWithHalfLevel ? Math.floor(charLevel / 2) : 0;
  const initialMaxHp = baseMaxHp + bonusLevels * 4;

  return {
    id: `comp_${template.id || 'custom'}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    catalogId: template.id || null,
    name: overrides.name || template.name || 'Companion',
    species: template.name || overrides.species || 'Creature',
    role: overrides.role || template.role || 'Companion',
    level: Number(overrides.level ?? template.level ?? 1),
    ac: Number(overrides.ac ?? template.ac ?? 10),
    baseMaxHp,
    hp: {
      current: Number(overrides.currentHp ?? initialMaxHp),
      max: baseMaxHp,
    },
    movement: overrides.movement || template.movement || 'Near',
    alignment: overrides.alignment || template.alignment || 'Neutral',
    gearSlots: Number(overrides.gearSlots ?? template.gearSlots ?? 0),
    scalesWithHalfLevel: Boolean(overrides.scalesWithHalfLevel ?? template.scalesWithHalfLevel),
    riderAcBonusHalfLevel: Boolean(
      overrides.riderAcBonusHalfLevel ?? template.riderAcBonusHalfLevel,
    ),
    isMounted: Boolean(overrides.isMounted),
    stats: {
      str: Number(overrides.stats?.str ?? template.stats?.str ?? 0),
      dex: Number(overrides.stats?.dex ?? template.stats?.dex ?? 0),
      con: Number(overrides.stats?.con ?? template.stats?.con ?? 0),
      int: Number(overrides.stats?.int ?? template.stats?.int ?? 0),
      wis: Number(overrides.stats?.wis ?? template.stats?.wis ?? 0),
      cha: Number(overrides.stats?.cha ?? template.stats?.cha ?? 0),
    },
    attacks: Array.isArray(overrides.attacks)
      ? overrides.attacks
      : Array.isArray(template.attacks)
        ? template.attacks.map((a) => ({ ...a }))
        : [],
    traits: Array.isArray(overrides.traits)
      ? overrides.traits
      : Array.isArray(template.traits)
        ? template.traits.map((t) => ({ ...t }))
        : [],
    inventory: Array.isArray(overrides.inventory) ? overrides.inventory : [],
    notes: overrides.notes || '',
  };
};

export const buildCompanions = (rawData, context = {}) => {
  const { systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const rawLevel = rawData?.descriptors?.level;
  const charLevel = Math.max(0, Number(rawLevel !== undefined && rawLevel !== '' ? rawLevel : 1));
  const halfLevel = Math.floor(charLevel / 2);

  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const startCfg = classDef?.startingCompanion || null;

  const list = Array.isArray(rawData?.companions) ? rawData.companions : [];

  return list.map((comp) => {
    const scalesWithHalfLevel = Boolean(
      comp.scalesWithHalfLevel || (startCfg?.scalesWithHalfLevel && comp.role === 'Mount'),
    );
    const riderAcBonusHalfLevel = Boolean(
      comp.riderAcBonusHalfLevel || (startCfg?.riderAcBonusHalfLevel && comp.role === 'Mount'),
    );

    const bonusLevels = scalesWithHalfLevel ? halfLevel : 0;
    const baseLevel = Number(comp.level) || 0;
    const effectiveLevel = baseLevel + bonusLevels;

    const baseMaxHp = Math.max(1, Number(comp.baseMaxHp ?? comp.hp?.max ?? comp.hp ?? 1));
    const effectiveMaxHp = baseMaxHp + bonusLevels * 4;
    const rawCurrentHp = comp.hp?.current !== undefined ? Number(comp.hp.current) : effectiveMaxHp;
    const effectiveCurrentHp = Math.min(effectiveMaxHp, Math.max(0, rawCurrentHp));

    // Saddlebags & Wagon gear slot calculation (first Saddle and first Wagon on a mount = 0 slots)
    const inv = Array.isArray(comp.inventory) ? comp.inventory : [];
    let hasWagon = false;
    let freeSaddleUsed = false;
    let freeWagonUsed = false;
    let usedSlots = 0;

    const processedInventory = inv.map((item) => {
      const nameLower = String(item.name || '').toLowerCase();
      const qty = Math.max(1, Number(item.quantity) || 1);
      const isMount = comp.role === 'Mount';

      if (isMount && nameLower.includes('wagon')) {
        hasWagon = true;
        const paidQty = freeWagonUsed ? qty : Math.max(0, qty - 1);
        freeWagonUsed = true;
        const itemSlots = paidQty * (Number(item.slots) || 15);
        usedSlots += itemSlots;
        return { ...item, computedSlots: itemSlots };
      }

      if (isMount && nameLower.includes('saddle')) {
        const paidQty = freeSaddleUsed ? qty : Math.max(0, qty - 1);
        freeSaddleUsed = true;
        const itemSlots = paidQty * (Number(item.slots) || 1);
        usedSlots += itemSlots;
        return { ...item, computedSlots: itemSlots };
      }

      const perSlot = Number(item.perSlot) || 0;
      const unitSlots = item.slots !== undefined ? Number(item.slots) : 1;
      const itemSlots = perSlot > 1 ? Math.ceil(qty / perSlot) : qty * unitSlots;
      usedSlots += itemSlots;
      return { ...item, computedSlots: itemSlots };
    });

    const baseSlots = Math.max(0, Number(comp.gearSlots) || 0);
    const maxGearSlots = baseSlots + (hasWagon ? 15 : 0);

    const riderAcBonus = comp.isMounted && riderAcBonusHalfLevel ? halfLevel : 0;
    const baseAc = Number(comp.ac) || 10;

    return {
      ...comp,
      ac: baseAc + riderAcBonus,
      baseAc,
      baseMaxHp,
      effectiveLevel,
      bonusLevels,
      hp: {
        current: effectiveCurrentHp,
        max: effectiveMaxHp,
      },
      hasWagon,
      usedSlots,
      maxGearSlots,
      riderAcBonus,
      inventory: processedInventory,
    };
  });
};

/**
 * Deducts carousing gold (unless waived), applies XP, Luck Tokens, coin winnings,
 * and logs a journal/milestone entry on the character.
 */
export const getCarouseBonus = (rawData, systemConfig = {}) => {
  const ref = systemConfig?.referenceData || {};
  return (rawData?.abilities || []).reduce((sum, ab) => {
    if (ab.isActive === false) return sum;
    const tpl = findAbilityTemplate(ab, ref);
    const bonus = Number(ab.carouseBonus ?? tpl?.carouseBonus ?? 0);
    return sum + (Number.isFinite(bonus) ? bonus : 0);
  }, 0);
};

export const resolveCarouse = (
  rawData,
  { tier, partyMembers = 1, dieRoll, totalRoll, outcome, waiveCost = false, systemConfig = {} },
) => {
  const currencies = systemConfig?.wealth?.currencies || [];
  let nextWealth = { ...(rawData.wealth || {}) };

  const safePartySize = Math.max(1, Math.floor(Number(partyMembers) || 1));
  const fullTierBase = parseCostToBase(`${tier?.costGp || 0} gp`, currencies);
  const shareBaseCost = waiveCost ? 0 : Math.ceil(fullTierBase / safePartySize);

  // 1. Deduct this character's split share of the carousing cost (making change in SP/CP if needed)
  if (shareBaseCost > 0 && currencies.length > 0) {
    const baseCurrency = currencies.find((c) => c.isBase) || currencies[currencies.length - 1];
    const deducted = adjustCharacterWealth(
      nextWealth,
      { [baseCurrency.id]: shareBaseCost },
      'lose',
      currencies,
    );
    if (!deducted) return null; // Insufficient funds
    nextWealth = deducted;
  }

  // 2. Apply percentage wealth fines/losses from remaining total wealth
  const lossPct = Number(outcome?.wealthLossPercent) || 0;
  if (lossPct > 0 && currencies.length > 0) {
    const currentMap = normalizeWealthMap(nextWealth, currencies);
    const remainingBase = calculateTotalBaseValue(currentMap, currencies);
    const lostBase = Math.round(remainingBase * (lossPct / 100));
    nextWealth = simplifyBaseToCoins(Math.max(0, remainingBase - lostBase), currencies);
  }

  // 3. Grant XP
  const xpGained = Number(outcome?.xp) || 0;
  const currentXp = Number(rawData?.descriptors?.xp) || 0;
  const nextDescriptors = {
    ...(rawData.descriptors || {}),
    xp: currentXp + xpGained,
  };

  // 4. Grant Luck Tokens (clamped to maxPips)
  const luckDelta = Number(outcome?.luckDelta) || 0;
  const luckDef = (systemConfig?.pipTrackers || []).find((p) => p.id === 'luck_token');
  const maxLuck = luckDef?.maxPips ?? 4;
  const prevLuck = rawData?.resources?.luck_token || { current: 0, max: maxLuck };
  const nextLuckCurrent = Math.min(
    maxLuck,
    Math.max(0, (Number(prevLuck.current) || 0) + luckDelta),
  );

  const carouseBonus = getCarouseBonus(rawData, systemConfig);
  const expectedTotal = Number(dieRoll) + (Number(tier?.bonus) || 0) + carouseBonus;
  const resolvedTotal = Number(totalRoll) === expectedTotal ? Number(totalRoll) : expectedTotal;

  // 5. Log Carousing entry in Journal
  const today = new Date().toISOString().slice(0, 10);
  const shareFormatted = formatBaseToCoins(shareBaseCost, currencies);
  const splitNote =
    safePartySize > 1
      ? `${shareFormatted} share (${tier?.costGp ?? 0} gp split ${safePartySize} ways)`
      : `${shareFormatted}`;

  const bonusNote = carouseBonus !== 0 ? ` + ${carouseBonus} (Talent)` : '';
  const logTitle = `Carousing (${tier?.costGp ?? 0} gp Tier) — ${today}`;
  const logBody = [
    `Spent ${splitNote} • Rolled ${dieRoll} + ${tier?.bonus ?? 0}${bonusNote} = ${resolvedTotal}.`,
    `Outcome: ${outcome?.outcome || ''}`,
    `Benefit: ${outcome?.benefit || ''}`,
  ]
    .filter(Boolean)
    .join('\n');

  const existingNotes = Array.isArray(rawData.notes) ? rawData.notes : [];
  const newNote = {
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: logTitle,
    content: logBody,
    updatedAt: today,
  };

  return {
    ...rawData,
    descriptors: nextDescriptors,
    wealth: nextWealth,
    resources: {
      ...(rawData.resources || {}),
      luck_token: {
        ...prevLuck,
        current: nextLuckCurrent,
        max: maxLuck,
      },
    },
    notes: [newNote, ...existingNotes],
  };
};

/**
 * Resolves a Shadowdark Downtime activity attempt:
 * - Deducts 50 gp if costGp > 0 and !waiveCost (returns null if insufficient funds).
 * - On failure: increments `downtimeFailures[activity.id]` so next attempt is -3 DC.
 * - On success: resets `downtimeFailures[activity.id]` and applies mechanical effect.
 * - Logs the attempt to character Journal (`notes`).
 */
const DIE_STEP_LADDER = ['1d4', '1d6', '1d8', '1d10', '1d12'];

const stepUpWeaponDie = (dieStr = '1d6', maxSides = 12) => {
  const normalized = String(dieStr || '1d6')
    .toLowerCase()
    .trim();
  const match = normalized.match(/(\d*)d(\d+)/);
  if (!match) return normalized;
  const count = match[1] || '1';
  const sides = Number(match[2]) || 6;
  const curIdx = DIE_STEP_LADDER.indexOf(`1d${sides}`);
  if (curIdx === -1) {
    const nextSides = Math.min(maxSides, sides + 2);
    return `${count}d${nextSides}`;
  }
  const nextEntry = DIE_STEP_LADDER[Math.min(DIE_STEP_LADDER.length - 1, curIdx + 1)];
  const nextSides = Number(nextEntry.replace('1d', ''));
  return `${count}d${Math.min(maxSides, nextSides)}`;
};

export const resolveDowntime = (
  rawData,
  {
    activity,
    categoryLabel = 'Downtime',
    passed = false,
    rollDetails = null, // { dieRoll, mod, total, dc, statLabel } or null if manual
    waiveCost = false,
    choices = {},
    systemConfig = {},
  },
) => {
  if (!activity) return rawData;

  const currencies = systemConfig?.wealth?.currencies || [];
  let nextWealth = { ...(rawData.wealth || {}) };
  const costGp = waiveCost ? 0 : Math.max(0, Number(activity.costGp) || 0);

  if (costGp > 0 && currencies.length > 0) {
    const baseCurrency = currencies.find((c) => c.isBase) || currencies[currencies.length - 1];
    const baseCost = parseCostToBase(`${costGp} gp`, currencies);
    const deducted = adjustCharacterWealth(
      nextWealth,
      { [baseCurrency.id]: baseCost },
      'lose',
      currencies,
    );
    if (!deducted) return null; // Insufficient funds
    nextWealth = deducted;
  }

  const prevFailures = { ...(rawData.downtimeFailures || {}) };
  const prevTrainingLog = { ...(rawData.martialTrainingLog || {}) };
  let nextDescriptors = { ...(rawData.descriptors || {}) };
  let nextInventory = Array.isArray(rawData.inventory) ? [...rawData.inventory] : [];
  let nextSpells = Array.isArray(rawData.spells) ? [...rawData.spells] : [];
  let nextConditions = rawData.conditions ? { ...rawData.conditions } : {};
  let nextAbilities = Array.isArray(rawData.abilities) ? [...rawData.abilities] : [];
  let nextActiveBuffs = Array.isArray(rawData.activeBuffs) ? [...rawData.activeBuffs] : [];
  let outcomeSummary = '';

  if (!passed) {
    prevFailures[activity.id] = (Number(prevFailures[activity.id]) || 0) + 1;
    const stepReduction = Number(prevFailures[activity.id]) * 3;
    const nextDc = Math.max(9, (Number(activity.dc) || 12) - stepReduction);
    outcomeSummary = [
      `Failed ${activity.label}.`,
      activity.failNote || '',
      `Next attempt DC reduced to DC ${nextDc} (-${stepReduction}).`,
    ]
      .filter(Boolean)
      .join(' ');
  } else {
    // Reset failure counter on success
    delete prevFailures[activity.id];

    const type = activity.effectType;
    if (type === 'renown_delta') {
      const delta = Number(activity.renownDelta) || 1;
      const prevRenown = Number(nextDescriptors.renown) || 0;
      nextDescriptors.renown = prevRenown + delta;
      outcomeSummary = `Renown ${delta >= 0 ? '+' : ''}${delta} (now ${nextDescriptors.renown}).`;
    } else if (type === 'xp_gain') {
      const gain = Number(activity.xpGain) || 2;
      nextDescriptors.xp = (Number(nextDescriptors.xp) || 0) + gain;
      outcomeSummary = `Gained ${gain} XP (now ${nextDescriptors.xp} XP).`;
    } else if (type === 'reroll_talent') {
      const targetId = choices.rerollAbilityId;
      const oldAbility = nextAbilities.find((ab) => ab.id === targetId);
      const className = String(rawData?.descriptors?.class || '')
        .trim()
        .toLowerCase();
      const ancestryName = String(rawData?.descriptors?.ancestry || '')
        .trim()
        .toLowerCase();
      const classDef = (systemConfig?.referenceData?.classes || []).find(
        (c) => c.name.toLowerCase() === className,
      );
      const ancestryDef = (systemConfig?.referenceData?.ancestries || []).find(
        (a) => a.name.toLowerCase() === ancestryName,
      );

      if (oldAbility && Array.isArray(classDef?.talentTable) && classDef.talentTable.length > 0) {
        const ref = systemConfig?.referenceData || {};
        const oldCatId = String(oldAbility.catalogId || oldAbility.id?.replace(/^ab_/, '') || '')
          .trim()
          .toLowerCase();
        const oldName = String(oldAbility.name || '')
          .trim()
          .toLowerCase();

        // Roll 2d6 excluding the current talent (and respecting rerollIfDuplicate)
        let rolledNumber = null;
        let talentTemplate = null;
        const remainingAbilities = nextAbilities.filter((ab) => ab.id !== oldAbility.id);

        for (let attempt = 0; attempt < 40; attempt += 1) {
          const candidateRoll = rollDice(2, 6).total;
          const matchedRow = classDef.talentTable.find((row) =>
            matchesRollRange(row.roll, candidateRoll),
          );
          const resolved = resolveTalentEntry(matchedRow, classDef, ref);
          if (!resolved) continue;

          const resId = String(resolved.id || '')
            .trim()
            .toLowerCase();
          const resName = String(resolved.name || '')
            .trim()
            .toLowerCase();
          const isSameTalent = (oldCatId && resId === oldCatId) || (oldName && resName === oldName);
          const isDup =
            Boolean(matchedRow?.rerollIfDuplicate || resolved?.rerollIfDuplicate) &&
            hasDuplicateAbility(
              remainingAbilities,
              resolved.id,
              resolved.name,
              null,
              matchedRow?.maxCopies ?? resolved?.maxCopies ?? 1,
            );

          if (!isSameTalent && (!isDup || attempt === 39)) {
            rolledNumber = candidateRoll;
            talentTemplate = resolved;
            break;
          }
        }

        if (talentTemplate) {
          const matchedTableRow = classDef.talentTable.find(
            (r) => resolveTalentEntry(r, classDef, ref)?.id === talentTemplate.id,
          );
          const newAbility = {
            id: `ab_${talentTemplate.id}_${Date.now()}`,
            catalogId: talentTemplate.id,
            slotKey: oldAbility.slotKey || null,
            grantedAtLevel: oldAbility.grantedAtLevel ?? null,
            rolled2d6: rolledNumber,
            name: talentTemplate.name,
            category: talentTemplate.category || 'Class Talent',
            source: talentTemplate.source || classDef.name,
            costText: talentTemplate.costText || '',
            rollFormula: talentTemplate.rollFormula || '',
            description: talentTemplate.description || '',
            isActive: true,
            isForced: false,
            ...(matchedTableRow?.rerollIfDuplicate || talentTemplate.rerollIfDuplicate
              ? { rerollIfDuplicate: true }
              : {}),
            ...(talentTemplate.statBonus ? { statBonus: talentTemplate.statBonus } : {}),
            ...(Array.isArray(talentTemplate.effects) ? { effects: talentTemplate.effects } : {}),
            ...(Array.isArray(talentTemplate.resistances)
              ? { resistances: talentTemplate.resistances }
              : {}),
            ...(Array.isArray(talentTemplate.immunities)
              ? { immunities: talentTemplate.immunities }
              : {}),
            ...(Array.isArray(talentTemplate.advantageOn)
              ? { advantageOn: talentTemplate.advantageOn }
              : {}),
            ...(talentTemplate.abilityMod ? { abilityMod: talentTemplate.abilityMod } : {}),
            ...(talentTemplate.grantWeapon ? { grantWeapon: talentTemplate.grantWeapon } : {}),
            ...(talentTemplate.weaponDieOverride
              ? { weaponDieOverride: talentTemplate.weaponDieOverride }
              : {}),
            ...(talentTemplate.grantProficiency
              ? { grantProficiency: talentTemplate.grantProficiency }
              : {}),
            ...(talentTemplate.subTableGrant || matchedTableRow?.subTableGrant
              ? { subTableGrant: talentTemplate.subTableGrant || matchedTableRow.subTableGrant }
              : {}),
            ...(talentTemplate.extraHpDie || matchedTableRow?.extraHpDie
              ? { extraHpDie: talentTemplate.extraHpDie || matchedTableRow.extraHpDie }
              : {}),
            ...(talentTemplate.grantsTalentSlot || matchedTableRow?.grantsTalentSlot
              ? { grantsTalentSlot: true }
              : {}),
          };

          nextAbilities = [...remainingAbilities, newAbility];

          // Clean up any old bonus HP die roll and roll a new one if applicable
          if (oldAbility.extraHpDie && rawData.hpRolls?.[`boon_${oldAbility.id}`]) {
            const nextHpRolls = { ...(rawData.hpRolls || {}) };
            delete nextHpRolls[`boon_${oldAbility.id}`];
            rawData = { ...rawData, hpRolls: nextHpRolls };
          }
          if (newAbility.extraHpDie) {
            rawData = {
              ...rawData,
              hpRolls: {
                ...(rawData.hpRolls || {}),
                [`boon_${newAbility.id}`]: rollBonusHpDie(
                  newAbility.extraHpDie,
                  classDef,
                  ancestryDef,
                ),
              },
            };
          }

          outcomeSummary = `Rerolled ${oldAbility.name} → ${newAbility.name} (2d6: ${rolledNumber}).`;
        } else {
          outcomeSummary = `No alternate talent available to replace ${oldAbility.name}.`;
        }
      } else {
        outcomeSummary = 'No eligible prior talent selected to reroll.';
      }
    } else if (type === 'remove_condition') {
      const condKey = choices.conditionKey;
      if (condKey && nextConditions[condKey]) {
        const condName = nextConditions[condKey].name || condKey;
        delete nextConditions[condKey];
        outcomeSummary = `Ended condition/curse: ${condName}.`;
      } else {
        outcomeSummary = 'Cleared one curse or affliction.';
      }
    } else if (type === 'rumor') {
      const target = choices.rumorTarget || 'target NPC';
      const dir = choices.rumorDirection === 'decrease' ? -1 : 1;
      outcomeSummary = `Rumor spread about ${target} (${dir > 0 ? '+1' : '-1'} renown).`;
    } else if (type === 'buff_note') {
      const label = activity.buffLabel || activity.label;
      nextActiveBuffs.push({
        id: `dt_buff_${Date.now()}`,
        targetType: 'note',
        targetId: activity.id,
        value: 0,
        rollMode: 'advantage',
        source: label,
        duration: 'Until used',
      });
      outcomeSummary = `Granted: ${label}.`;
    } else if (type === 'weapon_training_split' || type === 'weapon_training_both') {
      const weaponName = String(choices.weaponName || '').trim();
      const splitChoice = choices.splitChoice === 'damage' ? 'damage' : 'hit';
      if (weaponName) {
        const key = weaponName.toLowerCase();
        const curLog = { ...(prevTrainingLog[key] || { hit: 0, damage: 0, dieUpgrades: 0 }) };
        const addHit = type === 'weapon_training_both' || splitChoice === 'hit';
        const addDmg = type === 'weapon_training_both' || splitChoice === 'damage';

        if (addHit) curLog.hit = (curLog.hit || 0) + 1;
        if (addDmg) curLog.damage = (curLog.damage || 0) + 1;
        prevTrainingLog[key] = curLog;

        const effects = [];
        if (addHit) {
          effects.push({
            targetType: 'combat',
            targetId: 'weaponAttack',
            value: 1,
            when: { weaponName },
          });
        }
        if (addDmg) {
          effects.push({
            targetType: 'combat',
            targetId: 'weaponDamage',
            value: 1,
            when: { weaponName },
          });
        }

        const labelDetail =
          type === 'weapon_training_both'
            ? '+1 to hit & damage'
            : `+1 to ${splitChoice === 'damage' ? 'damage' : 'hit'}`;

        nextAbilities.push({
          id: `ab_dt_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          name: `Martial Training (${weaponName})`,
          category: 'Downtime Training',
          source: 'Martial Training',
          description: `Downtime training grants ${labelDetail} with ${weaponName}.`,
          effects,
          isActive: true,
          isForced: false,
        });
        outcomeSummary = `Trained ${weaponName}: ${labelDetail}.`;
      }
    } else if (type === 'weapon_die_upgrade') {
      const weaponName = String(choices.weaponName || '').trim();
      if (weaponName) {
        const key = weaponName.toLowerCase();
        const curLog = { ...(prevTrainingLog[key] || { hit: 0, damage: 0, dieUpgrades: 0 }) };
        curLog.dieUpgrades = (curLog.dieUpgrades || 0) + 1;
        prevTrainingLog[key] = curLog;

        let newDieLabel = 'next step';
        nextInventory = nextInventory.map((item) => {
          if (String(item.name || '').toLowerCase() === key && item.damage) {
            const upgraded = stepUpWeaponDie(item.damage, activity.maxDieSides || 12);
            newDieLabel = upgraded;
            return { ...item, damage: upgraded };
          }
          return item;
        });
        outcomeSummary = `Upgraded ${weaponName} damage die to ${newDieLabel} (${curLog.dieUpgrades}/2).`;
      }
    } else if (type === 'learn_weapon' || type === 'learn_weapon_or_armor') {
      const equipName = String(choices.equipmentName || '').trim();
      const isArmor = choices.equipmentKind === 'armor';
      if (equipName) {
        nextAbilities.push({
          id: `ab_dt_prof_${Date.now()}`,
          name: `Trained: ${equipName}`,
          category: 'Downtime Training',
          source: 'Martial Training',
          description: `Learned to wield ${equipName} during downtime.`,
          ...(isArmor ? { grantsArmor: [equipName] } : { grantsWeapons: [equipName] }),
          isActive: true,
          isForced: false,
        });
        outcomeSummary = `Learned proficiency: ${equipName}.`;
      }
    } else if (type === 'create_scroll') {
      const spell = nextSpells.find((s) => s.id === choices.spellId);
      const spellName = spell?.name || 'Spell';
      const tier = Number(spell?.level) || 1;
      nextInventory.push({
        id: `inv_scroll_${Date.now()}`,
        name: `Scroll of ${spellName}`,
        category: 'Magic Item',
        type: 'Scroll',
        quantity: 1,
        slots: 1,
        value: `${tier * 80} gp`,
        isMagicItem: true,
        equipped: false,
        description: `Tier ${tier} spell scroll of ${spellName} crafted during downtime.`,
      });
      outcomeSummary = `Created Scroll of ${spellName} (Tier ${tier}).`;
    } else if (type === 'create_wand') {
      const spell = nextSpells.find((s) => s.id === choices.spellId);
      const spellName = spell?.name || 'Spell';
      const tier = Number(spell?.level) || 1;
      nextInventory.push({
        id: `inv_wand_${Date.now()}`,
        name: `Wand of ${spellName}`,
        category: 'Magic Item',
        type: 'Wand',
        quantity: 1,
        slots: 1,
        value: `${tier * 100} gp`,
        isMagicItem: true,
        craftedWandSpell: spellName.toLowerCase(),
        equipped: false,
        description: `Tier ${tier} wand of ${spellName} crafted during downtime. Cannot craft another of the same spell until this wand breaks.`,
      });
      outcomeSummary = `Created Wand of ${spellName} (Tier ${tier}).`;
    } else if (type === 'create_potion') {
      const potionName = choices.potionName || 'Potion of Healing';
      const refMagic = systemConfig?.referenceData?.magicItems || [];
      const tpl = refMagic.find(
        (m) => String(m.name || '').toLowerCase() === potionName.toLowerCase(),
      );
      nextInventory.push({
        ...(tpl || {}),
        id: `inv_pot_${Date.now()}`,
        name: potionName,
        category: 'Magic Item',
        quantity: 1,
        slots: 1,
        isMagicItem: true,
        equipped: false,
        description: tpl?.description || `Crafted ${potionName} during downtime.`,
      });
      outcomeSummary = `Created ${potionName}.`;
    } else if (type === 'trade_spell') {
      const removeId = choices.removeSpellId;
      const addTpl = (systemConfig?.referenceData?.spells || []).find(
        (s) => s.id === choices.addSpellId,
      );
      if (removeId && addTpl) {
        const oldSpell = nextSpells.find((s) => s.id === removeId);
        nextSpells = nextSpells
          .filter((s) => s.id !== removeId)
          .concat(buildKnownSpellEntry(addTpl));
        outcomeSummary = `Traded ${oldSpell?.name || 'spell'} for ${addTpl.name} (Tier ${addTpl.level}).`;
      } else {
        outcomeSummary = 'Traded one known spell for another of the same tier.';
      }
    } else {
      outcomeSummary = activity.description || `Succeeded at ${activity.label}.`;
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const rollText = rollDetails
    ? `Rolled ${rollDetails.dieRoll} ${rollDetails.mod >= 0 ? '+' : ''}${rollDetails.mod} (${rollDetails.statLabel.toUpperCase()}) = ${rollDetails.total} vs DC ${rollDetails.dc}`
    : 'Manually resolved';

  const newNote = {
    id: `note_dt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: `Downtime: ${activity.label} (${passed ? 'Pass' : 'Fail'}) — ${today}`,
    content: [
      `${categoryLabel} • ${costGp > 0 ? `${costGp} gp spent` : 'Free'} • ${rollText}`,
      outcomeSummary,
    ].join('\n'),
    updatedAt: today,
  };

  return {
    ...rawData,
    descriptors: nextDescriptors,
    wealth: nextWealth,
    downtimeFailures: prevFailures,
    martialTrainingLog: prevTrainingLog,
    inventory: nextInventory,
    spells: nextSpells,
    conditions: nextConditions,
    abilities: nextAbilities,
    activeBuffs: nextActiveBuffs,
    notes: [newNote, ...(Array.isArray(rawData.notes) ? rawData.notes : [])],
  };
};

/**
 * Resolves a Shadowdark Night of Rest:
 * 1. Returns 1d4 randomly selected unprepared spells to prepared status.
 * 2. Rolls 1d4 Luck Tokens, replacing any existing tokens (clamped to maxPips).
 * 3. Recovers all expended abilities (e.g., Halfling Stealthy / Invisibility).
 * 4. Rerolls Level 2+ Hit Dice (with Dwarf Stout advantage if applicable) and sets
 *    both Max HP and Current HP to the newly rolled total.
 */
export const resolveRest = (rawData, { actionConfig = {}, systemConfig = {} } = {}) => {
  const ref = systemConfig?.referenceData || {};
  const spellDieSides = Number(actionConfig?.spellRecoveryDie) || 4;
  const luckDieSides = Number(actionConfig?.luckDie) || 4;

  // 1. Return 1d4 unprepared spells
  const spellRoll = rollDie(spellDieSides);
  const existingSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const unpreparedIndices = existingSpells
    .map((sp, idx) => ((sp.isPrepared ?? true) === false ? idx : -1))
    .filter((idx) => idx !== -1);

  // Shuffle unprepared spell indices and pick up to spellRoll
  const shuffledIndices = [...unpreparedIndices];
  for (let i = shuffledIndices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
  }
  const indicesToRestore = new Set(shuffledIndices.slice(0, spellRoll));
  const recoveredSpellNames = [];

  const nextSpells = existingSpells.map((sp, idx) => {
    if (indicesToRestore.has(idx)) {
      recoveredSpellNames.push(sp.name || 'Unnamed Spell');
      return { ...sp, isPrepared: true };
    }
    return sp;
  });

  // 2. Roll 1d4 Luck Tokens, replacing any current tokens
  const luckRoll = rollDie(luckDieSides);
  const luckTrackerDef = (systemConfig?.pipTrackers || []).find((p) => p.id === 'luck_token');
  const maxLuck = luckTrackerDef?.maxPips ?? 4;
  const prevLuckObj = rawData?.resources?.luck_token || { current: 0, max: maxLuck };
  const previousLuck = Number(prevLuckObj.current) || 0;
  const newLuck = Math.min(maxLuck, Math.max(0, luckRoll));

  // 3. Recover all expended ability uses (e.g., Halfling Stealthy / Invisibility)

  const conScore = Number(rawData?.baseStats?.con ?? rawData?.baseAttributes?.con ?? 10);
  const conMod = calcModifier(conScore, systemConfig);
  const hydratedById = new Map(
    buildAbilitiesList(rawData, { mods: { con: conMod }, systemConfig }).map((ab) => [ab.id, ab]),
  );
  const recoveredAbilityNames = [];

  const nextAbilities = (rawData.abilities || []).map((ab) => {
    const hydrated = hydratedById.get(ab.id);
    if (!hydrated) return ab; // Keep stacked duplicate rows intact in storage

    const wasInactive = ab.isActive === false;
    const hasDepletedUses =
      hydrated.uses &&
      typeof hydrated.uses === 'object' &&
      hydrated.uses.max !== undefined &&
      Number(hydrated.uses.current) < Number(hydrated.uses.max);

    if (wasInactive || hasDepletedUses) {
      recoveredAbilityNames.push(hydrated.name || ab.name || 'Unnamed Ability');
      return {
        ...ab,
        isActive: true,
        ...(hasDepletedUses
          ? { uses: { ...hydrated.uses, current: Number(hydrated.uses.max) } }
          : {}),
      };
    }
    return ab;
  });

  const nextInventory = (rawData?.inventory || []).map((item) => {
    if (
      item?.uses &&
      typeof item.uses === 'object' &&
      item.uses.max !== undefined &&
      Number(item.uses.current) < Number(item.uses.max)
    ) {
      recoveredAbilityNames.push(`${item.name} (${item.uses.label || 'Charges'})`);
      return {
        ...item,
        uses: {
          ...item.uses,
          current: Number(item.uses.max),
        },
      };
    }
    return item;
  });

  // 4. Reroll Max HP and Current HP
  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

  const prevHpObj = rawData?.resources?.hp || { current: 1, max: 1 };
  const previousHp = Number(prevHpObj.current) || 0;
  const previousMaxHp = Number(prevHpObj.max) || 1;

  const nextHpRolls = {};
  const levelRollBreakdown = [];
  const hitDieSides = parseHitDieSides(classDef?.hitDie || '1d6');

  if (level >= 1) {
    const lv1Base = Math.max(1, hitDieSides + conMod);
    levelRollBreakdown.push({
      level: 1,
      label: `Lv 1 Max d${hitDieSides}${conMod !== 0 ? (conMod > 0 ? ` + ${conMod} CON` : ` - ${Math.abs(conMod)} CON`) : ''}`,
      total: lv1Base,
      isMax: true,
    });

    if (ancestryDef?.hpBonus) {
      levelRollBreakdown.push({
        level: 1,
        label: `${ancestryDef.name} Bonus`,
        total: ancestryDef.hpBonus,
        isBonus: true,
      });
    }

    if (level >= 2) {
      for (let lvl = 2; lvl <= level; lvl += 1) {
        const rolled = rollLevelHitDie(classDef, ancestryDef);
        nextHpRolls[String(lvl)] = rolled;
        levelRollBreakdown.push({
          level: lvl,
          label: `Lv ${lvl} (d${rolled.sides}${rolled.advantage ? ' adv' : ''})`,
          rolls: rolled.rolls,
          total: rolled.total,
          advantage: rolled.advantage,
        });
      }
    }

    // Reroll bonus HP dice (Toughness, Lotus Vitality, Dorsal Hump, etc.) once per rest
    nextAbilities.forEach((ab) => {
      if (ab.isActive === false || !ab.extraHpDie) return;
      const boonKey = `boon_${ab.id}`;
      const rolled = rollBonusHpDie(ab.extraHpDie, classDef, ancestryDef);
      nextHpRolls[boonKey] = rolled;
      const label = ab.subChoiceLabel ? `${ab.name} (${ab.subChoiceLabel})` : ab.name;
      levelRollBreakdown.push({
        level: label,
        label: `${label} (d${rolled.sides}${rolled.advantage ? ' adv' : ''})`,
        total: rolled.total,
        rolls: rolled.rolls,
        advantage: rolled.advantage,
      });
    });
  }

  const { maxHp: newMaxHp } = calcHitPoints(
    { ...rawData, hpRolls: nextHpRolls },
    { mods: { con: conMod }, systemConfig },
  );

  const prevDeathTimer = rawData?.resources?.death_timer;

  const updatedData = {
    ...rawData,
    hpRolls: nextHpRolls,
    spells: nextSpells,
    abilities: nextAbilities,
    inventory: nextInventory,
    resources: {
      ...(rawData.resources || {}),
      hp: {
        ...prevHpObj,
        current: newMaxHp,
        max: newMaxHp,
      },
      luck_token: {
        ...prevLuckObj,
        current: newLuck,
        max: maxLuck,
      },
      ...(prevDeathTimer
        ? {
            death_timer: {
              ...prevDeathTimer,
              current: 0,
            },
          }
        : {}),
    },
  };

  return {
    updatedData,
    summary: {
      title: actionConfig?.modalTitle || 'Night of Rest',
      subtitle:
        actionConfig?.subtitle || 'You sleep through the night, restoring body, mind, and fortune.',
      icon: actionConfig?.icon || '🌙',
      hp: {
        previousCurrent: previousHp,
        previousMax: previousMaxHp,
        newMax: newMaxHp,
        hitDieSides,
        level,
        breakdown: levelRollBreakdown,
      },
      luck: {
        dieSides: luckDieSides,
        roll: luckRoll,
        previous: previousLuck,
        current: newLuck,
        max: maxLuck,
      },
      spells: {
        dieSides: spellDieSides,
        roll: spellRoll,
        totalUnpreparedBefore: unpreparedIndices.length,
        recovered: recoveredSpellNames,
      },
      abilities: {
        recovered: recoveredAbilityNames,
      },
    },
  };
};

export const buildAdvancementSummary = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};

  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const xp = Number(rawData?.descriptors?.xp) || 0;
  const nextLevelXp = level === 0 ? 0 : level * 10;

  const ancestryName = (rawData?.descriptors?.ancestry || '').trim();
  const className = (rawData?.descriptors?.class || '').trim();
  const alignment = (rawData?.descriptors?.alignment || '').trim();
  const background = (rawData?.descriptors?.background || '').trim();

  const ancestryDef = (ref.ancestries || []).find(
    (a) => a.name.toLowerCase() === ancestryName.toLowerCase(),
  );
  const classDef = (ref.classes || []).find(
    (c) => c.name.toLowerCase() === className.toLowerCase(),
  );

  const allForcedSpellIds = new Set();
  (ref.classes || []).forEach((c) => {
    (c.forcedSpells || []).forEach((id) => allForcedSpellIds.add(id));
  });

  const ownedAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const ownedSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const manualLogs = Array.isArray(rawData?.advancement)
    ? rawData.advancement
    : rawData?.advancement
      ? [rawData.advancement]
      : [];

  const isChooseTalentRow = (row) =>
    Boolean(row?.grantsTalentSlot) ||
    (Array.isArray(row?.subChoice?.options) &&
      row.subChoice.options.some((opt) => Boolean(opt.grantsTalentSlot)));

  const buildTalentSelectorOptions = (slotKey, { excludeChooseTalent = false } = {}) =>
    (classDef?.talentTable || [])
      .filter((row) => !(excludeChooseTalent && isChooseTalentRow(row)))
      .map((row) => {
        const resolved = resolveTalentEntry(row, classDef, ref);
        if (!resolved) return null;
        return {
          id: resolved.id,
          name: `[${row.roll}] ${resolved.name}`,
          description: resolved.description || '',
          meta: `2d6: ${row.roll}`,
          payload: {
            type: 'pick_talent',
            slotKey,
            talentId: resolved.id,
          },
        };
      })
      .filter(Boolean);

  const unslottedTalents = ownedAbilities.filter((ab) => !ab.isForced && !ab.slotKey);
  let unslottedCursor = 0;

  const claimTalentForSlot = (slotKey) => {
    const exact = ownedAbilities.find((ab) => ab.slotKey === slotKey);
    if (exact) return exact;
    const next = unslottedTalents[unslottedCursor];
    if (next) {
      unslottedCursor += 1;
      return next;
    }
    return null;
  };

  let pendingCount = 0;

  // Support both plural altTalentActions[] (e.g., Bard) and singular altTalentAction (e.g., Warlock)
  const altTalentButtons = (classDef?.features || []).flatMap((f) => {
    const list = Array.isArray(f.altTalentActions)
      ? f.altTalentActions
      : f.altTalentAction
        ? [f.altTalentAction]
        : [];
    return list.map((act) => ({
      label: act.label,
      variant: 'theme',
      payload: {
        type: act.actionType,
        ...(act.wandClass ? { wandClass: act.wandClass } : {}),
      },
    }));
  });

  const buildPendingTalentSlotCard = ({ slotKey, lvl, label }) => {
    pendingCount += 1;
    return {
      isPending: true,
      label,
      detail: 'Roll 2d6 on your class talent table or inspect & choose below.',
      badge: 'Action Needed',
      controls: {
        buttons: [
          {
            label: '🎲 Roll 2d6 Talent',
            payload: { type: 'roll_talent', slotKey },
          },
          ...altTalentButtons.map((btn) => ({
            ...btn,
            payload: { ...btn.payload, slotKey, level: lvl },
          })),
        ],
        selector: {
          placeholder: 'Or choose talent to preview...',
          options: buildTalentSelectorOptions(slotKey),
        },
      },
    };
  };

  const appendSubTableSlot = ({
    items,
    slotKey,
    subTable,
    label,
    badgeLabel,
    anyPatron = false,
    patronId = null,
  }) => {
    const claimed = ownedAbilities.find((ab) => ab.slotKey === slotKey);
    if (claimed) {
      items.push(...buildAbilityCards(claimed, badgeLabel, 'Boon'));
      return;
    }

    const pool = getSubTableEntries(subTable, rawData, ref, { anyPatron, patronId });
    if (subTable === 'patronBoon' && !anyPatron && !patronId && pool.length === 0) {
      pendingCount += 1;
      items.push({
        isPending: true,
        label: `${label} (Select Patron First)`,
        detail: 'Choose your Warlock Patron above to unlock your Patron Boon table.',
        badge: 'Action Needed',
      });
      return;
    }

    pendingCount += 1;
    items.push({
      isPending: true,
      label,
      detail: 'Roll randomly on the table or inspect & choose below.',
      badge: 'Action Needed',
      controls: {
        buttons: [
          {
            label: `🎲 Roll ${badgeLabel}`,
            payload: { type: 'roll_subtable', slotKey, subTable, badgeLabel, anyPatron, patronId },
          },
        ],
        selector: {
          placeholder: `Or choose ${badgeLabel} to preview...`,
          options: pool.map((entry) => ({
            id: entry.id,
            name: `[${entry.roll}] ${entry.name}`,
            description: entry.description || '',
            meta: `Roll: ${entry.roll}`,
            payload: {
              type: 'pick_subtable',
              slotKey,
              subTable,
              entryId: entry.id,
              badgeLabel,
              anyPatron,
              patronId,
            },
          })),
        },
      },
    });
  };

  const normalizeStatSplit = (rawSplit) => {
    if (Array.isArray(rawSplit)) {
      return rawSplit.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n !== 0);
    }
    const count = Math.floor(Number(rawSplit) || 0);
    return count > 0 ? Array.from({ length: count }, () => 1) : [];
  };

  const buildStatSplitControls = (
    rawSplit,
    abilityId,
    allowedAttributes = null,
    requireDistinct = false,
  ) => {
    const splitBonuses = normalizeStatSplit(rawSplit);
    const allowedSet =
      Array.isArray(allowedAttributes) && allowedAttributes.length > 0
        ? new Set(allowedAttributes.map((id) => String(id).toLowerCase()))
        : null;

    const filteredAttrs = (systemConfig?.attributes || []).filter(
      (a) => !allowedSet || allowedSet.has(String(a.id).toLowerCase()),
    );

    return {
      subSelectors: splitBonuses.map((bonus, i) => {
        const prefix = bonus >= 0 ? `+${bonus}` : `${bonus}`;
        const slotOptions = filteredAttrs.map((a) => ({
          value: a.id,
          label: `${prefix} ${a.name} (${a.abbreviation || a.id.toUpperCase()})`,
        }));
        return {
          id: `stat_pick_${i}`,
          defaultValue: requireDistinct
            ? slotOptions[i % Math.max(1, slotOptions.length)]?.value
            : slotOptions[0]?.value,
          options: slotOptions,
        };
      }),
      requireDistinctSelections: Boolean(requireDistinct),
      subSubmitPayload: {
        type: 'talent_stat_split',
        abilityId,
        splitBonuses,
        requireDistinct: Boolean(requireDistinct),
      },
      subSubmitLabel: 'Apply Stat Points',
    };
  };

  const buildAbilityCards = (ability, badgeLabel, prefix = 'Talent') => {
    const tpl = findAbilityTemplate(ability, ref);
    const shouldRerollDup = Boolean(ability.rerollIfDuplicate || tpl?.rerollIfDuplicate);
    const isDuplicate =
      shouldRerollDup &&
      hasDuplicateAbility(
        ownedAbilities,
        ability.catalogId || tpl?.id,
        ability.name,
        ability.id,
        ability?.maxCopies ?? 1,
      );

    const isSubTableEntry = Boolean(
      ability.slotKey?.includes('_sub_') || ability.slotKey?.includes('_patron_boon'),
    );
    const inferredSubTable =
      ability.category === 'Corruption'
        ? 'corruption'
        : ability.category === 'Black Lotus'
          ? 'blackLotus'
          : 'patronBoon';

    const cards = [
      {
        label: `${prefix ? `${prefix}: ` : ''}${ability.name}${ability.subChoiceLabel ? ` — ${ability.subChoiceLabel}` : ''}`,
        detail: ability.description || '',
        badge: isDuplicate ? 'Duplicate — Reroll' : badgeLabel,
        ...(isDuplicate && (classDef || isSubTableEntry)
          ? {
              isPending: true,
              controls: {
                buttons: [
                  {
                    label: isSubTableEntry ? '🎲 Reroll Duplicate' : '🎲 Reroll Duplicate (2d6)',
                    primary: true,
                    payload: isSubTableEntry
                      ? {
                          type: 'roll_subtable',
                          slotKey: ability.slotKey,
                          subTable: inferredSubTable,
                          badgeLabel,
                        }
                      : {
                          type: 'reroll_talent_slot',
                          slotKey: ability.slotKey,
                          replaceAbilityId: ability.id,
                        },
                  },
                ],
              },
            }
          : {}),
      },
    ];
    if (isDuplicate) pendingCount += 1;
    const subCfg = resolveConfigSubChoice(ability, ancestryDef, classDef, rawData, systemConfig);

    const rootSplit = normalizeStatSplit(subCfg?.statSplit);
    if (subCfg && !ability.subChoice) {
      if (rootSplit.length > 0) {
        pendingCount += 1;
        cards.push({
          isPending: true,
          label: `${ability.name}: ${subCfg.prompt || 'Assign Stat Points'}`,
          detail: ability.description || 'Select the attribute(s) to increase.',
          badge: 'Choice Needed',
          controls: buildStatSplitControls(
            rootSplit,
            ability.id,
            subCfg.allowedAttributes,
            subCfg.requireDistinct,
          ),
        });
      } else if (subCfg.options?.length > 0) {
        pendingCount += 1;
        cards.push({
          isPending: true,
          label: `${ability.name}: ${subCfg.prompt}`,
          detail: ability.description || 'Choose which option this ability applies to.',
          badge: 'Choice Needed',
          controls: {
            selector: {
              placeholder: `${subCfg.prompt}...`,
              options: subCfg.options.map((opt) => {
                const displayLabel = opt.label || opt.name;
                const optSplit = normalizeStatSplit(opt.statSplit);
                if (optSplit.length > 0) {
                  return {
                    id: opt.id,
                    name: displayLabel,
                    description: opt.detail || '',
                    ...buildStatSplitControls(
                      optSplit,
                      ability.id,
                      opt.allowedAttributes ?? subCfg.allowedAttributes,
                      opt.requireDistinct ?? subCfg.requireDistinct,
                    ),
                  };
                }
                return {
                  id: opt.id,
                  name: displayLabel,
                  description: opt.detail || '',
                  payload: {
                    type: 'talent_subchoice',
                    abilityId: ability.id,
                    choiceId: opt.id,
                    choiceLabel: displayLabel,
                  },
                };
              }),
            },
          },
        });
      }
    }

    if (ability.grantsTalentSlot) {
      const bonusSlotKey = `bonus_talent_${ability.id}`;
      const bonusTalent = claimTalentForSlot(bonusSlotKey);

      if (bonusTalent) {
        cards.push(...buildAbilityCards(bonusTalent, 'Bonus Talent', 'Talent'));
      } else if (classDef) {
        pendingCount += 1;
        cards.push({
          isPending: true,
          label: `${ability.name}: Roll or Select Bonus Class Talent`,
          detail: 'Roll 2d6 or choose any talent from your class talent table.',
          badge: 'Action Needed',
          controls: {
            buttons: [
              {
                label: 'Roll 2d6 Talent',
                payload: { type: 'roll_talent', slotKey: bonusSlotKey },
              },
            ],
            selector: {
              placeholder: 'Or choose class talent...',
              options: buildTalentSelectorOptions(bonusSlotKey, { excludeChooseTalent: true }),
            },
          },
        });
      }
    }

    // Declarative subTableGrant from talent/feature template or chosen sub-option
    const chosenOpt = ability.subChoice
      ? (tpl?.subChoice?.options || []).find((o) => o.id === ability.subChoice)
      : null;
    const rawGrant = ability.subTableGrant || tpl?.subTableGrant || chosenOpt?.subTableGrant;
    const subTableGrant =
      getSubTableGrantFromEntry(ability) ||
      getSubTableGrantFromEntry(tpl) ||
      getSubTableGrantFromEntry(chosenOpt);

    if (subTableGrant) {
      const isChooseOne = Boolean(subTableGrant.chooseOne || rawGrant?.chooseOne);
      const explicitPatronId = subTableGrant.patronId || null;

      if (isChooseOne && subTableGrant.count > 1) {
        const slotKey = `${ability.id}_sub_0`;
        const claimed = ownedAbilities.find((a) => a.slotKey === slotKey);

        if (claimed) {
          cards.push(...buildAbilityCards(claimed, subTableGrant.badge, 'Boon'));
        } else if (Array.isArray(ability.pendingChoices) && ability.pendingChoices.length > 0) {
          pendingCount += 1;
          cards.push({
            isPending: true,
            label: `${ability.name}: Choose One ${subTableGrant.badge} to Keep`,
            detail: ability.pendingChoices
              .map((entry) => `• [${entry.roll}] ${entry.name}: ${entry.description || ''}`)
              .join('\n'),
            badge: 'Choice Needed',
            controls: {
              buttons: ability.pendingChoices.map((entry) => ({
                label: `Keep: ${entry.name}`,
                variant: 'theme',
                payload: {
                  type: 'pick_subtable_choice',
                  sourceAbilityId: ability.id,
                  slotKey,
                  subTable: subTableGrant.subTable,
                  entryId: entry.id,
                  badgeLabel: subTableGrant.badge,
                  anyPatron: Boolean(subTableGrant.anyPatron),
                  patronId: explicitPatronId,
                },
              })),
            },
          });
        } else {
          const pool = getSubTableEntries(subTableGrant.subTable, rawData, ref, {
            anyPatron: Boolean(subTableGrant.anyPatron),
            patronId: explicitPatronId,
          });
          if (
            subTableGrant.subTable === 'patronBoon' &&
            !subTableGrant.anyPatron &&
            !explicitPatronId &&
            pool.length === 0
          ) {
            pendingCount += 1;
            cards.push({
              isPending: true,
              label: `${ability.name} (Select Patron First)`,
              detail: 'Choose your Warlock Patron above to unlock your Patron Boon table.',
              badge: 'Action Needed',
            });
          } else {
            pendingCount += 1;
            cards.push({
              isPending: true,
              label: `${ability.name}: Roll ${subTableGrant.count} ${subTableGrant.badge}s (Keep 1)`,
              detail: `Roll ${subTableGrant.count} random options and choose one to keep.`,
              badge: 'Action Needed',
              controls: {
                buttons: [
                  {
                    label: `🎲 Roll ${subTableGrant.count} ${subTableGrant.badge}s`,
                    payload: {
                      type: 'roll_subtable_dual',
                      sourceAbilityId: ability.id,
                      subTable: subTableGrant.subTable,
                      count: subTableGrant.count,
                      anyPatron: Boolean(subTableGrant.anyPatron),
                      patronId: explicitPatronId,
                    },
                  },
                ],
              },
            });
          }
        }
      } else {
        for (let g = 0; g < subTableGrant.count; g += 1) {
          appendSubTableSlot({
            items: cards,
            slotKey: `${ability.id}_sub_${g}`,
            subTable: subTableGrant.subTable,
            anyPatron: subTableGrant.anyPatron,
            patronId: explicitPatronId,
            label:
              subTableGrant.count > 1
                ? `${ability.name}: Roll or Select ${subTableGrant.badge} (${g + 1} of ${subTableGrant.count})`
                : `${ability.name}: Roll or Select ${subTableGrant.badge}`,
            badgeLabel: subTableGrant.badge,
          });
        }
      }
    }

    return cards;
  };

  const getTitleAtLevel = (lvl) => {
    if (!classDef?.titles || !alignment) return '';
    const bracketKey = Object.keys(classDef.titles).find((range) => {
      const [min, max] = range.split('-').map(Number);
      return lvl >= min && lvl <= (max || min);
    });
    if (!bracketKey) return '';
    const alignKey = Object.keys(classDef.titles[bracketKey]).find(
      (k) => k.toLowerCase() === alignment.toLowerCase(),
    );
    return alignKey ? classDef.titles[bracketKey][alignKey] : '';
  };

  const levelSections = [];

  // --- LEVEL 0 / ORIGINS & LANGUAGES ---
  const langSummary = calcLanguageSummary(rawData, systemConfig);
  const originItems = [];

  if (ancestryDef) {
    const ownedTraits = (ancestryDef.traits || [])
      .map((t) =>
        ownedAbilities.find((ab) => (ab.catalogId || ab.id?.replace(/^ab_/, '')) === t.id),
      )
      .filter(Boolean);

    if (ownedTraits.length > 0) {
      ownedTraits.forEach((tr) => {
        originItems.push(...buildAbilityCards(tr, 'Ancestry Trait', ancestryDef.name));
      });
    } else {
      (ancestryDef.traits || []).forEach((t) => {
        originItems.push({
          label: `${ancestryDef.name}: ${t.name}`,
          detail: t.description || '',
          badge: 'Ancestry Trait',
        });
      });
    }
  } else if (ancestryName) {
    originItems.push({ label: `Ancestry: ${ancestryName}`, badge: 'Ancestry' });
  }

  if (background) {
    const bgDef = (ref.backgrounds || []).find(
      (b) => b.name.toLowerCase() === background.toLowerCase(),
    );
    originItems.push({
      label: `Background: ${background}`,
      detail: bgDef?.description || '',
      badge: 'Background',
    });
  }

  originItems.push({
    label: `Languages Known: ${langSummary.allKnown.join(', ')}`,
    detail: `Automatic: ${langSummary.automatic.join(', ')}${
      langSummary.chosenCommon.length > 0
        ? ` • Bonus Common: ${langSummary.chosenCommon.join(', ')}`
        : ''
    }${
      langSummary.chosenRare.length > 0 ? ` • Bonus Rare: ${langSummary.chosenRare.join(', ')}` : ''
    }`,
    badge: `${langSummary.allKnown.length} Known`,
  });

  for (let i = 0; i < langSummary.missingCommonSlots; i += 1) {
    pendingCount += 1;
    originItems.push({
      isPending: true,
      label: `Choose Bonus Common Language (${langSummary.chosenCommon.length + i + 1} of ${langSummary.bonusCommonSlots})`,
      detail: 'Granted by Ancestry, Class, or positive Intelligence modifier.',
      badge: 'Language Needed',
      controls: {
        selector: {
          placeholder: 'Select Common Language...',
          options: langSummary.availableCommonOptions.map((l) => ({
            id: l,
            name: l,
            description: 'Common mortal tongue.',
            payload: { type: 'pick_language', pool: 'common', language: l },
          })),
        },
      },
    });
  }

  for (let i = 0; i < langSummary.missingRareSlots; i += 1) {
    pendingCount += 1;
    originItems.push({
      isPending: true,
      label: `Choose Bonus Rare Language (${langSummary.chosenRare.length + i + 1} of ${langSummary.bonusRareSlots})`,
      detail: 'Granted by Class training.',
      badge: 'Language Needed',
      controls: {
        selector: {
          placeholder: 'Select Rare Language...',
          options: langSummary.availableRareOptions.map((l) => ({
            id: l,
            name: l,
            description: 'Rare esoteric or planar tongue.',
            payload: { type: 'pick_language', pool: 'rare', language: l },
          })),
        },
      },
    });
  }

  levelSections.push({
    id: 'lvl_0_origins',
    level: 0,
    milestone: level === 0 ? 'Level 0 — Gauntlet Commoner' : 'Origins & Languages',
    subtitle: `${langSummary.allKnown.length} Languages`,
    items: originItems,
  });

  // --- LEVELS 1 THROUGH CURRENT LEVEL ---
  let prevTitle = '';
  const storedHpRolls = rawData?.hpRolls || {};
  const hasPatronFeature = (classDef?.features || []).some(
    (f) => f.subTableGrant?.table === 'patronBoon',
  );

  for (let lvl = 1; lvl <= level; lvl += 1) {
    const items = [];
    const currentTitle = getTitleAtLevel(lvl);

    if (currentTitle && currentTitle !== prevTitle) {
      items.push({
        label: `Title Earned: ${currentTitle}`,
        detail: `${alignment} ${classDef?.name || className} (Levels ${lvl}–${lvl + 1})`,
        badge: 'Title',
      });
      prevTitle = currentTitle;
    }

    if (lvl === 1) {
      if (classDef) {
        const sides = parseHitDieSides(classDef.hitDie);
        items.push({
          label: `Class: ${classDef.name} (Level 1 Max HP: ${sides} + CON)`,
          detail: `Hit Die: ${classDef.hitDie}/level • Weapons: ${(classDef.weaponsAllowed || []).join(', ')} • Armor: ${
            (classDef.armorAllowed || []).length > 0 ? classDef.armorAllowed.join(', ') : 'None'
          }`,
          badge: 'Class',
        });

        (classDef.features || []).forEach((featDef) => {
          const ownedFeat = ownedAbilities.find(
            (ab) => (ab.catalogId || ab.id?.replace(/^ab_/, '')) === featDef.id,
          );
          if (ownedFeat) {
            items.push(...buildAbilityCards(ownedFeat, 'Class Feature', ''));
          } else {
            items.push({
              label: featDef.name,
              detail: featDef.description || '',
              badge: 'Class Feature',
            });
            const featGrant = getSubTableGrantFromEntry(featDef);
            if (featGrant) {
              for (let g = 0; g < featGrant.count; g += 1) {
                appendSubTableSlot({
                  items,
                  slotKey: `lvl_1_${featDef.id}_sub_${g}`,
                  subTable: featGrant.subTable,
                  anyPatron: featGrant.anyPatron,
                  label: `${featDef.name}: Roll or Select ${featGrant.badge}`,
                  badgeLabel: featGrant.badge,
                });
              }
            }
          }
        });
      }

      const slotCount = ancestryDef?.extraTalentAtLevel1 ? 2 : 1;
      for (let s = 0; s < slotCount; s += 1) {
        const slotKey = `lvl_1_talent_${s}`;
        const assignedTalent = claimTalentForSlot(slotKey);

        if (assignedTalent) {
          const badge =
            s === 1 && ancestryDef?.extraTalentAtLevel1 ? 'Ambitious Talent' : 'Lv 1 Talent';
          items.push(...buildAbilityCards(assignedTalent, badge, 'Talent'));
        } else if (classDef) {
          items.push(
            buildPendingTalentSlotCard({
              slotKey,
              lvl,
              label:
                s === 1 && ancestryDef?.extraTalentAtLevel1
                  ? 'Select or Roll Bonus Level 1 Talent (2d6 — Human Ambitious)'
                  : 'Select or Roll Level 1 Talent (2d6)',
            }),
          );
        }
      }
    } else {
      const hpEntry = storedHpRolls[String(lvl)];
      if (hpEntry && typeof hpEntry.total === 'number') {
        const rollDetail = hpEntry.advantage
          ? `Rolled d${hpEntry.sides} with advantage: [${(hpEntry.rolls || []).join(', ')}]`
          : `Rolled d${hpEntry.sides}: [${hpEntry.total}]`;
        items.push({
          label: `Hit Point Increase: +${hpEntry.total} Max HP`,
          detail: rollDetail,
          badge: 'HP Roll',
        });
      } else if (classDef?.hitDie) {
        pendingCount += 1;
        items.push({
          isPending: true,
          label: `Roll Level ${lvl} Hit Die (+${classDef.hitDie})`,
          detail: ancestryDef?.hpRollAdvantage
            ? 'Rolls with advantage (Dwarf Stout) and adds to Max HP.'
            : 'Rolls class hit die and adds to Max HP.',
          badge: 'Action Needed',
          controls: {
            buttons: [
              {
                label: '🎲 Roll Hit Die',
                payload: { type: 'roll_hp', level: lvl },
              },
            ],
          },
        });
      }

      if (lvl % 2 === 1 && lvl <= 9) {
        const slotKey = `lvl_${lvl}_talent_0`;
        const assignedTalent = claimTalentForSlot(slotKey);

        if (assignedTalent) {
          items.push(...buildAbilityCards(assignedTalent, `Lv ${lvl} Talent`, 'Talent'));
        } else if (classDef) {
          items.push(
            buildPendingTalentSlotCard({
              slotKey,
              lvl,
              label: `Select or Roll Level ${lvl} Talent (2d6)`,
            }),
          );
        }
      }

      // Even-level Patron Boon progression for classes with Otherworldly Patron
      if (lvl % 2 === 0 && hasPatronFeature) {
        appendSubTableSlot({
          items,
          slotKey: `lvl_${lvl}_patron_boon`,
          subTable: 'patronBoon',
          label: `Select or Roll Level ${lvl} Patron Boon (2d6)`,
          badgeLabel: 'Patron Boon',
        });
      }
    }

    // Spellcasting progression
    if (classDef?.knownSpellsByLevel?.[String(lvl)]) {
      const currCounts = classDef.knownSpellsByLevel[String(lvl)];
      const prevCounts =
        lvl > 1 ? classDef.knownSpellsByLevel[String(lvl - 1)] || [0, 0, 0, 0, 0] : [0, 0, 0, 0, 0];

      currCounts.forEach((totalAllowed, tierIdx) => {
        const prevAllowed = prevCounts[tierIdx] || 0;
        const gainedAtThisLevel = totalAllowed - prevAllowed;
        if (gainedAtThisLevel <= 0) return;

        const tierNum = tierIdx + 1;
        const ownedInTier = ownedSpells.filter(
          (sp) =>
            Number(sp.level) === tierNum &&
            !sp.isForced &&
            !allForcedSpellIds.has(sp.catalogId) &&
            !sp.grantedByTalent,
        );

        const spellsForThisBracket = ownedInTier.slice(prevAllowed, totalAllowed);
        spellsForThisBracket.forEach((sp) => {
          items.push({
            label: `Spell Known (Tier ${tierNum}): ${sp.name}`,
            detail: `${[sp.range && `Range: ${sp.range}`, sp.duration && `Duration: ${sp.duration}`]
              .filter(Boolean)
              .join(' • ')}${sp.description ? ` — ${sp.description}` : ''}`,
            badge: `Tier ${tierNum} Spell`,
          });
        });

        const missingInBracket = Math.max(0, gainedAtThisLevel - spellsForThisBracket.length);

        if (missingInBracket > 0) {
          const classLower = classDef.name.toLowerCase();
          const alignmentLower = alignment.toLowerCase();
          const availableSpellOptions = (ref.spells || [])
            .filter(
              (sp) =>
                Number(sp.level) === tierNum &&
                !allForcedSpellIds.has(sp.id) &&
                matchesSpellClassAndAlignment(sp, classLower, alignmentLower) &&
                !ownedSpells.some(
                  (owned) => (owned.catalogId || owned.name) === (sp.id || sp.name),
                ),
            )
            .sort((a, b) =>
              String(a.name || '').localeCompare(String(b.name || ''), undefined, {
                sensitivity: 'base',
              }),
            )
            .map((sp) => ({
              id: sp.id,
              name: sp.name,
              meta: [
                `Tier ${sp.level}`,
                sp.range && `Range: ${sp.range}`,
                sp.duration && `Duration: ${sp.duration}`,
              ]
                .filter(Boolean)
                .join(' • '),
              description: sp.description,
              payload: { type: 'pick_spell', spellId: sp.id },
            }));

          for (let m = 0; m < missingInBracket; m += 1) {
            pendingCount += 1;
            items.push({
              isPending: true,
              label: `Choose Tier ${tierNum} Spell (${spellsForThisBracket.length + m + 1} of ${gainedAtThisLevel} unlocked at Lv ${lvl})`,
              detail: 'Preview full spell details below before confirming.',
              badge: 'Action Needed',
              controls: {
                selector: {
                  placeholder: `Select Tier ${tierNum} Spell to preview...`,
                  options: availableSpellOptions,
                },
              },
            });
          }
        }
      });
    }

    manualLogs
      .filter((entry) => Number(entry.level) === lvl)
      .forEach((entry) => {
        (entry.changes || []).forEach((changeText) => {
          items.push({
            label: changeText,
            detail: entry.date ? `Logged ${entry.date}` : '',
            badge: 'Logged',
          });
        });
      });

    levelSections.push({
      id: `lvl_${lvl}`,
      level: lvl,
      milestone: `Level ${lvl}${currentTitle ? ` — ${currentTitle}` : ''}`,
      subtitle: lvl === level ? 'Current Level' : null,
      items,
    });
  }

  const remainingTalents = unslottedTalents.slice(unslottedCursor);
  if (remainingTalents.length > 0) {
    levelSections.push({
      id: 'amassed_talents',
      level,
      milestone: 'Additional Talents & Learned Feats',
      subtitle: `${remainingTalents.length} extra`,
      items: remainingTalents.flatMap((t) => buildAbilityCards(t, t.category || 'Talent', '')),
    });
  }

  const narrativeLogs = manualLogs.filter(
    (entry) => entry.level === undefined || entry.level === null || entry.level === '',
  );
  narrativeLogs.forEach((entry, idx) => {
    levelSections.push({
      id: entry.id || `custom_milestone_${idx}`,
      milestone: entry.milestone || entry.title || 'Milestone',
      date: entry.date || null,
      items: (entry.changes || []).map((c) => ({
        label: c,
        badge: 'Milestone',
      })),
    });
  });

  const maxLevel = systemConfig.systemMetadata.maxLevel;
  const canLevelUp = level >= 1 && level < maxLevel && nextLevelXp > 0 && xp >= nextLevelXp;
  const totalPendingCount = pendingCount + (canLevelUp ? 1 : 0);

  const xpLabel =
    level === 0
      ? 'Survive the Gauntlet to reach Level 1'
      : level >= maxLevel
        ? `${xp} XP (Max Level ${maxLevel})`
        : `${xp} / ${nextLevelXp} XP to Level ${level + 1}`;

  return {
    currentLevel: level,
    xp,
    maxLevel,
    nextLevelXp,
    xpLabel,
    canLevelUp,
    pendingCount: totalPendingCount,
    languages: langSummary,
    sections: levelSections,
  };
};

const syncMaxHpDelta = (prevData, nextState, systemConfig) => {
  const conScore = Number(nextState.baseStats?.con ?? nextState.baseAttributes?.con ?? 10);
  const conMod = calcModifier(conScore, systemConfig);

  const prevMax = calcHitPoints(prevData, { mods: { con: conMod }, systemConfig }).maxHp;
  const nextMax = calcHitPoints(nextState, { mods: { con: conMod }, systemConfig }).maxHp;

  const prevHp = prevData.resources?.hp || { current: nextMax, max: nextMax };
  const hpDelta = nextMax - prevMax;
  const nextCurrent = Math.min(
    nextMax,
    Math.max(0, (prevHp.current ?? nextMax) + Math.max(0, hpDelta)),
  );

  return {
    ...(nextState.resources || {}),
    hp: {
      ...prevHp,
      current: nextCurrent,
      max: nextMax,
    },
  };
};

const spawnCompanionByCatalogId = (prevCompanions = [], catalogId, ref = {}, charLevel = 1) => {
  if (!catalogId) return prevCompanions;
  const tpl = (ref.companions || []).find((c) => c.id === catalogId);
  if (!tpl) return prevCompanions;
  if (prevCompanions.some((c) => c.catalogId === catalogId)) return prevCompanions;

  const created =
    typeof createCompanionFromTemplate === 'function'
      ? createCompanionFromTemplate(tpl, tpl, { characterLevel: charLevel })
      : {
          id: `comp_${tpl.id}_${Date.now()}`,
          catalogId: tpl.id,
          name: tpl.name,
          role: tpl.role || 'Companion',
          level: Number(tpl.level) || 1,
          ac: Number(tpl.ac) || 10,
          hp: { current: Number(tpl.hp) || 1, max: Number(tpl.hp) || 1 },
          movement: tpl.movement || 'Near',
          alignment: tpl.alignment || 'Neutral',
          gearSlots: Number(tpl.gearSlots) || 0,
          stats: tpl.stats || {},
          attacks: tpl.attacks || [],
          traits: tpl.traits || [],
          inventory: [],
        };

  return [...prevCompanions, created];
};

export const resolveAdvancementAction = (prevData, action, systemConfig) => {
  if (!action || typeof action !== 'object' || !action.type) return prevData;

  const ref = systemConfig?.referenceData || {};
  const className = (prevData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (prevData?.descriptors?.ancestry || '').trim().toLowerCase();
  const charLevel = Math.max(1, Number(prevData?.descriptors?.level) || 1);

  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

  // Shared helpers for ability creation, HP die syncing, and sub-table category resolution
  const getSubTableCategory = (subTable, patron) =>
    subTable === 'corruption'
      ? 'Corruption'
      : subTable === 'blackLotus'
        ? 'Black Lotus'
        : patron
          ? `${patron.name} Boon`
          : 'Patron Boon';

  const createSubTableAbility = (entry, { slotKey, category, source }) => ({
    id: `ab_${entry.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    catalogId: entry.id,
    slotKey: slotKey || null,
    name: entry.name,
    category,
    source,
    ...(entry.roll !== undefined ? { rolledTable: entry.roll } : {}),
    costText: entry.costText || '',
    rollFormula: entry.rollFormula || '',
    description: entry.description || '',
    isActive: true,
    isForced: false,
    ...(entry.rerollIfDuplicate ? { rerollIfDuplicate: true } : {}),
    ...(entry.statBonus ? { statBonus: entry.statBonus } : {}),
    ...(Array.isArray(entry.effects) ? { effects: entry.effects } : {}),
    ...(Array.isArray(entry.resistances) ? { resistances: entry.resistances } : {}),
    ...(Array.isArray(entry.immunities) ? { immunities: entry.immunities } : {}),
    ...(Array.isArray(entry.advantageOn) ? { advantageOn: entry.advantageOn } : {}),
    ...(entry.extraHpDie ? { extraHpDie: entry.extraHpDie } : {}),
    ...(entry.grantWeapon ? { grantWeapon: entry.grantWeapon } : {}),
    ...(entry.subTableGrant ? { subTableGrant: entry.subTableGrant } : {}),
    ...(entry.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
  });

  const finalizeAbilityGrant = (
    baseAbilities,
    newAbility,
    { replacedAbility = null, companionCatalogId = null } = {},
  ) => {
    const nextHpRolls = { ...(prevData.hpRolls || {}) };
    if (replacedAbility) {
      delete nextHpRolls[`boon_${replacedAbility.id}`];
    }
    if (newAbility.extraHpDie) {
      nextHpRolls[`boon_${newAbility.id}`] = rollBonusHpDie(
        newAbility.extraHpDie,
        classDef,
        ancestryDef,
      );
    }

    const nextCompanions = companionCatalogId
      ? spawnCompanionByCatalogId(prevData.companions || [], companionCatalogId, ref, charLevel)
      : prevData.companions;

    const hasHpImpact =
      Boolean(newAbility.extraHpDie) ||
      Boolean(replacedAbility?.extraHpDie) ||
      (newAbility.effects || []).some((e) => e.targetType === 'resource' && e.targetId === 'hp');

    const nextState = {
      ...prevData,
      abilities: [...baseAbilities, newAbility],
      ...(hasHpImpact ? { hpRolls: nextHpRolls } : {}),
      ...(nextCompanions !== prevData.companions ? { companions: nextCompanions } : {}),
    };

    return hasHpImpact
      ? { ...nextState, resources: syncMaxHpDelta(prevData, nextState, systemConfig) }
      : nextState;
  };

  // Roll Level Hit Die
  if (action.type === 'roll_hp' && classDef) {
    const lvlKey = String(action.level);
    const rolled = rollLevelHitDie(classDef, ancestryDef);
    const nextHpRolls = {
      ...(prevData.hpRolls || {}),
      [lvlKey]: rolled,
    };

    const conScore = Number(prevData.baseStats?.con ?? prevData.baseAttributes?.con ?? 10);
    const conMod = calcModifier(conScore, systemConfig);
    const { maxHp } = calcHitPoints(
      { ...prevData, hpRolls: nextHpRolls },
      { mods: { con: conMod }, systemConfig },
    );

    const prevHp = prevData.resources?.hp || { current: maxHp, max: maxHp };
    return {
      ...prevData,
      hpRolls: nextHpRolls,
      resources: {
        ...(prevData.resources || {}),
        hp: {
          ...prevHp,
          current: Math.min(maxHp, (prevHp.current ?? 0) + rolled.total),
          max: maxHp,
        },
      },
    };
  }

  // Roll 2d6, Reroll Duplicate Slot, or Pick a Class Talent
  if (
    action.type === 'roll_talent' ||
    action.type === 'pick_talent' ||
    action.type === 'reroll_talent_slot'
  ) {
    let talentTemplate = null;
    let rolledNumber = null;
    const existingAbilities = prevData.abilities || [];

    if (
      (action.type === 'roll_talent' || action.type === 'reroll_talent_slot') &&
      Array.isArray(classDef?.talentTable)
    ) {
      for (let attempt = 0; attempt < 25; attempt += 1) {
        const candidateRoll = rollDice(2, 6).total;
        const matchedRow = classDef.talentTable.find((row) =>
          matchesRollRange(row.roll, candidateRoll),
        );
        const resolved = resolveTalentEntry(matchedRow, classDef, ref);
        if (!resolved) continue;

        const isDup =
          Boolean(matchedRow?.rerollIfDuplicate || resolved?.rerollIfDuplicate) &&
          hasDuplicateAbility(
            existingAbilities,
            resolved.id,
            resolved.name,
            action.replaceAbilityId,
            matchedRow?.maxCopies ?? resolved?.maxCopies ?? 1,
          );

        if (!isDup || attempt === 24) {
          rolledNumber = candidateRoll;
          talentTemplate = resolved;
          break;
        }
      }
    } else if (action.talentId) {
      const matchedRow = (classDef?.talentTable || []).find(
        (r) => resolveTalentEntry(r, classDef, ref)?.id === action.talentId,
      );
      const isSelfGranting =
        Boolean(matchedRow?.grantsTalentSlot) ||
        (Array.isArray(matchedRow?.subChoice?.options) &&
          matchedRow.subChoice.options.some((opt) => Boolean(opt.grantsTalentSlot)));

      if (String(action.slotKey || '').startsWith('bonus_talent_') && isSelfGranting) {
        return prevData;
      }

      talentTemplate =
        (ref.abilities || []).find((ab) => ab.id === action.talentId) ||
        resolveTalentEntry(matchedRow, classDef, ref);
    }
    if (!talentTemplate) return prevData;

    const matchedTableRow = (classDef?.talentTable || []).find(
      (r) => resolveTalentEntry(r, classDef, ref)?.id === talentTemplate.id,
    );

    const slotLevelMatch = String(action.slotKey || '').match(/^lvl_(\d+)_/i);
    const parentIdFromSlot = String(action.slotKey || '').startsWith('bonus_talent_')
      ? String(action.slotKey).replace('bonus_talent_', '')
      : null;
    const parentAbility = parentIdFromSlot
      ? existingAbilities.find((ab) => ab.id === parentIdFromSlot)
      : null;
    const resolvedGrantedLevel =
      action.level !== undefined
        ? Number(action.level)
        : slotLevelMatch
          ? Number(slotLevelMatch[1])
          : parentAbility
            ? getAbilityUnlockLevel(parentAbility, existingAbilities)
            : Number(prevData?.descriptors?.level ?? 1);

    const newAbility = {
      id: `ab_${talentTemplate.id}_${Date.now()}`,
      catalogId: talentTemplate.id,
      slotKey: action.slotKey || null,
      grantedAtLevel: Number.isFinite(resolvedGrantedLevel) ? resolvedGrantedLevel : null,
      rolled2d6: rolledNumber,
      name: talentTemplate.name,
      category: talentTemplate.category || 'Class Talent',
      source: talentTemplate.source || classDef?.name || 'Shadowdark',
      costText: talentTemplate.costText || '',
      rollFormula: talentTemplate.rollFormula || '',
      description: talentTemplate.description || '',
      isActive: true,
      isForced: false,
      ...(matchedTableRow?.rerollIfDuplicate || talentTemplate.rerollIfDuplicate
        ? { rerollIfDuplicate: true }
        : {}),
      ...(talentTemplate.statBonus ? { statBonus: talentTemplate.statBonus } : {}),
      ...(Array.isArray(talentTemplate.effects) ? { effects: talentTemplate.effects } : {}),
      ...(Array.isArray(talentTemplate.resistances)
        ? { resistances: talentTemplate.resistances }
        : {}),
      ...(Array.isArray(talentTemplate.immunities)
        ? { immunities: talentTemplate.immunities }
        : {}),
      ...(Array.isArray(talentTemplate.advantageOn)
        ? { advantageOn: talentTemplate.advantageOn }
        : {}),
      ...(talentTemplate.abilityMod ? { abilityMod: talentTemplate.abilityMod } : {}),
      ...(talentTemplate.grantWeapon ? { grantWeapon: talentTemplate.grantWeapon } : {}),
      ...(talentTemplate.weaponDieOverride
        ? { weaponDieOverride: talentTemplate.weaponDieOverride }
        : {}),
      ...(talentTemplate.grantProficiency
        ? { grantProficiency: talentTemplate.grantProficiency }
        : {}),
      ...(talentTemplate.subTableGrant || matchedTableRow?.subTableGrant
        ? { subTableGrant: talentTemplate.subTableGrant || matchedTableRow.subTableGrant }
        : {}),
      ...(talentTemplate.extraHpDie || matchedTableRow?.extraHpDie
        ? { extraHpDie: talentTemplate.extraHpDie || matchedTableRow.extraHpDie }
        : {}),
      ...(talentTemplate.grantsTalentSlot || matchedTableRow?.grantsTalentSlot
        ? { grantsTalentSlot: true }
        : {}),
      ...(talentTemplate.carouseBonus || matchedTableRow?.carouseBonus
        ? { carouseBonus: Number(talentTemplate.carouseBonus ?? matchedTableRow.carouseBonus) }
        : {}),
      ...(matchedTableRow?.maxCopies || talentTemplate.maxCopies
        ? { maxCopies: Number(matchedTableRow?.maxCopies ?? talentTemplate.maxCopies) }
        : {}),
    };

    const replacedAbility = action.replaceAbilityId
      ? existingAbilities.find((ab) => ab.id === action.replaceAbilityId) || null
      : null;
    const baseList = action.replaceAbilityId
      ? existingAbilities.filter((ab) => ab.id !== action.replaceAbilityId)
      : existingAbilities;

    const companionCatalogId =
      talentTemplate.grantCompanion?.catalogId || matchedTableRow?.grantCompanion?.catalogId;

    return finalizeAbilityGrant(baseList, newAbility, { replacedAbility, companionCatalogId });
  }

  // Warlock Patron Boon: Roll on chosen patron's boonTable in place of a talent roll
  if (action.type === 'warlock_roll_patron_boon') {
    const patron = getSelectedPatron(prevData, ref);
    const boonEntries = patron?.boonTable || [];
    if (!patron || boonEntries.length === 0) return prevData;

    const chosenBoon = rollSubTableEntry(boonEntries);
    if (!chosenBoon) return prevData;

    const existingAbilities = Array.isArray(prevData.abilities) ? prevData.abilities : [];
    const replacedAbility = action.replaceAbilityId
      ? existingAbilities.find((ab) => ab.id === action.replaceAbilityId) || null
      : null;
    const baseList = action.replaceAbilityId
      ? existingAbilities.filter((ab) => ab.id !== action.replaceAbilityId)
      : existingAbilities;

    const newAbility = createSubTableAbility(chosenBoon, {
      slotKey: action.slotKey,
      category: 'Patron Boon',
      source: patron.name,
    });

    return finalizeAbilityGrant(baseList, newAbility, { replacedAbility });
  }

  // Resolve Config-Defined Sub-Choice for Multi-Option Talents, Features & Patron Boons
  if (action.type === 'talent_subchoice' && action.abilityId && action.choiceId) {
    let nextSpells = [...(prevData.spells || [])];
    let nextLanguages = { ...(prevData.languages || {}) };
    let nextInventory = [...(prevData.inventory || [])];
    let nextHpRolls = { ...(prevData.hpRolls || {}) };
    let nextCompanions = prevData.companions;
    let didHpChange = false;
    const level = Math.max(1, Number(prevData?.descriptors?.level) || 1);

    const commonLangs = (ref.languages?.common || []).map((l) =>
      typeof l === 'string' ? l : l.name,
    );
    const rareLangs = (ref.languages?.rare || []).map((l) => (typeof l === 'string' ? l : l.name));

    const nextAbilities = (prevData.abilities || []).map((ab) => {
      if (ab.id !== action.abilityId) return ab;

      const resolvedSubCfg = resolveConfigSubChoice(
        ab,
        ancestryDef,
        classDef,
        prevData,
        systemConfig,
      );
      const chosenOpt = (resolvedSubCfg?.options || []).find((o) => o.id === action.choiceId);
      const tpl = findAbilityTemplate(ab, ref);
      const gw = ab.grantWeapon || tpl?.grantWeapon || chosenOpt?.grantWeapon;

      // Sync language sub-choices into prevData.languages
      const candidateLang = String(chosenOpt?.language || chosenOpt?.id || '').trim();
      if (candidateLang) {
        const matchedCommon = commonLangs.find(
          (l) => l.toLowerCase() === candidateLang.toLowerCase(),
        );
        const matchedRare = rareLangs.find((l) => l.toLowerCase() === candidateLang.toLowerCase());
        if (matchedCommon || matchedRare) {
          const poolKey = matchedRare ? 'rare' : 'common';
          const resolvedLangName = matchedRare || matchedCommon;
          const prevPool = Array.isArray(nextLanguages[poolKey]) ? nextLanguages[poolKey] : [];
          if (!prevPool.includes(resolvedLangName)) {
            nextLanguages = {
              ...nextLanguages,
              [poolKey]: [...prevPool, resolvedLangName],
            };
          }
        }
      }

      if (chosenOpt?.spellId) {
        const spellTemplate = (ref.spells || []).find((sp) => sp.id === chosenOpt.spellId);
        if (spellTemplate) {
          const ownerClassName = spellTemplate.prerequisites?.descriptors?.class?.[0] || '';
          const ownerClassDef = ownerClassName ? findClassDef(ref, ownerClassName) : null;
          const castStatKey = String(
            ownerClassDef?.castingStat || ownerClassDef?.spellcastingStat || '',
          )
            .trim()
            .toLowerCase();

          nextSpells.push({
            id: `sp_${spellTemplate.id}_${Date.now()}`,
            catalogId: spellTemplate.id,
            name: spellTemplate.name,
            level: Number(spellTemplate.level) || 1,
            castingTime: spellTemplate.castingTime || '1 Action',
            range: spellTemplate.range || '',
            duration: spellTemplate.duration || '',
            description: spellTemplate.description || '',
            isPrepared: true,
            grantedByTalent: true,
            ...(castStatKey ? { castingStat: castStatKey } : {}),
          });
        }
      }

      if (chosenOpt?.extraHpDie) {
        nextHpRolls[`boon_${ab.id}`] = rollBonusHpDie(chosenOpt.extraHpDie, classDef, ancestryDef);
        didHpChange = true;
      }

      if (
        (chosenOpt?.effects || []).some((e) => e.targetType === 'resource' && e.targetId === 'hp')
      ) {
        didHpChange = true;
      }

      if (chosenOpt?.grantCompanion?.catalogId) {
        nextCompanions = spawnCompanionByCatalogId(
          nextCompanions || [],
          chosenOpt.grantCompanion.catalogId,
          ref,
          charLevel,
        );
      }

      if (gw && gw.fromSubChoice) {
        const choiceLabel = action.choiceLabel || chosenOpt?.label || action.choiceId;
        const wpnTpl = (ref.weapons || []).find(
          (w) =>
            w.id === action.choiceId || w.name?.toLowerCase() === String(choiceLabel).toLowerCase(),
        );

        let magicBonus = Number(gw.magicBonus) || 0;
        if (gw.magicBonusByLevel && typeof gw.magicBonusByLevel === 'object') {
          Object.entries(gw.magicBonusByLevel).forEach(([lvlKey, bonusVal]) => {
            if (level >= Number(lvlKey)) magicBonus = Number(bonusVal) || 0;
          });
        }

        const displayName = `${ab.name} (${wpnTpl?.name || choiceLabel})`;
        const newWeapon = {
          id: `inv_gw_${ab.id}`,
          name: displayName,
          category: 'Weapon',
          type: wpnTpl?.type || (gw.attackType === 'ranged' ? 'Ranged' : 'Melee'),
          quantity: 1,
          slots: wpnTpl?.slots !== undefined ? Number(wpnTpl.slots) : 1,
          value: wpnTpl?.value || '',
          damage: wpnTpl?.damage || gw.damage || '1d6',
          damageType: wpnTpl?.damageType || gw.damageType || 'Physical',
          range: wpnTpl?.range || gw.range || 'Close',
          properties: Array.isArray(wpnTpl?.properties)
            ? wpnTpl.properties
            : Array.isArray(gw.properties)
              ? gw.properties
              : [],
          rollFormula: wpnTpl?.rollFormula || '1d20+STR_MOD',
          description: wpnTpl?.description || ab.description || '',
          magicBonus,
          isMagical: true,
          equipped: true,
          grantedByAbilityId: ab.id,
          magicBonusByLevel: gw.magicBonusByLevel || null,
          sourceFeature: ab.name,
        };

        const existingIdx = nextInventory.findIndex((it) => it.grantedByAbilityId === ab.id);
        if (existingIdx > -1) {
          nextInventory[existingIdx] = newWeapon;
        } else {
          nextInventory.push(newWeapon);
        }
      }

      return {
        ...ab,
        subChoice: action.choiceId,
        subChoiceLabel: action.choiceLabel || chosenOpt?.label || action.choiceId,
        ...(chosenOpt?.statBonus ? { statBonus: chosenOpt.statBonus } : {}),
        ...(Array.isArray(chosenOpt?.effects) ? { effects: chosenOpt.effects } : {}),
        ...(Array.isArray(chosenOpt?.resistances) ? { resistances: chosenOpt.resistances } : {}),
        ...(Array.isArray(chosenOpt?.immunities) ? { immunities: chosenOpt.immunities } : {}),
        ...(Array.isArray(chosenOpt?.advantageOn) ? { advantageOn: chosenOpt.advantageOn } : {}),
        ...(chosenOpt?.extraHpDie ? { extraHpDie: chosenOpt.extraHpDie } : {}),
        ...(chosenOpt?.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
        ...(chosenOpt?.abilityMod ? { abilityMod: chosenOpt.abilityMod } : {}),
        ...(chosenOpt?.subTableGrant ? { subTableGrant: chosenOpt.subTableGrant } : {}),
        ...(Array.isArray(chosenOpt?.grantsWeapons)
          ? { grantsWeapons: chosenOpt.grantsWeapons }
          : {}),
        ...(Array.isArray(chosenOpt?.grantsArmor) ? { grantsArmor: chosenOpt.grantsArmor } : {}),
      };
    });

    const nextState = {
      ...prevData,
      abilities: nextAbilities,
      spells: nextSpells,
      languages: nextLanguages,
      inventory: nextInventory,
      ...(didHpChange ? { hpRolls: nextHpRolls } : {}),
      ...(nextCompanions !== prevData.companions ? { companions: nextCompanions } : {}),
    };

    return didHpChange
      ? { ...nextState, resources: syncMaxHpDelta(prevData, nextState, systemConfig) }
      : nextState;
  }

  // Resolve Split Attribute Distribution (e.g., Paragon +1 / +1 across any two stats)
  if (
    action.type === 'talent_stat_split' &&
    action.abilityId &&
    Array.isArray(action.selections) &&
    action.selections.length > 0
  ) {
    const cleanSelections = action.selections.filter(Boolean);
    if (action.requireDistinct && new Set(cleanSelections).size !== cleanSelections.length) {
      return prevData;
    }

    const splitBonuses = Array.isArray(action.splitBonuses) ? action.splitBonuses : [];
    const attrs = systemConfig?.attributes || [];
    const statBonus = {};
    const labelParts = [];

    cleanSelections.forEach((attrId, idx) => {
      const pts = Number(splitBonuses[idx] ?? 1) || 1;
      statBonus[attrId] = (statBonus[attrId] || 0) + pts;
    });

    Object.entries(statBonus).forEach(([attrId, pts]) => {
      const attrDef = attrs.find((a) => a.id === attrId);
      const abbr = attrDef?.abbreviation || attrDef?.name || attrId.toUpperCase();
      labelParts.push(`${pts >= 0 ? `+${pts}` : pts} ${abbr}`);
    });

    const nextAbilities = (prevData.abilities || []).map((ab) => {
      if (ab.id !== action.abilityId) return ab;
      return {
        ...ab,
        subChoice: `split:${cleanSelections.join('+')}`,
        subChoiceLabel: labelParts.join(', '),
        statBonus,
      };
    });

    return {
      ...prevData,
      abilities: nextAbilities,
    };
  }

  // Bard Magical Dabbler: Find Random Wand
  if (action.type === 'find_wand') {
    const targetClass = String(action.wandClass || 'Wizard').trim();
    const wandPool = (ref.spells || []).filter(
      (sp) =>
        Number(sp.level) <= 3 &&
        (sp.prerequisites?.descriptors?.class || [])
          .map((c) => c.toLowerCase())
          .includes(targetClass.toLowerCase()),
    );
    const chosenSpell =
      wandPool.length > 0 ? wandPool[Math.floor(Math.random() * wandPool.length)] : null;

    const wandName = chosenSpell ? `Wand of ${chosenSpell.name}` : `Random ${targetClass} Wand`;
    const wandDesc = chosenSpell
      ? `${targetClass} wand containing ${chosenSpell.name} (Tier ${chosenSpell.level}). Activate with a DC ${10 + Number(chosenSpell.level)} CHA check (crit fail triggers a wizard mishap).`
      : `A random ${targetClass.toLowerCase()} wand found via Magical Dabbler.`;

    const newWandItem = {
      id: `inv_wand_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: wandName,
      category: 'Magic Item',
      type: 'Wand',
      quantity: 1,
      slots: 1,
      isMagical: true,
      equipped: false,
      rollFormula: '1d20+CHA_MOD',
      description: wandDesc,
    };

    const slotRecord = {
      id: `ab_wand_${Date.now()}`,
      catalogId: 'feat_bard_magical_dabbler',
      slotKey: action.slotKey || null,
      name: `Magical Dabbler: ${wandName}`,
      category: 'Class Talent',
      source: classDef?.name || 'Bard',
      description: wandDesc,
      isActive: true,
      isForced: false,
    };

    return {
      ...prevData,
      abilities: [...(prevData.abilities || []), slotRecord],
      inventory: [...(prevData.inventory || []), newWandItem],
    };
  }

  // Pick an Unlocked Spell
  if (action.type === 'pick_spell' && action.spellId) {
    const spellTemplate = (ref.spells || []).find((sp) => sp.id === action.spellId);
    if (!spellTemplate) return prevData;

    return {
      ...prevData,
      spells: [...(prevData.spells || []), buildKnownSpellEntry(spellTemplate)],
    };
  }

  // Pick a Bonus Language
  if (action.type === 'pick_language' && action.language) {
    const poolKey = action.pool === 'rare' ? 'rare' : 'common';
    const prevPool = Array.isArray(prevData.languages?.[poolKey])
      ? prevData.languages[poolKey]
      : [];

    if (prevPool.includes(action.language)) return prevData;

    return {
      ...prevData,
      languages: {
        ...(prevData.languages || {}),
        [poolKey]: [...prevPool, action.language],
      },
    };
  }

  // Roll N distinct sub-table entries for "chooseOne" grants (e.g., Warlock Favored Vessel)
  if (action.type === 'roll_subtable_dual' && action.sourceAbilityId) {
    const pool = getSubTableEntries(action.subTable, prevData, ref, {
      anyPatron: Boolean(action.anyPatron),
      patronId: action.patronId || null,
    });
    if (pool.length === 0) return prevData;

    const targetCount = Math.max(2, Number(action.count) || 2);
    const rolled = [];
    const remainingPool = [...pool];

    for (let i = 0; i < targetCount && remainingPool.length > 0; i += 1) {
      const picked = rollSubTableEntry(remainingPool);
      if (!picked) break;
      rolled.push({
        id: picked.id,
        roll: picked.roll,
        name: picked.name,
        description: picked.description || '',
      });
      const idx = remainingPool.findIndex((e) => e.id === picked.id);
      if (idx > -1 && remainingPool.length > 1) remainingPool.splice(idx, 1);
    }

    return {
      ...prevData,
      abilities: (prevData.abilities || []).map((ab) =>
        ab.id === action.sourceAbilityId ? { ...ab, pendingChoices: rolled } : ab,
      ),
    };
  }

  // Keep the chosen entry from a "chooseOne" sub-table roll and discard the rest
  if (action.type === 'pick_subtable_choice' && action.sourceAbilityId && action.slotKey) {
    const pool = getSubTableEntries(action.subTable, prevData, ref, {
      anyPatron: Boolean(action.anyPatron),
      patronId: action.patronId || null,
    });
    const chosenEntry = pool.find((e) => e.id === action.entryId);
    if (!chosenEntry) return prevData;

    const patron =
      action.subTable === 'patronBoon'
        ? action.patronId
          ? (ref.patrons || []).find((p) => p.id === action.patronId) || null
          : getSelectedPatron(prevData, ref)
        : null;
    const categoryLabel = getSubTableCategory(action.subTable, patron);
    const newAbility = createSubTableAbility(chosenEntry, {
      slotKey: action.slotKey,
      category: categoryLabel,
      source: categoryLabel,
    });

    const existingAbilities = prevData.abilities || [];
    const replacedAbility = existingAbilities.find((ab) => ab.slotKey === action.slotKey) || null;
    const nextAbilities = existingAbilities
      .filter((ab) => ab.slotKey !== action.slotKey)
      .map((ab) => (ab.id === action.sourceAbilityId ? { ...ab, pendingChoices: undefined } : ab));

    return finalizeAbilityGrant(nextAbilities, newAbility, { replacedAbility });
  }

  // Roll or Pick from Sub-Tables (Corruption, Black Lotus, Warlock Patron Boons)
  if ((action.type === 'roll_subtable' || action.type === 'pick_subtable') && action.slotKey) {
    const pool = getSubTableEntries(action.subTable, prevData, ref, {
      anyPatron: Boolean(action.anyPatron),
      patronId: action.patronId || null,
    });
    if (pool.length === 0) return prevData;

    const chosenEntry =
      action.type === 'pick_subtable'
        ? pool.find((e) => e.id === action.entryId)
        : rollSubTableEntry(pool);

    if (!chosenEntry) return prevData;

    const patron =
      action.subTable === 'patronBoon'
        ? action.patronId
          ? (ref.patrons || []).find((p) => p.id === action.patronId) || null
          : getSelectedPatron(prevData, ref)
        : null;
    const categoryLabel = getSubTableCategory(action.subTable, patron);
    const newAbility = createSubTableAbility(chosenEntry, {
      slotKey: action.slotKey,
      category: categoryLabel,
      source: categoryLabel,
    });

    const existingAbilities = prevData.abilities || [];
    const replacedAbility = existingAbilities.find((ab) => ab.slotKey === action.slotKey) || null;
    const filteredAbilities = existingAbilities.filter((ab) => ab.slotKey !== action.slotKey);

    return finalizeAbilityGrant(filteredAbilities, newAbility, { replacedAbility });
  }

  return prevData;
};
/**
 * Generates a complete randomized 1st-level (or 0-level) Shadowdark character
 * using the core rulebook tables (3d6 stats with <14 reroll, ancestry, class,
 * background, alignment, deity, talents, starting spells).
 */
export const randomizeNewCharacter = (systemConfig, options = {}) => {
  const meta = systemConfig?.systemMetadata || {};
  const ref = systemConfig?.referenceData || {};
  const availableAncestries = getAvailableEntries(ref.ancestries, meta.availableAncestries);
  const availableClasses = getAvailableEntries(ref.classes, meta.availableClasses);
  const level = options.level === 0 ? 0 : Math.max(1, Number(options.level) || 1);

  // Roll 3d6 in order (rerolls automatically until at least one stat is 14+)
  const baseStats = rollAbilityScores(systemConfig);
  const conMod = calcModifier(baseStats.con, systemConfig);

  //
  const ancestryDef = pickWeightedEntry(availableAncestries) || ref.ancestries?.[0];
  const bgDef = pickWeightedEntry(ref.backgrounds) || ref.backgrounds?.[0];
  const alignDef = pickWeightedEntry(ref.alignments) || ref.alignments?.[0];
  const deityDef = pickWeightedEntry(ref.deities) || ref.deities?.[0];
  const secretDef = pickWeightedEntry(ref.secrets) || ref.secrets?.[0];
  const classDef = level >= 1 ? pickWeightedEntry(availableClasses) : null;

  const descriptors = {
    ancestry: ancestryDef?.name || '',
    class: classDef?.name || '',
    level,
    xp: 0,
    title: '',
    alignment: alignDef?.name || '',
    background: bgDef?.name || '',
    deity: deityDef?.name || '',
    secret: secretDef?.name || '',
    trinket: rollRandomTrinket(systemConfig, ancestryDef?.name),
  };

  // Auto-grant forced Ancestry Trait + Class Features
  const abilities = syncForcedAbilities({ descriptors, abilities: [] }, systemConfig);

  // Calculate Starting Hit Points (Max Hit Die at Lv 1 + CON + Ancestry bonuses; rolled Lv 2+)
  const hpRolls = {};
  if (level >= 2 && classDef) {
    for (let lvl = 2; lvl <= level; lvl += 1) {
      hpRolls[String(lvl)] = rollLevelHitDie(classDef, ancestryDef);
    }
  }

  const { maxHp } = calcHitPoints(
    { descriptors, hpRolls },
    { mods: { con: conMod }, systemConfig },
  );

  // Starting Spells (Priests get 2 Tier-1 spells + Turn Undead; Wizards get 3 Tier-1 spells)
  let spells = syncForcedSpells({ descriptors, spells: [] }, systemConfig);
  if (level >= 1 && classDef) {
    const classLower = classDef.name.toLowerCase();
    const alignmentLower = (descriptors.alignment || '').toLowerCase();
    const forcedSet = new Set(classDef.forcedSpells || []);
    const tier1Pool = (ref.spells || []).filter(
      (sp) =>
        Number(sp.level) === 1 &&
        !forcedSet.has(sp.id) &&
        matchesSpellClassAndAlignment(sp, classLower, alignmentLower),
    );

    const spellCount =
      Number(classDef.startingSpellCount ?? classDef.knownSpellsByLevel?.['1']?.[0] ?? 0) || 0;
    const shuffledPool = [...tier1Pool].sort(() => Math.random() - 0.5);

    shuffledPool.slice(0, spellCount).forEach((sp) => {
      spells.push(buildKnownSpellEntry(sp));
    });
  }

  const companions = [];
  if (classDef?.startingCompanion?.catalogId) {
    const poolIds = classDef.startingCompanion.choices || [classDef.startingCompanion.catalogId];
    const chosenId = poolIds[Math.floor(Math.random() * poolIds.length)];
    const compTpl = (ref.companions || []).find((c) => c.id === chosenId);
    if (compTpl) {
      companions.push(
        createCompanionFromTemplate(
          compTpl,
          {
            scalesWithHalfLevel: classDef.startingCompanion.scalesWithHalfLevel,
            riderAcBonusHalfLevel: classDef.startingCompanion.riderAcBonusHalfLevel,
          },
          { characterLevel: level },
        ),
      );
    }
  }

  return {
    characterName: generateRandomName(systemConfig, descriptors),
    descriptors,
    baseStats,
    hpRolls,
    resources: {
      hp: { current: maxHp, max: maxHp, temp: null },
      luck_token: { current: 1, max: 4 },
      death_timer: { current: 0, max: 5 },
    },
    wealth: { gp: 0, sp: 0, cp: 0 },
    abilities,
    spells,
    companions,
  };
};

export const shadowDarkEngine = {
  id: 'shadowdark_v1',
  getAbilityUnlockLevel,
  calcModifier,
  calcDerivedStat,
  calcMaxEncumbrance,
  calcEquipmentProficiencies,
  calcSave,
  calcHitPoints,
  calcResourceMax,
  getResourceLedger,
  rollLevelHitDie,
  resolveDescriptor,
  resolveRollFormula,
  checkVisibility,
  generateRandomName,
  rollAbilityScores,
  buildAbilitiesList,
  buildAbilities: buildAbilitiesList,
  syncForcedAbilities,
  syncForcedSpells,
  rerollClassTalents,
  calcLanguageSummary,
  calcCombatBonuses,
  buildCombatWeapons,
  buildCombatSpells,
  buildCompanions,
  createCompanionFromTemplate,
  randomizeNewCharacter,
  buildAdvancementSummary,
  resolveAdvancementAction,
  resolveCarouse,
  resolveDowntime,
  resolveRest,
  enrichSystemConfig,
  rollRandomLuxuryOrGem,
  rollRandomMagicItem,
  rollRandomTreasure,
};
