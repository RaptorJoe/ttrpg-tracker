import React, { useEffect, useMemo, useState } from 'react';
import { getSystemEngine } from '../../engines';
import {
  getDescriptorFieldOptions,
  rollRandomDescriptorOption,
  applyDependentDescriptorRerolls,
} from '../../utils/descriptorUtils';

const deepClone = (obj) => JSON.parse(JSON.stringify(obj ?? {}));

const toSafeInt = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n) : fallback;
};

const SECTIONS = [
  { id: 'identity', label: 'Identity & Descriptors' },
  { id: 'attributes', label: 'Attributes & Saves' },
  { id: 'resources', label: 'Resources & Pips' },
  { id: 'hpRolls', label: 'Level HP Rolls' },
  { id: 'abilities', label: 'Abilities & Talents' },
  { id: 'spells', label: 'Spells' },
  { id: 'inventory', label: 'Gear & Vault Items' },
  { id: 'wealth', label: 'Wealth & Currency' },
  { id: 'languages', label: 'Languages' },
  { id: 'conditions', label: 'Conditions & Skills' },
  { id: 'advancement', label: 'Advancement Logs' },
  { id: 'companions', label: 'Companions & Mounts' },
  { id: 'notes', label: 'Notes' },
  { id: 'overrides', label: 'Overrides & Buffs' },
];

const extractNameList = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => (typeof entry === 'string' ? entry : entry?.name || entry?.label || ''))
    .map((s) => String(s).trim())
    .filter(Boolean);
};

export const AdvancedCharacterEditorModal = ({
  isOpen,
  characterData,
  systemConfig,
  colorTheme = 'var(--theme-color)',
  onClose,
  onSaveCharacter,
}) => {
  const [activeSection, setActiveSection] = useState('identity');
  const [draft, setDraft] = useState(null);
  const [backupSnapshot, setBackupSnapshot] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);
  const [statusNotice, setStatusNotice] = useState('');

  // Descriptor custom toggles
  const [customDescriptorFields, setCustomDescriptorFields] = useState({});

  // Abilities form state
  const [selectedAbilityCatalogId, setSelectedAbilityCatalogId] = useState('');
  const [customAbility, setCustomAbility] = useState({
    name: '',
    category: 'Feature',
    costText: '',
    rollFormula: '',
    description: '',
  });
  const [customAbilitySubChoices, setCustomAbilitySubChoices] = useState({});

  // Spells form state
  const [selectedSpellCatalogId, setSelectedSpellCatalogId] = useState('');
  const [customSpell, setCustomSpell] = useState({
    name: '',
    level: 1,
    school: '',
    castingTime: '1 Action',
    range: 'Near',
    costText: '',
    rollFormula: '1d20+CAST_MOD',
    description: '',
  });

  // Inventory / Vault form state
  const [gearTargetPool, setGearTargetPool] = useState('inventory');
  const [selectedItemCatalogId, setSelectedItemCatalogId] = useState('');
  const [customItem, setCustomItem] = useState({
    name: '',
    category: 'Gear',
    quantity: 1,
    slots: 1,
    equipped: false,
    description: '',
  });

  // Languages form state
  const [newLangInput, setNewLangInput] = useState({
    pool: 'common',
    selected: '',
    custom: '',
  });

  // Conditions form state
  const [selectedConditionId, setSelectedConditionId] = useState('');
  const [customConditionName, setCustomConditionName] = useState('');

  // Advancement log form state
  const [newAdvLog, setNewAdvLog] = useState({
    level: '',
    milestone: '',
    date: new Date().toLocaleDateString(),
    changesText: '',
  });

  // Overrides & Buffs form state
  const [newOverrideKey, setNewOverrideKey] = useState('');
  const [newOverrideVal, setNewOverrideVal] = useState('');
  const [newBuff, setNewBuff] = useState({
    source: '',
    targetType: 'derivedStat',
    targetId: '',
    value: 1,
  });

  useEffect(() => {
    if (!isOpen || !characterData) return;
    const cloned = deepClone(characterData);
    setDraft(cloned);
    setBackupSnapshot(deepClone(characterData));
    setValidationErrors([]);
    setStatusNotice('');
    setCustomDescriptorFields({});
    setCustomAbilitySubChoices({});

    const firstDerived = systemConfig?.derivedStats?.[0]?.id || 'maxEncumbrance';
    setNewOverrideKey(firstDerived);
    setNewBuff((prev) => ({
      ...prev,
      targetId: systemConfig?.derivedStats?.[0]?.id || systemConfig?.attributes?.[0]?.id || '',
    }));
  }, [isOpen, characterData, systemConfig]);

  const refData = useMemo(() => systemConfig?.referenceData || {}, [systemConfig?.referenceData]);

  // Compile selectable descriptor options generically from systemConfig
  const descriptorOptionsMap = useMemo(() => {
    const map = {};
    (systemConfig?.descriptorFields || []).forEach((field) => {
      map[field.id] = getDescriptorFieldOptions(field, systemConfig, draft?.descriptors || {});
    });
    return map;
  }, [systemConfig, draft?.descriptors]);

  // Compile unified ability/feature/talent catalog from referenceData
  const abilityCatalog = useMemo(() => {
    const entries = [];
    const seen = new Set();

    const pushEntry = (raw, fallbackCategory, fallbackSource) => {
      if (!raw || !raw.name) return;
      const id = raw.id || raw.talentId || `${fallbackCategory}_${raw.name}`;
      if (seen.has(id)) return;
      seen.add(id);
      entries.push({
        id,
        name: raw.name,
        category: raw.category || fallbackCategory,
        source: raw.source || fallbackSource,
        costText: raw.costText || '',
        rollFormula: raw.rollFormula || '',
        description: raw.description || '',
        subChoice: raw.subChoice || null,
      });
    };

    (refData.abilities || []).forEach((a) => pushEntry(a, 'Ability', 'Catalog'));
    (refData.ancestries || []).forEach((anc) => {
      (anc.traits || []).forEach((tr) => pushEntry(tr, 'Ancestry Trait', anc.name));
    });
    (refData.classes || []).forEach((cls) => {
      (cls.features || []).forEach((ft) => pushEntry(ft, 'Class Feature', cls.name));
      (cls.talentTable || []).forEach((tl) =>
        pushEntry({ ...tl, id: tl.talentId || tl.id }, 'Class Talent', cls.name),
      );
    });
    (refData.corruptionTable || []).forEach((c) => pushEntry(c, 'Corruption', 'Corruption Table'));
    (refData.blackLotusTable || []).forEach((b) => pushEntry(b, 'Black Lotus', 'Black Lotus'));
    (refData.patrons || []).forEach((p) => {
      (p.boonTable || []).forEach((bn) => pushEntry(bn, `${p.name} Boon`, p.name));
    });

    return entries;
  }, [refData]);

  const abilityCatalogById = useMemo(() => {
    const map = {};
    abilityCatalog.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [abilityCatalog]);

  // Compile unified spell catalog
  const spellCatalog = useMemo(() => {
    return [...(refData.spells || [])].sort(
      (a, b) => (Number(a.level) || 0) - (Number(b.level) || 0) || a.name.localeCompare(b.name),
    );
  }, [refData.spells]);

  // Compile unified gear/weapon/armor catalog
  const itemCatalog = useMemo(() => {
    const entries = [];
    const seen = new Set();
    const candidateArrays = [
      { list: refData.items, defaultCat: 'Gear' },
      { list: refData.gear, defaultCat: 'Gear' },
      { list: refData.weapons, defaultCat: 'Weapon' },
      { list: refData.armor, defaultCat: 'Armor' },
      { list: refData.magicItems, defaultCat: 'Magic Item' },
    ];

    candidateArrays.forEach(({ list, defaultCat }) => {
      if (!Array.isArray(list)) return;
      list.forEach((it, idx) => {
        if (!it?.name) return;
        const id = it.id || `${defaultCat}_${it.name}_${idx}`;
        if (seen.has(id)) return;
        seen.add(id);
        entries.push({
          ...it,
          id,
          category: it.category || defaultCat,
          quantity: Number(it.quantity) || 1,
          slots: it.slots !== undefined ? Number(it.slots) : 1,
        });
      });
    });

    return entries;
  }, [refData]);

  const commonLangOptions = useMemo(() => {
    if (Array.isArray(refData.languages)) return extractNameList(refData.languages);
    return extractNameList(refData.languages?.common);
  }, [refData.languages]);

  const rareLangOptions = useMemo(() => {
    if (Array.isArray(refData.languages)) return [];
    return extractNameList(refData.languages?.rare);
  }, [refData.languages]);

  if (!isOpen || !draft) return null;

  const maxAttrScore = systemConfig?.systemMetadata?.maxAttributeScore ?? 99;
  const descriptorFields = systemConfig?.descriptorFields || [];
  const attributeDefs = systemConfig?.attributes || [];
  const derivedStatDefs = systemConfig?.derivedStats || [];
  const resourceDefs = systemConfig?.resources || [];
  const pipTrackerDefs = systemConfig?.pipTrackers || [];
  const skillDefs = systemConfig?.skills || [];
  const conditionDefs = systemConfig?.conditions || [];
  const currencies = systemConfig?.wealth?.currencies || [];
  const allowEquip = systemConfig?.inventory?.allowEquip ?? true;

  // --- MUTATION HELPERS ---
  const updateIdentity = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      identity: {
        ...(prev.identity || {}),
        [key]: value,
      },
    }));
  };

  const updateDescriptor = (fieldId, rawValue, inputType) => {
    const parsed = inputType === 'number' && rawValue !== '' ? Number(rawValue) : rawValue;
    setDraft((prev) => {
      const prevDescriptors = prev.descriptors || {};
      const nextDescriptors = applyDependentDescriptorRerolls(
        prevDescriptors,
        { ...prevDescriptors, [fieldId]: parsed },
        systemConfig,
      );
      return {
        ...prev,
        descriptors: nextDescriptors,
      };
    });
  };

  const handleRollDescriptor = (field) => {
    const rolled = rollRandomDescriptorOption(field, systemConfig, draft.descriptors || {});
    if (!rolled) return;
    setCustomDescriptorFields((prev) => ({ ...prev, [field.id]: false }));
    updateDescriptor(field.id, rolled, field.inputType);
  };

  const updateBaseStat = (statId, rawVal) => {
    setDraft((prev) => ({
      ...prev,
      baseStats: {
        ...(prev.baseStats || {}),
        [statId]: rawVal,
      },
    }));
  };

  const toggleSaveProf = (saveId) => {
    setDraft((prev) => {
      const prevSave = prev.saves?.[saveId] || { isProficient: false };
      return {
        ...prev,
        saves: {
          ...(prev.saves || {}),
          [saveId]: {
            ...prevSave,
            isProficient: !prevSave.isProficient,
          },
        },
      };
    });
  };

  const updateResourceField = (resId, field, rawVal, defaultMax = null) => {
    setDraft((prev) => {
      const existing = prev.resources?.[resId] || {
        current: 0,
        max: defaultMax,
      };
      return {
        ...prev,
        resources: {
          ...(prev.resources || {}),
          [resId]: {
            ...existing,
            [field]: rawVal,
          },
        },
      };
    });
  };

  const updateHpRoll = (levelKey, totalVal) => {
    setDraft((prev) => {
      const prevEntry = prev.hpRolls?.[levelKey] || { sides: 6, rolls: [1], total: 1 };
      const cleanTotal = Math.max(1, toSafeInt(totalVal, 1));
      return {
        ...prev,
        hpRolls: {
          ...(prev.hpRolls || {}),
          [levelKey]: {
            ...prevEntry,
            rolls: [cleanTotal],
            total: cleanTotal,
          },
        },
      };
    });
  };

  const removeHpRoll = (levelKey) => {
    setDraft((prev) => {
      const next = { ...(prev.hpRolls || {}) };
      delete next[levelKey];
      return { ...prev, hpRolls: next };
    });
  };

  // --- ABILITIES HANDLERS ---
  const handleAddAbilityToDraft = () => {
    if (selectedAbilityCatalogId && selectedAbilityCatalogId !== '__CUSTOM__') {
      const tpl = abilityCatalogById[selectedAbilityCatalogId];
      if (!tpl) return;
      const firstOpt = tpl.subChoice?.options?.[0];
      const newEntry = {
        id: `ab_${tpl.id}_${Date.now()}`,
        catalogId: tpl.id,
        name: tpl.name,
        category: tpl.category || 'Feature',
        source: tpl.source || '',
        costText: tpl.costText || '',
        rollFormula: tpl.rollFormula || '',
        description: tpl.description || '',
        isActive: true,
        isForced: false,
        ...(firstOpt
          ? {
              subChoice: firstOpt.id,
              subChoiceLabel: firstOpt.label || firstOpt.name || firstOpt.id,
              ...(firstOpt.statBonus ? { statBonus: firstOpt.statBonus } : {}),
              ...(firstOpt.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
            }
          : {}),
      };
      setDraft((prev) => ({
        ...prev,
        abilities: [...(prev.abilities || []), newEntry],
      }));
      setSelectedAbilityCatalogId('');
      return;
    }

    if (!customAbility.name.trim()) return;
    const newEntry = {
      id: `ab_custom_${Date.now()}`,
      catalogId: null,
      name: customAbility.name.trim(),
      category: customAbility.category.trim() || 'Feature',
      source: 'Custom',
      costText: customAbility.costText.trim(),
      rollFormula: customAbility.rollFormula.trim(),
      description: customAbility.description.trim(),
      isActive: true,
      isForced: false,
    };
    setDraft((prev) => ({
      ...prev,
      abilities: [...(prev.abilities || []), newEntry],
    }));
    setCustomAbility({
      name: '',
      category: 'Feature',
      costText: '',
      rollFormula: '',
      description: '',
    });
  };

  const updateDraftAbility = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      abilities: (prev.abilities || []).map((ab, i) => (i === idx ? { ...ab, ...patch } : ab)),
    }));
  };

  const updateDraftAbilityUses = (idx, key, rawVal) => {
    setDraft((prev) => ({
      ...prev,
      abilities: (prev.abilities || []).map((ab, i) => {
        if (i !== idx) return ab;
        const nextUses = { ...(ab.uses || { current: 0, max: 0 }) };
        if (key === 'label') {
          nextUses.label = rawVal;
        } else {
          nextUses[key] = rawVal === '' ? 0 : Math.max(0, toSafeInt(rawVal, 0));
        }
        if ((nextUses.max || 0) === 0 && !nextUses.label) {
          const { uses: _ignored, ...rest } = ab;
          return rest;
        }
        return { ...ab, uses: nextUses };
      }),
    }));
  };

  const updateDraftAdvancement = (idx, patch) => {
    setDraft((prev) => {
      const existing = Array.isArray(prev.advancement) ? prev.advancement : [];
      return {
        ...prev,
        advancement: existing.map((entry, i) => (i === idx ? { ...entry, ...patch } : entry)),
      };
    });
  };

  const removeDraftAbility = (idx) => {
    setDraft((prev) => {
      const prevAbilities = prev.abilities || [];
      const target = prevAbilities[idx];
      if (!target) return prev;

      const expectedMilestone = `${target.category || 'Boon'}: ${target.name}`;
      const nextAdvancement = Array.isArray(prev.advancement)
        ? prev.advancement.filter((entry) => {
            if (entry.abilityId && entry.abilityId === target.id) return false;
            if (
              !entry.abilityId &&
              target.name &&
              (entry.milestone === expectedMilestone || entry.milestone === target.name)
            ) {
              return false;
            }
            return true;
          })
        : prev.advancement;

      const nextActiveBuffs = Array.isArray(prev.activeBuffs)
        ? prev.activeBuffs.filter((b) => b.abilityId !== target.id)
        : prev.activeBuffs;

      return {
        ...prev,
        abilities: prevAbilities.filter((_, i) => i !== idx),
        advancement: nextAdvancement,
        ...(nextActiveBuffs !== prev.activeBuffs ? { activeBuffs: nextActiveBuffs } : {}),
      };
    });
  };

  const handleDeleteAllTalents = () => {
    setDraft((prev) => ({
      ...prev,
      abilities: (prev.abilities || []).filter((ab) => Boolean(ab.isForced)),
    }));
    setStatusNotice('Removed all talents and boons from draft (forced features kept).');
  };

  // --- SPELLS HANDLERS ---
  const handleAddSpellToDraft = () => {
    if (selectedSpellCatalogId && selectedSpellCatalogId !== '__CUSTOM__') {
      const tpl = spellCatalog.find((s) => s.id === selectedSpellCatalogId);
      if (!tpl) return;
      const newEntry = {
        id: `sp_${tpl.id}_${Date.now()}`,
        catalogId: tpl.id,
        name: tpl.name,
        level: Number(tpl.level) || 1,
        school: tpl.school || '',
        castingTime: tpl.castingTime || '1 Action',
        range: tpl.range || '',
        costText: tpl.costText || '',
        rollFormula: tpl.rollFormula || '',
        description: tpl.description || '',
        isPrepared: true,
        isForced: false,
      };
      setDraft((prev) => ({
        ...prev,
        spells: [...(prev.spells || []), newEntry],
      }));
      setSelectedSpellCatalogId('');
      return;
    }

    if (!customSpell.name.trim()) return;
    const newEntry = {
      id: `sp_custom_${Date.now()}`,
      catalogId: null,
      name: customSpell.name.trim(),
      level: Math.max(0, toSafeInt(customSpell.level, 1)),
      school: customSpell.school.trim(),
      castingTime: customSpell.castingTime.trim(),
      range: customSpell.range.trim(),
      costText: customSpell.costText.trim(),
      rollFormula: customSpell.rollFormula.trim(),
      description: customSpell.description.trim(),
      isPrepared: true,
      isForced: false,
    };
    setDraft((prev) => ({
      ...prev,
      spells: [...(prev.spells || []), newEntry],
    }));
    setCustomSpell({
      name: '',
      level: 1,
      school: '',
      castingTime: '1 Action',
      range: 'Near',
      costText: '',
      rollFormula: '1d20+CAST_MOD',
      description: '',
    });
  };

  const updateDraftSpell = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      spells: (prev.spells || []).map((sp, i) => (i === idx ? { ...sp, ...patch } : sp)),
    }));
  };

  const removeDraftSpell = (idx) => {
    setDraft((prev) => ({
      ...prev,
      spells: (prev.spells || []).filter((_, i) => i !== idx),
    }));
  };

  // --- INVENTORY & VAULT HANDLERS ---
  const handleAddItemToDraft = () => {
    const targetKey = gearTargetPool === 'bank' ? 'bank' : 'inventory';

    if (selectedItemCatalogId && selectedItemCatalogId !== '__CUSTOM__') {
      const tpl = itemCatalog.find((it) => it.id === selectedItemCatalogId);
      if (!tpl) return;
      const newEntry = {
        ...deepClone(tpl),
        id: `${targetKey}_${tpl.id}_${Date.now()}`,
        catalogId: tpl.id,
        quantity: Math.max(1, Number(tpl.quantity) || 1),
        slots: tpl.slots !== undefined ? Number(tpl.slots) : 1,
        equipped: false,
      };
      setDraft((prev) => ({
        ...prev,
        [targetKey]: [...(prev[targetKey] || []), newEntry],
      }));
      setSelectedItemCatalogId('');
      return;
    }

    if (!customItem.name.trim()) return;
    const newEntry = {
      id: `${targetKey}_custom_${Date.now()}`,
      name: customItem.name.trim(),
      category: customItem.category.trim() || 'Gear',
      quantity: Math.max(1, toSafeInt(customItem.quantity, 1)),
      slots: Math.max(0, Number(customItem.slots) || 0),
      equipped: targetKey === 'inventory' ? Boolean(customItem.equipped) : false,
      description: customItem.description.trim(),
    };
    setDraft((prev) => ({
      ...prev,
      [targetKey]: [...(prev[targetKey] || []), newEntry],
    }));
    setCustomItem({
      name: '',
      category: 'Gear',
      quantity: 1,
      slots: 1,
      equipped: false,
      description: '',
    });
  };

  const updateDraftItem = (poolKey, idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      [poolKey]: (prev[poolKey] || []).map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const removeDraftItem = (poolKey, idx) => {
    setDraft((prev) => ({
      ...prev,
      [poolKey]: (prev[poolKey] || []).filter((_, i) => i !== idx),
    }));
  };

  const moveDraftItemBetweenPools = (fromKey, idx) => {
    const toKey = fromKey === 'inventory' ? 'bank' : 'inventory';
    setDraft((prev) => {
      const sourceList = prev[fromKey] || [];
      const targetItem = sourceList[idx];
      if (!targetItem) return prev;
      return {
        ...prev,
        [fromKey]: sourceList.filter((_, i) => i !== idx),
        [toKey]: [
          ...(prev[toKey] || []),
          {
            ...targetItem,
            equipped: toKey === 'inventory' ? Boolean(targetItem.equipped) : false,
          },
        ],
      };
    });
  };

  // --- LANGUAGES HANDLERS ---
  const handleAddLanguageToDraft = () => {
    const pool = newLangInput.pool;
    const chosen =
      newLangInput.selected && newLangInput.selected !== '__CUSTOM__'
        ? newLangInput.selected
        : newLangInput.custom.trim();
    if (!chosen) return;

    setDraft((prev) => {
      const existing = Array.isArray(prev.languages?.[pool]) ? prev.languages[pool] : [];
      if (existing.some((l) => l.toLowerCase() === chosen.toLowerCase())) return prev;
      return {
        ...prev,
        languages: {
          ...(prev.languages || {}),
          [pool]: [...existing, chosen],
        },
      };
    });
    setNewLangInput((prev) => ({ ...prev, selected: '', custom: '' }));
  };

  const removeDraftLanguage = (pool, langName) => {
    const targetLower = String(langName || '')
      .trim()
      .toLowerCase();

    setDraft((prev) => {
      const nextLanguages = { ...(prev.languages || {}) };

      // 1. Remove from the targeted pool (and catch case-insensitive matches)
      if (Array.isArray(nextLanguages[pool])) {
        nextLanguages[pool] = nextLanguages[pool].filter(
          (l) => String(l).trim().toLowerCase() !== targetLower,
        );
      }

      // 2. Also scrub matching entry from descriptors.languages so calcLanguageSummary
      //    does not re-add it on save
      const nextDescriptors = { ...(prev.descriptors || {}) };
      if (typeof nextDescriptors.languages === 'string' && nextDescriptors.languages.trim()) {
        const cleaned = nextDescriptors.languages
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s && s.toLowerCase() !== targetLower);
        nextDescriptors.languages = cleaned.join(', ');
      }

      return {
        ...prev,
        languages: nextLanguages,
        descriptors: nextDescriptors,
      };
    });
  };

  // --- CONDITIONS & SKILLS HANDLERS ---
  const handleAddConditionToDraft = () => {
    const isCustom = !selectedConditionId || selectedConditionId === '__CUSTOM__';
    if (isCustom) {
      const rawName = customConditionName.trim();
      if (!rawName) return;
      const condId = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      setDraft((prev) => ({
        ...prev,
        conditions: {
          ...(prev.conditions || {}),
          [condId]: {
            id: condId,
            conditionName: rawName,
            isActive: true,
            severity: 1,
          },
        },
      }));
      setCustomConditionName('');
      return;
    }

    const condDef = conditionDefs.find((c) => c.id === selectedConditionId);
    if (!condDef) return;
    setDraft((prev) => ({
      ...prev,
      conditions: {
        ...(prev.conditions || {}),
        [condDef.id]: {
          id: condDef.id,
          conditionName: condDef.conditionName || condDef.name || condDef.id,
          isActive: true,
          ...(condDef.hasSeverity ? { severity: 1 } : {}),
        },
      },
    }));
    setSelectedConditionId('');
  };

  const updateDraftCondition = (condId, patch) => {
    setDraft((prev) => ({
      ...prev,
      conditions: {
        ...(prev.conditions || {}),
        [condId]: {
          ...(prev.conditions?.[condId] || {}),
          ...patch,
        },
      },
    }));
  };

  const removeDraftCondition = (condId) => {
    setDraft((prev) => {
      const next = { ...(prev.conditions || {}) };
      delete next[condId];
      return { ...prev, conditions: next };
    });
  };

  const toggleDraftSkill = (skillId, profType = 'boolean') => {
    setDraft((prev) => {
      const curr = prev.skills?.[skillId];
      if (profType === 'numeric' || typeof curr === 'number') {
        const nextVal = (Number(curr) || 0) > 0 ? 0 : 1;
        return {
          ...prev,
          skills: { ...(prev.skills || {}), [skillId]: nextVal },
        };
      }
      const nextBool = typeof curr === 'object' ? !curr?.isProficient : !curr;
      return {
        ...prev,
        skills: {
          ...(prev.skills || {}),
          [skillId]: typeof curr === 'object' ? { ...curr, isProficient: nextBool } : nextBool,
        },
      };
    });
  };

  // --- ADVANCEMENT LOG HANDLERS ---
  const handleAddAdvancementEntry = () => {
    const changes = newAdvLog.changesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (!newAdvLog.milestone.trim() && changes.length === 0) return;

    const entry = {
      id: `adv_${Date.now()}`,
      ...(newAdvLog.level !== '' ? { level: toSafeInt(newAdvLog.level, 1) } : {}),
      milestone: newAdvLog.milestone.trim() || 'Manual Milestone',
      date: newAdvLog.date.trim() || new Date().toLocaleDateString(),
      changes,
    };

    setDraft((prev) => {
      const existing = Array.isArray(prev.advancement)
        ? prev.advancement
        : prev.advancement
          ? [prev.advancement]
          : [];
      return {
        ...prev,
        advancement: [...existing, entry],
      };
    });
    setNewAdvLog({
      level: '',
      milestone: '',
      date: new Date().toLocaleDateString(),
      changesText: '',
    });
  };

  const removeAdvancementEntry = (idx) => {
    setDraft((prev) => {
      const existing = Array.isArray(prev.advancement) ? prev.advancement : [];
      return {
        ...prev,
        advancement: existing.filter((_, i) => i !== idx),
      };
    });
  };

  // --- SAFEGUARD ACTIONS ---
  const handleRestoreSnapshot = () => {
    if (!backupSnapshot) return;
    setDraft(deepClone(backupSnapshot));
    setValidationErrors([]);
    setStatusNotice('Restored pre-edit backup snapshot.');
  };

  const handleResyncEngineDefaults = () => {
    const engine = getSystemEngine(systemConfig);
    setDraft((prev) => {
      const next = { ...prev };
      if (engine.syncForcedAbilities) {
        next.abilities = engine.syncForcedAbilities(next, systemConfig);
      }
      if (engine.syncForcedSpells) {
        next.spells = engine.syncForcedSpells(next, systemConfig);
      }
      return next;
    });
    setStatusNotice('Re-synced forced ancestry/class traits and innate spells.');
  };

  // --- VALIDATION & SAVE ---
  const handleSave = () => {
    const errors = [];
    const cleaned = deepClone(draft);

    if (!String(cleaned.identity?.characterName || '').trim()) {
      errors.push('Character name cannot be blank.');
    }

    attributeDefs.forEach((attr) => {
      const rawScore = cleaned.baseStats?.[attr.id];
      const numScore = Number(rawScore);
      if (!Number.isFinite(numScore) || numScore < 1 || numScore > maxAttrScore) {
        errors.push(`${attr.name} must be between 1 and ${maxAttrScore}.`);
      } else {
        cleaned.baseStats[attr.id] = Math.round(numScore);
      }
    });

    resourceDefs.forEach((res) => {
      const entry = cleaned.resources?.[res.id];
      if (!entry) return;
      if (entry.current !== '' && entry.current !== null) {
        entry.current = Math.max(0, toSafeInt(entry.current, 0));
      }
      if (res.hasMax && entry.max !== '' && entry.max !== null) {
        entry.max = Math.max(1, toSafeInt(entry.max, 1));
      }
      if (res.hasTemp && entry.temp !== '' && entry.temp !== null) {
        entry.temp = Math.max(0, toSafeInt(entry.temp, 0));
      }
    });

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    if (onSaveCharacter) {
      onSaveCharacter(cleaned);
    }
    onClose();
  };

  // Derived helpers for render
  const currentLevel = Math.max(1, toSafeInt(draft.descriptors?.level, 1));
  const hpRollLevels = Array.from(
    new Set([
      ...Object.keys(draft.hpRolls || {}),
      ...Array.from({ length: Math.max(0, currentLevel - 1) }, (_, i) => String(i + 2)),
    ]),
  ).sort((a, b) => Number(a) - Number(b));

  const overrideKeys = Array.from(
    new Set([
      'maxEncumbrance',
      ...derivedStatDefs.map((d) => d.id),
      ...Object.keys(draft.overrides || {}),
    ]),
  );

  const selectedAbilityTemplate =
    selectedAbilityCatalogId && selectedAbilityCatalogId !== '__CUSTOM__'
      ? abilityCatalogById[selectedAbilityCatalogId]
      : null;

  const selectedSpellTemplate =
    selectedSpellCatalogId && selectedSpellCatalogId !== '__CUSTOM__'
      ? spellCatalog.find((s) => s.id === selectedSpellCatalogId)
      : null;

  const selectedItemTemplate =
    selectedItemCatalogId && selectedItemCatalogId !== '__CUSTOM__'
      ? itemCatalog.find((it) => it.id === selectedItemCatalogId)
      : null;

  const advancementList = Array.isArray(draft.advancement)
    ? draft.advancement
    : draft.advancement
      ? [draft.advancement]
      : [];

  return (
    <div onClick={onClose} style={styles.backdrop}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ ...styles.modal, border: `1.5px solid ${colorTheme}` }}
      >
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Advanced Character Editor</h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Editing: <strong>{draft.identity?.characterName || 'Unnamed Adventurer'}</strong>{' '}
              &bull; {systemConfig?.systemMetadata?.name || draft.systemId}
            </div>
          </div>
          <button type='button' onClick={onClose} style={styles.closeBtn} aria-label='Close'>
            ✕
          </button>
        </div>

        {/* Safeguard Toolbar */}
        <div style={styles.toolbar}>
          <button type='button' onClick={handleRestoreSnapshot} style={styles.toolbarBtn}>
            ↺ Restore Pre-Edit Backup
          </button>
          <button type='button' onClick={handleResyncEngineDefaults} style={styles.toolbarBtn}>
            ⟳ Re-sync Class/Ancestry Traits &amp; Spells
          </button>
        </div>

        {/* Validation / Status Banners */}
        {validationErrors.length > 0 && (
          <div style={styles.errorBanner}>
            <strong>Please fix before saving:</strong>
            <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {statusNotice && <div style={styles.noticeBanner}>{statusNotice}</div>}

        {/* Section Tabs */}
        <div style={styles.tabBar}>
          {SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type='button'
                onClick={() => setActiveSection(sec.id)}
                style={{
                  ...styles.tabBtn,
                  borderColor: active ? colorTheme : 'var(--border-color)',
                  backgroundColor: active ? `${colorTheme}22` : 'var(--bg-surface)',
                  color: active ? colorTheme : 'var(--text-primary)',
                  fontWeight: active ? 700 : 500,
                }}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        {/* Section Content */}
        <div style={styles.body}>
          {/* 1. IDENTITY & DESCRIPTORS */}
          {activeSection === 'identity' && (
            <div style={styles.gridTwo}>
              <div>
                <label style={styles.label}>Character Name</label>
                <input
                  type='text'
                  value={draft.identity?.characterName || ''}
                  onChange={(e) => updateIdentity('characterName', e.target.value)}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Portrait URL</label>
                <input
                  type='text'
                  value={draft.identity?.portraitUrl || ''}
                  placeholder='https://...'
                  onChange={(e) => updateIdentity('portraitUrl', e.target.value)}
                  style={styles.input}
                />
              </div>

              {descriptorFields.map((field) => {
                const options = descriptorOptionsMap[field.id] || [];
                const hasOptions = options.length > 0;
                const currentVal = draft.descriptors?.[field.id] ?? '';
                const isCustom =
                  !hasOptions ||
                  Boolean(customDescriptorFields[field.id]) ||
                  (currentVal !== '' && !options.includes(String(currentVal)));

                return (
                  <div
                    key={field.id}
                    style={
                      field.fullWidth || field.inputType === 'textarea'
                        ? { gridColumn: '1 / -1' }
                        : {}
                    }
                  >
                    <div style={styles.fieldLabelRow}>
                      <label style={styles.label}>{field.label}</label>
                      {hasOptions && (
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            type='button'
                            onClick={() => handleRollDescriptor(field)}
                            style={styles.miniActionBtn}
                            title={`Roll random ${field.label}`}
                          >
                            🎲
                          </button>
                          <button
                            type='button'
                            onClick={() =>
                              setCustomDescriptorFields((prev) => ({
                                ...prev,
                                [field.id]: !isCustom,
                              }))
                            }
                            style={styles.miniActionBtn}
                            title={isCustom ? 'Switch to dropdown list' : 'Enter custom value'}
                          >
                            {isCustom ? 'List' : 'Custom'}
                          </button>
                        </div>
                      )}
                    </div>

                    {!isCustom ? (
                      <select
                        value={currentVal}
                        onChange={(e) => {
                          if (e.target.value === '__CUSTOM__') {
                            setCustomDescriptorFields((prev) => ({ ...prev, [field.id]: true }));
                            updateDescriptor(field.id, '', field.inputType);
                          } else {
                            updateDescriptor(field.id, e.target.value, field.inputType);
                          }
                        }}
                        style={styles.input}
                      >
                        <option value=''>— Select {field.label} —</option>
                        {options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                        <option value='__CUSTOM__'>Custom...</option>
                      </select>
                    ) : field.inputType === 'textarea' ? (
                      <textarea
                        rows={3}
                        value={currentVal}
                        placeholder={field.placeholder || field.label}
                        onChange={(e) =>
                          updateDescriptor(field.id, e.target.value, field.inputType)
                        }
                        style={{ ...styles.input, resize: 'vertical' }}
                      />
                    ) : (
                      <input
                        type={field.inputType === 'number' ? 'number' : 'text'}
                        min={field.min}
                        value={currentVal}
                        placeholder={field.placeholder || field.label}
                        onChange={(e) =>
                          updateDescriptor(field.id, e.target.value, field.inputType)
                        }
                        style={styles.input}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. ATTRIBUTES & SAVES */}
          {activeSection === 'attributes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={styles.gridThree}>
                {attributeDefs.map((attr) => {
                  const score = draft.baseStats?.[attr.id] ?? 10;
                  const isProf = Boolean(draft.saves?.[attr.id]?.isProficient);
                  return (
                    <div key={attr.id} style={styles.card}>
                      <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                        {attr.name} ({attr.abbreviation})
                      </div>
                      <label style={styles.label}>Base Score (1–{maxAttrScore})</label>
                      <input
                        type='number'
                        min={1}
                        max={maxAttrScore}
                        value={score}
                        onChange={(e) => updateBaseStat(attr.id, e.target.value)}
                        style={styles.input}
                      />
                      <label style={styles.checkboxRow}>
                        <input
                          type='checkbox'
                          checked={isProf}
                          onChange={() => toggleSaveProf(attr.id)}
                        />
                        <span>Save Proficient</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. RESOURCES & PIPS */}
          {activeSection === 'resources' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {resourceDefs.map((res) => {
                const state = draft.resources?.[res.id] || {};
                return (
                  <div key={res.id} style={styles.card}>
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>{res.label}</div>
                    <div style={styles.gridThree}>
                      <div>
                        <label style={styles.label}>Current</label>
                        <input
                          type='number'
                          value={state.current ?? 0}
                          onChange={(e) => updateResourceField(res.id, 'current', e.target.value)}
                          style={styles.input}
                        />
                      </div>
                      {res.hasMax && (
                        <div>
                          <div style={styles.fieldLabelRow}>
                            <label style={styles.label}>Max Override</label>
                            {state.max !== undefined && state.max !== null && state.max !== '' && (
                              <button
                                type='button'
                                onClick={() => updateResourceField(res.id, 'max', null)}
                                style={styles.miniActionBtn}
                              >
                                Auto
                              </button>
                            )}
                          </div>
                          <input
                            type='number'
                            value={state.max ?? ''}
                            placeholder='Auto'
                            onChange={(e) => updateResourceField(res.id, 'max', e.target.value)}
                            style={styles.input}
                          />
                        </div>
                      )}
                      {res.hasTemp && (
                        <div>
                          <label style={styles.label}>Temp</label>
                          <input
                            type='number'
                            value={state.temp ?? 0}
                            onChange={(e) => updateResourceField(res.id, 'temp', e.target.value)}
                            style={styles.input}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {pipTrackerDefs.map((pip) => {
                const state = draft.resources?.[pip.id] || {};
                return (
                  <div key={pip.id} style={styles.card}>
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>{pip.name}</div>
                    <div style={styles.gridTwo}>
                      <div>
                        <label style={styles.label}>Current Pips</label>
                        <input
                          type='number'
                          min={0}
                          value={state.current ?? 0}
                          onChange={(e) =>
                            updateResourceField(pip.id, 'current', e.target.value, pip.maxPips)
                          }
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.label}>Max Pips</label>
                        <input
                          type='number'
                          min={1}
                          value={state.max ?? pip.maxPips ?? 1}
                          onChange={(e) =>
                            updateResourceField(pip.id, 'max', e.target.value, pip.maxPips)
                          }
                          style={styles.input}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. LEVEL HP ROLLS */}
          {activeSection === 'hpRolls' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Edit rolled hit die totals for Level 2+ (Level 1 uses maximum class hit die + CON
                automatically).
              </div>
              {hpRollLevels.length === 0 ? (
                <div style={styles.emptyState}>
                  Character is Level 1 — no Level 2+ hit die rolls recorded yet.
                </div>
              ) : (
                hpRollLevels.map((lvlKey) => {
                  const entry = draft.hpRolls?.[lvlKey];
                  return (
                    <div key={lvlKey} style={styles.rowCard}>
                      <div style={{ fontWeight: 700, minWidth: '80px' }}>Level {lvlKey}</div>
                      <input
                        type='number'
                        min={1}
                        value={entry?.total ?? ''}
                        placeholder='Unrolled'
                        onChange={(e) => updateHpRoll(lvlKey, e.target.value)}
                        style={{ ...styles.input, maxWidth: '120px' }}
                      />
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {entry?.sides ? `d${entry.sides}` : ''}
                        {entry?.advantage ? ' (Advantage)' : ''}
                      </span>
                      {entry && (
                        <button
                          type='button'
                          onClick={() => removeHpRoll(lvlKey)}
                          style={styles.dangerBtn}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* 5. ABILITIES & TALENTS */}
          {activeSection === 'abilities' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>
                  Add Ability, Trait, Talent, or Boon
                </div>
                <div style={styles.fieldLabelRow}>
                  <label style={styles.label}>Select from System Catalog (or Custom)</label>
                  <button
                    type='button'
                    onClick={() =>
                      setSelectedAbilityCatalogId((prev) =>
                        prev === '__CUSTOM__' ? '' : '__CUSTOM__',
                      )
                    }
                    style={styles.miniActionBtn}
                  >
                    {selectedAbilityCatalogId === '__CUSTOM__' ? 'Use Catalog' : 'Custom Entry'}
                  </button>
                </div>

                <select
                  value={selectedAbilityCatalogId}
                  onChange={(e) => setSelectedAbilityCatalogId(e.target.value)}
                  style={{ ...styles.input, marginBottom: '8px' }}
                >
                  <option value=''>— Choose Catalog Ability / Talent —</option>
                  {abilityCatalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.category} • {item.source}] {item.name}
                    </option>
                  ))}
                  <option value='__CUSTOM__'>Custom Ability / Talent...</option>
                </select>

                {selectedAbilityTemplate && (
                  <div style={styles.previewBox}>
                    <strong>{selectedAbilityTemplate.name}</strong>
                    {selectedAbilityTemplate.description && (
                      <div style={{ marginTop: '4px' }}>{selectedAbilityTemplate.description}</div>
                    )}
                  </div>
                )}

                {selectedAbilityCatalogId === '__CUSTOM__' && (
                  <div style={{ ...styles.gridTwo, marginTop: '8px' }}>
                    <div>
                      <label style={styles.label}>Name *</label>
                      <input
                        type='text'
                        value={customAbility.name}
                        onChange={(e) => setCustomAbility((p) => ({ ...p, name: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Category</label>
                      <input
                        type='text'
                        value={customAbility.category}
                        onChange={(e) =>
                          setCustomAbility((p) => ({ ...p, category: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Cost / Frequency</label>
                      <input
                        type='text'
                        placeholder='e.g., 1/Day'
                        value={customAbility.costText}
                        onChange={(e) =>
                          setCustomAbility((p) => ({ ...p, costText: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Roll Formula</label>
                      <input
                        type='text'
                        placeholder='e.g., 1d20+CHA_MOD'
                        value={customAbility.rollFormula}
                        onChange={(e) =>
                          setCustomAbility((p) => ({ ...p, rollFormula: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={styles.label}>Description</label>
                      <textarea
                        rows={2}
                        value={customAbility.description}
                        onChange={(e) =>
                          setCustomAbility((p) => ({ ...p, description: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                  </div>
                )}

                <button
                  type='button'
                  onClick={handleAddAbilityToDraft}
                  style={{ ...styles.primaryBtn, backgroundColor: colorTheme, marginTop: '10px' }}
                >
                  + Add Ability
                </button>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}
                >
                  Current Abilities &amp; Talents ({(draft.abilities || []).length})
                </span>
                {(draft.abilities || []).some((ab) => !ab.isForced) && (
                  <button type='button' onClick={handleDeleteAllTalents} style={styles.dangerBtn}>
                    Delete All Talents
                  </button>
                )}
              </div>
              {(draft.abilities || []).length === 0 ? (
                <div style={styles.emptyState}>No abilities or talents on this character.</div>
              ) : (
                (draft.abilities || []).map((ab, idx) => {
                  const catId = ab.catalogId || ab.id?.replace(/^ab_/, '');
                  const catalogTpl = abilityCatalogById[catId];
                  const subOptions = catalogTpl?.subChoice?.options || [];
                  const isCustomSubChoice =
                    subOptions.length === 0 ||
                    Boolean(customAbilitySubChoices[ab.id]) ||
                    (ab.subChoice && !subOptions.some((o) => o.id === ab.subChoice));

                  return (
                    <div key={ab.id || idx} style={styles.card}>
                      <div style={styles.rowHeader}>
                        <strong>{ab.name}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <label style={styles.inlineCheck}>
                            <input
                              type='checkbox'
                              checked={ab.isActive !== false}
                              onChange={(e) =>
                                updateDraftAbility(idx, { isActive: e.target.checked })
                              }
                            />
                            <span>Active</span>
                          </label>
                          <label style={styles.inlineCheck}>
                            <input
                              type='checkbox'
                              checked={Boolean(ab.isForced)}
                              onChange={(e) =>
                                updateDraftAbility(idx, { isForced: e.target.checked })
                              }
                            />
                            <span>Forced</span>
                          </label>
                          <button
                            type='button'
                            onClick={() => removeDraftAbility(idx)}
                            style={styles.dangerBtn}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                        <div>
                          <label style={styles.label}>Name</label>
                          <input
                            type='text'
                            value={ab.name || ''}
                            onChange={(e) => updateDraftAbility(idx, { name: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div>
                          <label style={styles.label}>Category</label>
                          <input
                            type='text'
                            value={ab.category || ''}
                            onChange={(e) => updateDraftAbility(idx, { category: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div>
                          <label style={styles.label}>Slot Key (Journey)</label>
                          <input
                            type='text'
                            placeholder='e.g., lvl_1_talent_0'
                            value={ab.slotKey || ''}
                            onChange={(e) =>
                              updateDraftAbility(idx, { slotKey: e.target.value || null })
                            }
                            style={styles.input}
                          />
                        </div>
                      </div>

                      {(subOptions.length > 0 || ab.subChoice || ab.subChoiceLabel) && (
                        <div style={{ marginTop: '8px' }}>
                          <div style={styles.fieldLabelRow}>
                            <label style={styles.label}>
                              {catalogTpl?.subChoice?.prompt || 'Sub-Choice'}
                            </label>
                            {subOptions.length > 0 && (
                              <button
                                type='button'
                                onClick={() =>
                                  setCustomAbilitySubChoices((prev) => ({
                                    ...prev,
                                    [ab.id]: !isCustomSubChoice,
                                  }))
                                }
                                style={styles.miniActionBtn}
                              >
                                {isCustomSubChoice ? 'List' : 'Custom'}
                              </button>
                            )}
                          </div>
                          {!isCustomSubChoice ? (
                            <select
                              value={ab.subChoice || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '__CUSTOM__') {
                                  setCustomAbilitySubChoices((prev) => ({
                                    ...prev,
                                    [ab.id]: true,
                                  }));
                                  return;
                                }
                                const opt = subOptions.find((o) => o.id === val);
                                updateDraftAbility(idx, {
                                  subChoice: val,
                                  subChoiceLabel: opt?.label || opt?.name || val,
                                  ...(opt?.statBonus ? { statBonus: opt.statBonus } : {}),
                                  ...(opt?.grantsTalentSlot ? { grantsTalentSlot: true } : {}),
                                });
                              }}
                              style={styles.input}
                            >
                              <option value=''>— Select Option —</option>
                              {subOptions.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label || opt.name}
                                </option>
                              ))}
                              <option value='__CUSTOM__'>Custom...</option>
                            </select>
                          ) : (
                            <input
                              type='text'
                              placeholder='Custom sub-choice label'
                              value={ab.subChoiceLabel || ab.subChoice || ''}
                              onChange={(e) =>
                                updateDraftAbility(idx, {
                                  subChoice: e.target.value,
                                  subChoiceLabel: e.target.value,
                                })
                              }
                              style={styles.input}
                            />
                          )}
                        </div>
                      )}

                      <div style={{ marginTop: '8px' }}>
                        <label style={styles.label}>Description</label>
                        <textarea
                          rows={2}
                          value={ab.description || ''}
                          onChange={(e) => updateDraftAbility(idx, { description: e.target.value })}
                          style={styles.input}
                        />
                      </div>

                      <details style={{ marginTop: '8px' }}>
                        <summary
                          style={{
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          More Fields (Source, Cost, Formula, Uses, Defenses)
                        </summary>
                        <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                          <div>
                            <label style={styles.label}>Source</label>
                            <input
                              type='text'
                              placeholder='e.g., Core, Patron'
                              value={ab.source || ''}
                              onChange={(e) => updateDraftAbility(idx, { source: e.target.value })}
                              style={styles.input}
                            />
                          </div>
                          <div>
                            <label style={styles.label}>Cost / Frequency</label>
                            <input
                              type='text'
                              placeholder='e.g., 1/Day'
                              value={ab.costText || ''}
                              onChange={(e) =>
                                updateDraftAbility(idx, { costText: e.target.value })
                              }
                              style={styles.input}
                            />
                          </div>
                          <div>
                            <label style={styles.label}>Roll Formula</label>
                            <input
                              type='text'
                              placeholder='e.g., 1d20+CHA_MOD'
                              value={ab.rollFormula || ''}
                              onChange={(e) =>
                                updateDraftAbility(idx, { rollFormula: e.target.value })
                              }
                              style={styles.input}
                            />
                          </div>
                          <div>
                            <label style={styles.label}>Granted At Level</label>
                            <input
                              type='number'
                              min={0}
                              value={ab.grantedAtLevel ?? ''}
                              onChange={(e) =>
                                updateDraftAbility(idx, {
                                  grantedAtLevel:
                                    e.target.value === '' ? null : toSafeInt(e.target.value, 0),
                                })
                              }
                              style={styles.input}
                            />
                          </div>
                          <div>
                            <label style={styles.label}>Uses Current</label>
                            <input
                              type='number'
                              min={0}
                              value={ab.uses?.current ?? 0}
                              onChange={(e) =>
                                updateDraftAbilityUses(idx, 'current', e.target.value)
                              }
                              style={styles.input}
                            />
                          </div>
                          <div>
                            <label style={styles.label}>Uses Max</label>
                            <input
                              type='number'
                              min={0}
                              value={ab.uses?.max ?? 0}
                              onChange={(e) => updateDraftAbilityUses(idx, 'max', e.target.value)}
                              style={styles.input}
                            />
                          </div>
                          <div style={{ gridColumn: '1 / -1' }}>
                            <label style={styles.label}>Resistances (comma-separated)</label>
                            <input
                              type='text'
                              value={(ab.resistances || []).join(', ')}
                              onChange={(e) =>
                                updateDraftAbility(idx, {
                                  resistances: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              style={styles.input}
                            />
                          </div>
                          <div style={{ gridColumn: '1 / -1' }}>
                            <label style={styles.label}>Immunities (comma-separated)</label>
                            <input
                              type='text'
                              value={(ab.immunities || []).join(', ')}
                              onChange={(e) =>
                                updateDraftAbility(idx, {
                                  immunities: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              style={styles.input}
                            />
                          </div>
                        </div>
                      </details>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* 6. SPELLS */}
          {activeSection === 'spells' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Add Spell</div>
                <div style={styles.fieldLabelRow}>
                  <label style={styles.label}>Select from Spell Catalog (or Custom)</label>
                  <button
                    type='button'
                    onClick={() =>
                      setSelectedSpellCatalogId((prev) =>
                        prev === '__CUSTOM__' ? '' : '__CUSTOM__',
                      )
                    }
                    style={styles.miniActionBtn}
                  >
                    {selectedSpellCatalogId === '__CUSTOM__' ? 'Use Catalog' : 'Custom Spell'}
                  </button>
                </div>

                <select
                  value={selectedSpellCatalogId}
                  onChange={(e) => setSelectedSpellCatalogId(e.target.value)}
                  style={{ ...styles.input, marginBottom: '8px' }}
                >
                  <option value=''>— Choose Catalog Spell —</option>
                  {spellCatalog.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      [Tier {sp.level} • {sp.school}] {sp.name}
                    </option>
                  ))}
                  <option value='__CUSTOM__'>Custom Spell...</option>
                </select>

                {selectedSpellTemplate && (
                  <div style={styles.previewBox}>
                    <strong>
                      {selectedSpellTemplate.name} (Tier {selectedSpellTemplate.level})
                    </strong>
                    {selectedSpellTemplate.description && (
                      <div style={{ marginTop: '4px' }}>{selectedSpellTemplate.description}</div>
                    )}
                  </div>
                )}

                {selectedSpellCatalogId === '__CUSTOM__' && (
                  <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                    <div>
                      <label style={styles.label}>Spell Name *</label>
                      <input
                        type='text'
                        value={customSpell.name}
                        onChange={(e) => setCustomSpell((p) => ({ ...p, name: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Tier / Level</label>
                      <input
                        type='number'
                        min={0}
                        value={customSpell.level}
                        onChange={(e) => setCustomSpell((p) => ({ ...p, level: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>School / Tradition</label>
                      <input
                        type='text'
                        value={customSpell.school}
                        onChange={(e) => setCustomSpell((p) => ({ ...p, school: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Range</label>
                      <input
                        type='text'
                        value={customSpell.range}
                        onChange={(e) => setCustomSpell((p) => ({ ...p, range: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Cast / Duration</label>
                      <input
                        type='text'
                        value={customSpell.castingTime}
                        onChange={(e) =>
                          setCustomSpell((p) => ({ ...p, castingTime: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Roll Formula</label>
                      <input
                        type='text'
                        value={customSpell.rollFormula}
                        onChange={(e) =>
                          setCustomSpell((p) => ({ ...p, rollFormula: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={styles.label}>Description</label>
                      <textarea
                        rows={2}
                        value={customSpell.description}
                        onChange={(e) =>
                          setCustomSpell((p) => ({ ...p, description: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                  </div>
                )}

                <button
                  type='button'
                  onClick={handleAddSpellToDraft}
                  style={{ ...styles.primaryBtn, backgroundColor: colorTheme, marginTop: '10px' }}
                >
                  + Add Spell
                </button>
              </div>

              {(draft.spells || []).length === 0 ? (
                <div style={styles.emptyState}>No spells recorded on this character.</div>
              ) : (
                (draft.spells || []).map((sp, idx) => (
                  <div key={sp.id || idx} style={styles.card}>
                    <div style={styles.rowHeader}>
                      <strong>
                        {sp.name} (Tier {sp.level ?? 1})
                      </strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label style={styles.inlineCheck}>
                          <input
                            type='checkbox'
                            checked={sp.isPrepared !== false}
                            onChange={(e) =>
                              updateDraftSpell(idx, { isPrepared: e.target.checked })
                            }
                          />
                          <span>Prepared</span>
                        </label>
                        <label style={styles.inlineCheck}>
                          <input
                            type='checkbox'
                            checked={Boolean(sp.isForced)}
                            onChange={(e) => updateDraftSpell(idx, { isForced: e.target.checked })}
                          />
                          <span>Innate</span>
                        </label>
                        <button
                          type='button'
                          onClick={() => removeDraftSpell(idx)}
                          style={styles.dangerBtn}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                      <div>
                        <label style={styles.label}>Name</label>
                        <input
                          type='text'
                          value={sp.name || ''}
                          onChange={(e) => updateDraftSpell(idx, { name: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.label}>Tier</label>
                        <input
                          type='number'
                          min={0}
                          value={sp.level ?? 1}
                          onChange={(e) =>
                            updateDraftSpell(idx, {
                              level: Math.max(0, toSafeInt(e.target.value, 1)),
                            })
                          }
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.label}>Roll Formula</label>
                        <input
                          type='text'
                          value={sp.rollFormula || ''}
                          onChange={(e) => updateDraftSpell(idx, { rollFormula: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                    </div>

                    <details style={{ marginTop: '8px' }}>
                      <summary
                        style={{
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        Spell Details (School, Cast Time, Range, Description)
                      </summary>
                      <div style={{ ...styles.gridTwo, marginTop: '8px' }}>
                        <div>
                          <label style={styles.label}>School / Tradition</label>
                          <input
                            type='text'
                            value={sp.school || ''}
                            onChange={(e) => updateDraftSpell(idx, { school: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div>
                          <label style={styles.label}>Casting Time / Duration</label>
                          <input
                            type='text'
                            value={sp.castingTime || ''}
                            onChange={(e) => updateDraftSpell(idx, { castingTime: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div>
                          <label style={styles.label}>Range</label>
                          <input
                            type='text'
                            value={sp.range || ''}
                            onChange={(e) => updateDraftSpell(idx, { range: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div>
                          <label style={styles.label}>Cost Text</label>
                          <input
                            type='text'
                            value={sp.costText || ''}
                            onChange={(e) => updateDraftSpell(idx, { costText: e.target.value })}
                            style={styles.input}
                          />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <label style={styles.label}>Description</label>
                          <textarea
                            rows={2}
                            value={sp.description || ''}
                            onChange={(e) => updateDraftSpell(idx, { description: e.target.value })}
                            style={{ ...styles.input, resize: 'vertical' }}
                          />
                        </div>
                      </div>
                    </details>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 7. GEAR & VAULT ITEMS */}
          {activeSection === 'inventory' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>
                  Add Item to Carried Gear or Vault
                </div>
                <div style={{ ...styles.gridTwo, marginBottom: '8px' }}>
                  <div>
                    <label style={styles.label}>Destination</label>
                    <select
                      value={gearTargetPool}
                      onChange={(e) => setGearTargetPool(e.target.value)}
                      style={styles.input}
                    >
                      <option value='inventory'>Carried Gear (Backpack)</option>
                      <option value='bank'>
                        {systemConfig?.inventory?.vaultLabel || 'Vault / Stash'}
                      </option>
                    </select>
                  </div>
                  <div>
                    <div style={styles.fieldLabelRow}>
                      <label style={styles.label}>Catalog Item (or Custom)</label>
                      <button
                        type='button'
                        onClick={() =>
                          setSelectedItemCatalogId((prev) =>
                            prev === '__CUSTOM__' ? '' : '__CUSTOM__',
                          )
                        }
                        style={styles.miniActionBtn}
                      >
                        {selectedItemCatalogId === '__CUSTOM__' ? 'Use Catalog' : 'Custom Item'}
                      </button>
                    </div>
                    <select
                      value={selectedItemCatalogId}
                      onChange={(e) => setSelectedItemCatalogId(e.target.value)}
                      style={styles.input}
                    >
                      <option value=''>— Choose Catalog Item —</option>
                      {itemCatalog.map((it) => (
                        <option key={it.id} value={it.id}>
                          [{it.category}] {it.name}
                        </option>
                      ))}
                      <option value='__CUSTOM__'>Custom Item...</option>
                    </select>
                  </div>
                </div>

                {selectedItemTemplate && (
                  <div style={styles.previewBox}>
                    <strong>{selectedItemTemplate.name}</strong> &bull; Slots:{' '}
                    {selectedItemTemplate.slots ?? 1}
                    {selectedItemTemplate.description && (
                      <div style={{ marginTop: '4px' }}>{selectedItemTemplate.description}</div>
                    )}
                  </div>
                )}

                {selectedItemCatalogId === '__CUSTOM__' && (
                  <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                    <div>
                      <label style={styles.label}>Item Name *</label>
                      <input
                        type='text'
                        value={customItem.name}
                        onChange={(e) => setCustomItem((p) => ({ ...p, name: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Category</label>
                      <input
                        type='text'
                        value={customItem.category}
                        onChange={(e) => setCustomItem((p) => ({ ...p, category: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Quantity</label>
                      <input
                        type='number'
                        min={1}
                        value={customItem.quantity}
                        onChange={(e) => setCustomItem((p) => ({ ...p, quantity: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div>
                      <label style={styles.label}>Slots</label>
                      <input
                        type='number'
                        min={0}
                        step='0.5'
                        value={customItem.slots}
                        onChange={(e) => setCustomItem((p) => ({ ...p, slots: e.target.value }))}
                        style={styles.input}
                      />
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label style={styles.label}>Description</label>
                      <input
                        type='text'
                        value={customItem.description}
                        onChange={(e) =>
                          setCustomItem((p) => ({ ...p, description: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </div>
                  </div>
                )}

                <button
                  type='button'
                  onClick={handleAddItemToDraft}
                  style={{ ...styles.primaryBtn, backgroundColor: colorTheme, marginTop: '10px' }}
                >
                  + Add Item
                </button>
              </div>

              {[
                { key: 'inventory', title: 'Carried Gear' },
                {
                  key: 'bank',
                  title: systemConfig?.inventory?.vaultLabel || 'Vault / Stash',
                },
              ].map((pool) => (
                <div
                  key={pool.key}
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {pool.title} ({(draft[pool.key] || []).length})
                  </div>
                  {(draft[pool.key] || []).length === 0 ? (
                    <div style={styles.emptyState}>No items in {pool.title.toLowerCase()}.</div>
                  ) : (
                    (draft[pool.key] || []).map((item, idx) => (
                      <div key={item.id || idx} style={styles.card}>
                        <div style={styles.rowCard}>
                          <input
                            type='text'
                            value={item.name || ''}
                            onChange={(e) =>
                              updateDraftItem(pool.key, idx, { name: e.target.value })
                            }
                            style={{ ...styles.input, flex: 2, minWidth: '140px' }}
                          />
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              Qty
                            </span>
                            <input
                              type='number'
                              min={1}
                              value={item.quantity ?? 1}
                              onChange={(e) =>
                                updateDraftItem(pool.key, idx, {
                                  quantity: Math.max(1, toSafeInt(e.target.value, 1)),
                                })
                              }
                              style={{ ...styles.input, width: '64px' }}
                            />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              Slots
                            </span>
                            <input
                              type='number'
                              min={0}
                              step='0.5'
                              value={item.slots ?? 1}
                              onChange={(e) =>
                                updateDraftItem(pool.key, idx, {
                                  slots: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              style={{ ...styles.input, width: '64px' }}
                            />
                          </div>
                          {allowEquip && pool.key === 'inventory' && (
                            <label style={styles.inlineCheck}>
                              <input
                                type='checkbox'
                                checked={Boolean(item.equipped)}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { equipped: e.target.checked })
                                }
                              />
                              <span>Eq</span>
                            </label>
                          )}
                          <button
                            type='button'
                            onClick={() => moveDraftItemBetweenPools(pool.key, idx)}
                            style={styles.toolbarBtn}
                            title='Move between Carried and Vault'
                          >
                            {pool.key === 'inventory' ? '→ Vault' : '← Carry'}
                          </button>
                          <button
                            type='button'
                            onClick={() => removeDraftItem(pool.key, idx)}
                            style={styles.dangerBtn}
                          >
                            ✕
                          </button>
                        </div>

                        <details style={{ marginTop: '8px' }}>
                          <summary
                            style={{
                              cursor: 'pointer',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Properties &amp; Magic Fields
                          </summary>
                          <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                            <div>
                              <label style={styles.label}>Category</label>
                              <input
                                type='text'
                                value={item.category || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { category: e.target.value })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div>
                              <label style={styles.label}>Value</label>
                              <input
                                type='text'
                                value={item.value || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { value: e.target.value })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div>
                              <label style={styles.label}>Damage</label>
                              <input
                                type='text'
                                placeholder='e.g., 1d8'
                                value={item.damage || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { damage: e.target.value })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div>
                              <label style={styles.label}>Magic Bonus</label>
                              <input
                                type='number'
                                value={item.magicBonus ?? ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, {
                                    magicBonus:
                                      e.target.value === '' ? null : toSafeInt(e.target.value, 0),
                                  })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div>
                              <label style={styles.label}>Base AC</label>
                              <input
                                type='number'
                                value={item.baseAc ?? ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, {
                                    baseAc:
                                      e.target.value === '' ? null : toSafeInt(e.target.value, 0),
                                  })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div>
                              <label style={styles.label}>AC Bonus</label>
                              <input
                                type='number'
                                value={item.acBonus ?? ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, {
                                    acBonus:
                                      e.target.value === '' ? null : toSafeInt(e.target.value, 0),
                                  })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={styles.label}>Properties (comma-separated)</label>
                              <input
                                type='text'
                                value={(item.properties || []).join(', ')}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, {
                                    properties: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  })
                                }
                                style={styles.input}
                              />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={styles.label}>Benefit</label>
                              <textarea
                                rows={2}
                                value={item.benefit || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { benefit: e.target.value })
                                }
                                style={{ ...styles.input, resize: 'vertical' }}
                              />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={styles.label}>Curse</label>
                              <textarea
                                rows={2}
                                value={item.curse || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { curse: e.target.value })
                                }
                                style={{ ...styles.input, resize: 'vertical' }}
                              />
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={styles.label}>Description</label>
                              <textarea
                                rows={2}
                                value={item.description || ''}
                                onChange={(e) =>
                                  updateDraftItem(pool.key, idx, { description: e.target.value })
                                }
                                style={{ ...styles.input, resize: 'vertical' }}
                              />
                            </div>
                          </div>
                        </details>
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 8. WEALTH & CURRENCY */}
          {activeSection === 'wealth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Carried Wealth</div>
                <div style={styles.gridThree}>
                  {(currencies.length > 0
                    ? currencies
                    : Object.keys(draft.wealth || {}).map((id) => ({ id, name: id.toUpperCase() }))
                  ).map((curr) => (
                    <div key={curr.id}>
                      <label style={styles.label}>
                        {curr.name} ({curr.symbol || curr.id})
                      </label>
                      <input
                        type='number'
                        min={0}
                        value={draft.wealth?.[curr.id] ?? 0}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            wealth: {
                              ...(prev.wealth || {}),
                              [curr.id]: Math.max(0, toSafeInt(e.target.value, 0)),
                            },
                          }))
                        }
                        style={styles.input}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>
                  {systemConfig?.inventory?.vaultLabel || 'Vault / Stash'} Wealth
                </div>
                <div style={styles.gridThree}>
                  {(currencies.length > 0
                    ? currencies
                    : Object.keys(draft.bankWealth || {}).map((id) => ({
                        id,
                        name: id.toUpperCase(),
                      }))
                  ).map((curr) => (
                    <div key={curr.id}>
                      <label style={styles.label}>
                        {curr.name} ({curr.symbol || curr.id})
                      </label>
                      <input
                        type='number'
                        min={0}
                        value={draft.bankWealth?.[curr.id] ?? 0}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            bankWealth: {
                              ...(prev.bankWealth || {}),
                              [curr.id]: Math.max(0, toSafeInt(e.target.value, 0)),
                            },
                          }))
                        }
                        style={styles.input}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 9. LANGUAGES */}
          {activeSection === 'languages' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Add Language</div>
                <div style={styles.gridThree}>
                  <div>
                    <label style={styles.label}>Pool</label>
                    <select
                      value={newLangInput.pool}
                      onChange={(e) =>
                        setNewLangInput({ pool: e.target.value, selected: '', custom: '' })
                      }
                      style={styles.input}
                    >
                      <option value='common'>Common</option>
                      <option value='rare'>Rare</option>
                      <option value='custom'>Custom</option>
                    </select>
                  </div>

                  <div>
                    <label style={styles.label}>Language</label>
                    {newLangInput.pool === 'custom' ||
                    (newLangInput.pool === 'common' && commonLangOptions.length === 0) ||
                    (newLangInput.pool === 'rare' && rareLangOptions.length === 0) ||
                    newLangInput.selected === '__CUSTOM__' ? (
                      <input
                        type='text'
                        placeholder='Enter language name...'
                        value={newLangInput.custom}
                        onChange={(e) => setNewLangInput((p) => ({ ...p, custom: e.target.value }))}
                        style={styles.input}
                      />
                    ) : (
                      <select
                        value={newLangInput.selected}
                        onChange={(e) =>
                          setNewLangInput((p) => ({ ...p, selected: e.target.value }))
                        }
                        style={styles.input}
                      >
                        <option value=''>— Select Language —</option>
                        {(newLangInput.pool === 'rare' ? rareLangOptions : commonLangOptions).map(
                          (lang) => (
                            <option key={lang} value={lang}>
                              {lang}
                            </option>
                          ),
                        )}
                        <option value='__CUSTOM__'>Custom...</option>
                      </select>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                      type='button'
                      onClick={handleAddLanguageToDraft}
                      style={{ ...styles.primaryBtn, backgroundColor: colorTheme, width: '100%' }}
                    >
                      + Add Language
                    </button>
                  </div>
                </div>
              </div>

              {['common', 'rare', 'custom'].map((pool) => {
                const list = Array.isArray(draft.languages?.[pool]) ? draft.languages[pool] : [];
                return (
                  <div key={pool} style={styles.card}>
                    <div
                      style={{
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        marginBottom: '8px',
                      }}
                    >
                      {pool} Languages ({list.length})
                    </div>
                    {list.length === 0 ? (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        None added.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {list.map((lang) => (
                          <span key={lang} style={styles.chip}>
                            <span>{lang}</span>
                            <button
                              type='button'
                              onClick={() => removeDraftLanguage(pool, lang)}
                              style={styles.chipRemoveBtn}
                              aria-label={`Remove ${lang}`}
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 10. CONDITIONS & SKILLS */}
          {activeSection === 'conditions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Active Conditions</div>
                <div style={{ ...styles.gridTwo, marginBottom: '10px' }}>
                  <div>
                    <label style={styles.label}>Select Condition (or Custom)</label>
                    <select
                      value={selectedConditionId}
                      onChange={(e) => setSelectedConditionId(e.target.value)}
                      style={styles.input}
                    >
                      <option value=''>— Choose Condition —</option>
                      {conditionDefs.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.conditionName || c.name || c.id}
                        </option>
                      ))}
                      <option value='__CUSTOM__'>Custom Condition...</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                    {(!selectedConditionId || selectedConditionId === '__CUSTOM__') && (
                      <div style={{ flex: 1 }}>
                        <label style={styles.label}>Custom Condition Name</label>
                        <input
                          type='text'
                          placeholder='e.g., Exhausted'
                          value={customConditionName}
                          onChange={(e) => setCustomConditionName(e.target.value)}
                          style={styles.input}
                        />
                      </div>
                    )}
                    <button
                      type='button'
                      onClick={handleAddConditionToDraft}
                      style={{ ...styles.primaryBtn, backgroundColor: colorTheme }}
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {Object.keys(draft.conditions || {}).length === 0 ? (
                  <div style={styles.emptyState}>No active conditions.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {Object.entries(draft.conditions || {}).map(([condId, condVal]) => {
                      const def = conditionDefs.find((c) => c.id === condId);
                      const label =
                        condVal?.conditionName || def?.conditionName || def?.name || condId;
                      return (
                        <div key={condId} style={styles.rowCard}>
                          <strong style={{ flex: 1 }}>{label}</strong>
                          {(def?.hasSeverity || condVal?.severity !== undefined) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span style={{ fontSize: '0.78rem' }}>Severity</span>
                              <input
                                type='number'
                                min={1}
                                value={condVal?.severity ?? 1}
                                onChange={(e) =>
                                  updateDraftCondition(condId, {
                                    severity: Math.max(1, toSafeInt(e.target.value, 1)),
                                  })
                                }
                                style={{ ...styles.input, width: '64px' }}
                              />
                            </div>
                          )}
                          <button
                            type='button'
                            onClick={() => removeDraftCondition(condId)}
                            style={styles.dangerBtn}
                          >
                            Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {skillDefs.length > 0 && (
                <div style={styles.card}>
                  <div style={{ fontWeight: 700, marginBottom: '8px' }}>Skill Proficiencies</div>
                  <div style={styles.gridThree}>
                    {skillDefs.map((sk) => {
                      const val = draft.skills?.[sk.id];
                      const isProf =
                        typeof val === 'object' ? Boolean(val?.isProficient) : Boolean(val);
                      return (
                        <label key={sk.id} style={styles.checkboxRow}>
                          <input
                            type='checkbox'
                            checked={isProf}
                            onChange={() => toggleDraftSkill(sk.id, sk.proficiencyType)}
                          />
                          <span>
                            {sk.name} {sk.linkedAttribute ? `(${sk.linkedAttribute})` : ''}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 11. ADVANCEMENT LOGS */}
          {activeSection === 'advancement' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>
                  Add Milestone / Log Entry
                </div>
                <div style={styles.gridThree}>
                  <div>
                    <label style={styles.label}>Level (Optional)</label>
                    <input
                      type='number'
                      min={0}
                      placeholder='e.g., 2'
                      value={newAdvLog.level}
                      onChange={(e) => setNewAdvLog((p) => ({ ...p, level: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div>
                    <label style={styles.label}>Milestone Title</label>
                    <input
                      type='text'
                      placeholder='e.g., Survived the Lost Citadel'
                      value={newAdvLog.milestone}
                      onChange={(e) => setNewAdvLog((p) => ({ ...p, milestone: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div>
                    <label style={styles.label}>Date</label>
                    <input
                      type='text'
                      value={newAdvLog.date}
                      onChange={(e) => setNewAdvLog((p) => ({ ...p, date: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={styles.label}>Changes (One per line)</label>
                    <textarea
                      rows={2}
                      placeholder='Gained 5 XP&#10;Earned Title of Knight'
                      value={newAdvLog.changesText}
                      onChange={(e) => setNewAdvLog((p) => ({ ...p, changesText: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                </div>
                <button
                  type='button'
                  onClick={handleAddAdvancementEntry}
                  style={{ ...styles.primaryBtn, backgroundColor: colorTheme, marginTop: '10px' }}
                >
                  + Add Milestone Log
                </button>
              </div>

              {advancementList.length === 0 ? (
                <div style={styles.emptyState}>No manual advancement log entries recorded.</div>
              ) : (
                advancementList.map((entry, idx) => (
                  <div key={entry.id || idx} style={styles.card}>
                    <div style={styles.rowHeader}>
                      <strong>
                        {entry.level !== undefined && entry.level !== null && entry.level !== ''
                          ? `Level ${entry.level}: `
                          : ''}
                        {entry.milestone || entry.title || 'Milestone'}
                      </strong>
                      <button
                        type='button'
                        onClick={() => removeAdvancementEntry(idx)}
                        style={styles.dangerBtn}
                      >
                        Delete
                      </button>
                    </div>
                    <div style={{ ...styles.gridThree, marginTop: '8px' }}>
                      <div>
                        <label style={styles.label}>Level</label>
                        <input
                          type='number'
                          min={0}
                          value={entry.level ?? ''}
                          onChange={(e) =>
                            updateDraftAdvancement(idx, {
                              level: e.target.value === '' ? null : toSafeInt(e.target.value, 0),
                            })
                          }
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.label}>Milestone Title</label>
                        <input
                          type='text'
                          value={entry.milestone || entry.title || ''}
                          onChange={(e) =>
                            updateDraftAdvancement(idx, { milestone: e.target.value })
                          }
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.label}>Date</label>
                        <input
                          type='text'
                          value={entry.date || ''}
                          onChange={(e) => updateDraftAdvancement(idx, { date: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={styles.label}>Changes (One per line)</label>
                        <textarea
                          rows={2}
                          value={
                            Array.isArray(entry.changes)
                              ? entry.changes.join('\n')
                              : entry.changes || ''
                          }
                          onChange={(e) =>
                            updateDraftAdvancement(idx, {
                              changes: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          style={{ ...styles.input, resize: 'vertical' }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 12. OVERRIDES & BUFFS */}
          {activeSection === 'overrides' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Manual Stat Overrides</div>
                <div style={styles.gridThree}>
                  <div>
                    <label style={styles.label}>Target Key</label>
                    <select
                      value={newOverrideKey}
                      onChange={(e) => setNewOverrideKey(e.target.value)}
                      style={styles.input}
                    >
                      {overrideKeys.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={styles.label}>Override Value</label>
                    <input
                      type='number'
                      value={newOverrideVal}
                      onChange={(e) => setNewOverrideVal(e.target.value)}
                      style={styles.input}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button
                      type='button'
                      onClick={() => {
                        if (!newOverrideKey || newOverrideVal === '') return;
                        setDraft((prev) => ({
                          ...prev,
                          overrides: {
                            ...(prev.overrides || {}),
                            [newOverrideKey]: Number(newOverrideVal),
                          },
                        }));
                        setNewOverrideVal('');
                      }}
                      style={{ ...styles.primaryBtn, backgroundColor: colorTheme, width: '100%' }}
                    >
                      Set Override
                    </button>
                  </div>
                </div>

                {Object.keys(draft.overrides || {}).length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                    {Object.entries(draft.overrides || {}).map(([k, v]) => (
                      <span key={k} style={styles.chip}>
                        <span>
                          {k}: <strong>{v}</strong>
                        </span>
                        <button
                          type='button'
                          onClick={() =>
                            setDraft((prev) => {
                              const next = { ...(prev.overrides || {}) };
                              delete next[k];
                              return { ...prev, overrides: next };
                            })
                          }
                          style={styles.chipRemoveBtn}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div style={styles.card}>
                <div style={{ fontWeight: 700, marginBottom: '8px' }}>Active Buffs / Debuffs</div>
                <div style={styles.gridThree}>
                  <div>
                    <label style={styles.label}>Source Name</label>
                    <input
                      type='text'
                      placeholder='e.g., Shield of Faith'
                      value={newBuff.source}
                      onChange={(e) => setNewBuff((p) => ({ ...p, source: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div>
                    <label style={styles.label}>Target Stat</label>
                    <select
                      value={newBuff.targetId}
                      onChange={(e) => {
                        const targetId = e.target.value;
                        const isAttr = attributeDefs.some((a) => a.id === targetId);
                        setNewBuff((p) => ({
                          ...p,
                          targetId,
                          targetType: isAttr ? 'attribute' : 'derivedStat',
                        }));
                      }}
                      style={styles.input}
                    >
                      {derivedStatDefs.map((st) => (
                        <option key={`ds_${st.id}`} value={st.id}>
                          {st.name} ({st.id})
                        </option>
                      ))}
                      {attributeDefs.map((st) => (
                        <option key={`attr_${st.id}`} value={st.id}>
                          {st.name} ({st.abbreviation || st.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={styles.label}>Bonus (+/-)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type='number'
                        value={newBuff.value}
                        onChange={(e) => setNewBuff((p) => ({ ...p, value: e.target.value }))}
                        style={styles.input}
                      />
                      <button
                        type='button'
                        onClick={() => {
                          if (!newBuff.source.trim() || !newBuff.targetId) return;
                          setDraft((prev) => ({
                            ...prev,
                            activeBuffs: [
                              ...(prev.activeBuffs || []),
                              {
                                id: `buff_${Date.now()}`,
                                source: newBuff.source.trim(),
                                targetType: newBuff.targetType,
                                targetId: newBuff.targetId,
                                value: toSafeInt(newBuff.value, 0),
                              },
                            ],
                          }));
                          setNewBuff((p) => ({ ...p, source: '', value: 1 }));
                        }}
                        style={{ ...styles.primaryBtn, backgroundColor: colorTheme }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {(draft.activeBuffs || []).length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      marginTop: '10px',
                    }}
                  >
                    {(draft.activeBuffs || []).map((b, idx) => (
                      <div key={b.id || idx} style={styles.rowCard}>
                        <span style={{ flex: 1 }}>
                          <strong>{b.source}</strong> &rarr; {b.targetId} (
                          {Number(b.value) >= 0 ? `+${b.value}` : b.value})
                        </span>
                        <button
                          type='button'
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              activeBuffs: (prev.activeBuffs || []).filter((_, i) => i !== idx),
                            }))
                          }
                          style={styles.dangerBtn}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button type='button' onClick={onClose} style={styles.toolbarBtn}>
            Cancel
          </button>
          <button
            type='button'
            onClick={handleSave}
            style={{ ...styles.primaryBtn, backgroundColor: colorTheme }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3500,
    padding: 'var(--spacing-md)',
  },
  modal: {
    backgroundColor: 'var(--bg-panel)',
    borderRadius: 'var(--radius-md)',
    width: '100%',
    maxWidth: '780px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    color: 'var(--text-primary)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 'var(--spacing-md)',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
  },
  closeBtn: {
    background: 'transparent',
    border: '1px solid var(--border-color)',
    color: 'var(--text-primary)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 10px',
    cursor: 'pointer',
    fontWeight: 700,
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    padding: '8px var(--spacing-md)',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
  },
  toolbarBtn: {
    padding: '5px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    fontSize: '0.78rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  errorBanner: {
    margin: '8px var(--spacing-md) 0',
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-debuff, #e53935)',
    backgroundColor: 'rgba(229, 57, 53, 0.12)',
    color: 'var(--color-debuff, #e53935)',
    fontSize: '0.82rem',
  },
  noticeBanner: {
    margin: '8px var(--spacing-md) 0',
    padding: '8px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-buff, #2e7d32)',
    backgroundColor: 'rgba(46, 125, 50, 0.12)',
    color: 'var(--color-buff, #2e7d32)',
    fontSize: '0.82rem',
    fontWeight: 600,
  },
  tabBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    padding: '10px var(--spacing-md)',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
  },
  tabBtn: {
    padding: '5px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    fontSize: '0.78rem',
    cursor: 'pointer',
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: 'var(--spacing-md)',
    backgroundColor: 'var(--bg-panel)',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    padding: 'var(--spacing-md)',
    borderTop: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
  },
  gridThree: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '10px',
  },
  card: {
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
  },
  rowCard: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
  },
  rowHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
  },
  fieldLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  label: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '4px',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '6px 8px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
  },
  miniActionBtn: {
    padding: '2px 7px',
    borderRadius: '4px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    color: 'var(--text-primary)',
    fontSize: '0.72rem',
    cursor: 'pointer',
  },
  primaryBtn: {
    padding: '7px 14px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    color: '#fff',
    fontWeight: 700,
    fontSize: '0.84rem',
    cursor: 'pointer',
  },
  dangerBtn: {
    padding: '4px 8px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-debuff, #e53935)',
    backgroundColor: 'transparent',
    color: 'var(--color-debuff, #e53935)',
    fontSize: '0.76rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '8px',
    fontSize: '0.82rem',
    cursor: 'pointer',
  },
  inlineCheck: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.78rem',
    cursor: 'pointer',
  },
  previewBox: {
    padding: '8px 10px',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--bg-app)',
    border: '1px dashed var(--border-color)',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  emptyState: {
    padding: '14px',
    textAlign: 'center',
    borderRadius: 'var(--radius-sm)',
    border: '1px dashed var(--border-color)',
    color: 'var(--text-secondary)',
    fontSize: '0.84rem',
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '3px 9px',
    borderRadius: '999px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    fontSize: '0.8rem',
  },
  chipRemoveBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-debuff, #e53935)',
    cursor: 'pointer',
    fontWeight: 700,
    padding: 0,
  },
};
