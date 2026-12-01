import React, { useState, useMemo } from 'react';
import { FiEdit2, FiCheck, FiX, FiType, FiList } from 'react-icons/fi';
import { getSystemEngine } from '../engines';

// Maps singular descriptor field IDs to plural/singular referenceData keys
const REFERENCE_KEY_MAP = {
  ancestry: ['ancestries', 'ancestry'],
  race: ['races', 'ancestries', 'race', 'ancestry'],
  class: ['classes', 'class'],
  playbook: ['playbooks', 'classes', 'playbook'],
  background: ['backgrounds', 'background'],
  alignment: ['alignments', 'alignment'],
  deity: ['deities', 'deity'],
};

const getFieldOptions = (field, systemConfig) => {
  if (Array.isArray(field.options)) {
    return field.options.map((opt) => (typeof opt === 'string' ? opt : opt.name));
  }

  const refData = systemConfig?.referenceData || {};
  const candidateKeys = REFERENCE_KEY_MAP[field.id] || [`${field.id}s`, field.id];

  for (const key of candidateKeys) {
    const entry = refData[key];
    const list = Array.isArray(entry) ? entry : entry?.items;
    if (Array.isArray(list) && list.length > 0) {
      return list.map((item) => (typeof item === 'string' ? item : item.name)).filter(Boolean);
    }
  }

  return [];
};

export const CharacterHeader = ({
  characterName,
  portraitUrl = null,
  descriptorFields = [],
  rawDescriptors = {},
  systemConfig = {},
  colorTheme = 'var(--accent)',
  onUpdateHeader,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPortrait, setDraftPortrait] = useState('');
  const [draftDescriptors, setDraftDescriptors] = useState({});
  const [customModeFields, setCustomModeFields] = useState({});

  const fieldOptionsMap = useMemo(() => {
    const map = {};
    descriptorFields.forEach((field) => {
      map[field.id] = getFieldOptions(field, systemConfig);
    });
    return map;
  }, [descriptorFields, systemConfig]);

  const handleStartEdit = () => {
    setDraftName(characterName === 'Unnamed' ? '' : characterName);
    setDraftPortrait(portraitUrl || '');

    const initialDescriptors = {};
    descriptorFields.forEach((field) => {
      const rawVal = rawDescriptors?.[field.id];
      if (rawVal !== undefined && rawVal !== '') {
        initialDescriptors[field.id] = rawVal;
      } else if (field.fullWidth && field.value && field.value !== '—') {
        initialDescriptors[field.id] = field.value;
      } else {
        initialDescriptors[field.id] = '';
      }
    });
    setDraftDescriptors(initialDescriptors);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveEdit = (e) => {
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
        descriptors: draftDescriptors,
      });
    }
    setIsEditing(false);
  };

  const handleDescriptorChange = (fieldId, value) => {
    if (value === '__CUSTOM__') {
      setCustomModeFields((prev) => ({ ...prev, [fieldId]: true }));
      setDraftDescriptors((prev) => ({ ...prev, [fieldId]: '' }));
      return;
    }
    setDraftDescriptors((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleRollRandomName = () => {
    const engine = getSystemEngine(systemConfig);
    const rolledName = engine.generateRandomName
      ? engine.generateRandomName(systemConfig, draftDescriptors)
      : 'New Adventurer';
    setDraftName(rolledName);
  };

  const styles = {
    headerContainer: {
      position: 'relative',
      display: 'flex',
      gap: 'var(--spacing-lg)',
      padding: 'var(--spacing-lg)',
      borderBottom: `4px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-surface)',
      alignItems: isEditing ? 'flex-start' : 'center',
      flexWrap: 'wrap',
    },
    portrait: {
      width: '104px',
      height: '104px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: `3px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-app)',
      flexShrink: 0,
    },
    infoStack: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',
      flex: 1,
      minWidth: '240px',
    },
    topActionRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--spacing-sm)',
    },
    charName: {
      fontSize: '2.1rem',
      fontWeight: 'bold',
      margin: 0,
      lineHeight: 1.1,
      color: 'var(--text-primary)',
    },
    iconActionBtn: (isPrimary = false) => ({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
      padding: isPrimary ? '6px 10px' : '6px',
      borderRadius: 'var(--radius-sm)',
      border: isPrimary ? 'none' : '1px solid transparent',
      backgroundColor: isPrimary ? colorTheme : 'transparent',
      color: isPrimary ? '#fff' : 'var(--text-secondary)',
      cursor: 'pointer',
      fontSize: '0.82rem',
      fontWeight: 'bold',
      opacity: isPrimary ? 1 : 0.75,
      transition: 'opacity 0.15s ease, background-color 0.15s ease',
    }),
    fieldsGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
    },
    editGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))',
      gap: 'var(--spacing-sm)',
      width: '100%',
    },
    fieldBox: {
      display: 'flex',
      flexDirection: 'column',
      gap: '3px',
    },
    fieldLabelRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '4px',
    },
    fieldLabel: {
      fontSize: '0.75rem',
      textTransform: 'uppercase',
      color: 'var(--text-primary)',
      fontWeight: 'bold',
      letterSpacing: '0.4px',
    },
    fieldValue: {
      fontSize: '1.05rem',
      fontWeight: 500,
      color: 'var(--text-primary)',
    },
    input: {
      width: '100%',
      padding: '6px 8px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.92rem',
      boxSizing: 'border-box',
    },
    modeToggleBtn: {
      background: 'none',
      border: 'none',
      padding: '0 2px',
      color: 'var(--text-secondary)',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      fontSize: '0.75rem',
    },
  };

  return (
    <div style={styles.headerContainer}>
      {portraitUrl && !isEditing && (
        <img src={portraitUrl} alt={`${characterName} portrait`} style={styles.portrait} />
      )}

      {!isEditing ? (
        <div style={styles.infoStack}>
          <div style={styles.topActionRow}>
            <h1 style={styles.charName}>{characterName || 'Unnamed Character'}</h1>

            <button
              type='button'
              className='interactive-item'
              onClick={handleStartEdit}
              title='Edit Character Identity & Descriptors'
              aria-label='Edit Character Identity & Descriptors'
              style={styles.iconActionBtn(false)}
            >
              <FiEdit2 size={16} />
            </button>
          </div>

          {descriptorFields.length > 0 && (
            <div style={styles.fieldsGrid}>
              {descriptorFields.map((field, index) => (
                <div key={field.id || index} style={styles.fieldBox}>
                  <span style={styles.fieldLabel}>{field.label}</span>
                  <span style={styles.fieldValue}>{field.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSaveEdit} style={styles.infoStack}>
          <div style={styles.topActionRow}>
            <span style={{ ...styles.fieldLabel, fontSize: '0.85rem' }}>Edit Character Header</span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type='button'
                className='interactive-item'
                onClick={handleCancelEdit}
                title='Cancel'
                style={styles.iconActionBtn(false)}
              >
                <FiX size={16} />
                <span>Cancel</span>
              </button>
              <button
                type='submit'
                className='interactive-item'
                title='Save Changes'
                style={styles.iconActionBtn(true)}
              >
                <FiCheck size={15} />
                <span>Save</span>
              </button>
            </div>
          </div>

          {/* Name & Portrait URL */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 'var(--spacing-sm)',
            }}
          >
            <div style={styles.fieldBox}>
              <label style={styles.fieldLabel}>Character Name (Blank = Random)</label>
              <div style={{ display: 'flex', gap: '6px' }}>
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
                  title='Generate Random First & Last Name'
                  style={{
                    padding: '0 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-app)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '1rem',
                  }}
                >
                  🎲
                </button>
              </div>
            </div>

            <div style={styles.fieldBox}>
              <label style={styles.fieldLabel}>Portrait URL (Optional)</label>
              <input
                type='text'
                value={draftPortrait}
                onChange={(e) => setDraftPortrait(e.target.value)}
                placeholder='https://...'
                style={styles.input}
              />
            </div>
          </div>

          {/* Dynamic Descriptor Inputs (Select from referenceData OR Custom Text) */}
          {descriptorFields.length > 0 && (
            <div style={styles.editGrid}>
              {descriptorFields.map((field) => {
                const options = fieldOptionsMap[field.id] || [];
                const hasOptions = options.length > 0;
                const isCustomInput = !hasOptions || Boolean(customModeFields[field.id]);
                const currentVal = draftDescriptors[field.id] ?? '';
                const isNumeric = field.inputType === 'number';

                return (
                  <div
                    key={field.id}
                    style={{
                      ...styles.fieldBox,
                      ...(field.fullWidth ? { gridColumn: '1 / -1' } : {}),
                    }}
                  >
                    <div style={styles.fieldLabelRow}>
                      <label style={styles.fieldLabel}>{field.label}</label>
                      {hasOptions && (
                        <button
                          type='button'
                          style={styles.modeToggleBtn}
                          onClick={() =>
                            setCustomModeFields((prev) => ({
                              ...prev,
                              [field.id]: !prev[field.id],
                            }))
                          }
                          title={
                            isCustomInput
                              ? `Choose ${field.label} from list`
                              : `Type custom ${field.label}`
                          }
                        >
                          {isCustomInput ? <FiList size={13} /> : <FiType size={13} />}
                        </button>
                      )}
                    </div>

                    {!isCustomInput ? (
                      <select
                        value={currentVal}
                        onChange={(e) => handleDescriptorChange(field.id, e.target.value)}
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
                    ) : (
                      <input
                        type={isNumeric ? 'number' : 'text'}
                        min={isNumeric && field.min !== undefined ? field.min : undefined}
                        value={currentVal}
                        placeholder={field.placeholder || field.label}
                        onChange={(e) =>
                          handleDescriptorChange(
                            field.id,
                            isNumeric && e.target.value !== ''
                              ? Number(e.target.value)
                              : e.target.value,
                          )
                        }
                        style={styles.input}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </form>
      )}
    </div>
  );
};
