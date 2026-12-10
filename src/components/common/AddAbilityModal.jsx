import React, { useMemo, useState } from 'react';
import { FiAward, FiX } from 'react-icons/fi';
import { MechanicalEffectBuilder } from './MechanicalEffectBuilder';

const DEFAULT_CATEGORIES = ['Boon', 'Blessing', 'Curse', 'Feature', 'Trait'];

export const AddAbilityModal = ({
  isOpen,
  currentLevel = 1,
  systemConfig = {},
  colorTheme = 'var(--theme-color)',
  onClose,
  onAddAbility,
}) => {
  const [modalMode, setModalMode] = useState('custom'); // 'custom' | 'catalog'
  const [selectedCatalogId, setSelectedCatalogId] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: 'Boon',
    source: '',
    costText: '',
    maxUses: 0,
    rollFormula: '',
    description: '',
    trackInAdvancement: true,
    grantedAtLevel: currentLevel,
    logToJournal: true,
    effects: [],
    resistances: [],
    immunities: [],
  });

  // System-agnostic catalog discovery across referenceData.abilities and any sub-tables
  const catalogEntries = useMemo(() => {
    const ref = systemConfig?.referenceData || {};
    const list = [];
    (ref.abilities || []).forEach((a) => list.push({ ...a, group: a.category || 'Ability' }));

    Object.values(ref).forEach((val) => {
      if (!Array.isArray(val)) return;
      val.forEach((item) => {
        if (Array.isArray(item?.boonTable)) {
          item.boonTable.forEach((bn) =>
            list.push({
              ...bn,
              category: bn.category || 'Boon',
              source: item.name,
              group: `${item.name} Boon`,
            }),
          );
        }
      });
    });

    return list;
  }, [systemConfig]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setSelectedCatalogId('');
    setForm({
      name: '',
      category: 'Boon',
      source: '',
      costText: '',
      maxUses: 0,
      rollFormula: '',
      description: '',
      trackInAdvancement: true,
      grantedAtLevel: currentLevel,
      logToJournal: true,
      effects: [],
      resistances: [],
      immunities: [],
    });
    onClose?.();
  };

  const handleAddFromCatalog = () => {
    const template = catalogEntries.find((a) => a.id === selectedCatalogId);
    if (!template || !onAddAbility) return;
    onAddAbility({
      ...template,
      catalogId: template.id,
      isActive: true,
      isForced: false,
      trackInAdvancement: true,
      grantedAtLevel: currentLevel,
      logToJournal: true,
    });
    resetAndClose();
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !onAddAbility) return;
    onAddAbility({
      ...form,
      name: form.name.trim(),
      source: form.source.trim(),
      costText: form.costText.trim(),
      rollFormula: form.rollFormula.trim(),
      description: form.description.trim(),
      maxUses: Math.max(0, Number(form.maxUses) || 0),
      isActive: true,
      isForced: false,
    });
    resetAndClose();
  };

  return (
    <div onClick={resetAndClose} style={styles.overlay}>
      <div onClick={(e) => e.stopPropagation()} style={styles.card}>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiAward size={18} style={{ color: colorTheme }} />
            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Add Boon or Custom Ability</h3>
          </div>
          <button type='button' onClick={resetAndClose} aria-label='Close' style={styles.closeBtn}>
            <FiX size={20} />
          </button>
        </div>

        {catalogEntries.length > 0 && (
          <div style={styles.modeBar}>
            <button
              type='button'
              onClick={() => setModalMode('custom')}
              style={styles.modeTab(modalMode === 'custom', colorTheme)}
            >
              Create Custom Boon / Ability
            </button>
            <button
              type='button'
              onClick={() => setModalMode('catalog')}
              style={styles.modeTab(modalMode === 'catalog', colorTheme)}
            >
              From Catalog ({catalogEntries.length})
            </button>
          </div>
        )}

        <div style={styles.body}>
          {modalMode === 'catalog' && catalogEntries.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={styles.label}>Select Catalog Boon or Ability</label>
              <select
                value={selectedCatalogId}
                onChange={(e) => setSelectedCatalogId(e.target.value)}
                style={styles.input}
              >
                <option value=''>— Choose an entry —</option>
                {catalogEntries.map((item) => (
                  <option key={item.id} value={item.id}>
                    [{item.group}] {item.name}
                  </option>
                ))}
              </select>
              {selectedCatalogId && (
                <div style={styles.previewBox}>
                  {catalogEntries.find((c) => c.id === selectedCatalogId)?.description}
                </div>
              )}
              <button
                type='button'
                disabled={!selectedCatalogId}
                onClick={handleAddFromCatalog}
                style={{
                  ...styles.primaryBtn(colorTheme),
                  opacity: selectedCatalogId ? 1 : 0.5,
                }}
              >
                Add Selected Boon &amp; Track in Journey
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleAddCustom}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={styles.gridTwo}>
                <div>
                  <label style={styles.label}>Boon / Ability Name *</label>
                  <input
                    type='text'
                    required
                    placeholder='e.g., Blessing of the Silver Stag'
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    style={styles.input}
                  >
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Source / Patron / Granter</label>
                  <input
                    type='text'
                    placeholder='e.g., Shrine Blessing, Patron Gift'
                    value={form.source}
                    onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Uses Per Day (0 = Passive / Unlimited)</label>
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
                  <label style={styles.label}>Active Roll Formula (Optional)</label>
                  <input
                    type='text'
                    placeholder='e.g., 1d20+CHA_MOD or 2d6'
                    value={form.rollFormula}
                    onChange={(e) => setForm((p) => ({ ...p, rollFormula: e.target.value }))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Cost / Tag Badge (Optional)</label>
                  <input
                    type='text'
                    placeholder='e.g., Focus, Passive, 1/Day'
                    value={form.costText}
                    onChange={(e) => setForm((p) => ({ ...p, costText: e.target.value }))}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.sectionBox}>
                <span style={styles.sectionTitle}>Journey &amp; Advancement Tracking</span>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}
                >
                  <label style={styles.checkLabel}>
                    <input
                      type='checkbox'
                      checked={form.trackInAdvancement}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, trackInAdvancement: e.target.checked }))
                      }
                    />
                    <span>Track in Journey at Level</span>
                  </label>
                  {form.trackInAdvancement && (
                    <>
                      <input
                        type='number'
                        min={0}
                        max={99}
                        value={form.grantedAtLevel}
                        onChange={(e) => setForm((p) => ({ ...p, grantedAtLevel: e.target.value }))}
                        style={{ ...styles.input, width: '70px' }}
                        title='Level Granted'
                      />
                      <input
                        type='text'
                        placeholder='Date (Optional)'
                        value={form.grantedDate ?? new Date().toLocaleDateString()}
                        onChange={(e) => setForm((p) => ({ ...p, grantedDate: e.target.value }))}
                        style={{ ...styles.input, width: '120px' }}
                        title='Date Granted'
                      />
                    </>
                  )}
                </div>
              </div>

              <MechanicalEffectBuilder
                systemConfig={systemConfig}
                effects={form.effects}
                resistances={form.resistances}
                immunities={form.immunities}
                onChangeEffects={(effects) => setForm((p) => ({ ...p, effects }))}
                onChangeResistances={(resistances) => setForm((p) => ({ ...p, resistances }))}
                onChangeImmunities={(immunities) => setForm((p) => ({ ...p, immunities }))}
              />

              <div>
                <label style={styles.label}>Special Effect &amp; Rules Description</label>
                <textarea
                  rows={3}
                  placeholder='Describe narrative triggers, demands, or special rules...'
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  style={{ ...styles.input, resize: 'vertical' }}
                />
              </div>

              <button type='submit' style={styles.primaryBtn(colorTheme)}>
                Create Boon / Ability
              </button>
            </form>
          )}
        </div>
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
    maxWidth: '600px',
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
  modeBar: {
    display: 'flex',
    gap: '6px',
    padding: '8px var(--spacing-md)',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
  },
  modeTab: (active, colorTheme) => ({
    padding: '5px 10px',
    borderRadius: 'var(--radius-sm)',
    border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
    backgroundColor: active ? `${colorTheme}22` : 'var(--bg-surface)',
    color: active ? colorTheme : 'var(--text-primary)',
    fontSize: '0.78rem',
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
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
  previewBox: {
    padding: '8px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px dashed var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    fontSize: '0.82rem',
    color: 'var(--text-secondary)',
  },
};
