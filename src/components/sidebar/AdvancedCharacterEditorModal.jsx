import React, { useState, useEffect, useMemo } from 'react';
import {
  FiX,
  FiAlertTriangle,
  FiSave,
  FiRotateCcw,
  FiPlus,
  FiTrash2,
  FiShield,
} from 'react-icons/fi';
import { getSystemEngine } from '../../engines';

const SECTIONS = [
  { id: 'identity', label: 'Identity & Descriptors' },
  { id: 'attributes', label: 'Attributes & Saves' },
  { id: 'resources', label: 'Resources & Pips' },
  { id: 'hpRolls', label: 'Level HP Rolls' },
  { id: 'wealth', label: 'Wealth & Vault' },
  { id: 'overrides', label: 'Overrides & Buffs' },
  { id: 'languages', label: 'Languages' },
];

const deepClone = (obj) => JSON.parse(JSON.stringify(obj ?? {}));

const toSafeInt = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n) : fallback;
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

  // New Buff / Override form inputs
  const [newOverrideKey, setNewOverrideKey] = useState('ac');
  const [newOverrideVal, setNewOverrideVal] = useState('');
  const [newBuff, setNewBuff] = useState({
    source: '',
    targetType: 'derivedStat',
    targetId: 'ac',
    value: 1,
  });
  const [newLangInput, setNewLangInput] = useState({ pool: 'common', name: '' });

  useEffect(() => {
    if (!isOpen || !characterData) return;
    const cloned = deepClone(characterData);
    setDraft(cloned);
    setBackupSnapshot(deepClone(characterData));
    setValidationErrors([]);
    setStatusNotice('');
  }, [isOpen, characterData]);

  const attributes = useMemo(() => systemConfig?.attributes || [], [systemConfig]);
  const descriptorFields = useMemo(() => systemConfig?.descriptorFields || [], [systemConfig]);
  const resourceDefs = useMemo(() => systemConfig?.resources || [], [systemConfig]);
  const pipDefs = useMemo(() => systemConfig?.pipTrackers || [], [systemConfig]);
  const currencies = useMemo(
    () => systemConfig?.wealth?.currencies || systemConfig?.inventory?.currencies || [],
    [systemConfig],
  );
  const derivedStatDefs = useMemo(() => systemConfig?.derivedStats || [], [systemConfig]);

  if (!isOpen || !draft) return null;

  const dangerRed = 'var(--color-debuff, #e53935)';
  const warningAmber = 'var(--color-warning, #f39c12)';
  const buffGreen = 'var(--color-buff, #1f8b23)';

  // --- MUTATION HELPERS ---
  const updateIdentity = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      ...(prev.characterName !== undefined && key === 'characterName'
        ? { characterName: value }
        : {}),
      identity: {
        ...(prev.identity || {}),
        [key]: value,
      },
    }));
  };

  const updateDescriptor = (fieldId, value) => {
    setDraft((prev) => ({
      ...prev,
      descriptors: {
        ...(prev.descriptors || {}),
        [fieldId]: value,
      },
    }));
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

  const updateCoin = (bucket, currencyId, rawVal) => {
    setDraft((prev) => ({
      ...prev,
      [bucket]: {
        ...(prev[bucket] || {}),
        [currencyId]: rawVal,
      },
    }));
  };

  const setOverrideEntry = (key, rawVal) => {
    setDraft((prev) => {
      const nextOverrides = { ...(prev.overrides || {}) };
      if (rawVal === '' || rawVal === null || rawVal === undefined) {
        delete nextOverrides[key];
      } else {
        nextOverrides[key] = rawVal;
      }
      return { ...prev, overrides: nextOverrides };
    });
  };

  const handleAddBuff = () => {
    const cleanSource = newBuff.source.trim() || 'Manual Modifier';
    const numericVal = Number(newBuff.value);
    if (!Number.isFinite(numericVal) || numericVal === 0) return;

    setDraft((prev) => ({
      ...prev,
      activeBuffs: [
        ...(Array.isArray(prev.activeBuffs) ? prev.activeBuffs : []),
        {
          id: `buff_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          source: cleanSource,
          targetType: newBuff.targetType,
          targetId: newBuff.targetId.trim(),
          value: numericVal,
        },
      ],
    }));
    setNewBuff((prev) => ({ ...prev, source: '', value: 1 }));
  };

  const handleRemoveBuff = (idx) => {
    setDraft((prev) => ({
      ...prev,
      activeBuffs: (prev.activeBuffs || []).filter((_, i) => i !== idx),
    }));
  };

  const handleAddLanguage = () => {
    const lang = newLangInput.name.trim();
    if (!lang) return;
    const pool = newLangInput.pool === 'rare' ? 'rare' : 'common';
    setDraft((prev) => {
      const existing = Array.isArray(prev.languages?.[pool]) ? prev.languages[pool] : [];
      if (existing.some((l) => l.toLowerCase() === lang.toLowerCase())) return prev;
      return {
        ...prev,
        languages: {
          ...(prev.languages || {}),
          [pool]: [...existing, lang],
        },
      };
    });
    setNewLangInput((prev) => ({ ...prev, name: '' }));
  };

  const handleRemoveLanguage = (pool, lang) => {
    setDraft((prev) => ({
      ...prev,
      languages: {
        ...(prev.languages || {}),
        [pool]: (prev.languages?.[pool] || []).filter((l) => l !== lang),
      },
    }));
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
      let next = { ...prev };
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

  // --- SANITIZE & VALIDATE BEFORE COMMITTING ---
  const handleSave = () => {
    const errors = [];
    const sanitized = deepClone(draft);

    // 1. Preserve immutable system/character identifiers
    sanitized.characterId = characterData.characterId;
    sanitized.systemId = characterData.systemId;

    // 2. Identity & Descriptors
    const cleanName = (sanitized.identity?.characterName || '').trim();
    if (!cleanName) {
      errors.push('Character Name cannot be blank.');
    } else {
      sanitized.identity = {
        ...(sanitized.identity || {}),
        characterName: cleanName,
      };
      if (sanitized.characterName !== undefined) {
        sanitized.characterName = cleanName;
      }
    }

    if (sanitized.descriptors) {
      if (sanitized.descriptors.level !== undefined && sanitized.descriptors.level !== '') {
        const lvl = Number(sanitized.descriptors.level);
        if (!Number.isFinite(lvl) || lvl < 0 || lvl > 99) {
          errors.push('Level must be a valid number between 0 and 99.');
        } else {
          sanitized.descriptors.level = Math.floor(lvl);
        }
      }
      if (sanitized.descriptors.xp !== undefined && sanitized.descriptors.xp !== '') {
        const xp = Number(sanitized.descriptors.xp);
        if (!Number.isFinite(xp) || xp < 0) {
          errors.push('XP must be 0 or higher.');
        } else {
          sanitized.descriptors.xp = Math.floor(xp);
        }
      }
    }

    // 3. Base Attributes (coerce to finite integers)
    const maxScore = Number(systemConfig?.systemMetadata?.maxAttributeScore) || 30;
    sanitized.baseStats = { ...(sanitized.baseStats || {}) };
    attributes.forEach((attr) => {
      const raw = sanitized.baseStats[attr.id];
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 1 || num > Math.max(30, maxScore)) {
        errors.push(`${attr.name} score must be between 1 and ${Math.max(30, maxScore)}.`);
      } else {
        sanitized.baseStats[attr.id] = Math.round(num);
      }
    });

    // 4. Resources & Pips
    sanitized.resources = { ...(sanitized.resources || {}) };
    Object.entries(sanitized.resources).forEach(([resId, resObj]) => {
      if (!resObj || typeof resObj !== 'object') return;
      const cleanCurrent = Math.max(0, toSafeInt(resObj.current, 0));
      const cleanMax =
        resObj.max !== null && resObj.max !== undefined && resObj.max !== ''
          ? Math.max(0, toSafeInt(resObj.max, 0))
          : null;
      const cleanTemp =
        resObj.temp !== null && resObj.temp !== undefined && resObj.temp !== ''
          ? Math.max(0, toSafeInt(resObj.temp, 0))
          : null;

      sanitized.resources[resId] = {
        ...resObj,
        current: cleanCurrent,
        max: cleanMax,
        ...(resObj.temp !== undefined ? { temp: cleanTemp } : {}),
      };
    });

    // 5. Wealth & Vault Wealth (non-negative integers)
    ['wealth', 'bankWealth'].forEach((bucket) => {
      if (!sanitized[bucket] || typeof sanitized[bucket] !== 'object') return;
      Object.keys(sanitized[bucket]).forEach((cid) => {
        sanitized[bucket][cid] = Math.max(0, toSafeInt(sanitized[bucket][cid], 0));
      });
    });

    // 6. Clean empty Overrides & coerce numeric overrides
    if (sanitized.overrides && typeof sanitized.overrides === 'object') {
      const cleanedOverrides = {};
      Object.entries(sanitized.overrides).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined) return;
        const asNum = Number(v);
        cleanedOverrides[k] = Number.isFinite(asNum) ? asNum : v;
      });
      sanitized.overrides = cleanedOverrides;
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    onSaveCharacter(sanitized);
    onClose();
  };

  // --- SHARED STYLES ---
  const labelStyle = {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--text-secondary)',
    marginBottom: '4px',
  };

  const inputStyle = {
    width: '100%',
    padding: '7px 10px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    boxSizing: 'border-box',
  };

  const cardBox = {
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  };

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

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3500,
        padding: 'var(--spacing-md)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: `1.5px solid ${colorTheme}`,
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--spacing-md)',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>🛠️ Advanced Character Editor</h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Editing: <strong>{draft.identity?.characterName || 'Unnamed Adventurer'}</strong> •{' '}
              {systemConfig?.systemMetadata?.name || draft.systemId}
            </div>
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label='Close Advanced Editor'
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Warning & Safeguard Banner */}
        <div
          style={{
            padding: '10px 16px',
            backgroundColor: 'rgba(243, 156, 18, 0.14)',
            borderBottom: `1px solid ${warningAmber}`,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flex: '1 1 320px' }}>
            <FiAlertTriangle
              size={18}
              style={{ color: warningAmber, flexShrink: 0, marginTop: '2px' }}
            />
            <div style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
              <strong style={{ color: warningAmber }}>Direct State Override Warning:</strong>{' '}
              Modifying raw values bypasses normal creation/leveling rules and can break derived
              calculations if invalid values are entered. Inputs are type-checked on save, and a
              pre-edit backup snapshot is held until you close this window.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type='button'
              onClick={handleResyncEngineDefaults}
              title='Re-sync forced ancestry/class traits and innate spells'
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 9px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-panel)',
                color: 'var(--text-primary)',
                fontSize: '0.76rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              <FiShield size={13} />
              <span>Re-sync Traits/Spells</span>
            </button>

            <button
              type='button'
              onClick={handleRestoreSnapshot}
              title='Revert all unsaved edits back to when you opened this editor'
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 9px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${warningAmber}`,
                backgroundColor: 'var(--bg-panel)',
                color: warningAmber,
                fontSize: '0.76rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              <FiRotateCcw size={13} />
              <span>Revert Snapshot</span>
            </button>
          </div>
        </div>

        {/* Section Navigation Pills */}
        <div
          style={{
            display: 'flex',
            gap: '6px',
            padding: '10px 16px',
            borderBottom: '1px solid var(--border-color)',
            overflowX: 'auto',
            flexShrink: 0,
          }}
        >
          {SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type='button'
                onClick={() => setActiveSection(sec.id)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '999px',
                  border: `1px solid ${active ? colorTheme : 'var(--border-color)'}`,
                  backgroundColor: active ? colorTheme : 'var(--bg-surface)',
                  color: active ? '#fff' : 'var(--text-secondary)',
                  fontSize: '0.78rem',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        {/* Validation Errors / Notice */}
        {validationErrors.length > 0 && (
          <div
            style={{
              margin: '12px 16px 0',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${dangerRed}`,
              backgroundColor: 'rgba(229, 57, 53, 0.14)',
              color: dangerRed,
              fontSize: '0.82rem',
            }}
          >
            <strong>Please fix before saving:</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: '18px' }}>
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {statusNotice && (
          <div
            style={{
              margin: '12px 16px 0',
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${buffGreen}`,
              backgroundColor: 'rgba(31, 139, 35, 0.14)',
              color: buffGreen,
              fontSize: '0.82rem',
              fontWeight: 'bold',
            }}
          >
            {statusNotice}
          </div>
        )}

        {/* Section Body */}
        <div
          style={{
            padding: 'var(--spacing-md)',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* 1. IDENTITY & DESCRIPTORS */}
          {activeSection === 'identity' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Character Name *</label>
                  <input
                    type='text'
                    value={draft.identity?.characterName ?? ''}
                    onChange={(e) => updateIdentity('characterName', e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Portrait URL</label>
                  <input
                    type='text'
                    placeholder='https://...'
                    value={draft.identity?.portraitUrl ?? ''}
                    onChange={(e) => updateIdentity('portraitUrl', e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: '10px',
                }}
              >
                {descriptorFields.map((field) => {
                  const isNumericField = field.id === 'level' || field.id === 'xp';
                  return (
                    <div key={field.id}>
                      <label style={labelStyle}>{field.label}</label>
                      <input
                        type={isNumericField ? 'number' : 'text'}
                        min={isNumericField ? '0' : undefined}
                        value={draft.descriptors?.[field.id] ?? ''}
                        onChange={(e) => updateDescriptor(field.id, e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* 2. ATTRIBUTES & SAVES */}
          {activeSection === 'attributes' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: '10px',
              }}
            >
              {attributes.map((attr) => {
                const score = draft.baseStats?.[attr.id] ?? 10;
                const isSaveProf = Boolean(draft.saves?.[attr.id]?.isProficient);
                return (
                  <div
                    key={attr.id}
                    style={{
                      ...cardBox,
                      borderLeft: `4px solid ${attr.color || colorTheme}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>
                        {attr.name} ({attr.abbreviation || attr.id.toUpperCase()})
                      </strong>
                    </div>

                    <div>
                      <label style={labelStyle}>Base Score</label>
                      <input
                        type='number'
                        min='1'
                        max='30'
                        value={score}
                        onChange={(e) => updateBaseStat(attr.id, e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type='checkbox'
                        checked={isSaveProf}
                        onChange={() => toggleSaveProf(attr.id)}
                      />
                      <span>Save Proficient</span>
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. RESOURCES & PIPS */}
          {activeSection === 'resources' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {resourceDefs.map((res) => {
                const state = draft.resources?.[res.id] || { current: 0, max: 10, temp: 0 };
                return (
                  <div key={res.id} style={cardBox}>
                    <strong style={{ fontSize: '0.92rem' }}>{res.label}</strong>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <label style={labelStyle}>Current</label>
                        <input
                          type='number'
                          min='0'
                          value={state.current ?? 0}
                          onChange={(e) =>
                            updateResourceField(res.id, 'current', e.target.value, res.max)
                          }
                          style={inputStyle}
                        />
                      </div>
                      {res.hasMax && (
                        <div>
                          <label style={labelStyle}>Max</label>
                          <input
                            type='number'
                            min='0'
                            value={state.max ?? 0}
                            onChange={(e) =>
                              updateResourceField(res.id, 'max', e.target.value, res.max)
                            }
                            style={inputStyle}
                          />
                        </div>
                      )}
                      {res.hasTemp && (
                        <div>
                          <label style={labelStyle}>Temporary</label>
                          <input
                            type='number'
                            min='0'
                            value={state.temp ?? 0}
                            onChange={(e) =>
                              updateResourceField(res.id, 'temp', e.target.value, res.max)
                            }
                            style={inputStyle}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {pipDefs.map((pip) => {
                const state = draft.resources?.[pip.id] || {
                  current: 0,
                  max: pip.maxPips ?? 4,
                };
                return (
                  <div key={pip.id} style={cardBox}>
                    <strong style={{ fontSize: '0.92rem' }}>{pip.name}</strong>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={labelStyle}>Current Pips</label>
                        <input
                          type='number'
                          min='0'
                          value={state.current ?? 0}
                          onChange={(e) =>
                            updateResourceField(pip.id, 'current', e.target.value, pip.maxPips)
                          }
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Max Pips</label>
                        <input
                          type='number'
                          min='1'
                          value={state.max ?? pip.maxPips ?? 4}
                          onChange={(e) =>
                            updateResourceField(pip.id, 'max', e.target.value, pip.maxPips)
                          }
                          style={inputStyle}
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
            <div style={cardBox}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Edit individual rolled Hit Die results for Levels 2+. Level 1 always uses your class
                maximum Hit Die + CON modifier.
              </div>

              {hpRollLevels.length === 0 ? (
                <div
                  style={{
                    fontStyle: 'italic',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                  }}
                >
                  No Level 2+ Hit Die rolls recorded yet (character is Level {currentLevel}).
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {hpRollLevels.map((lvlKey) => {
                    const entry = draft.hpRolls?.[lvlKey];
                    return (
                      <div
                        key={lvlKey}
                        style={{
                          padding: '8px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-color)',
                          backgroundColor: 'var(--bg-panel)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <strong style={{ fontSize: '0.82rem' }}>Level {lvlKey} Roll</strong>
                          {entry && (
                            <button
                              type='button'
                              onClick={() => removeHpRoll(lvlKey)}
                              title='Clear roll (marks level HP as pending)'
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: dangerRed,
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            >
                              <FiTrash2 size={13} />
                            </button>
                          )}
                        </div>
                        <input
                          type='number'
                          min='1'
                          max='20'
                          placeholder='Unrolled'
                          value={entry?.total ?? ''}
                          onChange={(e) => updateHpRoll(lvlKey, e.target.value)}
                          style={inputStyle}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 5. WEALTH & VAULT */}
          {activeSection === 'wealth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={cardBox}>
                <strong style={{ fontSize: '0.9rem' }}>Carried Purse</strong>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {currencies.map((curr) => (
                    <div key={curr.id}>
                      <label style={labelStyle}>
                        {curr.name} ({curr.symbol || curr.id})
                      </label>
                      <input
                        type='number'
                        min='0'
                        value={draft.wealth?.[curr.id] ?? 0}
                        onChange={(e) => updateCoin('wealth', curr.id, e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={cardBox}>
                <strong style={{ fontSize: '0.9rem' }}>
                  {systemConfig?.inventory?.vaultLabel || 'Vault'} Treasury
                </strong>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {currencies.map((curr) => (
                    <div key={curr.id}>
                      <label style={labelStyle}>
                        {curr.name} ({curr.symbol || curr.id})
                      </label>
                      <input
                        type='number'
                        min='0'
                        value={draft.bankWealth?.[curr.id] ?? 0}
                        onChange={(e) => updateCoin('bankWealth', curr.id, e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. OVERRIDES & ACTIVE BUFFS */}
          {activeSection === 'overrides' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Stat / Capacity Overrides */}
              <div style={cardBox}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <strong style={{ fontSize: '0.9rem' }}>Manual Stat & Capacity Overrides</strong>
                  {Object.keys(draft.overrides || {}).length > 0 && (
                    <button
                      type='button'
                      onClick={() => setDraft((p) => ({ ...p, overrides: {} }))}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: dangerRed,
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      Clear All Overrides
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Leave blank to let the rules engine compute automatically.
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {overrideKeys.map((key) => (
                    <div key={key}>
                      <label style={labelStyle}>{key}</label>
                      <input
                        type='number'
                        placeholder='Auto'
                        value={draft.overrides?.[key] ?? ''}
                        onChange={(e) => setOverrideEntry(key, e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    marginTop: '4px',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <input
                    type='text'
                    placeholder='Custom key (e.g., ac, speed)'
                    value={newOverrideKey}
                    onChange={(e) => setNewOverrideKey(e.target.value)}
                    style={{ ...inputStyle, flex: '1 1 150px' }}
                  />
                  <input
                    type='number'
                    placeholder='Value'
                    value={newOverrideVal}
                    onChange={(e) => setNewOverrideVal(e.target.value)}
                    style={{ ...inputStyle, width: '100px' }}
                  />
                  <button
                    type='button'
                    onClick={() => {
                      if (!newOverrideKey.trim() || newOverrideVal === '') return;
                      setOverrideEntry(newOverrideKey.trim(), newOverrideVal);
                      setNewOverrideVal('');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '7px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: colorTheme,
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    <FiPlus size={14} /> Set Override
                  </button>
                </div>
              </div>

              {/* Active Buffs / Modifiers */}
              <div style={cardBox}>
                <strong style={{ fontSize: '0.9rem' }}>
                  Active Flat Modifiers / Buffs ({(draft.activeBuffs || []).length})
                </strong>

                {(draft.activeBuffs || []).map((buff, idx) => (
                  <div
                    key={buff.id || idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-panel)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span>
                      <strong>{buff.source}</strong> • {buff.targetType}
                      {buff.targetId ? ` (${buff.targetId})` : ''}:{' '}
                      <strong style={{ color: Number(buff.value) >= 0 ? buffGreen : dangerRed }}>
                        {Number(buff.value) >= 0 ? `+${buff.value}` : buff.value}
                      </strong>
                    </span>
                    <button
                      type='button'
                      onClick={() => handleRemoveBuff(idx)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: dangerRed,
                        cursor: 'pointer',
                      }}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1.2fr 1.2fr 80px auto',
                    gap: '6px',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type='text'
                    placeholder='Source (e.g., Blessing)'
                    value={newBuff.source}
                    onChange={(e) => setNewBuff((p) => ({ ...p, source: e.target.value }))}
                    style={inputStyle}
                  />
                  <select
                    value={newBuff.targetType}
                    onChange={(e) => setNewBuff((p) => ({ ...p, targetType: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value='derivedStat'>Derived Stat</option>
                    <option value='attribute'>Attribute</option>
                    <option value='save'>Save</option>
                    <option value='skill'>Skill</option>
                  </select>
                  <input
                    type='text'
                    placeholder='Target ID (ac, str)'
                    value={newBuff.targetId}
                    onChange={(e) => setNewBuff((p) => ({ ...p, targetId: e.target.value }))}
                    style={inputStyle}
                  />
                  <input
                    type='number'
                    value={newBuff.value}
                    onChange={(e) => setNewBuff((p) => ({ ...p, value: e.target.value }))}
                    style={inputStyle}
                  />
                  <button
                    type='button'
                    onClick={handleAddBuff}
                    style={{
                      padding: '7px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      backgroundColor: colorTheme,
                      color: '#fff',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    <FiPlus size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 7. LANGUAGES */}
          {activeSection === 'languages' && (
            <div style={cardBox}>
              <strong style={{ fontSize: '0.9rem' }}>Learned Bonus Languages</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Automatic ancestry/class languages are added automatically by the engine; manage
                learned common/rare languages here.
              </div>

              {['common', 'rare'].map((pool) => {
                const list = Array.isArray(draft.languages?.[pool]) ? draft.languages[pool] : [];
                return (
                  <div key={pool}>
                    <label style={labelStyle}>{pool} Languages</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {list.length === 0 ? (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          None
                        </span>
                      ) : (
                        list.map((lang) => (
                          <span
                            key={lang}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '3px 9px',
                              borderRadius: '999px',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'var(--bg-panel)',
                              fontSize: '0.82rem',
                            }}
                          >
                            <span>{lang}</span>
                            <button
                              type='button'
                              onClick={() => handleRemoveLanguage(pool, lang)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: dangerRed,
                                cursor: 'pointer',
                                padding: 0,
                                display: 'inline-flex',
                              }}
                            >
                              <FiX size={13} />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <select
                  value={newLangInput.pool}
                  onChange={(e) => setNewLangInput((p) => ({ ...p, pool: e.target.value }))}
                  style={{ ...inputStyle, width: '120px' }}
                >
                  <option value='common'>Common</option>
                  <option value='rare'>Rare</option>
                </select>
                <input
                  type='text'
                  placeholder='Language name (e.g., Elvish, Diabolic)'
                  value={newLangInput.name}
                  onChange={(e) => setNewLangInput((p) => ({ ...p, name: e.target.value }))}
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button
                  type='button'
                  onClick={handleAddLanguage}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    backgroundColor: colorTheme,
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: 'var(--spacing-md)',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <button
            type='button'
            onClick={onClose}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-panel)',
              color: 'var(--text-primary)',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>

          <button
            type='button'
            onClick={handleSave}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            <FiSave size={15} />
            <span>Apply & Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
