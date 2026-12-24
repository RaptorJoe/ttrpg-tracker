import React, { useEffect, useMemo, useState } from 'react';
import { FiStar, FiX } from 'react-icons/fi';
import { MechanicalEffectBuilder } from './MechanicalEffectBuilder';

const ALL_KINDS = ['Gear', 'Weapon', 'Armor', 'Magic Item'];
const MAGIC_BONUS_OPTIONS = [-2, -1, 0, 1, 2, 3];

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
  weaponAttackBonus: 0,
  weaponDamageBonus: 0,
  magicBonus: 0,
  isMagical: false,
  baseAc: '11',
  addsDex: true,
  acBonus: '0',
  slots: 1,
  equipped: allowEquip,
  selectedTraits: [],
  extraTraits: '',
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

const inferKindFromItem = (item, validKinds) => {
  if (!item) return validKinds[0];
  const cat = String(item.category || '').toLowerCase();
  if (cat === 'weapon' && validKinds.includes('Weapon')) return 'Weapon';
  if (cat === 'armor' && validKinds.includes('Armor')) return 'Armor';
  if (cat === 'magic item' && validKinds.includes('Magic Item')) return 'Magic Item';
  return validKinds.includes('Gear') ? 'Gear' : validKinds[0];
};

const hydrateFormFromItem = (item, kind, allowEquip, knownTraits) => {
  const base = buildEmptyForm(allowEquip);
  if (!item) return base;

  const rawProps = Array.isArray(item.properties) ? item.properties : [];
  const matchedTraits = rawProps.filter((p) => knownTraits.includes(p));
  const remainingProps = rawProps
    .filter((p) => !knownTraits.includes(p) && p.toLowerCase() !== 'magical')
    .join(', ');

  const rawDmg = String(item.rawDamage || item.damage || '1d6');
  const [oneH, twoH] = rawDmg.includes('/')
    ? rawDmg.split('/').map((s) => s.trim())
    : [rawDmg, item.rawVersatileDamage || item.versatileDamage || ''];
  const inferredHands =
    item.hands || (twoH ? '1H / 2H' : rawProps.some((p) => p.toLowerCase() === '2h') ? '2H' : '1H');

  const isMagicalProp =
    Boolean(item.isMagical || item.isMagicItem) ||
    (Number(item.magicBonus) || 0) !== 0 ||
    rawProps.some((p) => p.toLowerCase() === 'magical') ||
    kind === 'Magic Item';

  const personality =
    item.personality && typeof item.personality === 'object' ? item.personality : null;

  return {
    ...base,
    name: item.name || '',
    categoryLabel: item.category || 'Adventuring Gear',
    quantity: Math.max(1, Number(item.quantity) || 1),
    perSlot: item.perSlot ? String(item.perSlot) : '',
    value: item.value || item.cost || '',
    type: item.type || 'Melee',
    range: item.range || 'Close',
    hands: inferredHands,
    damage: oneH,
    versatileDamage: twoH,
    damageType: item.damageType || 'Physical',
    bonusDamage: item.bonusDamage || '',
    bonusDamageType: item.bonusDamageType || '',
    weaponAttackBonus: Number(item.weaponAttackBonus) || 0,
    weaponDamageBonus: Number(item.weaponDamageBonus) || 0,
    magicBonus: Number(item.magicBonus) || 0,
    isMagical: isMagicalProp,
    baseAc: item.baseAc !== null && item.baseAc !== undefined ? String(item.baseAc) : '',
    addsDex: Boolean(item.addsDex),
    acBonus: String(item.acBonus ?? 0),
    slots: item.slots !== undefined ? Number(item.slots) : 1,
    equipped: item.equipped !== undefined ? Boolean(item.equipped) : allowEquip,
    selectedTraits: matchedTraits,
    extraTraits: remainingProps,
    benefit: item.benefit || '',
    isCursed: Boolean(item.isCursed || item.curse),
    curse: item.curse || '',
    alignmentRestriction: item.alignmentRestriction || '',
    maxUses: Math.max(0, Number(item.uses?.max ?? item.maxUses) || 0),
    usesLabel: item.uses?.label || item.usesLabel || '',
    abilityFormula: item.attackFormula || '',
    isSentient: Boolean(
      personality?.trait || personality?.alignment || personality?.virtue || personality?.flaw,
    ),
    personalityAlignment: personality?.alignment || '',
    personalityTrait: personality?.trait || '',
    personalityVirtue: personality?.virtue || '',
    personalityFlaw: personality?.flaw || '',
    description: item.description || '',
    effects: Array.isArray(item.effects) ? item.effects : [],
    resistances: Array.isArray(item.resistances) ? item.resistances : [],
    immunities: Array.isArray(item.immunities) ? item.immunities : [],
  };
};

export const CustomEquipmentModal = ({
  isOpen,
  allowedKinds = ALL_KINDS,
  defaultKind = null,
  initialItem = null, // Pass existing item or catalog template to edit/customize
  allowEquip = true,
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  onClose,
  onSave,
}) => {
  const validKinds = useMemo(
    () => (Array.isArray(allowedKinds) && allowedKinds.length > 0 ? allowedKinds : ALL_KINDS),
    [allowedKinds],
  );

  const refData = useMemo(() => systemConfig?.referenceData || {}, [systemConfig?.referenceData]);

  const damageTypes = useMemo(() => refData.damageTypes || [], [refData]);
  const traitDefinitions = useMemo(() => refData.weaponTraits || {}, [refData]);
  const knownTraits = useMemo(() => Object.keys(traitDefinitions), [traitDefinitions]);

  const initialKind =
    defaultKind && validKinds.includes(defaultKind)
      ? defaultKind
      : inferKindFromItem(initialItem, validKinds);

  const [itemKind, setItemKind] = useState(initialKind);
  const [selectedBaseId, setSelectedBaseId] = useState('');
  const [form, setForm] = useState(() =>
    hydrateFormFromItem(initialItem, initialKind, allowEquip, knownTraits),
  );

  useEffect(() => {
    if (!isOpen) return;
    const nextKind =
      defaultKind && validKinds.includes(defaultKind)
        ? defaultKind
        : inferKindFromItem(initialItem, validKinds);
    setItemKind(nextKind);
    setSelectedBaseId('');
    setForm(hydrateFormFromItem(initialItem, nextKind, allowEquip, knownTraits));
  }, [isOpen, defaultKind, initialItem, validKinds, allowEquip, knownTraits]);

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

  const isEditing = Boolean(initialItem?.id);

  const handleSelectBaseTemplate = (templateId) => {
    setSelectedBaseId(templateId);
    if (!templateId) {
      setForm(buildEmptyForm(allowEquip));
      return;
    }

    const tpl = baseTemplates.find((t) => t.id === templateId);
    if (!tpl) return;
    setForm((prev) => ({
      ...hydrateFormFromItem(tpl, itemKind, allowEquip, knownTraits),
      isMagical: prev.isMagical,
      magicBonus: prev.magicBonus,
      weaponAttackBonus: prev.weaponAttackBonus,
      weaponDamageBonus: prev.weaponDamageBonus,
    }));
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const combinedProperties = [
      ...form.selectedTraits,
      ...form.extraTraits
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t && !form.selectedTraits.includes(t)),
    ];

    const magicBonusNum = Number(form.magicBonus) || 0;
    const isMagicFlag = Boolean(form.isMagical);

    if (isMagicFlag && !combinedProperties.some((p) => p.toLowerCase() === 'magical')) {
      combinedProperties.unshift('Magical');
    }

    const personalityObj = form.isSentient
      ? {
          alignment: form.personalityAlignment.trim(),
          trait: form.personalityTrait.trim(),
          virtue: form.personalityVirtue.trim(),
          flaw: form.personalityFlaw.trim(),
        }
      : null;

    const sharedFields = {
      ...(initialItem?.id ? { id: initialItem.id } : {}),
      magicBonus: magicBonusNum,
      isMagical: isMagicFlag,
      isCursed: Boolean(form.isCursed || form.curse.trim() || magicBonusNum < 0),
      benefit: form.benefit.trim(),
      curse: form.curse.trim(),
      alignmentRestriction: form.alignmentRestriction.trim(),
      personality: personalityObj,
      effects: form.effects,
      resistances: form.resistances,
      immunities: form.immunities,
      maxUses: Math.max(0, Number(form.maxUses) || 0),
      usesLabel: form.usesLabel.trim(),
      value: form.value.trim(),
      properties: combinedProperties,
      description: form.description.trim(),
      isCustom: true,
    };

    if (itemKind === 'Armor') {
      const parsedBaseAc = form.baseAc !== '' ? Number(form.baseAc) : null;
      const parsedAcBonus = Number(form.acBonus) || 0;

      onSave?.({
        ...sharedFields,
        name: form.name.trim(),
        category: 'Armor',
        equipped: Boolean(form.equipped),
        slots: Math.max(0, Number(form.slots) || 0),
        quantity: 1,
        baseAc: Number.isFinite(parsedBaseAc) ? parsedBaseAc : null,
        addsDex: Boolean(form.addsDex),
        acBonus: parsedAcBonus,
      });
    } else if (itemKind === 'Magic Item') {
      onSave?.({
        ...sharedFields,
        name: form.name.trim(),
        category: 'Magic Item',
        isMagical: true,
        type: 'Wondrous / Relic',
        equipped: Boolean(form.equipped),
        slots: Math.max(0, Number(form.slots) || 0),
        quantity: 1,
        attackFormula: form.abilityFormula.trim(),
      });
    } else if (itemKind === 'Gear') {
      const qty = Math.max(1, Number(form.quantity) || 1);
      onSave?.(
        {
          ...sharedFields,
          name: form.name.trim(),
          category: form.categoryLabel.trim() || 'Gear',
          equipped: Boolean(form.equipped),
          slots: form.perSlot ? 1 : Math.max(0, Number(form.slots) || 0),
          perSlot: form.perSlot ? Math.max(2, parseInt(form.perSlot, 10)) : undefined,
          quantity: qty,
          attackFormula: form.abilityFormula.trim(),
        },
        qty,
      );
    } else {
      const resolvedAttackFormula =
        form.attackStat === 'STR'
          ? '1d20+STR_MOD'
          : form.attackStat === 'DEX'
            ? '1d20+DEX_MOD'
            : form.attackStat === 'FINESSE'
              ? '1d20+MAX(STR_MOD,DEX_MOD)'
              : form.customAttackFormula.trim() || '1d20';

      const isVersatile = form.hands === '1H / 2H' && form.versatileDamage.trim();
      onSave?.({
        ...sharedFields,
        name: form.name.trim(),
        category: 'Weapon',
        type: form.type,
        equipped: Boolean(form.equipped),
        slots: Math.max(0, Number(form.slots) || 0),
        quantity: 1,
        attackFormula: resolvedAttackFormula,
        damage: form.damage.trim() || '1d6',
        versatileDamage: isVersatile ? form.versatileDamage.trim() : '',
        damageType: form.damageType.trim() || 'Physical',
        bonusDamage: form.bonusDamage.trim(),
        bonusDamageType: form.bonusDamage.trim() ? form.bonusDamageType.trim() : '',
        weaponAttackBonus: Number(form.weaponAttackBonus) || 0,
        weaponDamageBonus: Number(form.weaponDamageBonus) || 0,
        range: form.range,
        hands: form.hands,
      });
    }

    onClose?.();
  };

  const modalTitle = isEditing
    ? `Customize ${form.name || itemKind}`
    : validKinds.length === 1
      ? `Create Custom ${validKinds[0]}`
      : 'Create Custom Item';

  return (
    <div onClick={onClose} style={styles.overlay}>
      <div onClick={(e) => e.stopPropagation()} style={styles.card}>
        <div style={styles.header}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{modalTitle}</h3>
          <button type='button' onClick={onClose} aria-label='Close' style={styles.closeBtn}>
            <FiX size={20} />
          </button>
        </div>

        {/* Item Kind Tabs */}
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
          {/* Base Template Selector */}
          {baseTemplates.length > 0 && !isEditing && (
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

          {/* Item Name & Prominent Magic / Bonus Bar */}
          <div style={styles.sectionBox}>
            <div>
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

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingTop: '4px',
              }}
            >
              <label
                style={{
                  ...styles.checkLabel,
                  fontWeight: 700,
                  color: form.isMagical ? colorTheme : 'var(--text-primary)',
                }}
              >
                <input
                  type='checkbox'
                  checked={form.isMagical}
                  onChange={(e) => setForm((p) => ({ ...p, isMagical: e.target.checked }))}
                />
                <FiStar size={14} />
                <span>Magic Item</span>
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span
                  style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}
                >
                  Bonus:
                </span>
                <div style={{ display: 'inline-flex', gap: '4px' }}>
                  {MAGIC_BONUS_OPTIONS.map((val) => {
                    const active = Number(form.magicBonus) === val;
                    const isNeg = val < 0;
                    const label = val > 0 ? `+${val}` : `${val}`;
                    const activeColor = isNeg ? 'var(--color-debuff, #e53935)' : colorTheme;
                    return (
                      <button
                        key={val}
                        type='button'
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            magicBonus: val,
                            ...(val !== 0 ? { isMagical: true } : {}),
                            ...(val < 0 ? { isCursed: true } : {}),
                          }))
                        }
                        style={{
                          minWidth: '38px',
                          padding: '5px 8px',
                          borderRadius: 'var(--radius-sm)',
                          border: `1.5px solid ${active ? activeColor : 'var(--border-color)'}`,
                          backgroundColor: active ? activeColor : 'var(--bg-app)',
                          color: active ? '#fff' : 'var(--text-primary)',
                          fontWeight: 800,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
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

          {/* Weapon-Specific Section (including Weapon-Only Attack/Damage Buffs) */}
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
                  <label style={styles.label}>This Weapon Attack (+/-)</label>
                  <input
                    type='number'
                    value={form.weaponAttackBonus}
                    onChange={(e) => setForm((p) => ({ ...p, weaponAttackBonus: e.target.value }))}
                    style={styles.input}
                    title='Applies only to attack rolls made with this weapon'
                  />
                </div>
                <div>
                  <label style={styles.label}>This Weapon Damage (+/-)</label>
                  <input
                    type='number'
                    value={form.weaponDamageBonus}
                    onChange={(e) => setForm((p) => ({ ...p, weaponDamageBonus: e.target.value }))}
                    style={styles.input}
                    title='Applies only to damage rolls made with this weapon'
                  />
                </div>

                <div>
                  <label style={styles.label}>Extra Bonus Die</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d4'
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

          {/* General Gear Section */}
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

          {/* Slots, Value & Properties */}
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
              <label style={styles.label}>Value / Cost</label>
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

          {/* Global Character Effects (Attributes, Global Atk/Dmg, AC, Saves, Skills) */}
          <MechanicalEffectBuilder
            systemConfig={systemConfig}
            effectsTitle='Global Character Effects While Equipped (Attributes, AC, Global Atk/Dmg)'
            effects={form.effects}
            resistances={form.resistances}
            immunities={form.immunities}
            onChangeEffects={(effects) => setForm((p) => ({ ...p, effects }))}
            onChangeResistances={(resistances) => setForm((p) => ({ ...p, resistances }))}
            onChangeImmunities={(immunities) => setForm((p) => ({ ...p, immunities }))}
          />

          {/* Special X/Day Charges */}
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
                  placeholder='e.g., Ignite, Deflect'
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

          {/* Benefit, Curse, Restrictions & Sentience */}
          <div style={styles.sectionBox}>
            <span style={styles.sectionTitle}>
              Special Qualities (Benefit, Curse, Restrictions &amp; Sentience)
            </span>
            <div style={styles.gridTwo}>
              <div>
                <label style={styles.label}>Supernatural Benefit</label>
                <input
                  type='text'
                  placeholder='e.g., Double damage vs. undead'
                  value={form.benefit}
                  onChange={(e) => setForm((p) => ({ ...p, benefit: e.target.value }))}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Curse (If Cursed)</label>
                <input
                  type='text'
                  placeholder='e.g., Cannot be unequipped'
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
                  placeholder='e.g., Chaotic beings only'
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

          <button type='submit' style={styles.primaryBtn(colorTheme)}>
            {isEditing ? `Save Changes to ${form.name || itemKind}` : `Create ${itemKind}`}
          </button>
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
