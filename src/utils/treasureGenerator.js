/**
 * src/utils/treasureGenerator.js
 * Pure, system-agnostic weighted randomizers for treasure tables,
 * mundane luxury/gemstone items, and random magic items.
 */

export const getEntryWeight = (item) => {
  if (!item || typeof item !== 'object') return 1;
  const raw = item.weighting ?? item.weight;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 1;
};

/**
 * Picks a raw entry (object or string) from an array using `weighting` (default 1).
 */
export const pickWeightedEntry = (entries = []) => {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) return null;

  const totalWeight = list.reduce((sum, item) => sum + getEntryWeight(item), 0);
  if (totalWeight <= 0) {
    return list[Math.floor(Math.random() * list.length)];
  }

  let cursor = Math.random() * totalWeight;
  for (const entry of list) {
    cursor -= getEntryWeight(entry);
    if (cursor <= 0) return entry;
  }
  return list[list.length - 1];
};

const rollSimpleName = (nameGen) => {
  if (!nameGen) return 'Mysterious Relic';
  const p = pickWeightedEntry(nameGen.prefix) || '';
  const n = pickWeightedEntry(nameGen.noun) || '';
  const s = pickWeightedEntry(nameGen.suffix) || '';
  return [p, n, s].filter(Boolean).join(' ').trim();
};

const pickManyUnique = (entries = [], count = 0) => {
  const pool = Array.isArray(entries) ? [...entries] : [];
  const results = [];
  const target = Math.min(count, pool.length);

  for (let i = 0; i < target; i += 1) {
    const picked = pickWeightedEntry(pool);
    if (picked === null || picked === undefined) break;
    results.push(picked);
    const idx = pool.indexOf(picked);
    if (idx !== -1) pool.splice(idx, 1);
  }
  return results;
};

const generatePersonalityText = (tables, forcedVirtues = 0, forcedFlaws = 0) => {
  const rolled = pickWeightedEntry(tables?.personality) || { virtues: 0, flaws: 0 };
  const virtueCount = forcedVirtues || rolled.virtues || 0;
  const flawCount = forcedFlaws || rolled.flaws || 0;
  if (virtueCount === 0 && flawCount === 0) return '';

  const trait = pickWeightedEntry(tables?.personalityTraits) || 'Enigmatic';
  const virtues = pickManyUnique(tables?.personalityVirtues, virtueCount);
  const flaws = pickManyUnique(tables?.personalityFlaws, flawCount);

  const parts = [`Trait: ${trait}`];
  if (virtues.length > 0) parts.push(`Virtue: ${virtues.join(' | ')}`);
  if (flaws.length > 0) parts.push(`Flaw: ${flaws.join(' | ')}`);
  return parts.join(' • ');
};

/**
 * Generates a complete randomized magic item object from `systemConfig.referenceData.magicItemTables`.
 */
export const generateRandomMagicItem = (systemConfig = {}, options = {}) => {
  const ref = systemConfig?.referenceData || {};
  const tables = ref.magicItemTables || {};
  const itemType = options.type || pickWeightedEntry(tables.types) || 'Utility';

  const rolledQuality = pickWeightedEntry(tables.qualities) || { benefits: 1, curses: 0 };
  const benefitCount = options.benefitCount ?? rolledQuality.benefits ?? 1;
  const curseCount = options.curseCount ?? rolledQuality.curses ?? 0;
  const personality = generatePersonalityText(tables, options.virtueCount, options.flawCount);

  const generatedName = options.nameOverride || rollSimpleName(tables.nameGenerator);
  const id = `rnd_mag_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (itemType === 'Armor') {
    let base = pickWeightedEntry(tables.armorTypes) || {
      name: 'Leather armor',
      baseAc: 11,
      addsDex: true,
      slots: 1,
    };
    let isMithral = Boolean(options.isMithral || base.isMithral);
    if (base.isMithral) {
      const nonMithral = (tables.armorTypes || []).filter((a) => !a.isMithral);
      base = pickWeightedEntry(nonMithral) || {
        name: 'Chainmail',
        baseAc: 13,
        addsDex: true,
        slots: 2,
      };
    }
    const rolledBonus = pickWeightedEntry(tables.armorBonuses)?.bonus ?? 0;
    const magicBonus = options.magicBonus ?? rolledBonus;
    const feature = pickWeightedEntry(tables.armorFeatures) || '';
    const benefits = pickManyUnique(tables.armorBenefits, benefitCount);
    const curses = pickManyUnique(tables.armorCurses, curseCount);

    return {
      id,
      name: `${isMithral ? 'Mithral ' : ''}${magicBonus ? `+${magicBonus} ` : ''}${base.name} (${generatedName})`,
      category: 'Armor',
      isMagicItem: true,
      value: options.value || `${(1 + magicBonus) * 100} gp`,
      slots: Math.max(0, (base.slots ?? 1) - (isMithral ? 1 : 0)),
      baseAc: base.baseAc ?? null,
      addsDex: Boolean(base.addsDex),
      acBonus: base.acBonus ?? 0,
      magicBonus,
      properties: Array.isArray(base.properties) ? base.properties : [],
      benefit: benefits.join(' | '),
      curse: curses.join(' | '),
      personality,
      description: feature ? `Appearance: ${feature}.` : 'A magically enchanted piece of armor.',
    };
  }

  if (itemType === 'Potion') {
    const f1 = pickWeightedEntry(tables.potionFeatures?.feature1) || '';
    const f2 = pickWeightedEntry(tables.potionFeatures?.feature2) || '';
    const f3 = pickWeightedEntry(tables.potionFeatures?.feature3) || '';
    const benefits = pickManyUnique(tables.potionBenefits, benefitCount);
    const curses = pickManyUnique(tables.potionCurses, curseCount);

    return {
      id,
      name: options.nameOverride || `Potion (${[f1, f3].filter(Boolean).join(', ') || 'Arcane'})`,
      category: 'Magic Item',
      isMagicItem: true,
      value: options.value || '100 gp',
      slots: 1,
      benefit: benefits.join(' | '),
      curse: curses.join(' | '),
      personality,
      description: `Appearance: ${[f1, f2, f3].filter(Boolean).join('; ')}.`,
    };
  }

  if (itemType === 'Scroll' || itemType === 'Wand') {
    const tier = options.spellTier ?? pickWeightedEntry(tables.spellTiers)?.tier ?? 1;
    const spells = tables.spellsByTier?.[tier] || [];
    const spell = pickWeightedEntry(spells) || 'Arcane Spell';
    const featurePool = itemType === 'Scroll' ? tables.scrollFeatures : tables.wandFeatures;
    const feature = pickWeightedEntry(featurePool) || '';
    const curses =
      curseCount > 0
        ? [
            `Roll ${curseCount} curse(s) on ${pickWeightedEntry(tables.scrollWandTableSource)?.table || 'Utility'} table`,
          ]
        : [];

    return {
      id,
      name: `${itemType} of ${spell} (Tier ${tier})`,
      category: 'Magic Item',
      isMagicItem: true,
      value: options.value || `${tier * 80} gp`,
      slots: 1,
      benefit: `Allows spellcasters with ${spell} on their list to cast it (DC ${10 + tier} check).`,
      curse: curses.join(' | '),
      personality,
      description: feature
        ? `${itemType} form: ${feature}.`
        : `A Tier ${tier} magical ${itemType.toLowerCase()}.`,
    };
  }

  if (itemType === 'Weapon') {
    const weaponsPool = ref.weapons || [];
    const base = pickWeightedEntry(weaponsPool) || { name: 'Longsword', damage: '1d8', slots: 1 };
    const magicBonus = options.magicBonus ?? pickWeightedEntry(tables.armorBonuses)?.bonus ?? 0;
    const benefits = pickManyUnique(tables.weaponBenefits, benefitCount);
    const curses = pickManyUnique(tables.weaponCurses, curseCount);

    return {
      id,
      name: `${magicBonus ? `+${magicBonus} ` : ''}${base.name} (${generatedName})`,
      category: 'Weapon',
      isMagicItem: true,
      value: options.value || `${(1 + magicBonus) * 150} gp`,
      slots: base.slots ?? 1,
      damage: base.damage || '1d6',
      magicBonus,
      properties: Array.isArray(base.properties) ? base.properties : [],
      benefit: benefits.join(' | '),
      curse: curses.join(' | '),
      personality,
      description: `Enchanted ${base.name.toLowerCase()}.`,
    };
  }

  // Default: Utility
  const uType = pickWeightedEntry(tables.utilityTypes) || 'Charm';
  const uFeature = pickWeightedEntry(tables.utilityFeatures) || '';
  const benefits = pickManyUnique(tables.utilityBenefits, benefitCount);
  const curses = pickManyUnique(tables.utilityCurses, curseCount);

  return {
    id,
    name: `${uType} — ${generatedName}`,
    category: 'Magic Item',
    isMagicItem: true,
    value: options.value || '150 gp',
    slots: 1,
    benefit: benefits.join(' | '),
    curse: curses.join(' | '),
    personality,
    description: uFeature ? `Appearance: ${uFeature}.` : 'A wondrous utility item.',
  };
};

/**
 * Rolls an entry from `systemConfig.referenceData.treasureTables[tableKey]`.
 * Automatically resolves `catalogRef` or `generateType` if present on the rolled entry.
 */
export const generateRandomTreasure = (systemConfig = {}, tableKey = '0-3') => {
  const ref = systemConfig?.referenceData || {};
  const table = ref.treasureTables?.[tableKey];
  if (!table || !Array.isArray(table.entries)) return null;

  const entry = pickWeightedEntry(table.entries);
  if (!entry) return null;

  if (entry.catalogRef && Array.isArray(ref.magicItems)) {
    const found = ref.magicItems.find((m) => m.id === entry.catalogRef);
    if (found) {
      return {
        ...found,
        id: `loot_${found.id}_${Date.now()}`,
      };
    }
  }

  if (entry.generateType) {
    return generateRandomMagicItem(systemConfig, {
      type: entry.generateType,
      spellTier: entry.spellTier,
      magicBonus: entry.magicBonus,
      isMithral: entry.isMithral,
      benefitCount: entry.benefitCount,
      curseCount: entry.curseCount,
      virtueCount: entry.virtueCount,
      flawCount: entry.flawCount,
      value: entry.value,
      nameOverride:
        entry.generateType === 'Scroll' || entry.generateType === 'Wand' ? undefined : entry.name,
    });
  }

  return {
    ...entry,
    id: `loot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    slots: entry.slots ?? 1,
    description: entry.description || `Rolled from ${table.label || tableKey}.`,
  };
};

/**
 * Generates a random mundane gemstone or luxury item with a unique feature.
 */
export const generateRandomLuxuryOrGem = (systemConfig = {}, kind = 'luxury') => {
  const ref = systemConfig?.referenceData || {};
  const feature = pickWeightedEntry(ref.uniqueFeatures) || '';

  if (kind === 'gem') {
    const gem = pickWeightedEntry(ref.gemstones);
    if (!gem) return null;
    const isGiant = Math.random() < 0.1;
    const costCp = (gem.costCp || 0) * (isGiant ? 2 : 1);
    return {
      id: `gem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: `${isGiant ? 'Giant ' : ''}${gem.name}`,
      category: 'Treasure',
      value: `${Math.round(costCp / 100)} gp`,
      costCp,
      slots: 1,
      description: feature ? `Unique feature: ${feature}.` : 'A valuable gemstone.',
    };
  }

  const lux = pickWeightedEntry(ref.luxuryItems);
  if (!lux) return null;
  const sub = pickWeightedEntry(lux.items);
  const subName = typeof sub === 'string' ? sub : sub?.name || '';
  return {
    id: `lux_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: `${lux.feature} ${subName}`.trim(),
    category: 'Treasure',
    value: 'Ask GM',
    slots: 1,
    description: feature ? `Unique feature: ${feature}.` : 'A mundane luxury item.',
  };
};
