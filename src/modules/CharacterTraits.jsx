import React, { useState, useMemo, useEffect, useContext } from 'react';
import { FiEdit2, FiCheck, FiX, FiType, FiList } from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { getSystemEngine } from '../engines';
import {
  applyDependentDescriptorRerolls,
  rollRandomDescriptorOption,
  getDescriptorFieldOptions,
} from '../utils/descriptorUtils';

const REFERENCE_KEY_MAP = {
  ancestry: ['ancestries', 'ancestry'],
  race: ['races', 'ancestries', 'race', 'ancestry'],
  class: ['classes', 'class'],
  playbook: ['playbooks', 'classes', 'playbook'],
  background: ['backgrounds', 'background'],
  alignment: ['alignments', 'alignment'],
  deity: ['deities', 'deity'],
  secret: ['secrets', 'secret'],
  trinket: ['trinkets', 'trinket'],
};

export const CharacterTraits = ({
  characterData = {},
  systemConfig = {},
  uiData = {},
  colorTheme = 'var(--theme-color)',
  onUpdateHeader,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const characterId = characterData?.characterId;
  const currentName =
    characterData?.identity?.characterName || uiData?.characterHeader?.characterName || '';
  const currentPortrait =
    characterData?.identity?.portraitUrl || uiData?.characterHeader?.portraitUrl || '';
  const rawDescriptors = characterData?.descriptors || {};

  const descriptorFields = useMemo(
    () => uiData?.allDescriptorFields || uiData?.characterHeader?.descriptorFields || [],
    [uiData?.allDescriptorFields, uiData?.characterHeader?.descriptorFields],
  );

  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPortrait, setDraftPortrait] = useState('');
  const [draftDescriptors, setDraftDescriptors] = useState({});
  const [customModeFields, setCustomModeFields] = useState({});

  useEffect(() => {
    setIsEditing(false);
    setDraftName('');
    setDraftPortrait('');
    setDraftDescriptors({});
    setCustomModeFields({});
  }, [characterId]);

  const activeDescriptorsForOptions = isEditing ? draftDescriptors : rawDescriptors;

  const fieldOptionsMap = useMemo(() => {
    const map = {};
    descriptorFields.forEach((field) => {
      map[field.id] = getDescriptorFieldOptions(field, systemConfig, activeDescriptorsForOptions);
    });
    return map;
  }, [descriptorFields, systemConfig, activeDescriptorsForOptions]);

  const handleDescriptorChange = (fieldId, value) => {
    setDraftDescriptors((prev) =>
      applyDependentDescriptorRerolls(prev, { ...prev, [fieldId]: value }, systemConfig),
    );
  };

  const handleRollField = (fieldOrId) => {
    const targetField =
      typeof fieldOrId === 'string'
        ? descriptorFields.find((f) => f.id === fieldOrId) || { id: fieldOrId }
        : fieldOrId;
    if (!targetField?.id) return;

    const rolled = rollRandomDescriptorOption(targetField, systemConfig, draftDescriptors);
    if (!rolled) return;

    setDraftDescriptors((prev) =>
      applyDependentDescriptorRerolls(prev, { ...prev, [targetField.id]: rolled }, systemConfig),
    );
    setCustomModeFields((prev) => ({ ...prev, [targetField.id]: false }));
  };

  const handleStartEdit = () => {
    setDraftName(currentName === 'Unnamed' ? '' : currentName);
    setDraftPortrait(currentPortrait || '');

    const initial = {};
    const initialCustom = {};

    descriptorFields.forEach((field) => {
      const rawVal = rawDescriptors?.[field.id];
      if (rawVal !== undefined && rawVal !== '') {
        initial[field.id] = rawVal;
      } else if (
        field.fullWidth &&
        field.inputType !== 'textarea' &&
        field.value &&
        field.value !== '—'
      ) {
        initial[field.id] = field.value;
      } else {
        initial[field.id] = '';
      }
    });

    descriptorFields.forEach((field) => {
      const options = getDescriptorFieldOptions(field, systemConfig, initial);
      if (options.length > 0 && initial[field.id] && !options.includes(String(initial[field.id]))) {
        initialCustom[field.id] = true;
      }
    });

    setDraftDescriptors(initial);
    setCustomModeFields(initialCustom);
    setIsEditing(true);
  };

  const handleRollRandomName = () => {
    const engine = getSystemEngine(systemConfig);
    const rolledName = engine.generateRandomName
      ? engine.generateRandomName(systemConfig, draftDescriptors)
      : 'New Adventurer';
    setDraftName(rolledName);
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    const engine = getSystemEngine(systemConfig);
    const finalName =
      draftName.trim() ||
      (engine.generateRandomName
        ? engine.generateRandomName(systemConfig, draftDescriptors)
        : 'Unnamed Character');

    if (onUpdateHeader) {
      onUpdateHeader({
        characterName: finalName,
        portraitUrl: draftPortrait.trim() || null,
        descriptors: {
          ...rawDescriptors,
          ...draftDescriptors,
        },
      });
    }
    setIsEditing(false);
  };

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
    },
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
    },
    sectionTitle: {
      margin: 0,
      fontSize: '0.9rem',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color: 'var(--text-secondary)',
    },
    actionGroup: {
      display: 'flex',
      gap: 'var(--spacing-sm)',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
      gap: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
    },
    card: (fullWidth) => ({
      backgroundColor: 'var(--bg-surface)',
      border: 'var(--border-thin) solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      padding: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-xs)',
      ...(fullWidth ? { gridColumn: '1 / -1' } : {}),
    }),
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
    },
    label: {
      fontSize: '0.75rem',
      textTransform: 'uppercase',
      fontWeight: 'bold',
      color: colorTheme,
      letterSpacing: '0.4px',
    },
    value: (isMultiline) => ({
      fontSize: isCompactMode ? '0.92rem' : '0.98rem',
      color: 'var(--text-primary)',
      whiteSpace: isMultiline ? 'pre-wrap' : 'normal',
      lineHeight: 1.45,
    }),
    input: {
      width: '100%',
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: 'var(--border-thin) solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.92rem',
      boxSizing: 'border-box',
      fontFamily: 'inherit',
    },
    nameRow: {
      display: 'flex',
      gap: 'var(--spacing-xs)',
    },
    rollBtn: {
      padding: '0 var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: 'var(--border-thin) solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      fontSize: '1rem',
    },
    iconBtn: {
      background: 'none',
      border: 'none',
      padding: '2px',
      color: 'var(--text-secondary)',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      fontSize: '0.82rem',
    },
    btn: (primary = false) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: primary ? 'none' : 'var(--border-thin) solid var(--border-color)',
      backgroundColor: primary ? colorTheme : 'var(--bg-surface)',
      color: primary ? '#fff' : 'var(--text-primary)',
      cursor: 'pointer',
      fontSize: '0.85rem',
      fontWeight: 'bold',
    }),
  };

  return (
    <form onSubmit={handleSave} style={styles.container}>
      <div style={styles.toolbar}>
        <h3 style={styles.sectionTitle}>Character Details & Personality</h3>
        {!isEditing ? (
          onUpdateHeader && (
            <button type='button' style={styles.btn(false)} onClick={handleStartEdit}>
              <FiEdit2 size={14} /> Edit Traits
            </button>
          )
        ) : (
          <div style={styles.actionGroup}>
            <button type='button' style={styles.btn(false)} onClick={() => setIsEditing(false)}>
              <FiX size={15} /> Cancel
            </button>
            <button type='submit' style={styles.btn(true)}>
              <FiCheck size={15} /> Save
            </button>
          </div>
        )}
      </div>

      {isEditing && (
        <div style={styles.grid}>
          <div style={styles.card(false)}>
            <label style={styles.label}>Character Name (Blank = Random)</label>
            <div style={styles.nameRow}>
              <input
                type='text'
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder='Leave blank to randomize...'
                style={{ ...styles.input, fontWeight: 'bold' }}
              />
              <button
                type='button'
                onClick={handleRollRandomName}
                title='Generate Random Name'
                style={styles.rollBtn}
              >
                🎲
              </button>
            </div>
          </div>

          <div style={styles.card(false)}>
            <label style={styles.label}>Portrait URL (Optional)</label>
            <input
              type='text'
              value={draftPortrait}
              onChange={(e) => setDraftPortrait(e.target.value)}
              placeholder='https://...'
              style={styles.input}
            />
          </div>
        </div>
      )}

      <div style={styles.grid}>
        {descriptorFields.map((field) => {
          const options = fieldOptionsMap[field.id] || [];
          const hasOptions = options.length > 0;
          const isCustom = !hasOptions || Boolean(customModeFields[field.id]);
          const isTextarea = field.inputType === 'textarea';
          const isNumber = field.inputType === 'number';
          const rawVal = rawDescriptors?.[field.id];
          const displayVal = rawVal !== undefined && rawVal !== '' ? rawVal : field.value || '—';

          return (
            <div key={field.id} style={styles.card(field.fullWidth || isTextarea)}>
              <div style={styles.cardHeader}>
                <span style={styles.label}>{field.label}</span>
                {isEditing && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {hasOptions && (
                      <button
                        type='button'
                        onClick={() => handleRollField(field.id)}
                        style={styles.iconBtn}
                        title={`Roll random ${field.label}`}
                      >
                        🎲
                      </button>
                    )}
                    {hasOptions && (
                      <button
                        type='button'
                        onClick={() =>
                          setCustomModeFields((prev) => ({ ...prev, [field.id]: !prev[field.id] }))
                        }
                        style={styles.iconBtn}
                        title={isCustom ? 'Choose from list' : 'Type custom value'}
                      >
                        {isCustom ? <FiList size={13} /> : <FiType size={13} />}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {!isEditing ? (
                <div style={styles.value(isTextarea)}>{displayVal}</div>
              ) : !isCustom ? (
                <select
                  value={draftDescriptors[field.id] ?? ''}
                  onChange={(e) => {
                    if (e.target.value === '__CUSTOM__') {
                      setCustomModeFields((prev) => ({ ...prev, [field.id]: true }));
                      handleDescriptorChange(field.id, '');
                    } else {
                      handleDescriptorChange(field.id, e.target.value);
                    }
                  }}
                  style={styles.input}
                >
                  <option value=''>— Select —</option>
                  {options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  <option value='__CUSTOM__'>Custom...</option>
                </select>
              ) : isTextarea ? (
                <textarea
                  rows={3}
                  value={draftDescriptors[field.id] ?? ''}
                  placeholder={field.placeholder || field.label}
                  onChange={(e) => handleDescriptorChange(field.id, e.target.value)}
                  style={{ ...styles.input, resize: 'vertical' }}
                />
              ) : (
                <input
                  type={isNumber ? 'number' : 'text'}
                  min={field?.min}
                  max={field?.max}
                  value={draftDescriptors[field.id] ?? ''}
                  placeholder={field.placeholder || field.label}
                  onChange={(e) =>
                    handleDescriptorChange(
                      field.id,
                      isNumber && e.target.value !== '' ? Number(e.target.value) : e.target.value,
                    )
                  }
                  style={styles.input}
                />
              )}
            </div>
          );
        })}
      </div>
    </form>
  );
};
