import { rollDie, rollDice, lookupRangeTable } from '../utils/diceRoller';
import {
  normalizeWealthMap,
  calculateTotalBaseValue,
  simplifyBaseToCoins,
  parseCostToBase,
  formatBaseToCoins,
  adjustCharacterWealth,
} from '../utils/currencyUtils';

const DEFAULT_STAT_MODIFIERS = [
  { min: 1, max: 3, mod: -4 },
  { min: 4, max: 5, mod: -3 },
  { min: 6, max: 7, mod: -2 },
  { min: 8, max: 9, mod: -1 },
  { min: 10, max: 11, mod: 0 },
  { min: 12, max: 13, mod: 1 },
  { min: 14, max: 15, mod: 2 },
  { min: 16, max: 17, mod: 3 },
  { min: 18, max: 99, mod: 4 },
];

const COMMON_LANGUAGES = [
  'Common',
  'Dwarvish',
  'Elvish',
  'Giant',
  'Goblin',
  'Merran',
  'Orcish',
  'Reptilian',
  'Sylvan',
  'Thanian',
];

const RARE_LANGUAGES = ['Celestial', 'Diabolic', 'Draconic', 'Primordial'];

const formatSigned = (num) => {
  const n = Number(num) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
};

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

/**
 * Looks up the Shadowdark modifier (-4 to +4) from a 3–18+ stat score.
 */
export const calcModifier = (score, systemConfig) => {
  const numericScore = Number(score) || 10;
  const table = systemConfig?.referenceData?.statModifiers || DEFAULT_STAT_MODIFIERS;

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

/**
 * Calculates Shadowdark Max HP and its full line-by-line Calculation Ledger:
 * - Level 0: CON modifier (minimum 1)
 * - Level 1: Max of Class Hit Die + CON modifier (minimum 1) + Ancestry flat bonus (e.g., Dwarf Stout +2)
 * - Level 2+: Adds each subsequent level's rolled Hit Die (rolled with advantage for Dwarf Stout)
 */
export const calcHitPoints = (rawData, context) => {
  const { mods, systemConfig } = context;
  const ref = systemConfig?.referenceData || {};

  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const conMod = mods?.con ?? 0;
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();

  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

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
    ledger.push({
      source: 'CON Modifier (Level 1)',
      value: conMod,
    });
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
const calcArmorClass = (rawData, mods, systemConfig) => {
  const dexMod = mods.dex || 0;
  const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
  const armorCatalog = systemConfig?.referenceData?.armor || [];

  const carriedArmorDefs = inventory
    .map((invItem) =>
      armorCatalog.find((cat) => cat.name.toLowerCase() === invItem.name?.toLowerCase()),
    )
    .filter(Boolean);

  const bodyArmors = carriedArmorDefs.filter((a) => a.category === 'Armor' && a.baseAc !== null);
  const hasShield = carriedArmorDefs.some((a) => a.category === 'Shield');

  let baseAc = 10;
  let addsDex = true;
  let armorSource = 'Unarmored Base';

  if (bodyArmors.length > 0) {
    const bestArmor = [...bodyArmors].sort((a, b) => {
      const aTotal = a.baseAc + (a.addsDex ? dexMod : 0);
      const bTotal = b.baseAc + (b.addsDex ? dexMod : 0);
      return bTotal - aTotal;
    })[0];

    baseAc = bestArmor.baseAc;
    addsDex = Boolean(bestArmor.addsDex);
    armorSource = bestArmor.name;
  }

  let totalAc = baseAc;
  const ledger = [{ source: armorSource, value: baseAc }];

  if (addsDex && dexMod !== 0) {
    totalAc += dexMod;
    ledger.push({ source: 'DEX Modifier', value: dexMod });
  }

  if (hasShield) {
    totalAc += 2;
    ledger.push({ source: 'Shield', value: 2 });
  }

  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const armorSpecTalents = abilities.filter(
    (ab) =>
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_fighter_10_11_armor_specialization',
  );

  if (armorSpecTalents.length > 0 && bodyArmors.length > 0) {
    const wornNameLower = armorSource.toLowerCase();
    armorSpecTalents.forEach((tal) => {
      const choice = (tal.subChoice || '').toLowerCase();
      const matchesArmor =
        !choice ||
        wornNameLower.includes(choice.replace('_', ' ')) ||
        (choice === 'mithral_chainmail' &&
          wornNameLower.includes('mithral') &&
          wornNameLower.includes('chain')) ||
        (choice === 'mithral_plate' &&
          wornNameLower.includes('mithral') &&
          wornNameLower.includes('plate'));

      if (matchesArmor) {
        totalAc += 1;
        ledger.push({
          source: `Armor Specialization (${tal.subChoiceLabel || armorSource})`,
          value: 1,
        });
      }
    });
  }

  return { value: totalAc, ledger };
};

const formatAbilityOrigin = (ab) => {
  if (ab.slotKey) {
    const lvlMatch = ab.slotKey.match(/^lvl_(\d+)_talent_(\d+)$/);
    if (lvlMatch) {
      const [, lvl, idx] = lvlMatch;
      return idx === '1' && lvl === '1' ? 'Lv 1 Ambitious Talent' : `Lv ${lvl} Talent`;
    }
    if (ab.slotKey.startsWith('bonus_talent_')) return 'Bonus Talent';
  }
  return ab.source || ab.category || '';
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
export const calcCombatBonuses = (rawData) => {
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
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

  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');

    // Half-Orc Mighty (+1 melee attack & damage)
    if (catId === 'trait_halforc_mighty') {
      meleeAttackBonus += 1;
      meleeDamageBonus += 1;
      const source = formatLedgerSource(ab);
      meleeAttackEntries.push({ source, value: 1 });
      meleeDamageEntries.push({ source, value: 1 });
    }

    // Elf Farsight (+1 ranged attack OR +1 spellcasting checks)
    if (catId === 'trait_elf_farsight') {
      if (ab.subChoice === 'ranged') {
        rangedAttackBonus += 1;
        rangedAttackEntries.push({
          source: formatLedgerSource(ab, '+1 Ranged'),
          value: 1,
        });
      }
      if (ab.subChoice === 'spellcast') {
        spellcastBonus += 1;
        spellcastEntries.push({
          source: formatLedgerSource(ab, '+1 Spellcasting'),
          value: 1,
        });
      }
    }

    // Fighter Weapon Mastery (+1 + half level to attack & damage with chosen weapon)
    if (
      (catId === 'feat_fighter_weapon_mastery' || catId === 'tal_fighter_2_weapon_mastery') &&
      ab.subChoiceLabel
    ) {
      weaponMasteries.push({
        weaponNameLower: ab.subChoiceLabel.toLowerCase(),
        bonus: 1 + halfLevel,
        source: formatLedgerSource(ab),
      });
    }

    // All-attack bonuses (Fighter 3-6, Thief 10-11)
    if (catId === 'tal_fighter_3_6_attacks' || catId === 'tal_thief_10_11_attacks') {
      meleeAttackBonus += 1;
      rangedAttackBonus += 1;
      const source = formatLedgerSource(ab);
      meleeAttackEntries.push({ source, value: 1 });
      rangedAttackEntries.push({ source, value: 1 });
    }

    // Choice-based Melee or Ranged attack bonus (Priest 3-6)
    if (catId === 'tal_priest_3_6_melee_ranged') {
      if (ab.subChoice === 'melee') {
        meleeAttackBonus += 1;
        meleeAttackEntries.push({ source: formatLedgerSource(ab), value: 1 });
      }
      if (ab.subChoice === 'ranged') {
        rangedAttackBonus += 1;
        rangedAttackEntries.push({ source: formatLedgerSource(ab), value: 1 });
      }
    }

    // Thief Backstab (+1 + half level extra weapon dice, plus +1 die per Backstab talent)
    if (catId === 'feat_thief_backstab') {
      backstabExtraDice += 1 + halfLevel;
    }
    if (catId === 'tal_thief_3_5_backstab') {
      backstabExtraDice += 1;
    }

    // Spellcasting check bonuses (Priest 7-9, Wizard 3-7 cast_1)
    if (catId === 'tal_priest_7_9_spellcasting') {
      spellcastBonus += 1;
      spellcastEntries.push({ source: formatLedgerSource(ab), value: 1 });
    }
    if (catId === 'tal_wizard_3_7_stat_or_cast' && ab.subChoice === 'cast_1') {
      spellcastBonus += 1;
      spellcastEntries.push({ source: formatLedgerSource(ab), value: 1 });
    }

    // Signature Spell / Priest Blessing (Advantage on chosen spell)
    if (
      (catId === 'tal_wizard_8_9_signature_spell' || catId === 'tal_priest_2_blessing') &&
      ab.subChoice
    ) {
      advantagedSpellIds.add(ab.subChoice);
    }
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

  const isFighter = (rawData?.descriptors?.class || '').trim().toLowerCase() === 'fighter';
  const hasHauler = (rawData?.abilities || []).some(
    (ab) =>
      ab.isActive !== false &&
      (ab.id === 'ab_feat_fighter_hauler' ||
        ab.catalogId === 'feat_fighter_hauler' ||
        ab.name?.trim().toLowerCase() === 'hauler'),
  );

  const conMod = mods?.con || 0;
  if ((isFighter || hasHauler) && conMod > 0) {
    totalSlots += conMod;
    ledger.push({ source: 'Hauler (CON Modifier)', value: conMod });
  }

  return { value: totalSlots, ledger };
};

/**
 * Calculates all Shadowdark derived stats (AC, Initiative, Movement).
 */
export const calcDerivedStat = (statId, rawData, context) => {
  const { mods, systemConfig } = context;

  if (statId === 'ac') {
    return calcArmorClass(rawData, mods, systemConfig);
  }

  if (statId === 'initiative') {
    const dexMod = mods.dex || 0;
    const hasLightningReflexes = (rawData?.abilities || []).some(
      (ab) => ab.id === 'tal_thief_2_reflexes',
    );
    const ledger = [{ source: 'DEX Modifier', value: dexMod }];
    if (hasLightningReflexes) {
      ledger.push({ source: 'Lightning Reflexes', value: 'Advantage' });
    }

    return {
      value: dexMod,
      formatValue: (num) => (num >= 0 ? `+${num}` : `${num}`),
      augmentValue: hasLightningReflexes ? 'ADV' : null,
      augmentType: hasLightningReflexes ? 'buff' : null,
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
export const calcSave = (saveId, rawData, context) => {
  const { mods } = context;
  const baseMod = mods?.[saveId] ?? 0;
  const isProficient = Boolean(rawData?.saves?.[saveId]?.isProficient);
  const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const profBonus = isProficient ? Math.max(1, Math.floor(level / 2)) : 0;
  const total = baseMod + profBonus;

  const ledger = [
    { source: `${saveId.toUpperCase()} Modifier`, value: baseMod },
    ...(isProficient ? [{ source: 'Proficiency', value: profBonus }] : []),
  ];

  return {
    value: total,
    displayValue: total >= 0 ? `+${total}` : `${total}`,
    isProficient,
    ledger,
  };
};

/**
 * Resolves automatic languages (Ancestry + Class) and open language slots
 * (Human +1 Common, Wizard +2 Common & +2 Rare, +1 per positive INT modifier).
 */
export const calcLanguageSummary = (rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();

  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);

  const intScore = Number(rawData?.baseStats?.int ?? 10);
  const intMod = calcModifier(intScore, systemConfig);

  const automatic = new Set(['Common']);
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

  let bonusCommonSlots = Math.max(0, intMod);
  let bonusRareSlots = 0;

  if (ancestryName === 'human') bonusCommonSlots += 1;
  if (className === 'wizard') {
    bonusCommonSlots += 2;
    bonusRareSlots += 2;
  }
  if (className === 'priest') {
    bonusRareSlots += 1;
  }

  const allKnown = Array.from(
    new Set([
      ...automatic,
      ...chosenCommon,
      ...chosenRare,
      ...customFromArray,
      ...customFromDescriptor,
    ]),
  ).sort((a, b) => a.localeCompare(b));

  const rarePoolForClass =
    className === 'priest' ? ['Celestial', 'Diabolic', 'Primordial'] : RARE_LANGUAGES;

  return {
    automatic: Array.from(automatic).sort((a, b) => a.localeCompare(b)),
    chosenCommon: [...chosenCommon].sort((a, b) => a.localeCompare(b)),
    chosenRare: [...chosenRare].sort((a, b) => a.localeCompare(b)),
    allKnown,
    bonusCommonSlots,
    bonusRareSlots,
    missingCommonSlots: Math.max(0, bonusCommonSlots - chosenCommon.length),
    missingRareSlots: Math.max(0, bonusRareSlots - chosenRare.length),
    availableCommonOptions: COMMON_LANGUAGES.filter((l) => !allKnown.includes(l)),
    availableRareOptions: rarePoolForClass.filter((l) => !allKnown.includes(l)),
  };
};

/**
 * Enriches inventory weapons with resolved Shadowdark attack bonuses, damage formulas,
 * versatile 2H profiles, range/type metadata, and Calculation Ledgers.
 */
export const buildCombatWeapons = (rawData, context) => {
  const { mods = {}, systemConfig = {} } = context || {};
  const ref = systemConfig?.referenceData || {};
  const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
  const bonuses = calcCombatBonuses(rawData);

  const strMod = mods.str ?? 0;
  const dexMod = mods.dex ?? 0;

  return inventory
    .filter((item) => {
      const cat = (item.category || '').toLowerCase();
      return cat === 'weapon' || cat === 'armor';
    })
    .map((item) => {
      const catLower = (item.category || '').toLowerCase();

      // --- ARMOR / SHIELD ITEMS ---
      if (catLower === 'armor') {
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

        let acDisplay = item.acText || armorMatch?.acText || '';
        const acLedger = [];

        if (baseAc !== null && baseAc !== undefined) {
          const total = Number(baseAc) + (addsDex ? dexMod : 0);
          acDisplay = `${total} AC`;
          acLedger.push({ source: `${item.name} Base`, value: Number(baseAc) });
          if (addsDex && dexMod !== 0) {
            acLedger.push({ source: 'DEX Modifier', value: dexMod });
          }
        } else if (acBonus !== 0) {
          acDisplay = `${formatSigned(acBonus)} AC`;
          acLedger.push({ source: item.name, value: formatSigned(acBonus) });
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

      // --- WEAPON ITEMS ---
      const catalogMatch = (ref.weapons || []).find(
        (w) => w.name.toLowerCase() === (item.name || '').toLowerCase(),
      );

      const properties = Array.isArray(item.properties)
        ? item.properties
        : Array.isArray(catalogMatch?.properties)
          ? catalogMatch.properties
          : [];
      const propsLower = properties.map((p) => String(p).toLowerCase());

      const weaponType = item.type || catalogMatch?.type || 'Melee';
      const range = item.range || catalogMatch?.range || 'Close';
      const damageType = item.damageType || catalogMatch?.damageType || 'Physical';
      const isFinesse = propsLower.some((p) => p.includes('finesse'));
      const isRangedOnly = weaponType.toLowerCase() === 'ranged';
      const isMeleeCapable = weaponType.toLowerCase().includes('melee');

      let statLabel = 'STR';
      let statMod = strMod;
      if (isFinesse) {
        if (dexMod > strMod) {
          statLabel = 'DEX (Finesse)';
          statMod = dexMod;
        } else {
          statLabel = 'STR (Finesse)';
          statMod = strMod;
        }
      } else if (isRangedOnly) {
        statLabel = 'DEX';
        statMod = dexMod;
      }

      // Match all Weapon Mastery entries for this weapon (Lv 1 feature + any Roll 2 talents)
      const matchingMasteries = bonuses.weaponMasteries.filter((m) =>
        (item.name || '').toLowerCase().includes(m.weaponNameLower),
      );
      const masteryBonus = matchingMasteries.reduce((sum, m) => sum + m.bonus, 0);

      // Build Attack Bonus & Itemized Ledger
      let totalAttackMod = statMod + masteryBonus;
      const attackLedger = [{ source: `${statLabel} Modifier`, value: statMod }];

      matchingMasteries.forEach((m) => {
        attackLedger.push({ source: m.source, value: m.bonus });
      });

      if (isMeleeCapable && !isRangedOnly) {
        totalAttackMod += bonuses.meleeAttackBonus;
        attackLedger.push(...bonuses.meleeAttackEntries);
      } else if (isRangedOnly) {
        totalAttackMod += bonuses.rangedAttackBonus;
        attackLedger.push(...bonuses.rangedAttackEntries);
      }

      const signedAttack = formatSigned(totalAttackMod);
      const attackFormula = `1d20${signedAttack}`.replace(/\+\s*-/g, '-');

      // Build Damage Bonus & Itemized Ledger
      let flatDamageBonus = masteryBonus;
      const damageLedger = [];

      matchingMasteries.forEach((m) => {
        damageLedger.push({ source: m.source, value: m.bonus });
      });

      if (isMeleeCapable && !isRangedOnly) {
        flatDamageBonus += bonuses.meleeDamageBonus;
        damageLedger.push(...bonuses.meleeDamageEntries);
      } else if (isRangedOnly) {
        flatDamageBonus += bonuses.rangedDamageBonus;
        damageLedger.push(...bonuses.rangedDamageEntries);
      }

      const rawDamage = String(item.damage || catalogMatch?.damage || '1d6');
      const [oneHandDie, twoHandDie] = rawDamage.includes('/')
        ? rawDamage.split('/').map((s) => s.trim())
        : [rawDamage, item.versatileDamage || catalogMatch?.versatileDamage || ''];

      const suffix = flatDamageBonus !== 0 ? formatSigned(flatDamageBonus) : '';
      const damageFormula = `${oneHandDie}${suffix}`;
      const versatileDamageFormula = twoHandDie ? `${twoHandDie}${suffix}` : '';

      const hands =
        item.hands ||
        catalogMatch?.hands ||
        (twoHandDie ? '1H / 2H' : propsLower.includes('2h') ? '2H' : '1H');

      const displayProperties = [...properties];
      if (masteryBonus > 0 && !displayProperties.some((p) => p.startsWith('Mastery'))) {
        displayProperties.unshift(`Mastery ${formatSigned(masteryBonus)}`);
      }

      return {
        ...item,
        type: weaponType,
        range,
        hands,
        damageType,
        properties: displayProperties,
        attackDisplay: signedAttack,
        attackFormula,
        attackLedger,
        damage: damageFormula,
        damageDisplay: damageFormula,
        versatileDamage: versatileDamageFormula,
        versatileDamageDisplay: versatileDamageFormula,
        damageLedger: [
          { source: `Base Weapon Die (${oneHandDie})`, value: oneHandDie },
          ...damageLedger,
        ],
        ...(twoHandDie
          ? {
              versatileDamageLedger: [
                {
                  source: `Base Weapon Die (2H: ${twoHandDie})`,
                  value: twoHandDie,
                },
                ...damageLedger,
              ],
            }
          : {}),
      };
    });
};

/**
 * Enriches known spells with resolved Shadowdark spellcasting bonuses,
 * itemized Calculation Ledgers, Advantage flags, and structured metadata chips.
 */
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

export const buildCombatSpells = (rawData, context) => {
  const { mods = {}, systemConfig = {} } = context || {};
  const ref = systemConfig?.referenceData || {};
  const spells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const bonuses = calcCombatBonuses(rawData);

  const charLevel = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const intMod = mods.int ?? 0;
  const wisMod = mods.wis ?? 0;

  return spells.map((sp) => {
    const catalogMatch = (ref.spells || []).find(
      (s) => s.id === sp.catalogId || s.name.toLowerCase() === (sp.name || '').toLowerCase(),
    );

    const tier = Number(sp.level ?? catalogMatch?.level ?? 1) || 0;
    const school = sp.school || catalogMatch?.school || '';
    const castingTime = sp.castingTime || catalogMatch?.castingTime || '1 Action';
    const range = sp.range || catalogMatch?.range || '';
    const rawCostText = sp.costText || catalogMatch?.costText || '';
    const rawFormula = sp.rollFormula || catalogMatch?.rollFormula || '1d20+CAST_MOD';

    const costParts = rawCostText
      .split('•')
      .map((p) => p.trim())
      .filter(Boolean);
    const dcPart = costParts.find((p) => /^DC\s*\d+/i.test(p));
    const parsedDc = dcPart
      ? dcPart.match(/DC\s*\d+/i)[0].toUpperCase()
      : tier > 0
        ? `DC ${10 + tier}`
        : '';
    const parsedDuration = sp.duration || costParts.find((p) => !/^DC\s*\d+/i.test(p)) || '';

    let statLabel = 'INT';
    let statMod = intMod;
    if (rawFormula.includes('WIS_MOD')) {
      statLabel = 'WIS';
      statMod = wisMod;
    } else if (rawFormula.includes('INT_MOD')) {
      statLabel = 'INT';
      statMod = intMod;
    } else if (className === 'priest') {
      statLabel = 'WIS';
      statMod = wisMod;
    } else if (className === 'wizard') {
      statLabel = 'INT';
      statMod = intMod;
    } else if (wisMod > intMod) {
      statLabel = 'WIS';
      statMod = wisMod;
    }

    const totalCastMod = statMod + bonuses.spellcastBonus;
    const castLedger = [
      { source: `${statLabel} Modifier`, value: statMod },
      ...bonuses.spellcastEntries,
    ];

    const signedCast = formatSigned(totalCastMod);
    const resolvedCastFormula = `1d20${signedCast}`.replace(/\+\s*-/g, '-');

    const hasAdvantage =
      bonuses.advantagedSpellIds.has(sp.catalogId) ||
      bonuses.advantagedSpellIds.has(sp.id) ||
      /\(ADV\)/i.test(rawCostText);

    const { effectFormula, effectLabel } = extractSpellEffect(sp, catalogMatch, charLevel);

    return {
      ...sp,
      level: tier,
      school,
      castingTime,
      range,
      dc: sp.dc || parsedDc,
      duration: parsedDuration,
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
export const resolveRollFormula = (formula, rawData, context) => {
  if (!formula || typeof formula !== 'string') return formula;

  const { mods } = context;
  const className = rawData?.descriptors?.class?.toLowerCase() || '';
  const castMod =
    className === 'priest'
      ? mods.wis || 0
      : className === 'wizard'
        ? mods.int || 0
        : Math.max(mods.int || 0, mods.wis || 0);

  let resolved = formula
    .replace(/MAX\(STR_MOD\s*,\s*DEX_MOD\)/gi, String(Math.max(mods.str || 0, mods.dex || 0)))
    .replace(/\bCAST_MOD\b/g, String(castMod))
    .replace(/\bSTR_MOD\b/g, String(mods.str || 0))
    .replace(/\bDEX_MOD\b/g, String(mods.dex || 0))
    .replace(/\bCON_MOD\b/g, String(mods.con || 0))
    .replace(/\bINT_MOD\b/g, String(mods.int || 0))
    .replace(/\bWIS_MOD\b/g, String(mods.wis || 0))
    .replace(/\bCHA_MOD\b/g, String(mods.cha || 0));

  resolved = resolved.replace(/\+\s*-/g, '-');
  return resolved;
};

/**
 * Evaluates optional tab/section visibility conditions.
 */
export const checkVisibility = (condition, rawData) => {
  if (!condition) return true;
  if (condition === 'hasSpellcasting') {
    const cls = rawData?.descriptors?.class?.toLowerCase();
    return cls === 'priest' || cls === 'wizard' || (rawData?.spells || []).length > 0;
  }
  return true;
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

  // Always strip innate forced spells; when class changes, also strip learned catalog & talent-granted spells
  const preservedSpells = existingSpells.filter((sp) => {
    if (sp.isForced || sp.catalogId === 'sp_turn_undead') return false;
    if (!clearClassSpells) return true;
    if (sp.grantedByTalent) return false;
    return !sp.catalogId;
  });

  const isPriest = className === 'priest' && level >= 1;
  if (!isPriest) return preservedSpells;

  const turnUndead = (ref.spells || []).find((s) => s.id === 'sp_turn_undead');
  if (!turnUndead) return preservedSpells;

  return [
    {
      id: 'sp_turn_undead_innate',
      catalogId: turnUndead.id,
      name: turnUndead.name,
      level: turnUndead.level ?? 1,
      school: turnUndead.school || 'Priest',
      castingTime: turnUndead.castingTime || '1 Action',
      range: turnUndead.range || 'Near',
      costText: turnUndead.costText || 'DC 11 WIS Check',
      rollFormula: turnUndead.rollFormula || '1d20+WIS_MOD',
      description: turnUndead.description || '',
      isPrepared: true,
      isForced: true,
    },
    ...preservedSpells,
  ];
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
  };
};

const resolveConfigSubChoice = (ability, ancestryDef, classDef, rawData, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const catId = ability.catalogId || ability.id?.replace(/^ab_/, '');

  // 1. Check Ancestry traits directly
  const matchedTrait = (ancestryDef?.traits || []).find(
    (t) => t.id === catId || t.name?.toLowerCase() === ability.name?.toLowerCase(),
  );

  // 2. Check Class features directly
  const matchedFeature = !matchedTrait
    ? (classDef?.features || []).find(
        (f) => f.id === catId || f.name?.toLowerCase() === ability.name?.toLowerCase(),
      )
    : null;

  // 3. Check Class talentTable directly
  const matchedTalentRow =
    !matchedTrait && !matchedFeature
      ? (classDef?.talentTable || []).find((row) => {
          const resolved = resolveTalentEntry(row, classDef, ref);
          return (
            resolved?.id === catId || resolved?.name?.toLowerCase() === ability.name?.toLowerCase()
          );
        })
      : null;

  // 4. Fallback to agnostic referenceData.abilities if needed
  const matchedAgnostic =
    !matchedTrait && !matchedFeature && !matchedTalentRow
      ? (ref.abilities || []).find((a) => a.id === catId)
      : null;

  const subCfg =
    matchedTrait?.subChoice ||
    matchedFeature?.subChoice ||
    matchedTalentRow?.subChoice ||
    matchedAgnostic?.subChoice ||
    null;

  if (!subCfg) return null;

  const ownedSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];

  if (subCfg.sourcePool === 'knownSpells') {
    return {
      prompt: subCfg.prompt,
      options: ownedSpells.map((sp) => ({
        id: sp.id,
        label: sp.name,
        detail: `Tier ${sp.level} • ${sp.description || ''}`.trim(),
      })),
    };
  }

  if (subCfg.sourcePool === 'availableClassSpells') {
    const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
    const knownCounts = classDef?.knownSpellsByLevel?.[String(level)] || [1, 0, 0, 0, 0];
    const maxKnownTier = knownCounts.reduce((maxT, count, idx) => (count > 0 ? idx + 1 : maxT), 1);
    const classLower = (classDef?.name || '').toLowerCase();

    return {
      prompt: subCfg.prompt,
      grantsSpell: true,
      options: (ref.spells || [])
        .filter(
          (sp) =>
            Number(sp.level) >= 1 &&
            Number(sp.level) <= maxKnownTier &&
            sp.id !== 'sp_turn_undead' &&
            (sp.prerequisites?.descriptors?.class || [])
              .map((c) => c.toLowerCase())
              .includes(classLower) &&
            !ownedSpells.some((owned) => (owned.catalogId || owned.name) === (sp.id || sp.name)),
        )
        .map((sp) => ({
          id: sp.id,
          label: `${sp.name} (Tier ${sp.level})`,
          detail: sp.description || '',
          spellId: sp.id,
        })),
    };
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

/**
 * Deducts carousing gold (unless waived), applies XP, Luck Tokens, coin winnings,
 * and logs a journal/milestone entry on the character.
 */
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

  // 5. Log Carousing entry in Journal
  const today = new Date().toISOString().slice(0, 10);
  const shareFormatted = formatBaseToCoins(shareBaseCost, currencies);
  const splitNote =
    safePartySize > 1
      ? `${shareFormatted} share (${tier?.costGp ?? 0} gp split ${safePartySize} ways)`
      : `${shareFormatted}`;

  const logTitle = `Carousing (${tier?.costGp ?? 0} gp Tier) — ${today}`;
  const logBody = [
    `Spent ${splitNote} • Rolled ${dieRoll} + ${tier?.bonus ?? 0} = ${totalRoll}.`,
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
  const existingAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const recoveredAbilityNames = [];

  const nextAbilities = existingAbilities.map((ab) => {
    const wasInactive = ab.isActive === false;
    const hasDepletedUses =
      ab.uses &&
      typeof ab.uses === 'object' &&
      ab.uses.max !== undefined &&
      Number(ab.uses.current) < Number(ab.uses.max);

    if (wasInactive || hasDepletedUses) {
      recoveredAbilityNames.push(ab.name || 'Unnamed Ability');
      return {
        ...ab,
        isActive: true,
        ...(hasDepletedUses ? { uses: { ...ab.uses, current: Number(ab.uses.max) } } : {}),
      };
    }
    return ab;
  });

  // 4. Reroll Max HP and Current HP
  const rawLevel = rawData?.descriptors?.level;
  const parsedLevel = rawLevel !== undefined && rawLevel !== '' ? Number(rawLevel) : 1;
  const level = Number.isFinite(parsedLevel) ? Math.max(0, parsedLevel) : 1;

  const className = (rawData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (rawData?.descriptors?.ancestry || '').trim().toLowerCase();
  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

  const conScore = Number(rawData?.baseStats?.con ?? rawData?.baseAttributes?.con ?? 10);
  const conMod = calcModifier(conScore, systemConfig);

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

  const ownedAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  const ownedSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const manualLogs = Array.isArray(rawData?.advancement)
    ? rawData.advancement
    : rawData?.advancement
      ? [rawData.advancement]
      : [];

  const buildTalentSelectorOptions = (slotKey) =>
    (classDef?.talentTable || [])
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

  const buildAbilityCards = (ability, badgeLabel, prefix = 'Talent') => {
    const cards = [
      {
        label: `${prefix ? `${prefix}: ` : ''}${ability.name}${ability.subChoiceLabel ? ` — ${ability.subChoiceLabel}` : ''}`,
        detail: ability.description || '',
        badge: badgeLabel,
      },
    ];

    const subCfg = resolveConfigSubChoice(ability, ancestryDef, classDef, rawData, systemConfig);

    if (subCfg && !ability.subChoice && subCfg.options?.length > 0) {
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

    if (ability.grantsTalentSlot) {
      const bonusSlotKey = `bonus_talent_${ability.id}`;
      const bonusTalent = claimTalentForSlot(bonusSlotKey);

      if (bonusTalent) {
        cards.push(...buildAbilityCards(bonusTalent, 'Bonus Talent', 'Talent'));
      } else if (classDef) {
        pendingCount += 1;
        cards.push({
          isPending: true,
          label: `${ability.name}: Select Bonus Class Talent`,
          detail: 'Choose any talent from your class talent table.',
          badge: 'Action Needed',
          controls: {
            selector: {
              placeholder: 'Choose class talent to preview...',
              options: buildTalentSelectorOptions(bonusSlotKey),
            },
          },
        });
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
      detail: 'Granted by Class training (such as Priest or Wizard).',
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
          pendingCount += 1;
          items.push({
            isPending: true,
            label:
              s === 1 && ancestryDef?.extraTalentAtLevel1
                ? 'Select or Roll Bonus Level 1 Talent (2d6 — Human Ambitious)'
                : 'Select or Roll Level 1 Talent (2d6)',
            detail: 'Roll 2d6 on your class talent table or inspect & choose below.',
            badge: 'Action Needed',
            controls: {
              buttons: [
                {
                  label: '🎲 Roll 2d6 Talent',
                  payload: { type: 'roll_talent', slotKey },
                },
              ],
              selector: {
                placeholder: 'Or choose talent to preview...',
                options: buildTalentSelectorOptions(slotKey),
              },
            },
          });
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
          pendingCount += 1;
          items.push({
            isPending: true,
            label: `Select or Roll Level ${lvl} Talent (2d6)`,
            detail: 'Roll 2d6 on your class talent table or inspect & choose below.',
            badge: 'Action Needed',
            controls: {
              buttons: [
                {
                  label: '🎲 Roll 2d6 Talent',
                  payload: { type: 'roll_talent', slotKey },
                },
              ],
              selector: {
                placeholder: 'Or choose talent to preview...',
                options: buildTalentSelectorOptions(slotKey),
              },
            },
          });
        }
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
            sp.catalogId !== 'sp_turn_undead' &&
            !sp.grantedByTalent,
        );

        const spellsForThisBracket = ownedInTier.slice(prevAllowed, totalAllowed);
        spellsForThisBracket.forEach((sp) => {
          items.push({
            label: `Spell Known (Tier ${tierNum}): ${sp.name}`,
            detail: `${[
              sp.range && `Range: ${sp.range}`,
              sp.castingTime && `Duration/Cast: ${sp.castingTime}`,
            ]
              .filter(Boolean)
              .join(' • ')}${sp.description ? ` — ${sp.description}` : ''}`,
            badge: `Tier ${tierNum} Spell`,
          });
        });

        const missingInBracket = Math.max(0, gainedAtThisLevel - spellsForThisBracket.length);

        if (missingInBracket > 0) {
          const classLower = classDef.name.toLowerCase();
          const availableSpellOptions = (ref.spells || [])
            .filter(
              (sp) =>
                Number(sp.level) === tierNum &&
                sp.id !== 'sp_turn_undead' &&
                (sp.prerequisites?.descriptors?.class || [])
                  .map((c) => c.toLowerCase())
                  .includes(classLower) &&
                !ownedSpells.some(
                  (owned) => (owned.catalogId || owned.name) === (sp.id || sp.name),
                ),
            )
            .map((sp) => ({
              id: sp.id,
              name: sp.name,
              meta: [
                `Tier ${sp.level}`,
                sp.range && `Range: ${sp.range}`,
                sp.castingTime && `Duration: ${sp.castingTime}`,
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

export const resolveAdvancementAction = (prevData, action, systemConfig) => {
  const ref = systemConfig?.referenceData || {};
  const className = (prevData?.descriptors?.class || '').trim().toLowerCase();
  const ancestryName = (prevData?.descriptors?.ancestry || '').trim().toLowerCase();

  const classDef = (ref.classes || []).find((c) => c.name.toLowerCase() === className);
  const ancestryDef = (ref.ancestries || []).find((a) => a.name.toLowerCase() === ancestryName);

  // 1. Roll Level Hit Die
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

  // 2. Roll 2d6 or Pick a Class Talent
  if (action.type === 'roll_talent' || action.type === 'pick_talent') {
    let talentTemplate = null;
    let rolledNumber = null;

    if (action.type === 'roll_talent' && Array.isArray(classDef?.talentTable)) {
      rolledNumber = rollDice(2, 6).total;
      const matchedRow = classDef.talentTable.find((row) =>
        matchesRollRange(row.roll, rolledNumber),
      );
      talentTemplate = resolveTalentEntry(matchedRow, classDef, ref);
    } else if (action.talentId) {
      talentTemplate =
        (ref.abilities || []).find((ab) => ab.id === action.talentId) ||
        resolveTalentEntry(
          (classDef?.talentTable || []).find(
            (r) => resolveTalentEntry(r, classDef, ref)?.id === action.talentId,
          ),
          classDef,
          ref,
        );
    }

    if (!talentTemplate) return prevData;

    const newAbility = {
      id: `ab_${talentTemplate.id}_${Date.now()}`,
      catalogId: talentTemplate.id,
      slotKey: action.slotKey || null,
      rolled2d6: rolledNumber,
      name: talentTemplate.name,
      category: talentTemplate.category || 'Class Talent',
      source: talentTemplate.source || 'Shadowdark Core',
      rollFormula: talentTemplate.rollFormula || '',
      description: talentTemplate.description || '',
      isActive: true,
      isForced: false,
    };

    return {
      ...prevData,
      abilities: [...(prevData.abilities || []), newAbility],
    };
  }

  // 3. Resolve Config-Defined Sub-Choice for Multi-Option Talents
  if (action.type === 'talent_subchoice' && action.abilityId && action.choiceId) {
    let nextSpells = [...(prevData.spells || [])];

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

      // If the sub-choice grants an extra spell (e.g., Wizard "Learn one additional spell"), add it to Grimoire
      if (chosenOpt?.spellId) {
        const spellTemplate = (ref.spells || []).find((sp) => sp.id === chosenOpt.spellId);
        if (spellTemplate) {
          nextSpells.push({
            id: `sp_${spellTemplate.id}_${Date.now()}`,
            catalogId: spellTemplate.id,
            name: spellTemplate.name,
            level: Number(spellTemplate.level) || 1,
            school: spellTemplate.school || '',
            castingTime: spellTemplate.castingTime || '1 Action',
            range: spellTemplate.range || '',
            costText: spellTemplate.costText || '',
            rollFormula: spellTemplate.rollFormula || '',
            description: spellTemplate.description || '',
            isPrepared: true,
            grantedByTalent: true,
          });
        }
      }

      return {
        ...ab,
        subChoice: action.choiceId,
        subChoiceLabel: action.choiceLabel || chosenOpt?.label || action.choiceId,
        ...(chosenOpt?.statBonus ? { statBonus: chosenOpt.statBonus } : {}),
        ...(chosenOpt?.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
      };
    });

    return {
      ...prevData,
      abilities: nextAbilities,
      spells: nextSpells,
    };
  }

  // 4. Pick an Unlocked Spell
  if (action.type === 'pick_spell' && action.spellId) {
    const spellTemplate = (ref.spells || []).find((sp) => sp.id === action.spellId);
    if (!spellTemplate) return prevData;

    const newSpell = {
      id: `sp_${spellTemplate.id}_${Date.now()}`,
      catalogId: spellTemplate.id,
      name: spellTemplate.name,
      level: Number(spellTemplate.level) || 1,
      school: spellTemplate.school || '',
      castingTime: spellTemplate.castingTime || '1 Action',
      range: spellTemplate.range || '',
      costText: spellTemplate.costText || '',
      rollFormula: spellTemplate.rollFormula || '',
      description: spellTemplate.description || '',
      isPrepared: true,
    };

    return {
      ...prevData,
      spells: [...(prevData.spells || []), newSpell],
    };
  }

  // 5. Pick a Bonus Language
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

  return prevData;
};

/**
 * Generates a complete randomized 1st-level (or 0-level) Shadowdark character
 * using the core rulebook tables (3d6 stats with <14 reroll, d12 ancestry, d4 class,
 * d20 background, d6 alignment, d8 deity, 2d6 talents, starting spells, and starter gear).
 */
export const randomizeNewCharacter = (systemConfig, options = {}) => {
  const level = options.level === 0 ? 0 : Math.max(1, Number(options.level) || 1);
  const ref = systemConfig?.referenceData || {};

  // 1. Roll 3d6 in order (rerolls automatically until at least one stat is 14+)
  const baseStats = rollAbilityScores(systemConfig);
  const conMod = calcModifier(baseStats.con, systemConfig);

  // 2. Roll Ancestry (1d12)
  const ancestryRoll = rollDie(12);
  const ancestryDef =
    lookupRangeTable(ref.ancestries || [], ancestryRoll, 'd12Range') || ref.ancestries?.[0];

  // 3. Roll Background (1d20), Alignment (1d6), and Deity (1d8)
  const bgRoll = rollDie(20);
  const bgDef = (ref.backgrounds || []).find((b) => b.d20 === bgRoll) || ref.backgrounds?.[0];

  const alignRoll = rollDie(6);
  const alignDef =
    lookupRangeTable(ref.alignments || [], alignRoll, 'd6Range') || ref.alignments?.[0];

  const deityRoll = rollDie(8);
  const deityDef = lookupRangeTable(ref.deities || [], deityRoll, 'd8Range') || ref.deities?.[0];

  // 4. Roll Class (1d4) for 1st-level+ characters (0-level peasants have no class)
  const classRoll = rollDie(4);
  const classDef =
    level >= 1 ? (ref.classes || []).find((c) => c.d4Roll === classRoll) || ref.classes?.[0] : null;

  const descriptors = {
    ancestry: ancestryDef?.name || '',
    class: classDef?.name || '',
    level,
    xp: 0,
    title: '',
    alignment: alignDef?.name || '',
    background: bgDef?.name || '',
    deity: deityDef?.name || '',
  };

  // 5. Auto-grant forced Ancestry Trait + Class Features
  const abilities = syncForcedAbilities({ descriptors, abilities: [] }, systemConfig);

  // 6. Roll Class Talents (2d6 at Lv 1, 3, 5, 7, 9; Humans get +1 roll at Lv 1)
  if (level >= 1 && Array.isArray(classDef?.talentTable)) {
    const oddLevels = [1, 3, 5, 7, 9].filter((l) => l <= level);

    oddLevels.forEach((lvl) => {
      const rollsThisLevel = lvl === 1 && ancestryDef?.extraTalentAtLevel1 ? 2 : 1;

      for (let s = 0; s < rollsThisLevel; s += 1) {
        const tRoll = rollDice(2, 6).total;
        const matchedRow = classDef.talentTable.find((row) => matchesRollRange(row.roll, tRoll));
        const talentTemplate = resolveTalentEntry(matchedRow, classDef, ref);

        if (talentTemplate) {
          abilities.push({
            id: `ab_${talentTemplate.id}_lvl${lvl}_${s}_${Date.now()}`,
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
  }

  // 7. Calculate Starting Hit Points (Max Hit Die at Lv 1 + CON + Ancestry bonuses; rolled Lv 2+)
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

  // 8. Starting Spells (Priests get 2 Tier-1 spells + Turn Undead; Wizards get 3 Tier-1 spells)
  let spells = syncForcedSpells({ descriptors, spells: [] }, systemConfig);
  if (level >= 1 && classDef) {
    const classLower = classDef.name.toLowerCase();
    const tier1Pool = (ref.spells || []).filter(
      (sp) =>
        Number(sp.level) === 1 &&
        sp.id !== 'sp_turn_undead' &&
        (sp.prerequisites?.descriptors?.class || [])
          .map((c) => c.toLowerCase())
          .includes(classLower),
    );

    const spellCount = classLower === 'priest' ? 2 : classLower === 'wizard' ? 3 : 0;
    const shuffledPool = [...tier1Pool].sort(() => Math.random() - 0.5);

    shuffledPool.slice(0, spellCount).forEach((sp) => {
      spells.push({
        id: `sp_${sp.id}_${Math.random().toString(36).slice(2, 5)}`,
        catalogId: sp.id,
        name: sp.name,
        level: Number(sp.level) || 1,
        school: sp.school || '',
        castingTime: sp.castingTime || '1 Action',
        range: sp.range || '',
        costText: sp.costText || '',
        rollFormula: sp.rollFormula || '',
        description: sp.description || '',
        isPrepared: true,
      });
    });
  }

  // 9. Starting Gear & Gold
  const catalogById = new Map(
    [...(ref.gear || []), ...(ref.weapons || []), ...(ref.armor || [])].map((item) => [
      item.id,
      item,
    ]),
  );

  const toInvItem = (template, qty = 1) => ({
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: template.name,
    category: template.category || 'Gear',
    type: template.type || '',
    quantity: qty,
    slots: template.slots !== undefined ? Number(template.slots) : 1,
    perSlot: template.perSlot ? Number(template.perSlot) : undefined,
    weight: template.slots ?? 1,
    value: template.value || template.cost || '',
    description: template.description || '',
    equipped: false,
    attackFormula: template.rollFormula || '',
    damage: template.damage || '',
    versatileDamage: template.versatileDamage || '',
    damageType: template.damageType || '',
    range: template.range || '',
    hands: template.hands || '',
    properties: Array.isArray(template.properties) ? template.properties : [],
  });

  const inventory = [];
  let startingGp = 0;

  if (level === 0) {
    const gearRoll = rollDie(12);
    const gearEntry = (ref.startingGear0Level || []).find((g) => g.d12 === gearRoll);
    const template = gearEntry ? catalogById.get(gearEntry.itemId) : null;
    if (template) {
      inventory.push(toInvItem(template, gearEntry.quantity || template.quantity || 1));
    }
  } else {
    startingGp = 5;
    const crawlingKit = catalogById.get('gear_crawling_kit');
    if (Array.isArray(crawlingKit?.contents)) {
      crawlingKit.contents.forEach((entry) => {
        const childTemplate = catalogById.get(entry.itemId);
        if (childTemplate) {
          inventory.push(toInvItem(childTemplate, entry.quantity || 1));
        }
      });
    }

    const classWeaponDefaults = {
      fighter: ['wpn_longsword', 'wpn_greataxe', 'wpn_longbow'],
      priest: ['wpn_mace', 'wpn_warhammer', 'wpn_staff'],
      thief: ['wpn_shortsword', 'wpn_dagger', 'wpn_shortbow'],
      wizard: ['wpn_staff', 'wpn_dagger'],
    };
    const weaponPool = classWeaponDefaults[classDef?.name?.toLowerCase()] || ['wpn_dagger'];
    const chosenWeaponId = weaponPool[Math.floor(Math.random() * weaponPool.length)];
    const weaponTemplate = catalogById.get(chosenWeaponId);
    if (weaponTemplate) {
      inventory.push(toInvItem(weaponTemplate, 1));
    }

    if (classDef?.armorAllowed?.includes('Leather armor')) {
      const leatherTemplate = catalogById.get('arm_leather');
      if (leatherTemplate) {
        inventory.push(toInvItem(leatherTemplate, 1));
      }
    }
  }

  return {
    characterName: generateRandomName(systemConfig, descriptors),
    descriptors,
    baseStats,
    hpRolls,
    resources: {
      hp: { current: maxHp, max: maxHp, temp: null },
      luck_token: { current: 1, max: 1 },
      death_timer: { current: 0, max: 5 },
    },
    wealth: { gp: startingGp, sp: 0, cp: 0 },
    abilities,
    spells,
    inventory,
  };
};

export const shadowDarkEngine = {
  id: 'shadowdark_v1',
  calcModifier,
  calcDerivedStat,
  calcMaxEncumbrance,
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
  syncForcedAbilities,
  syncForcedSpells,
  rerollClassTalents,
  calcLanguageSummary,
  calcCombatBonuses,
  buildCombatWeapons,
  buildCombatSpells,
  randomizeNewCharacter,
  buildAdvancementSummary,
  resolveAdvancementAction,
  resolveCarouse,
  resolveRest,
};
