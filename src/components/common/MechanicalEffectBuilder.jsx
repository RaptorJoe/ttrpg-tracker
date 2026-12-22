import React, { useMemo, useState } from 'react';

export const buildEffectTargetCatalog = (systemConfig = {}) => {
  const usesSaves =
    systemConfig?.systemMetadata?.usesSaves !== false &&
    (systemConfig?.attributes || []).length > 0;
  const usesSkills =
    systemConfig?.systemMetadata?.usesSkills !== false &&
    Array.isArray(systemConfig?.skills) &&
    systemConfig.skills.length > 0;

  const resourceMaxOptions = (systemConfig?.resources || [])
    .filter((r) => r.hasMax)
    .map((r) => ({
      id: r.id,
      label: `Max ${r.label}`,
    }));

  const derivedOptions = (systemConfig?.derivedStats || []).map((d) => ({
    id: d.id,
    label: d.name,
  }));

  if (systemConfig?.inventory?.trackEncumbrance !== false) {
    derivedOptions.push({
      id: 'maxEncumbrance',
      label:
        systemConfig?.inventory?.encumbranceMode === 'slots'
          ? 'Max Gear Slots'
          : 'Max Carry Capacity',
    });
  }

  const groups = {
    attribute: (systemConfig?.attributes || []).map((a) => ({
      id: a.id,
      label: `${a.name} (${a.abbreviation || a.id.toUpperCase()})`,
    })),
    resource: resourceMaxOptions,
    derivedStat: derivedOptions,
    combat: [
      { id: 'allAttack', label: 'All Attack Rolls' },
      { id: 'allDamage', label: 'All Damage Rolls' },
      { id: 'meleeAttack', label: 'Melee Attack Rolls' },
      { id: 'meleeDamage', label: 'Melee Damage Rolls' },
      { id: 'rangedAttack', label: 'Ranged Attack Rolls' },
      { id: 'rangedDamage', label: 'Ranged Damage Rolls' },
      { id: 'spellcast', label: 'Spellcasting Checks' },
    ],
    save: usesSaves
      ? [
          { id: 'allSaves', label: 'All Saving Throws' },
          ...(systemConfig?.attributes || []).map((a) => ({
            id: a.id,
            label: `${a.name} Save`,
          })),
        ]
      : [],
    skill: usesSkills
      ? [
          { id: 'allSkills', label: 'All Skills' },
          ...(systemConfig?.skills || []).map((s) => ({ id: s.id, label: s.name })),
        ]
      : [],
  };

  const labelMap = {};
  Object.entries(groups).forEach(([groupType, opts]) => {
    opts.forEach((opt) => {
      labelMap[`${groupType}:${opt.id}`] = opt.label;
    });
  });

  const primaryChoices = [];
  if (groups.attribute.length > 0) {
    primaryChoices.push({ value: 'group:attribute', label: 'Attribute' });
  }
  primaryChoices.push({ value: 'group:combat', label: 'Attack / Damage' });
  if (usesSaves) {
    primaryChoices.push({ value: 'group:save', label: 'Saving Throw' });
  }
  if (usesSkills) {
    primaryChoices.push({ value: 'group:skill', label: 'Skill' });
  }
  resourceMaxOptions.forEach((r) => {
    primaryChoices.push({ value: `resource:${r.id}`, label: r.label });
  });
  derivedOptions.forEach((d) => {
    primaryChoices.push({ value: `derived:${d.id}`, label: d.label });
  });

  return { groups, resourceMaxOptions, derivedOptions, labelMap, primaryChoices };
};

export const summarizeEffectChip = (eff, targetLabelMap = {}) => {
  const compositeKey = `${eff.targetType}:${eff.targetId}`;
  const label = targetLabelMap[compositeKey] || targetLabelMap[eff.targetId] || eff.targetId;
  const val = Number(eff.value) || 0;
  const parts = [];
  if (val !== 0) parts.push(`${val > 0 ? `+${val}` : val} ${label}`);
  if (eff.rollMode === 'advantage') parts.push(`ADV (${label})`);
  if (eff.rollMode === 'disadvantage') parts.push(`DIS (${label})`);
  return parts.join(' • ');
};

export const MechanicalEffectBuilder = ({
  systemConfig = {},
  effectsTitle = 'Mechanical Boosts / Nerfs (Synced to Ledgers)',
  effects = [],
  resistances = [],
  immunities = [],
  onChangeEffects,
  onChangeResistances,
  onChangeImmunities,
}) => {
  const { groups, resourceMaxOptions, derivedOptions, labelMap, primaryChoices } = useMemo(
    () => buildEffectTargetCatalog(systemConfig),
    [systemConfig],
  );

  const damageTypes = systemConfig?.referenceData?.damageTypes || [];
  const defaultAttrId = groups.attribute[0]?.id || 'allAttack';
  const defaultType = groups.attribute.length > 0 ? 'attribute' : 'combat';

  const [draftEffect, setDraftEffect] = useState({
    targetType: defaultType,
    targetId: defaultAttrId,
    value: 1,
    rollMode: '',
  });

  const primarySelectValue =
    draftEffect.targetType === 'resource' &&
    resourceMaxOptions.some((r) => r.id === draftEffect.targetId)
      ? `resource:${draftEffect.targetId}`
      : draftEffect.targetType === 'derivedStat' &&
          derivedOptions.some((d) => d.id === draftEffect.targetId)
        ? `derived:${draftEffect.targetId}`
        : `group:${draftEffect.targetType}`;
  const [defenseInput, setDefenseInput] = useState({ kind: 'resistances', label: '' });

  const isDirectDerived =
    draftEffect.targetType === 'derivedStat' &&
    derivedOptions.some((d) => d.id === draftEffect.targetId);

  const handleAddEffect = () => {
    const numVal = Number(draftEffect.value) || 0;
    if (numVal === 0 && !draftEffect.rollMode) return;
    onChangeEffects?.([...effects, { ...draftEffect, value: numVal }]);
    setDraftEffect((prev) => ({ ...prev, value: 1, rollMode: '' }));
  };

  const handleAddDefense = () => {
    const clean = defenseInput.label.trim();
    if (!clean) return;
    if (defenseInput.kind === 'resistances') {
      onChangeResistances?.(Array.from(new Set([...resistances, clean])));
    } else {
      onChangeImmunities?.(Array.from(new Set([...immunities, clean])));
    }
    setDefenseInput((prev) => ({ ...prev, label: '' }));
  };

  return (
    <>
      {/* Stat / Combat Modifiers */}
      <div style={styles.sectionBox}>
        <span style={styles.sectionTitle}>{effectsTitle}</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isDirectDerived
              ? '1.6fr 72px 1fr auto'
              : '1.1fr 1.3fr 72px 1fr auto',
            gap: '6px',
          }}
        >
          <select
            value={primarySelectValue}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw.startsWith('resource:')) {
                setDraftEffect({
                  targetType: 'resource',
                  targetId: raw.slice('resource:'.length),
                  value: 1,
                  rollMode: '',
                });
              } else if (raw.startsWith('derived:')) {
                setDraftEffect({
                  targetType: 'derivedStat',
                  targetId: raw.slice('derived:'.length),
                  value: 1,
                  rollMode: '',
                });
              } else {
                const nextType = raw.slice('group:'.length);
                setDraftEffect({
                  targetType: nextType,
                  targetId: groups[nextType]?.[0]?.id || '',
                  value: 1,
                  rollMode: '',
                });
              }
            }}
            style={styles.input}
          >
            {primaryChoices.map((ch) => (
              <option key={ch.value} value={ch.value}>
                {ch.label}
              </option>
            ))}
          </select>

          {!isDirectDerived && (
            <select
              value={draftEffect.targetId}
              onChange={(e) => setDraftEffect((p) => ({ ...p, targetId: e.target.value }))}
              style={styles.input}
            >
              {(groups[draftEffect.targetType] || []).map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <input
            type='number'
            value={draftEffect.value}
            onChange={(e) => setDraftEffect((p) => ({ ...p, value: e.target.value }))}
            style={styles.input}
            title='Numeric Bonus or Penalty (+/-)'
          />

          <select
            value={draftEffect.rollMode}
            onChange={(e) => setDraftEffect((p) => ({ ...p, rollMode: e.target.value }))}
            style={styles.input}
          >
            <option value=''>No Roll Mode</option>
            <option value='advantage'>Advantage</option>
            <option value='disadvantage'>Disadvantage</option>
          </select>

          <button type='button' onClick={handleAddEffect} style={styles.secondaryBtn}>
            + Add
          </button>
        </div>

        {effects.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {effects.map((eff, idx) => (
              <span key={idx} style={styles.chip}>
                <span>{summarizeEffectChip(eff, labelMap)}</span>
                <button
                  type='button'
                  onClick={() => onChangeEffects?.(effects.filter((_, i) => i !== idx))}
                  style={styles.chipRemove}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Resistances & Immunities */}
      <div style={styles.sectionBox}>
        <span style={styles.sectionTitle}>Resistances &amp; Immunities</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: '6px' }}>
          <select
            value={defenseInput.kind}
            onChange={(e) => setDefenseInput((p) => ({ ...p, kind: e.target.value }))}
            style={styles.input}
          >
            <option value='resistances'>Resistance</option>
            <option value='immunities'>Immunity</option>
          </select>
          <input
            type='text'
            list='effect-builder-damage-types'
            placeholder='e.g., Fire, Poison, Charm'
            value={defenseInput.label}
            onChange={(e) => setDefenseInput((p) => ({ ...p, label: e.target.value }))}
            style={styles.input}
          />
          <datalist id='effect-builder-damage-types'>
            {damageTypes.map((dt) => (
              <option key={dt} value={dt} />
            ))}
          </datalist>
          <button type='button' onClick={handleAddDefense} style={styles.secondaryBtn}>
            + Add
          </button>
        </div>

        {(resistances.length > 0 || immunities.length > 0) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {resistances.map((r) => (
              <span key={`res_${r}`} style={styles.chip}>
                <span>Resist: {r}</span>
                <button
                  type='button'
                  onClick={() => onChangeResistances?.(resistances.filter((x) => x !== r))}
                  style={styles.chipRemove}
                >
                  ✕
                </button>
              </span>
            ))}
            {immunities.map((im) => (
              <span key={`imm_${im}`} style={styles.chip}>
                <span>Immune: {im}</span>
                <button
                  type='button'
                  onClick={() => onChangeImmunities?.(immunities.filter((x) => x !== im))}
                  style={styles.chipRemove}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

const styles = {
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
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '3px 8px',
    borderRadius: '999px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-panel)',
    fontSize: '0.78rem',
    fontWeight: 600,
  },
  chipRemove: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-debuff, #e53935)',
    fontWeight: 800,
    cursor: 'pointer',
    padding: 0,
  },
};
