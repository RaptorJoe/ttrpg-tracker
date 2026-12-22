import React, { useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { MechanicalEffectBuilder } from './MechanicalEffectBuilder';

const ALL_KINDS = ['Gear', 'Weapon', 'Armor', 'Magic Item'];

const buildEmptyForm = (allowEquip) => ({
  name: '',
  categoryLabel: 'Adventuring Gear',
  quantity: 1,
  perSlot: '',
  value: '',
  type: 'Melee',
  range: 'Close',
  hands: '1H',
  attackStat: 'STR',
  customAttackFormula: '1d20+STR_MOD',
  damage: '1d8',
  versatileDamage: '',
  damageType: 'Physical',
  bonusDamage: '',
  bonusDamageType: '',
  magicBonus: 0,
  baseAc: '11',
  addsDex: true,
  acBonus: '0',
  slots: 1,
  equipped: allowEquip,
  selectedTraits: [],
  extraTraits: '',
  isMagical: false,
  benefit: '',
  isCursed: false,
  curse: '',
  alignmentRestriction: '',
  maxUses: 0,
  usesLabel: '',
  abilityFormula: '',
  isSentient: false,
  personalityAlignment: '',
  personalityTrait: '',
  personalityVirtue: '',
  personalityFlaw: '',
  description: '',
  effects: [],
  resistances: [],
  immunities: [],
});

const buildFormFromItem = (item, kind, knownTraits, allowEquip) => {
  const rawProps = Array.isArray(item.properties)
    ? item.properties
    : typeof item.properties === 'string' && item.properties.trim()
      ? item.properties
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  const matchedTraits = rawProps.filter((p) => knownTraits.includes(p));
  const remainingProps = rawProps.filter((p) => !knownTraits.includes(p)).join(', ');

  const base = {
    ...buildEmptyForm(allowEquip),
    ...item,
    name: item.name || '',
    value: item.value || item.cost || '',
    slots: item.slots !== undefined ? Number(item.slots) : 1,
    selectedTraits: matchedTraits,
    extraTraits: remainingProps,
    description: item.description || item.desc || '',
    magicBonus: Number(item.magicBonus) || 0,
    isMagical: Boolean(
      item.isMagical ||
      Number(item.magicBonus) !== 0 ||
      item.benefit ||
      (item.effects || []).length > 0,
    ),
    isCursed: Boolean(item.isCursed || item.curse),
    benefit: item.benefit || '',
    curse: item.curse || '',
    alignmentRestriction: item.alignmentRestriction || '',
    personality: item.personality || null,
    maxUses: item.uses?.max ? Number(item.uses.max) : 0,
    usesLabel: item.uses?.label || '',
    effects: Array.isArray(item.effects) ? item.effects : [],
    resistances: Array.isArray(item.resistances) ? item.resistances : [],
    immunities: Array.isArray(item.immunities) ? item.immunities : [],
  };

  if (kind === 'Weapon') {
    const rawDmg = String(item.rawDamage ?? item.damage ?? '1d6');
    const [oneH, twoH] = rawDmg.includes('/')
      ? rawDmg.split('/').map((s) => s.trim())
      : [rawDmg, item.rawVersatileDamage ?? item.versatileDamage ?? ''];
    const inferredHands =
      item.hands ||
      (twoH ? '1H / 2H' : rawProps.some((p) => p.toLowerCase() === '2h') ? '2H' : '1H');

    return {
      ...base,
      type: item.type || 'Melee',
      range: item.range || 'Close',
      hands: inferredHands,
      damage: oneH,
      versatileDamage: twoH,
      damageType: item.damageType || 'Physical',
      bonusDamage: item.bonusDamage || '',
      bonusDamageType: item.bonusDamageType || '',
    };
  }

  if (kind === 'Armor') {
    return {
      ...base,
      baseAc: item.baseAc !== null && item.baseAc !== undefined ? String(item.baseAc) : '',
      addsDex: Boolean(item.addsDex),
      acBonus: String(item.acBonus ?? 0),
    };
  }

  if (kind === 'Gear') {
    return {
      ...base,
      categoryLabel: item.categoryLabel || item.category || 'Adventuring Gear',
      quantity: Number(item.quantity) || 1,
      perSlot: item.perSlot ? String(item.perSlot) : '',
    };
  }

  return base;
};

export const CustomEquipmentModal = ({
  isOpen,
  allowedKinds = ALL_KINDS,
  defaultKind = null,
  initialItem = null,
  isEditingExisting = false,
  allowEquip = true,
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  onClose,
  onSave,
  onBuy, // optional: (itemPayload, qty) => boolean
}) => {
  const refData = useMemo(() => systemConfig?.referenceData || {}, [systemConfig?.referenceData]);
  const damageTypes = useMemo(() => refData.damageTypes || [], [refData]);
  const traitDefinitions = useMemo(() => refData.weaponTraits || {}, [refData]);
  const knownTraits = useMemo(() => Object.keys(traitDefinitions), [traitDefinitions]);
  const allowedKindsKey = Array.isArray(allowedKinds) ? allowedKinds.join('|') : '';
  const validKinds = useMemo(
    () => (allowedKindsKey ? allowedKindsKey.split('|') : ALL_KINDS),
    [allowedKindsKey],
  );
  const initialKind = defaultKind && validKinds.includes(defaultKind) ? defaultKind : validKinds[0];

  const [itemKind, setItemKind] = useState(initialKind);
  const [selectedBaseId, setSelectedBaseId] = useState('');
  const [form, setForm] = useState(() => buildEmptyForm(allowEquip));

  useEffect(() => {
    if (!isOpen) return;

    if (initialItem) {
      const cat = String(initialItem.category || defaultKind || validKinds[0]);
      const matchedKind =
        validKinds.find((k) => k.toLowerCase() === cat.toLowerCase()) || validKinds[0];

      setItemKind(matchedKind);
      setSelectedBaseId(!isEditingExisting && initialItem.id ? initialItem.id : '');
      setForm(buildFormFromItem(initialItem, matchedKind, knownTraits, allowEquip));
      return;
    }

    const nextKind = defaultKind && validKinds.includes(defaultKind) ? defaultKind : validKinds[0];
    setItemKind(nextKind);
    setSelectedBaseId('');
    setForm(buildEmptyForm(allowEquip));
  }, [isOpen, initialItem, isEditingExisting, defaultKind, validKinds, allowEquip, knownTraits]);

  // Base starting templates scoped strictly to the active itemKind
  const baseTemplates = useMemo(() => {
    if (itemKind === 'Weapon') {
      return [...(refData.weapons || [])].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (itemKind === 'Armor') {
      return [...(refData.armor || [])].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (itemKind === 'Gear') {
      return [...(refData.items || refData.gear || [])].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
    }
    return [];
  }, [refData, itemKind]);

  const presets = useMemo(() => refData.equipmentPresets?.[itemKind] || [], [refData, itemKind]);

  if (!isOpen) return null;

  const handleSelectBaseTemplate = (templateId) => {
    setSelectedBaseId(templateId);
    if (!templateId) {
      setForm(buildEmptyForm(allowEquip));
      return;
    }

    const tpl = baseTemplates.find((t) => t.id === templateId);
    if (!tpl) return;

    setForm(buildFormFromItem(tpl, itemKind, knownTraits, allowEquip));
  };

  const toggleTrait = (trait) => {
    setForm((prev) => ({
      ...prev,
      selectedTraits: prev.selectedTraits.includes(trait)
        ? prev.selectedTraits.filter((t) => t !== trait)
        : [...prev.selectedTraits, trait],
    }));
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      ...preset,
      selectedTraits: Array.isArray(preset.properties)
        ? preset.properties.filter((p) => knownTraits.includes(p))
        : prev.selectedTraits,
      extraTraits: Array.isArray(preset.properties)
        ? preset.properties.filter((p) => !knownTraits.includes(p)).join(', ')
        : prev.extraTraits,
    }));
  };

  const buildSubmitPayload = () => {
    const trimmedName = String(form.name || '').trim();
    if (!trimmedName) return null;

    const mergedProperties = [
      ...(Array.isArray(form.selectedTraits) ? form.selectedTraits : []),
      ...String(form.extraTraits || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ];

    const maxUses = Math.max(0, Math.floor(Number(form.maxUses) || 0));
    const magicBonus = Number(form.magicBonus) || 0;
    const isWeapon = itemKind === 'Weapon';
    const isArmor = itemKind === 'Armor';
    const isGear = itemKind === 'Gear';

    const basePayload = {
      name: trimmedName,
      category: isGear ? form.categoryLabel || 'Adventuring Gear' : itemKind,
      quantity: Math.max(1, parseInt(form.quantity, 10) || 1),
      slots: form.perSlot ? 1 : Number(form.slots) || 0,
      ...(form.perSlot ? { perSlot: Math.max(2, parseInt(form.perSlot, 10) || 2) } : {}),
      value: String(form.value || '').trim(),
      cost: String(form.value || '').trim(),
      equipped: allowEquip ? Boolean(form.equipped) : false,
      description: String(form.description || '').trim(),
      properties: mergedProperties,
      magicBonus,
      isMagical:
        Boolean(form.isMagical) ||
        magicBonus !== 0 ||
        Boolean(form.benefit) ||
        (form.effects || []).length > 0 ||
        itemKind === 'Magic Item',
      isCursed: Boolean(form.isCursed || form.curse),
      benefit: String(form.benefit || '').trim(),
      curse: String(form.curse || '').trim(),
      alignmentRestriction: String(form.alignmentRestriction || '').trim(),
      personality: form.personality || null,
      effects: Array.isArray(form.effects) ? form.effects : [],
      resistances: Array.isArray(form.resistances) ? form.resistances : [],
      immunities: Array.isArray(form.immunities) ? form.immunities : [],
      ...(maxUses > 0
        ? {
            uses: {
              current: maxUses,
              max: maxUses,
              label: String(form.usesLabel || '').trim(),
            },
          }
        : {}),
    };

    if (isWeapon) {
      return {
        ...basePayload,
        type: form.type || 'Melee',
        range: form.range || 'Close',
        hands: form.hands || '1H',
        damage: String(form.damage || '1d6').trim(),
        versatileDamage: String(form.versatileDamage || '').trim(),
        damageType: form.damageType || 'Physical',
        bonusDamage: String(form.bonusDamage || '').trim(),
        bonusDamageType: String(form.bonusDamageType || '').trim(),
      };
    }

    if (isArmor) {
      return {
        ...basePayload,
        baseAc:
          form.baseAc !== '' && form.baseAc !== null && form.baseAc !== undefined
            ? Number(form.baseAc)
            : null,
        addsDex: Boolean(form.addsDex),
        acBonus: Number(form.acBonus) || 0,
      };
    }

    return basePayload;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = buildSubmitPayload();
    if (!payload) return;
    onSave?.(payload, Math.max(1, parseInt(form.quantity, 10) || 1));
    onClose?.();
  };

  return (
    <div onClick={onClose} style={styles.overlay}>
      <div onClick={(e) => e.stopPropagation()} style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <h3 style={{ margin: 0 }}>
            {isEditingExisting
              ? `Edit ${itemKind}`
              : initialItem
                ? `Customize ${itemKind}`
                : `Create Custom ${itemKind}`}
          </h3>
          <button type='button' onClick={onClose} aria-label='Close' style={styles.closeBtn}>
            <FiX size={20} />
          </button>
        </div>

        {/* Show kind tabs only when multiple kinds are allowed (e.g., Gear tab) */}
        {validKinds.length > 1 && (
          <div style={styles.kindBar}>
            {validKinds.map((kind) => (
              <button
                key={kind}
                type='button'
                onClick={() => {
                  setItemKind(kind);
                  setSelectedBaseId('');
                  setForm(buildEmptyForm(allowEquip));
                }}
                style={styles.kindTab(itemKind === kind, colorTheme)}
              >
                {kind}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.body}>
          {/* Base Starting Template Selector */}
          {baseTemplates.length > 0 && (
            <div style={styles.sectionBox}>
              <label style={styles.label}>Start from Base {itemKind} Template (Optional)</label>
              <select
                value={selectedBaseId}
                onChange={(e) => handleSelectBaseTemplate(e.target.value)}
                style={styles.input}
              >
                <option value=''>— Fully Custom {itemKind} (Blank) —</option>
                {baseTemplates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                    {tpl.damage ? ` (${tpl.damage})` : ''}
                    {tpl.acText ? ` (${tpl.acText})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Core Identity & Magic Bonus */}
          <div style={styles.gridThree}>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={styles.label}>Item Name *</label>
              <input
                type='text'
                required
                placeholder={`Enter ${itemKind.toLowerCase()} name...`}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                style={styles.input}
              />
            </div>

            <div>
              <label style={styles.label}>Magic Bonus (-2 to +3)</label>
              <select
                value={form.magicBonus}
                onChange={(e) => setForm((p) => ({ ...p, magicBonus: Number(e.target.value) }))}
                style={styles.input}
              >
                <option value={-2}>-2 (Cursed)</option>
                <option value={-1}>-1 (Cursed)</option>
                <option value={0}>+0 (Base)</option>
                <option value={1}>+1 Magic</option>
                <option value={2}>+2 Magic</option>
                <option value={3}>+3 Magic</option>
              </select>
            </div>
          </div>

          {presets.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type='button'
                  onClick={() => applyPreset(preset)}
                  style={styles.secondaryBtn}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          {/* Weapon-Specific Section */}
          {itemKind === 'Weapon' && (
            <div style={styles.sectionBox}>
              <span style={styles.sectionTitle}>Weapon Combat Profile</span>
              <div style={styles.gridThree}>
                <div>
                  <label style={styles.label}>Attack Mode</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    style={styles.input}
                  >
                    <option value='Melee'>Melee</option>
                    <option value='Ranged'>Ranged</option>
                    <option value='Melee/Ranged'>Melee / Ranged</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Range</label>
                  <select
                    value={form.range}
                    onChange={(e) => setForm((p) => ({ ...p, range: e.target.value }))}
                    style={styles.input}
                  >
                    <option value='Close'>Close</option>
                    <option value='Near'>Near</option>
                    <option value='Far'>Far</option>
                    <option value='Close/Near'>Close / Near</option>
                    <option value='Close/Far'>Close / Far</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Grip / Hands</label>
                  <select
                    value={form.hands}
                    onChange={(e) => setForm((p) => ({ ...p, hands: e.target.value }))}
                    style={styles.input}
                  >
                    <option value='1H'>1-Handed (1H)</option>
                    <option value='2H'>2-Handed (2H)</option>
                    <option value='1H / 2H'>Versatile (1H / 2H)</option>
                  </select>
                </div>

                <div>
                  <label style={styles.label}>Base Damage Die</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d8'
                    value={form.damage}
                    onChange={(e) => setForm((p) => ({ ...p, damage: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Primary Damage Type</label>
                  <input
                    type='text'
                    list='custom-eq-damage-types'
                    value={form.damageType}
                    onChange={(e) => setForm((p) => ({ ...p, damageType: e.target.value }))}
                    style={styles.input}
                  />
                  <datalist id='custom-eq-damage-types'>
                    {damageTypes.map((dt) => (
                      <option key={dt} value={dt} />
                    ))}
                  </datalist>
                </div>
                {form.hands === '1H / 2H' && (
                  <div>
                    <label style={styles.label}>2H Versatile Die</label>
                    <input
                      type='text'
                      placeholder='e.g., 1d10'
                      value={form.versatileDamage}
                      onChange={(e) => setForm((p) => ({ ...p, versatileDamage: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                )}

                <div>
                  <label style={styles.label}>Extra Elemental / Bonus Die</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d4 or 1d6'
                    value={form.bonusDamage}
                    onChange={(e) => setForm((p) => ({ ...p, bonusDamage: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Bonus Damage Type</label>
                  <input
                    type='text'
                    list='custom-eq-damage-types'
                    placeholder='e.g., Fire, Cold'
                    value={form.bonusDamageType}
                    onChange={(e) => setForm((p) => ({ ...p, bonusDamageType: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Armor-Specific Section */}
          {itemKind === 'Armor' && (
            <div style={styles.sectionBox}>
              <span style={styles.sectionTitle}>Armor &amp; Shield Protection</span>
              <div style={styles.gridThree}>
                <div>
                  <label style={styles.label}>Base AC (Blank for Shield)</label>
                  <input
                    type='number'
                    value={form.baseAc}
                    onChange={(e) => setForm((p) => ({ ...p, baseAc: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Flat AC Bonus</label>
                  <input
                    type='number'
                    value={form.acBonus}
                    onChange={(e) => setForm((p) => ({ ...p, acBonus: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <label style={styles.checkLabel}>
                    <input
                      type='checkbox'
                      checked={form.addsDex}
                      onChange={(e) => setForm((p) => ({ ...p, addsDex: e.target.checked }))}
                    />
                    <span>Adds DEX Modifier</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* General Gear Quantity / Stacking Section */}
          {itemKind === 'Gear' && (
            <div style={styles.sectionBox}>
              <span style={styles.sectionTitle}>Adventuring Gear Details</span>
              <div style={styles.gridThree}>
                <div>
                  <label style={styles.label}>Category Tag</label>
                  <input
                    type='text'
                    value={form.categoryLabel}
                    onChange={(e) => setForm((p) => ({ ...p, categoryLabel: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Quantity</label>
                  <input
                    type='number'
                    min={1}
                    value={form.quantity}
                    onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Items Per Slot (Optional)</label>
                  <input
                    type='number'
                    min={2}
                    placeholder='e.g., 20'
                    value={form.perSlot}
                    onChange={(e) => setForm((p) => ({ ...p, perSlot: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Slots, Value & Extra Properties */}
          <div style={styles.gridThree}>
            <div>
              <label style={styles.label}>Gear Slots</label>
              <input
                type='number'
                min={0}
                step='0.5'
                value={form.slots}
                onChange={(e) => setForm((p) => ({ ...p, slots: e.target.value }))}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.label}>Value / Cost (Optional)</label>
              <input
                type='text'
                placeholder='e.g., 15 gp'
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.label}>Extra Properties</label>
              <input
                type='text'
                placeholder='Comma-separated...'
                value={form.extraTraits}
                onChange={(e) => setForm((p) => ({ ...p, extraTraits: e.target.value }))}
                style={styles.input}
              />
            </div>
          </div>

          {knownTraits.length > 0 && itemKind === 'Weapon' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {knownTraits.map((trait) => {
                const active = form.selectedTraits.includes(trait);
                return (
                  <button
                    key={trait}
                    type='button'
                    onClick={() => toggleTrait(trait)}
                    style={{
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
                      backgroundColor: active ? colorTheme : 'var(--bg-surface)',
                      color: active ? '#fff' : 'var(--text-primary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {trait}
                  </button>
                );
              })}
            </div>
          )}

          {/* Special X/Day Activated Ability */}
          <div style={styles.sectionBox}>
            <span style={styles.sectionTitle}>Special X/Day Activated Ability &amp; Charges</span>
            <div style={styles.gridThree}>
              <div>
                <label style={styles.label}>Uses / Charges Per Day</label>
                <input
                  type='number'
                  min={0}
                  max={20}
                  value={form.maxUses}
                  onChange={(e) => setForm((p) => ({ ...p, maxUses: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Charge Label (Optional)</label>
                <input
                  type='text'
                  placeholder='e.g., Ignite, Deflect, Charges'
                  value={form.usesLabel}
                  onChange={(e) => setForm((p) => ({ ...p, usesLabel: e.target.value }))}
                  style={styles.input}
                />
              </div>
              {(itemKind === 'Magic Item' || itemKind === 'Gear') && (
                <div>
                  <label style={styles.label}>Activation Roll Formula</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d20+INT_MOD'
                    value={form.abilityFormula}
                    onChange={(e) => setForm((p) => ({ ...p, abilityFormula: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              )}
            </div>
          </div>

          <MechanicalEffectBuilder
            systemConfig={systemConfig}
            effectsTitle='Equipped Mechanical Boosts / Nerfs (Synced to Ledgers)'
            effects={form.effects}
            resistances={form.resistances}
            immunities={form.immunities}
            onChangeEffects={(effects) => setForm((p) => ({ ...p, isMagical: true, effects }))}
            onChangeResistances={(resistances) =>
              setForm((p) => ({ ...p, isMagical: true, resistances }))
            }
            onChangeImmunities={(immunities) =>
              setForm((p) => ({ ...p, isMagical: true, immunities }))
            }
          />

          <div style={styles.sectionBox}>
            <span style={styles.sectionTitle}>
              Magic Qualities (Benefit, Curse, Restrictions &amp; Sentience)
            </span>
            <div style={styles.gridTwo}>
              <div>
                <label style={styles.label}>Supernatural Benefit</label>
                <input
                  type='text'
                  placeholder='e.g., Sheds light; double damage vs. undead'
                  value={form.benefit}
                  onChange={(e) => setForm((p) => ({ ...p, benefit: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Curse (If Cursed)</label>
                <input
                  type='text'
                  placeholder='e.g., Cannot be unequipped until curse is lifted'
                  value={form.curse}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      curse: e.target.value,
                      isCursed: Boolean(e.target.value.trim()),
                    }))
                  }
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Wielder Restriction</label>
                <input
                  type='text'
                  placeholder='e.g., Cannot be wielded by Lawful beings'
                  value={form.alignmentRestriction}
                  onChange={(e) => setForm((p) => ({ ...p, alignmentRestriction: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px' }}>
                <label style={styles.checkLabel}>
                  <input
                    type='checkbox'
                    checked={form.isSentient}
                    onChange={(e) => setForm((p) => ({ ...p, isSentient: e.target.checked }))}
                  />
                  <span>Sentient Item</span>
                </label>
                {allowEquip && (
                  <label style={styles.checkLabel}>
                    <input
                      type='checkbox'
                      checked={form.equipped}
                      onChange={(e) => setForm((p) => ({ ...p, equipped: e.target.checked }))}
                    />
                    <span>Equipped Now</span>
                  </label>
                )}
              </div>
            </div>

            {form.isSentient && (
              <div style={{ ...styles.gridTwo, marginTop: '4px' }}>
                <input
                  type='text'
                  placeholder='Alignment'
                  value={form.personalityAlignment}
                  onChange={(e) => setForm((p) => ({ ...p, personalityAlignment: e.target.value }))}
                  style={styles.input}
                />
                <input
                  type='text'
                  placeholder='Trait'
                  value={form.personalityTrait}
                  onChange={(e) => setForm((p) => ({ ...p, personalityTrait: e.target.value }))}
                  style={styles.input}
                />
                <input
                  type='text'
                  placeholder='Virtue'
                  value={form.personalityVirtue}
                  onChange={(e) => setForm((p) => ({ ...p, personalityVirtue: e.target.value }))}
                  style={styles.input}
                />
                <input
                  type='text'
                  placeholder='Flaw'
                  value={form.personalityFlaw}
                  onChange={(e) => setForm((p) => ({ ...p, personalityFlaw: e.target.value }))}
                  style={styles.input}
                />
              </div>
            )}
          </div>

          <div>
            <label style={styles.label}>Appearance &amp; Lore Description</label>
            <textarea
              rows={2}
              placeholder='Describe appearance, runes, and special rules...'
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              style={{ ...styles.input, resize: 'vertical' }}
            />
          </div>

          {/* Footer actions */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button type='button' onClick={onClose}>
              Cancel
            </button>

            {!isEditingExisting && onBuy && (
              <button
                type='button'
                onClick={() => {
                  const payload = buildSubmitPayload();
                  if (!payload) return;
                  const ok = onBuy(payload, Math.max(1, Number(form.quantity) || 1));
                  if (ok !== false) onClose();
                }}
                style={{
                  backgroundColor: colorTheme,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--spacing-xs) var(--spacing-md)',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Buy{form.value ? ` (${form.value})` : ''}
              </button>
            )}

            <button
              type='submit'
              style={{
                backgroundColor: isEditingExisting ? colorTheme : '#546e7a',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--spacing-xs) var(--spacing-md)',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {isEditingExisting ? 'Save Changes' : `Loot ${itemKind}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.68)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2500,
    padding: 'var(--spacing-md)',
  },
  card: {
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    width: '100%',
    maxWidth: '640px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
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
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    display: 'inline-flex',
  },
  kindBar: {
    display: 'flex',
    gap: '6px',
    padding: '8px var(--spacing-md)',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
  },
  kindTab: (active, colorTheme) => ({
    padding: '5px 12px',
    borderRadius: 'var(--radius-sm)',
    border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
    backgroundColor: active ? `${colorTheme}22` : 'var(--bg-surface)',
    color: active ? colorTheme : 'var(--text-primary)',
    fontSize: '0.8rem',
    fontWeight: active ? 700 : 500,
    cursor: 'pointer',
  }),
  body: {
    padding: 'var(--spacing-md)',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  gridTwo: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '10px',
  },
  gridThree: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
    gap: '10px',
  },
  sectionBox: {
    padding: '10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  sectionTitle: {
    fontSize: '0.74rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--text-secondary)',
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
    padding: '7px 9px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
  },
  checkLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.82rem',
    cursor: 'pointer',
  },
  primaryBtn: (colorTheme) => ({
    padding: '10px 16px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    backgroundColor: colorTheme,
    color: '#fff',
    fontWeight: 800,
    fontSize: '0.88rem',
    cursor: 'pointer',
  }),
  secondaryBtn: {
    padding: '6px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    color: 'var(--text-primary)',
    fontWeight: 700,
    fontSize: '0.78rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
};
