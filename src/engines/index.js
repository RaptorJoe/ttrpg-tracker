import { shadowDarkEngine } from './shadowDarkEngine';
import {
  normalizeWealthMap,
  calculateTotalBaseValue,
  simplifyBaseToCoins,
  parseCostToBase,
  adjustCharacterWealth,
} from '../utils/currencyUtils';

const GENERIC_FIRST_NAMES = ['Alden', 'Lyra', 'Garrick', 'Sera', 'Bram', 'Thalia', 'Rowan', 'Kael'];

const GENERIC_LAST_NAMES = [
  'Ashford',
  'Briarwood',
  'Stonehelm',
  'Vane',
  'Dawnstrider',
  'Blackwood',
  'Frost',
  'Mercer',
];

const defaultEngine = {
  id: 'default',
  filterActiveAbilities: (rawData) => (Array.isArray(rawData?.abilities) ? rawData.abilities : []),
  enrichSystemConfig: (config) => config,
  calcModifier: (score) => Math.floor(((Number(score) || 10) - 10) / 2),

  calcDerivedStat: (statId, rawData) => {
    const baseVal = Number(rawData?.derivedStats?.[statId] ?? 10);
    return {
      value: baseVal,
      ledger: [{ source: 'Base Calculation', value: baseVal }],
    };
  },

  calcMaxEncumbrance: (rawData, stats, mods, systemConfig) => {
    const base = systemConfig?.inventory?.defaultMax ?? 10;
    return { value: base, ledger: [{ source: 'Base Capacity', value: base }] };
  },

  calcSave: (saveId, rawData, { mods } = {}) => {
    const baseMod = mods?.[saveId] ?? 0;
    const isProficient = Boolean(rawData?.saves?.[saveId]?.isProficient);
    const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
    const profBonus = isProficient ? Math.floor((level - 1) / 4) + 2 : 0;
    const total = baseMod + profBonus;

    return {
      value: total,
      displayValue: total >= 0 ? `+${total}` : `${total}`,
      isProficient,
      ledger: [
        { source: `${saveId.toUpperCase()} Modifier`, value: baseMod },
        ...(isProficient ? [{ source: 'Proficiency Bonus', value: profBonus }] : []),
      ],
    };
  },

  calcResourceMax: (resId, rawData) => {
    const max = rawData?.resources?.[resId]?.max;
    return max !== undefined && max !== null ? Number(max) : null;
  },

  getResourceLedger: (resId, rawData) => {
    const resData = rawData?.resources?.[resId] || {};
    const current = resData.current ?? 0;
    const max = resData.max;
    const temp = resData.temp ?? 0;
    return [
      { source: 'Current Value', value: current },
      ...(max !== null && max !== undefined ? [{ source: 'Maximum', value: max }] : []),
      ...(temp > 0 ? [{ source: 'Temporary', value: temp }] : []),
    ];
  },

  buildCombatWeapons: (rawData, context = {}) => {
    const inventory = Array.isArray(rawData?.inventory) ? rawData.inventory : [];
    const usesModifiers = context?.systemConfig?.systemMetadata?.usesModifiers !== false;

    return inventory
      .filter((item) => {
        const cat = (item.category || '').toLowerCase();
        return cat === 'weapon' || cat === 'armor';
      })
      .map((item) => {
        if ((item.category || '').toLowerCase() === 'armor') {
          return {
            ...item,
            isArmor: true,
            acDisplay: item.acText || (item.baseAc ? `${item.baseAc} AC` : 'Armor'),
          };
        }

        const resolvedAttack = defaultEngine.resolveRollFormula(
          item.attackFormula || '',
          rawData,
          context,
        );
        const resolvedDamage = defaultEngine.resolveRollFormula(
          item.damage || '',
          rawData,
          context,
        );
        const resolvedVersatile = item.versatileDamage
          ? defaultEngine.resolveRollFormula(item.versatileDamage, rawData, context)
          : '';

        const modMatch = resolvedAttack.match(/([+-]\d+)\s*$/);
        const attackDisplay = usesModifiers && modMatch ? modMatch[1] : resolvedAttack || '—';

        return {
          ...item,
          attackFormula: resolvedAttack,
          attackDisplay,
          damage: resolvedDamage,
          damageDisplay: resolvedDamage,
          versatileDamage: resolvedVersatile,
          versatileDamageDisplay: resolvedVersatile,
        };
      });
  },

  buildCombatSpells: (rawData, context = {}) => {
    const spells = Array.isArray(rawData?.spells) ? rawData.spells : [];
    const usesModifiers = context?.systemConfig?.systemMetadata?.usesModifiers !== false;

    return spells.map((sp) => {
      const resolvedRoll = sp.rollFormula
        ? defaultEngine.resolveRollFormula(sp.rollFormula, rawData, context)
        : '';
      const resolvedEffect = sp.effectFormula
        ? defaultEngine.resolveRollFormula(sp.effectFormula, rawData, context)
        : '';

      const modMatch = resolvedRoll.match(/([+-]\d+)\s*$/);
      const castDisplay = usesModifiers && modMatch ? modMatch[1] : resolvedRoll || 'Cast';

      return {
        ...sp,
        rollFormula: resolvedRoll || sp.rollFormula || '',
        castDisplay,
        effectFormula: resolvedEffect || sp.effectFormula || '',
      };
    });
  },

  resolveCarouse: (
    rawData,
    {
      tier,
      partyMembers = 1,
      dieRoll,
      totalRoll,
      outcome,
      waiveCost = false,
      systemConfig = {},
    } = {},
  ) => {
    const currencies = systemConfig?.wealth?.currencies || [];
    let nextWealth = { ...(rawData.wealth || {}) };

    const safePartySize = Math.max(1, Math.floor(Number(partyMembers) || 1));
    const fullTierBase = parseCostToBase(`${tier?.costGp || 0} gp`, currencies);
    const shareBaseCost = waiveCost ? 0 : Math.ceil(fullTierBase / safePartySize);

    if (shareBaseCost > 0 && currencies.length > 0) {
      const baseCurrency = currencies.find((c) => c.isBase) || currencies[currencies.length - 1];
      const deducted = adjustCharacterWealth(
        nextWealth,
        { [baseCurrency.id]: shareBaseCost },
        'lose',
        currencies,
      );
      if (!deducted) return null;
      nextWealth = deducted;
    }

    const lossPct = Number(outcome?.wealthLossPercent) || 0;
    if (lossPct > 0 && currencies.length > 0) {
      const currentMap = normalizeWealthMap(nextWealth, currencies);
      const remainingBase = calculateTotalBaseValue(currentMap, currencies);
      const lostBase = Math.round(remainingBase * (lossPct / 100));
      nextWealth = simplifyBaseToCoins(Math.max(0, remainingBase - lostBase), currencies);
    }

    const xpGained = Number(outcome?.xp) || 0;
    const currentXp = Number(rawData?.descriptors?.xp) || 0;
    const existingNotes = Array.isArray(rawData.notes) ? rawData.notes : [];

    return {
      ...rawData,
      descriptors: {
        ...(rawData.descriptors || {}),
        xp: currentXp + xpGained,
      },
      wealth: nextWealth,
      notes: [
        {
          id: `note_${Date.now()}`,
          title: `Carousing (${tier?.costGp ?? 0} gp Tier)`,
          content: `Rolled ${dieRoll} + ${tier?.bonus ?? 0} = ${totalRoll}\nOutcome: ${outcome?.outcome || ''}\nBenefit: ${outcome?.benefit || ''}`,
        },
        ...existingNotes,
      ],
    };
  },

  resolveRest: (rawData, { actionConfig = {} } = {}) => {
    const existingSpells = Array.isArray(rawData?.spells) ? rawData.spells : [];
    const recoveredSpellNames = [];
    const nextSpells = existingSpells.map((sp) => {
      if ((sp.isPrepared ?? true) === false) {
        recoveredSpellNames.push(sp.name || 'Unnamed Spell');
        return { ...sp, isPrepared: true };
      }
      return sp;
    });

    const existingAbilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
    const recoveredAbilityNames = [];
    const nextAbilities = existingAbilities.map((ab) => {
      if (ab.isActive === false) {
        recoveredAbilityNames.push(ab.name || 'Unnamed Ability');
        return { ...ab, isActive: true };
      }
      return ab;
    });

    const prevHp = rawData?.resources?.hp || { current: 10, max: 10 };
    const maxHp = Number(prevHp.max) || 10;

    return {
      updatedData: {
        ...rawData,
        spells: nextSpells,
        abilities: nextAbilities,
        resources: {
          ...(rawData.resources || {}),
          hp: { ...prevHp, current: maxHp, max: maxHp },
        },
      },
      summary: {
        title: actionConfig?.modalTitle || 'Rest Completed',
        subtitle: actionConfig?.subtitle || 'Hit points, spells, and abilities restored.',
        icon: actionConfig?.icon || '🌙',
        hp: {
          previousCurrent: Number(prevHp.current) || 0,
          previousMax: maxHp,
          newMax: maxHp,
          breakdown: [],
        },
        spells: {
          recovered: recoveredSpellNames,
          totalUnpreparedBefore: recoveredSpellNames.length,
        },
        abilities: {
          recovered: recoveredAbilityNames,
        },
      },
    };
  },

  resolveDescriptor: (fieldId, rawData) => rawData?.descriptors?.[fieldId] ?? '',

  resolveRollFormula: (formula, rawData, { mods } = {}) => {
    if (!formula) return formula;
    let resolved = formula;
    Object.entries(mods || {}).forEach(([attrId, modVal]) => {
      const token = new RegExp(`\\b${attrId.toUpperCase()}_MOD\\b`, 'g');
      resolved = resolved.replace(token, String(modVal));
    });
    return resolved.replace(/\+\s*-/g, '-');
  },

  checkVisibility: () => true,

  generateRandomName: () => {
    const first = GENERIC_FIRST_NAMES[Math.floor(Math.random() * GENERIC_FIRST_NAMES.length)];
    const last = GENERIC_LAST_NAMES[Math.floor(Math.random() * GENERIC_LAST_NAMES.length)];
    return `${first} ${last}`;
  },

  syncForcedAbilities: (rawData) => rawData?.abilities || [],

  randomizeNewCharacter: null,

  buildAdvancementSummary: (rawData) => {
    const level = Math.max(1, Number(rawData?.descriptors?.level) || 1);
    const xp = Number(rawData?.descriptors?.xp) || 0;
    const cls = rawData?.descriptors?.class || '';
    const race = rawData?.descriptors?.ancestry || rawData?.descriptors?.race || '';
    const abilities = Array.isArray(rawData?.abilities) ? rawData.abilities : [];
    const logs = Array.isArray(rawData?.advancement) ? rawData.advancement : [];

    const sections = [
      {
        id: 'lvl_1_base',
        level: 1,
        milestone: `Level 1${cls ? ` — ${cls}` : ''}`,
        subtitle: level === 1 ? 'Current Level' : null,
        items: [
          ...(race ? [{ label: `Ancestry / Race: ${race}`, badge: 'Origin' }] : []),
          ...(cls ? [{ label: `Class: ${cls}`, badge: 'Class' }] : []),
          ...abilities.map((ab) => ({
            label: ab.name,
            detail: ab.description || '',
            badge: ab.category || 'Feature',
          })),
        ],
      },
      ...logs.map((entry, idx) => ({
        id: entry.id || `adv_${idx}`,
        level: entry.level ?? level,
        milestone: entry.milestone || entry.title || 'Milestone',
        date: entry.date || null,
        items: (entry.changes || []).map((c) => ({ label: c, badge: 'Logged' })),
      })),
    ];

    return {
      currentLevel: level,
      xp,
      xpLabel: `${xp} XP`,
      sections,
    };
  },
};

const ENGINE_REGISTRY = {
  shadowdark_v1: shadowDarkEngine,
};

/**
 * Returns the calculation engine matching the active systemConfig.
 */
export const getSystemEngine = (systemConfig) => {
  const systemId = systemConfig?.systemMetadata?.id;
  return ENGINE_REGISTRY[systemId] || defaultEngine;
};
