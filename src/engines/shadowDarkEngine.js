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

const DAILY_BONUS_TALENT_MAP = {
  tal_duelist_3_6_blade_or_parry: {
    targetId: 'feat_duelist_parry',
    requiredSubChoice: 'parry_1',
    add: 1,
  },
  tal_dr_10_11_charge: { targetId: 'feat_desert_rider_charge', add: 1 },
  tal_ka_10_11_hawk_eye: { targetId: 'feat_ka_hawk_eye', add: 1 },
  tal_rg_10_11_smoke_step: { targetId: 'feat_rg_smoke_step', add: 1 },
  tal_seer_3_6_omen: { targetId: 'feat_seer_omen', add: 1 },
  tal_bw_10_11_gaze: { targetId: 'feat_bw_petrifying_gaze', add: 1 },
  tal_myk_10_11_reflect: { targetId: 'feat_myk_sun_on_water', add: 1 },
};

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
  const armorSpecTalents = abilities.filter(
    (ab) =>
      ab.isActive !== false &&
      (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'tal_fighter_10_11_armor_specialization',
  );
  if (armorSpecTalents.length > 0 && (bodyArmors.length > 0 || shields.length > 0)) {
    const bonus = armorSpecTalents.length;
    totalAc += bonus;
    ledger.push({ source: 'Armor Specialization', value: bonus });
  }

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

  // Append any weapon/armor proficiencies granted by active boons or talents
  const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
  abilities.forEach((ab) => {
    if (ab.isActive === false) return;
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    if (
      catId === 'boon_titania_3_7' &&
      !weapons.some((w) => w.toLowerCase().includes('all') || w.toLowerCase().includes('longbow'))
    ) {
      weapons.push('Longbow (Court Archer)');
    }
    normalizeList(ab.grantsWeapons).forEach((w) => {
      if (!weapons.includes(w)) weapons.push(w);
    });
    normalizeList(ab.grantsArmor).forEach((a) => {
      if (!armor.includes(a)) armor.push(a);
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
export const calcCombatBonuses = (rawData, systemConfig = {}) => {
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
    const sourceLabel = ab.source ? `${ab.name} [${ab.source}]` : ab.name;

    (ab.effects || []).forEach((eff) => applyCombatEffect(eff, sourceLabel));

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

  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  (rawData?.abilities || []).forEach((ab) => {
    if (ab.isActive === false) return;
    (ab.effects || []).forEach((eff) => {
      if (eff.targetType === 'derivedStat' && eff.targetId === 'maxEncumbrance') {
        const val = Number(eff.value) || 0;
        if (val !== 0) {
          totalSlots += val;
          ledger.push({ source: ab.name, value: val });
        }
      }
    });
  });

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
      return cat === 'weapon' || cat === 'armor' || cat === 'magic item';
    })
    .map((item) => {
      const catLower = (item.category || '').toLowerCase();

      // 1. Wondrous / Magic Item
      if (catLower === 'magic item') {
        const resolvedAbility = item.attackFormula
          ? resolveRollFormula(item.attackFormula, rawData, context)
          : '';
        return {
          ...item,
          attackFormula: resolvedAbility,
          attackDisplay: resolvedAbility || 'Activate',
        };
      }

      // 2. Armor / Shield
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
        const magicBonus = Number(item.magicBonus) || 0;

        let acDisplay = '';
        const acLedger = [];

        if (baseAc !== null && baseAc !== undefined) {
          const total = Number(baseAc) + (addsDex ? dexMod : 0) + magicBonus;
          acDisplay = `${total} AC`;
          acLedger.push({ source: `${item.name} Base`, value: Number(baseAc) });
          if (magicBonus !== 0) {
            acLedger.push({
              source: `${item.name} (Magic Bonus)`,
              value: formatSigned(magicBonus),
            });
          }
          if (addsDex && dexMod !== 0) {
            acLedger.push({ source: 'DEX Modifier', value: dexMod });
          }
        } else if (acBonus !== 0 || magicBonus !== 0) {
          const totalBonus = acBonus + magicBonus;
          acDisplay = `${formatSigned(totalBonus)} AC`;
          if (acBonus !== 0) {
            acLedger.push({ source: `${item.name} Base`, value: formatSigned(acBonus) });
          }
          if (magicBonus !== 0) {
            acLedger.push({
              source: `${item.name} (Magic Bonus)`,
              value: formatSigned(magicBonus),
            });
          }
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

      const magicBonus = Number(item.magicBonus) || 0;

      // Attack Bonus & Ledger
      let totalAttackMod = statMod + masteryBonus + magicBonus;
      const attackLedger = [{ source: `${statLabel} Modifier`, value: statMod }];

      if (magicBonus !== 0) {
        attackLedger.push({ source: `${item.name} (Magic Bonus)`, value: magicBonus });
      }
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

      // Damage Bonus, Elemental Dice & Ledger
      let flatDamageBonus = masteryBonus + magicBonus;
      const damageLedger = [];

      if (magicBonus !== 0) {
        damageLedger.push({ source: `${item.name} (Magic Bonus)`, value: magicBonus });
      }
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
      const bonusDie = String(item.bonusDamage || '').trim();
      const bonusDieSuffix = bonusDie ? `+${bonusDie}` : '';

      const damageFormula = `${oneHandDie}${suffix}${bonusDieSuffix}`;
      const versatileDamageFormula = twoHandDie ? `${twoHandDie}${suffix}${bonusDieSuffix}` : '';

      if (bonusDie) {
        damageLedger.push({
          source: item.bonusDamageType ? `Bonus (${item.bonusDamageType})` : 'Bonus Magic Damage',
          value: `+${bonusDie}`,
        });
      }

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

export const buildCombatSpells = (rawData, context) => {
  const { mods = {}, systemConfig = {} } = context || {};
  const ref = systemConfig?.referenceData || {};
  const spells = Array.isArray(rawData?.spells) ? rawData.spells : [];
  const bonuses = calcCombatBonuses(rawData);

  const charLevel = Math.max(1, Number(rawData?.descriptors?.level) || 1);
  const classDef = findClassDef(ref, rawData?.descriptors?.class);
  const intMod = mods.int ?? 0;
  const wisMod = mods.wis ?? 0;
  const chaMod = mods.cha ?? 0;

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

    let { label: statLabel, mod: statMod } = getClassCastingStat(classDef, mods);
    if (rawFormula.includes('WIS_MOD')) {
      statLabel = 'WIS';
      statMod = wisMod;
    } else if (rawFormula.includes('INT_MOD')) {
      statLabel = 'INT';
      statMod = intMod;
    } else if (rawFormula.includes('CHA_MOD')) {
      statLabel = 'CHA';
      statMod = chaMod;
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
export const resolveRollFormula = (formula, rawData, context = {}) => {
  if (!formula || typeof formula !== 'string') return formula;
  const { mods = {}, systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const classDef = findClassDef(ref, rawData?.descriptors?.class);
  const { mod: castMod } = getClassCastingStat(classDef, mods);

  let resolved = formula
    .replace(/MAX\(\s*STR_MOD\s*,\s*DEX_MOD\s*\)/gi, String(Math.max(mods.str || 0, mods.dex || 0)))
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

const parseDailyUsesFromText = (text = '') => {
  const match = String(text || '').match(/(\d+)\s*\/\s*day/i);
  return match ? Number(match[1]) : 0;
};

const resolveAbilityMaxUses = (
  ability,
  template,
  allAbilities = [],
  rawData = {},
  context = {},
) => {
  // 1. Explicit numeric override stored directly on the character's ability
  if (
    ability?.uses &&
    typeof ability.uses === 'object' &&
    Number(ability.uses.max) > 0 &&
    !ability.catalogId
  ) {
    return Math.max(1, Math.floor(Number(ability.uses.max)));
  }

  let baseMax = 0;

  if (typeof template?.usesPerDay === 'number' && template.usesPerDay > 0) {
    baseMax = template.usesPerDay;
  } else if (template?.usesFormula) {
    const formulaStr = String(template.usesFormula);
    const maxMatch = formulaStr.match(/^MAX\(\s*(\d+)\s*,\s*([A-Z_]+)\s*\)$/i);
    if (maxMatch) {
      const floorVal = Number(maxMatch[1]) || 1;
      const resolvedToken = Number(resolveRollFormula(maxMatch[2], rawData, context)) || 0;
      baseMax = Math.max(floorVal, resolvedToken);
    } else {
      baseMax = Math.max(1, Number(resolveRollFormula(formulaStr, rawData, context)) || 0);
    }
  } else {
    baseMax =
      parseDailyUsesFromText(ability?.costText || template?.costText) ||
      parseDailyUsesFromText(ability?.description || template?.description);
  }

  if (baseMax <= 0) return 0;

  // 2. Add +1/day bonuses from owned class talents (e.g., +1 Parry/day, +1 Charge/day)
  const targetCatId = ability?.catalogId || ability?.id?.replace(/^ab_/, '');
  let bonusUses = 0;

  allAbilities.forEach((other) => {
    if (other.isActive === false) return;
    const otherCatId = other.catalogId || other.id?.replace(/^ab_/, '');
    const rule = DAILY_BONUS_TALENT_MAP[otherCatId];
    if (!rule || rule.targetId !== targetCatId) return;
    if (rule.requiredSubChoice && other.subChoice !== rule.requiredSubChoice) return;
    bonusUses += Number(rule.add) || 1;
  });

  return Math.max(1, baseMax + bonusUses);
};

export const buildAbilitiesList = (rawData, context = {}) => {
  const { systemConfig = {} } = context;
  const ref = systemConfig?.referenceData || {};
  const existingAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];

  const templateMap = new Map();
  (ref.abilities || []).forEach((a) => templateMap.set(a.id, a));
  (ref.ancestries || []).forEach((anc) => {
    (anc.traits || []).forEach((tr) => templateMap.set(tr.id, tr));
  });
  (ref.classes || []).forEach((cls) => {
    (cls.features || []).forEach((ft) => templateMap.set(ft.id, ft));
    (cls.talentTable || []).forEach((tl) => {
      const id = tl.talentId || tl.id;
      if (id) templateMap.set(id, tl);
    });
  });
  (ref.corruptionTable || []).forEach((c) => templateMap.set(c.id, c));
  (ref.blackLotusTable || []).forEach((b) => templateMap.set(b.id, b));
  (ref.patrons || []).forEach((p) => {
    (p.boonTable || []).forEach((bn) => templateMap.set(bn.id, bn));
  });

  return existingAbilities.map((ab) => {
    const originBadge = formatLedgerSource(ab);
    const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
    const tpl = templateMap.get(catId) || null;
    const maxUses = resolveAbilityMaxUses(ab, tpl, existingAbilities, rawData, context);

    if (maxUses <= 0) return ab;

    const rawCurrent =
      ab.uses && typeof ab.uses === 'object' && ab.uses.current !== undefined
        ? Number(ab.uses.current)
        : ab.isActive === false
          ? 0
          : maxUses;

    const clampedCurrent = Math.min(maxUses, Math.max(0, rawCurrent));

    return {
      ...ab,
      originBadge,
      uses: {
        current: clampedCurrent,
        max: maxUses,
      },
    };
  });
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
    .map((tpl) => ({
      id: `sp_${tpl.id}_innate`,
      catalogId: tpl.id,
      name: tpl.name,
      level: tpl.level ?? 1,
      school: tpl.school || classDef?.name || '',
      castingTime: tpl.castingTime || '1 Action',
      range: tpl.range || 'Near',
      costText: tpl.costText || '',
      rollFormula: tpl.rollFormula || '1d20+CAST_MOD',
      description: tpl.description || '',
      isPrepared: true,
      isForced: true,
    }));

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
    const ownedSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
    const targetClassLower = String(subCfg.spellClass || classDef?.name || '').toLowerCase();
    const maxTier = Math.max(1, Math.floor((Number(rawData?.descriptors?.level) || 1) / 2));
    const options = (ref.spells || [])
      .filter((sp) => {
        if (subCfg.maxTier && Number(sp.level) > subCfg.maxTier) return false;
        if (subCfg.halfLevelTier && Number(sp.level) > maxTier) return false;
        if (
          targetClassLower &&
          !(sp.prerequisites?.descriptors?.class || [])
            .map((c) => c.toLowerCase())
            .includes(targetClassLower)
        ) {
          return false;
        }
        return !ownedSpells.some((owned) => (owned.catalogId || owned.name) === (sp.id || sp.name));
      })
      .map((sp) => ({
        id: sp.id,
        spellId: sp.id,
        label: `[Tier ${sp.level}] ${sp.name}`,
        detail: sp.description || '',
      }));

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

const hasDuplicateAbility = (abilities = [], candidateId, excludeAbilityId = null) => {
  if (!candidateId) return false;
  return abilities.some(
    (ab) =>
      ab.id !== excludeAbilityId && (ab.catalogId || ab.id?.replace(/^ab_/, '')) === candidateId,
  );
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

    return {
      ...comp,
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
      riderAcBonus: comp.isMounted && riderAcBonusHalfLevel ? halfLevel : 0,
      inventory: processedInventory,
    };
  });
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

  const conScore = Number(rawData?.baseStats?.con ?? rawData?.baseAttributes?.con ?? 10);
  const conMod = calcModifier(conScore, systemConfig);
  const hydratedAbilities = buildAbilitiesList(rawData, {
    mods: { con: conMod },
    systemConfig,
  });
  const recoveredAbilityNames = [];

  const nextAbilities = hydratedAbilities.map((ab) => {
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

// Warlock Advancement BS
const getSelectedPatron = (rawData, ref = {}) => {
  const patronAbility = (rawData?.abilities || []).find(
    (ab) => (ab.catalogId || ab.id?.replace(/^ab_/, '')) === 'feat_warlock_patron',
  );
  if (!patronAbility?.subChoice) return null;
  return (ref.patrons || []).find((p) => p.id === patronAbility.subChoice) || null;
};

const getSubTableEntries = (subTableType, rawData, ref = {}) => {
  if (subTableType === 'corruption') return ref.corruptionTable || [];
  if (subTableType === 'blackLotus') return ref.blackLotusTable || [];
  if (subTableType === 'patronBoon') {
    const patron = getSelectedPatron(rawData, ref);
    return patron?.boonTable || [];
  }
  return [];
};

const rollSubTableEntry = (entries = []) => {
  if (!Array.isArray(entries) || entries.length === 0) return null;
  const totalWeight = entries.reduce((sum, e) => sum + (Number(e.weighting) || 1), 0);
  let cursor = Math.random() * totalWeight;
  for (const entry of entries) {
    cursor -= Number(entry.weighting) || 1;
    if (cursor <= 0) return entry;
  }
  return entries[entries.length - 1];
};

const SUBTABLE_TALENT_GRANTS = {
  tal_wyrd_7_9_corruption: { subTable: 'corruption', count: 1, badge: 'Corruption' },
  tal_wyrd_2_corruption_2: { subTable: 'corruption', count: 2, badge: 'Corruption' },
  tal_rg_3_6_lotus: { subTable: 'blackLotus', count: 1, badge: 'Black Lotus' },
  tal_warlock_2_any_boon: { subTable: 'patronBoon', count: 1, badge: 'Patron Boon' },
  tal_warlock_10_11_dual_boon: { subTable: 'patronBoon', count: 1, badge: 'Patron Boon' },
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

  const appendSubTableSlot = ({ items, slotKey, subTable, label, badgeLabel }) => {
    const claimed = ownedAbilities.find((ab) => ab.slotKey === slotKey);
    if (claimed) {
      items.push(...buildAbilityCards(claimed, badgeLabel, 'Boon'));
      return;
    }

    const pool = getSubTableEntries(subTable, rawData, ref);
    if (subTable === 'patronBoon' && pool.length === 0) {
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
            payload: { type: 'roll_subtable', slotKey, subTable, badgeLabel },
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
            },
          })),
        },
      },
    });
  };

  const buildStatSplitControls = (
    count,
    abilityId,
    allowedAttributes = null,
    requireDistinct = false,
  ) => {
    const allowedSet =
      Array.isArray(allowedAttributes) && allowedAttributes.length > 0
        ? new Set(allowedAttributes.map((id) => String(id).toLowerCase()))
        : null;

    const attrOptions = (systemConfig?.attributes || [])
      .filter((a) => !allowedSet || allowedSet.has(String(a.id).toLowerCase()))
      .map((a) => ({
        value: a.id,
        label: `+1 ${a.name} (${a.abbreviation || a.id.toUpperCase()})`,
      }));

    const slotCount = Math.max(1, Number(count) || 2);
    return {
      subSelectors: Array.from({ length: slotCount }, (_, i) => ({
        id: `stat_pick_${i}`,
        defaultValue: requireDistinct
          ? attrOptions[i % Math.max(1, attrOptions.length)]?.value
          : attrOptions[0]?.value,
        options: attrOptions,
      })),
      requireDistinctSelections: Boolean(requireDistinct),
      subSubmitPayload: {
        type: 'talent_stat_split',
        abilityId,
        requireDistinct: Boolean(requireDistinct),
      },
      subSubmitLabel: 'Apply Stat Points',
    };
  };

  const buildAbilityCards = (ability, badgeLabel, prefix = 'Talent') => {
    const grantMeta = [
      ability.source && `Source: ${ability.source}`,
      ability.grantedDate && `Granted ${ability.grantedDate}`,
    ]
      .filter(Boolean)
      .join(' • ');

    const detailParts = [ability.description || '', grantMeta].filter(Boolean);

    const isDuplicate =
      Boolean(ability.rerollIfDuplicate) &&
      ownedAbilities.filter(
        (other) =>
          (other.catalogId || other.id?.replace(/^ab_/, '')) ===
          (ability.catalogId || ability.id?.replace(/^ab_/, '')),
      ).length > 1;

    const cards = [
      {
        label: `${prefix ? `${prefix}: ` : ''}${ability.name}${ability.subChoiceLabel ? ` — ${ability.subChoiceLabel}` : ''}`,
        detail: detailParts.join(' — '),
        badge: isDuplicate ? 'Duplicate — Reroll' : badgeLabel,
        ...(isDuplicate && classDef
          ? {
              isPending: true,
              controls: {
                buttons: [
                  {
                    label: 'Reroll Duplicate (2d6)',
                    primary: true,
                    payload: {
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

    if (subCfg && !ability.subChoice) {
      if (subCfg.statSplit) {
        pendingCount += 1;
        cards.push({
          isPending: true,
          label: `${ability.name}: ${subCfg.prompt || `Distribute +${subCfg.statSplit} Stat Points`}`,
          detail: ability.description || 'Select which attributes receive +1 each.',
          badge: 'Choice Needed',
          controls: buildStatSplitControls(
            subCfg.statSplit,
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
                if (opt.statSplit) {
                  return {
                    id: opt.id,
                    name: displayLabel,
                    description: opt.detail || '',
                    ...buildStatSplitControls(
                      opt.statSplit,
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

    const catId = ability.catalogId || ability.id?.replace(/^ab_/, '');
    const subTableGrant = SUBTABLE_TALENT_GRANTS[catId];
    if (subTableGrant) {
      for (let g = 0; g < subTableGrant.count; g += 1) {
        appendSubTableSlot({
          items: cards,
          slotKey: `${ability.id}_sub_${g}`,
          subTable: subTableGrant.subTable,
          label:
            subTableGrant.count > 1
              ? `${ability.name}: Roll or Select ${subTableGrant.badge} (${g + 1} of ${subTableGrant.count})`
              : `${ability.name}: Roll or Select ${subTableGrant.badge}`,
          badgeLabel: subTableGrant.badge,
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

    ownedAbilities
      .filter((ab) => !ab.isForced && !ab.slotKey && Number(ab.grantedAtLevel) === lvl)
      .forEach((boon) => {
        items.push(...buildAbilityCards(boon, boon.category || 'Boon', ''));
      });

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

        // Level 1 class-specific sub-table rolls
        if (classDef.id === 'class_wyrdling') {
          appendSubTableSlot({
            items,
            slotKey: 'lvl_1_corruption_0',
            subTable: 'corruption',
            label: 'Select or Roll Level 1 Corruption (1d10)',
            badgeLabel: 'Corruption',
          });
        }
        if (classDef.id === 'class_ras_godai') {
          appendSubTableSlot({
            items,
            slotKey: 'lvl_1_lotus_0',
            subTable: 'blackLotus',
            label: 'Select or Roll Level 1 Black Lotus Talent (1d12)',
            badgeLabel: 'Black Lotus',
          });
        }
        if (classDef.id === 'class_warlock') {
          appendSubTableSlot({
            items,
            slotKey: 'lvl_1_patron_boon',
            subTable: 'patronBoon',
            label: 'Select or Roll Level 1 Patron Boon (2d6)',
            badgeLabel: 'Patron Boon',
          });
        }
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

      // Even-level Warlock Patron Boon (Levels 2, 4, 6, 8, 10)
      if (lvl % 2 === 0 && classDef?.id === 'class_warlock') {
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
                !allForcedSpellIds.has(sp.id) &&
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

  const remainingTalents = unslottedTalents
    .slice(unslottedCursor)
    .filter(
      (ab) =>
        ab.grantedAtLevel === undefined || ab.grantedAtLevel === null || ab.grantedAtLevel === '',
    );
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

export const resolveAdvancementAction = (prevData, action, systemConfig) => {
  if (!action || typeof action !== 'object' || !action.type) return prevData;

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

  // 2. Roll 2d6, Reroll Duplicate Slot, or Pick a Class Talent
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
          hasDuplicateAbility(existingAbilities, resolved.id, action.replaceAbilityId);

        if (!isDup || attempt === 24) {
          rolledNumber = candidateRoll;
          talentTemplate = resolved;
          break;
        }
      }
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

    const matchedTableRow = (classDef?.talentTable || []).find(
      (r) => resolveTalentEntry(r, classDef, ref)?.id === talentTemplate.id,
    );

    const newAbility = {
      id: `ab_${talentTemplate.id}_${Date.now()}`,
      catalogId: talentTemplate.id,
      slotKey: action.slotKey || null,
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
      ...(talentTemplate.extraHpDie ? { extraHpDie: talentTemplate.extraHpDie } : {}),
    };

    const baseList = action.replaceAbilityId
      ? existingAbilities.filter((ab) => ab.id !== action.replaceAbilityId)
      : existingAbilities;

    let nextHpRolls = prevData.hpRolls;
    if (newAbility.extraHpDie) {
      nextHpRolls = {
        ...(prevData.hpRolls || {}),
        [`boon_${newAbility.id}`]: rollBonusHpDie(newAbility.extraHpDie, classDef, ancestryDef),
      };
    }

    const hasHpImpact =
      Boolean(newAbility.extraHpDie) ||
      (newAbility.effects || []).some((e) => e.targetType === 'resource' && e.targetId === 'hp');

    let nextCompanions = prevData.companions;
    if (talentTemplate.id === 'tal_bw_2_hatchling') {
      const hatchlingTpl = (ref.companions || []).find((c) => c.id === 'comp_basilisk_hatchling');
      if (hatchlingTpl) {
        nextCompanions = [
          ...(Array.isArray(prevData.companions) ? prevData.companions : []),
          createCompanionFromTemplate(
            hatchlingTpl,
            {},
            { characterLevel: prevData?.descriptors?.level ?? 1 },
          ),
        ];
      }
    }
    const nextState = {
      ...prevData,
      abilities: [...baseList, newAbility],
      ...(nextHpRolls !== prevData.hpRolls ? { hpRolls: nextHpRolls } : {}),
      ...(nextCompanions !== prevData.companions ? { companions: nextCompanions } : {}),
    };

    return hasHpImpact
      ? { ...nextState, resources: syncMaxHpDelta(prevData, nextState, systemConfig) }
      : nextState;
  }

  // 3. Resolve Config-Defined Sub-Choice for Multi-Option Talents, Features & Patron Boons
  if (action.type === 'talent_subchoice' && action.abilityId && action.choiceId) {
    let nextSpells = [...(prevData.spells || [])];
    let nextLanguages = { ...(prevData.languages || {}) };
    let nextHpRolls = { ...(prevData.hpRolls || {}) };
    let didHpChange = false;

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

      // Sync language sub-choices (e.g., Warlock Patron Tongue) into prevData.languages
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

      if (chosenOpt?.extraHpDie) {
        nextHpRolls[`boon_${ab.id}`] = rollBonusHpDie(chosenOpt.extraHpDie, classDef, ancestryDef);
        didHpChange = true;
      }

      if (
        (chosenOpt?.effects || []).some((e) => e.targetType === 'resource' && e.targetId === 'hp')
      ) {
        didHpChange = true;
      }

      return {
        ...ab,
        subChoice: action.choiceId,
        subChoiceLabel: action.choiceLabel || chosenOpt?.label || action.choiceId,
        ...(chosenOpt?.statBonus ? { statBonus: chosenOpt.statBonus } : {}),
        ...(Array.isArray(chosenOpt?.effects) ? { effects: chosenOpt.effects } : {}),
        ...(Array.isArray(chosenOpt?.resistances) ? { resistances: chosenOpt.resistances } : {}),
        ...(Array.isArray(chosenOpt?.immunities) ? { immunities: chosenOpt.immunities } : {}),
        ...(chosenOpt?.extraHpDie ? { extraHpDie: chosenOpt.extraHpDie } : {}),
        ...(chosenOpt?.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
      };
    });

    const nextState = {
      ...prevData,
      abilities: nextAbilities,
      spells: nextSpells,
      languages: nextLanguages,
      ...(didHpChange ? { hpRolls: nextHpRolls } : {}),
    };

    return didHpChange
      ? { ...nextState, resources: syncMaxHpDelta(prevData, nextState, systemConfig) }
      : nextState;
  }

  // 3b. Resolve Split Attribute Distribution (e.g., Paragon +1 / +1 across any two stats)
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

    const attrs = systemConfig?.attributes || [];
    const statBonus = {};
    const labelParts = [];

    cleanSelections.forEach((attrId) => {
      statBonus[attrId] = (statBonus[attrId] || 0) + 1;
    });
    Object.entries(statBonus).forEach(([attrId, pts]) => {
      const attrDef = attrs.find((a) => a.id === attrId);
      const abbr = attrDef?.abbreviation || attrDef?.name || attrId.toUpperCase();
      labelParts.push(`+${pts} ${abbr}`);
    });

    const nextAbilities = (prevData.abilities || []).map((ab) => {
      if (ab.id !== action.abilityId) return ab;
      return {
        ...ab,
        subChoice: `split:${action.selections.join('+')}`,
        subChoiceLabel: labelParts.join(', '),
        statBonus,
      };
    });

    return {
      ...prevData,
      abilities: nextAbilities,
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

  // 6. Roll or Pick from Sub-Tables (Corruption, Black Lotus, Warlock Patron Boons)
  if ((action.type === 'roll_subtable' || action.type === 'pick_subtable') && action.slotKey) {
    const pool = getSubTableEntries(action.subTable, prevData, ref);
    if (pool.length === 0) return prevData;

    const chosenEntry =
      action.type === 'pick_subtable'
        ? pool.find((e) => e.id === action.entryId)
        : rollSubTableEntry(pool);

    if (!chosenEntry) return prevData;

    const patron = action.subTable === 'patronBoon' ? getSelectedPatron(prevData, ref) : null;
    const categoryLabel =
      action.subTable === 'corruption'
        ? 'Corruption'
        : action.subTable === 'blackLotus'
          ? 'Black Lotus'
          : patron
            ? `${patron.name} Boon`
            : 'Patron Boon';

    const newAbility = {
      id: `ab_${chosenEntry.id}_${Date.now()}`,
      catalogId: chosenEntry.id,
      slotKey: action.slotKey,
      name: chosenEntry.name,
      category: categoryLabel,
      source: categoryLabel,
      rolledTable: chosenEntry.roll,
      costText: chosenEntry.costText || '',
      rollFormula: chosenEntry.rollFormula || '',
      description: chosenEntry.description || '',
      isActive: true,
      isForced: false,
      ...(chosenEntry.statBonus ? { statBonus: chosenEntry.statBonus } : {}),
      ...(Array.isArray(chosenEntry.effects) ? { effects: chosenEntry.effects } : {}),
      ...(Array.isArray(chosenEntry.resistances) ? { resistances: chosenEntry.resistances } : {}),
      ...(Array.isArray(chosenEntry.immunities) ? { immunities: chosenEntry.immunities } : {}),
      ...(chosenEntry.extraHpDie ? { extraHpDie: chosenEntry.extraHpDie } : {}),
    };

    const replacedAbility = (prevData.abilities || []).find((ab) => ab.slotKey === action.slotKey);
    const filteredAbilities = (prevData.abilities || []).filter(
      (ab) => ab.slotKey !== action.slotKey,
    );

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

    const hasHpImpact =
      Boolean(newAbility.extraHpDie) ||
      Boolean(replacedAbility?.extraHpDie) ||
      (newAbility.effects || []).some((e) => e.targetType === 'resource' && e.targetId === 'hp');

    const nextState = {
      ...prevData,
      abilities: [...filteredAbilities, newAbility],
      ...(hasHpImpact ? { hpRolls: nextHpRolls } : {}),
    };

    return hasHpImpact
      ? { ...nextState, resources: syncMaxHpDelta(prevData, nextState, systemConfig) }
      : nextState;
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

  // Roll Class Talents (2d6 at Lv 1, 3, 5, 7, 9; Humans get +1 roll at Lv 1)
  // if (level >= 1 && Array.isArray(classDef?.talentTable)) {
  //   const oddLevels = [1, 3, 5, 7, 9].filter((l) => l <= level);

  //   oddLevels.forEach((lvl) => {
  //     const rollsThisLevel = lvl === 1 && ancestryDef?.extraTalentAtLevel1 ? 2 : 1;

  //     for (let s = 0; s < rollsThisLevel; s += 1) {
  //       const tRoll = rollDice(2, 6).total;
  //       const matchedRow = classDef.talentTable.find((row) => matchesRollRange(row.roll, tRoll));
  //       const talentTemplate = resolveTalentEntry(matchedRow, classDef, ref);

  //       if (talentTemplate) {
  //         abilities.push({
  //           id: `ab_${talentTemplate.id}_lvl${lvl}_${s}_${Date.now()}`,
  //           catalogId: talentTemplate.id,
  //           slotKey: `lvl_${lvl}_talent_${s}`,
  //           rolled2d6: tRoll,
  //           name: talentTemplate.name,
  //           category: talentTemplate.category || 'Class Talent',
  //           source: talentTemplate.source || classDef.name,
  //           rollFormula: talentTemplate.rollFormula || '',
  //           description: talentTemplate.description || '',
  //           isActive: true,
  //           isForced: false,
  //         });
  //       }
  //     }
  //   });
  // }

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
    const forcedSet = new Set(classDef.forcedSpells || []);
    const tier1Pool = (ref.spells || []).filter(
      (sp) =>
        Number(sp.level) === 1 &&
        !forcedSet.has(sp.id) &&
        (sp.prerequisites?.descriptors?.class || [])
          .map((c) => c.toLowerCase())
          .includes(classLower),
    );

    const spellCount =
      Number(classDef.startingSpellCount ?? classDef.knownSpellsByLevel?.['1']?.[0] ?? 0) || 0;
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
  resolveRest,
};
