import React, { useState, useMemo, useContext } from 'react';
import {
  FiPlus,
  FiTrash2,
  FiShield,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiMinus,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { normalizeConditionsList, aggregateDefenses } from '../utils/effectUtils';

const formatEffectBadge = (eff, severity = null, scaleBySeverity = false) => {
  if (eff.label && (!scaleBySeverity || !severity)) return eff.label;
  const mult = scaleBySeverity && Number(severity) > 0 ? Number(severity) : 1;
  const val = (Number(eff.value) || 0) * mult;
  const sign = val > 0 ? `+${val}` : `${val}`;
  const target = eff.targetId
    ? eff.targetId.toUpperCase()
    : eff.targetType === 'allSkills'
      ? 'All Skills'
      : eff.targetType === 'allSaves'
        ? 'All Saves'
        : eff.targetType;
  return `${target} ${sign}`;
};

const ConditionCard = ({ cond, condId, isCompactMode, onToggle, onAdjustSeverity, onRemove }) => {
  const [expanded, setExpanded] = useState(false);
  const isActive = cond.isActive ?? true;
  const isBuff = cond.type === 'buff';
  const accentColor = isBuff ? 'var(--color-buff, #27ae60)' : 'var(--color-debuff, #e53935)';

  return (
    <div
      style={{
        border: `1px solid ${isActive ? accentColor : 'var(--border-color)'}`,
        borderLeft: `4px solid ${isActive ? accentColor : 'var(--border-color)'}`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: isActive ? `${accentColor}12` : 'var(--bg-surface)',
        opacity: isActive ? 1 : 0.65,
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => cond.description && setExpanded((prev) => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isCompactMode
            ? 'var(--spacing-xs) var(--spacing-sm)'
            : 'var(--spacing-sm) var(--spacing-md)',
          gap: 'var(--spacing-sm)',
          cursor: cond.description ? 'pointer' : 'default',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Active Checkbox, Name, Severity & Mechanical Effect Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            flex: '1 1 200px',
            minWidth: 0,
            flexWrap: 'wrap',
          }}
        >
          {onToggle && (
            <input
              type='checkbox'
              checked={isActive}
              onChange={() => onToggle(condId)}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Toggle ${cond.name}`}
              style={{ width: '18px', height: '18px', cursor: 'pointer', flexShrink: 0 }}
            />
          )}

          <span
            style={{
              fontWeight: 'bold',
              fontSize: isCompactMode ? '0.95rem' : '1.05rem',
              color: isActive ? accentColor : 'var(--text-primary)',
            }}
          >
            {cond.name}
          </span>

          {/* Tiered Severity Stepper (e.g., Exhaustion 1..6) */}
          {cond.severity !== null && cond.severity !== undefined && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                padding: '1px 6px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                color: 'var(--text-primary)',
              }}
            >
              {onAdjustSeverity && (
                <button
                  type='button'
                  onClick={() => onAdjustSeverity(condId, -1)}
                  aria-label='Decrease severity'
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'inline-flex',
                  }}
                >
                  <FiMinus size={12} />
                </button>
              )}
              <span>Lvl {cond.severity}</span>
              {onAdjustSeverity && (
                <button
                  type='button'
                  onClick={() => onAdjustSeverity(condId, 1)}
                  aria-label='Increase severity'
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'inline-flex',
                  }}
                >
                  <FiPlus size={12} />
                </button>
              )}
            </div>
          )}

          {/* Mechanical Effect Badges */}
          {(cond.effects || []).map((eff, i) => (
            <span
              key={i}
              style={{
                fontSize: '0.75rem',
                fontWeight: 'bold',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: `${accentColor}22`,
                color: accentColor,
              }}
            >
              {formatEffectBadge(eff, cond.severity, cond.scaleBySeverity)}
            </span>
          ))}

          {(cond.resistances || []).map((res, i) => (
            <span
              key={`res_${i}`}
              style={{
                fontSize: '0.75rem',
                fontWeight: 'bold',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(33, 150, 243, 0.16)',
                color: 'var(--accent, #2196f3)',
              }}
            >
              Resist: {res}
            </span>
          ))}

          {(cond.immunities || []).map((imm, i) => (
            <span
              key={`imm_${i}`}
              style={{
                fontSize: '0.75rem',
                fontWeight: 'bold',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(39, 174, 96, 0.16)',
                color: 'var(--color-buff, #27ae60)',
              }}
            >
              Immune: {imm}
            </span>
          ))}
        </div>

        {/* Right: Expand Chevron & Remove */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}
          onClick={(e) => e.stopPropagation()}
        >
          {cond.description && (
            <button
              type='button'
              onClick={() => setExpanded((prev) => !prev)}
              aria-label='Toggle description'
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'inline-flex',
                padding: '4px',
              }}
            >
              {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
            </button>
          )}

          {onRemove && (
            <button
              type='button'
              className='interactive-item'
              onClick={() => onRemove(condId)}
              title='Remove Condition'
              aria-label={`Remove ${cond.name}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-debuff, #e53935)',
                backgroundColor: 'rgba(229, 57, 53, 0.12)',
                color: 'var(--color-debuff, #e53935)',
                cursor: 'pointer',
              }}
            >
              <FiTrash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {expanded && cond.description && (
        <div
          style={{
            padding: 'var(--spacing-sm) var(--spacing-md)',
            borderTop: '1px dashed var(--border-color)',
            fontSize: '0.9rem',
            lineHeight: 1.45,
            backgroundColor: 'var(--bg-panel)',
            color: 'var(--text-secondary)',
          }}
        >
          {cond.description}
        </div>
      )}
    </div>
  );
};

export const Conditions = ({
  data = [],
  characterData = {},
  systemConfig = {},
  colorTheme = null,
  onAddCondition,
  onToggleCondition,
  onAdjustConditionSeverity,
  onRemoveCondition,
  onAddDefense,
  onRemoveDefense,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [condModalMode, setCondModalMode] = useState('catalog');
  const [searchTerm, setSearchTerm] = useState('');

  // Custom condition form
  const [customCond, setCustomCond] = useState({
    name: '',
    type: 'debuff',
    targetType: 'derivedStat',
    targetId: 'ac',
    value: '',
    description: '',
  });

  // Grant Resistance / Immunity Modal state
  const [isDefenseModalOpen, setIsDefenseModalOpen] = useState(false);
  const [defenseCategory, setDefenseCategory] = useState('resistances'); // 'resistances' | 'immunities'
  const [defenseTypeInput, setDefenseTypeInput] = useState('');
  const [defenseSourceInput, setDefenseSourceInput] = useState('');

  const conditions = useMemo(() => normalizeConditionsList(data), [data]);
  const defenses = useMemo(
    () => aggregateDefenses({ ...characterData, conditions }),
    [characterData, conditions],
  );

  const catalogConditions = useMemo(
    () => systemConfig?.referenceData?.conditions || [],
    [systemConfig],
  );

  const damageTypes = useMemo(() => systemConfig?.referenceData?.damageTypes || [], [systemConfig]);

  const filteredCatalog = useMemo(() => {
    if (!searchTerm) return catalogConditions;
    const q = searchTerm.toLowerCase();
    return catalogConditions.filter(
      (c) => c.name?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q),
    );
  }, [catalogConditions, searchTerm]);

  const handleCreateCustomCondition = (e) => {
    e.preventDefault();
    if (!customCond.name.trim() || !onAddCondition) return;
    const numVal = Number(customCond.value);
    const effects =
      !isNaN(numVal) && numVal !== 0
        ? [
            {
              targetType: customCond.targetType,
              targetId:
                customCond.targetType === 'allSkills' || customCond.targetType === 'allSaves'
                  ? undefined
                  : customCond.targetId,
              value: numVal,
            },
          ]
        : [];

    onAddCondition({
      name: customCond.name.trim(),
      type: customCond.type,
      description: customCond.description,
      effects,
    });

    setCustomCond({
      name: '',
      type: 'debuff',
      targetType: 'derivedStat',
      targetId: 'ac',
      value: '',
      description: '',
    });
    setIsConditionModalOpen(false);
  };

  const handleGrantDefense = (e) => {
    e.preventDefault();
    if (!defenseTypeInput.trim() || !onAddDefense) return;
    onAddDefense(defenseCategory, {
      type: defenseTypeInput.trim(),
      source: defenseSourceInput.trim() || 'Granted',
    });
    setDefenseTypeInput('');
    setDefenseSourceInput('');
    setIsDefenseModalOpen(false);
  };

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',

      alignItems: 'flex-end',
    },
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 'var(--spacing-sm)',
      flexWrap: 'wrap',
    },
    btnGroup: {
      display: 'flex',
      gap: 'var(--spacing-sm)',
      marginLeft: 'auto',
      flexWrap: 'wrap',
    },
    secondaryBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      border: `1px solid ${colorTheme}`,
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    primaryBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: 'var(--color-debuff, #e53935)',
      color: '#fff',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    defenseBox: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-sm)',
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
    },
    defenseRow: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      flexWrap: 'wrap',
    },
    defensePill: (isImmunity) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '3px 8px',
      borderRadius: 'var(--radius-sm)',
      fontSize: '0.8rem',
      fontWeight: 'bold',
      backgroundColor: isImmunity ? 'rgba(39, 174, 96, 0.16)' : 'rgba(33, 150, 243, 0.16)',
      color: isImmunity ? 'var(--color-buff, #27ae60)' : 'var(--accent, #2196f3)',
      border: `1px solid ${isImmunity ? 'var(--color-buff, #27ae60)' : 'var(--accent, #2196f3)'}`,
    }),
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: 'var(--spacing-md)',
    },
    modalCard: {
      backgroundColor: 'var(--bg-panel)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      width: '100%',
      maxWidth: '540px',
      maxHeight: '85vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 'var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
    },
    modalBody: {
      padding: 'var(--spacing-md)',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-sm)',
    },
    input: {
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      fontSize: '0.95rem',
      width: '100%',
      boxSizing: 'border-box',
    },
  };

  const hasDefenses = defenses.resistances.length > 0 || defenses.immunities.length > 0;

  return (
    <div style={styles.container}>
      {/* Top Action Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.btnGroup}>
          {onAddDefense && (
            <button
              type='button'
              className='interactive-item'
              style={styles.secondaryBtn}
              onClick={() => setIsDefenseModalOpen(true)}
            >
              <FiShield size={15} />
              <span>+ Resistance / Immunity</span>
            </button>
          )}
          {onAddCondition && (
            <button
              type='button'
              className='interactive-item'
              style={styles.primaryBtn}
              onClick={() => {
                setCondModalMode(catalogConditions.length > 0 ? 'catalog' : 'custom');
                setSearchTerm('');
                setIsConditionModalOpen(true);
              }}
            >
              <FiPlus size={15} />
              <span>Add Condition</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Resistances & Immunities Strip */}
      {hasDefenses && (
        <div style={styles.defenseBox}>
          {defenses.immunities.length > 0 && (
            <div style={styles.defenseRow}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginRight: '4px',
                }}
              >
                Immunities:
              </span>
              {defenses.immunities.map((imm) => (
                <span key={imm.id} style={styles.defensePill(true)} title={`Source: ${imm.source}`}>
                  <span>{imm.type}</span>
                  {imm.source && imm.source !== 'Granted' && (
                    <span style={{ opacity: 0.75, fontWeight: 'normal' }}>({imm.source})</span>
                  )}
                  {!imm.fromCondition && onRemoveDefense && (
                    <button
                      type='button'
                      onClick={() => onRemoveDefense('immunities', imm.id)}
                      aria-label={`Remove ${imm.type} immunity`}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'inline-flex',
                      }}
                    >
                      <FiX size={13} />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}

          {defenses.resistances.length > 0 && (
            <div style={styles.defenseRow}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginRight: '4px',
                }}
              >
                Resistances:
              </span>
              {defenses.resistances.map((res) => (
                <span
                  key={res.id}
                  style={styles.defensePill(false)}
                  title={`Source: ${res.source}`}
                >
                  <span>{res.type}</span>
                  {res.source && res.source !== 'Granted' && (
                    <span style={{ opacity: 0.75, fontWeight: 'normal' }}>({res.source})</span>
                  )}
                  {!res.fromCondition && onRemoveDefense && (
                    <button
                      type='button'
                      onClick={() => onRemoveDefense('resistances', res.id)}
                      aria-label={`Remove ${res.type} resistance`}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'inline-flex',
                      }}
                    >
                      <FiX size={13} />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Added Conditions List */}
      {conditions.length === 0 ? (
        <div
          style={{
            color: 'var(--text-secondary)',
            padding: 'var(--spacing-sm)',
            fontStyle: 'italic',
          }}
        >
          No active conditions.
        </div>
      ) : (
        conditions.map((cond, index) => {
          const condId = cond.id ?? cond.name ?? index;
          return (
            <ConditionCard
              key={condId}
              cond={cond}
              condId={condId}
              isCompactMode={isCompactMode}
              onToggle={onToggleCondition}
              onAdjustSeverity={onAdjustConditionSeverity}
              onRemove={onRemoveCondition}
            />
          );
        })
      )}

      {/* === ADD CONDITION MODAL === */}
      {isConditionModalOpen && (
        <div style={styles.overlay} onClick={() => setIsConditionModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                {catalogConditions.length > 0 && (
                  <button
                    type='button'
                    onClick={() => setCondModalMode('catalog')}
                    style={{
                      padding: 'var(--spacing-xs) var(--spacing-sm)',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      backgroundColor:
                        condModalMode === 'catalog' ? colorTheme : 'var(--bg-surface)',
                      color: condModalMode === 'catalog' ? '#fff' : 'var(--text-primary)',
                    }}
                  >
                    System Conditions
                  </button>
                )}
                <button
                  type='button'
                  onClick={() => setCondModalMode('custom')}
                  style={{
                    padding: 'var(--spacing-xs) var(--spacing-sm)',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: condModalMode === 'custom' ? colorTheme : 'var(--bg-surface)',
                    color: condModalMode === 'custom' ? '#fff' : 'var(--text-primary)',
                  }}
                >
                  + Custom Condition
                </button>
              </div>
              <button
                type='button'
                onClick={() => setIsConditionModalOpen(false)}
                aria-label='Close'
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

            <div style={styles.modalBody}>
              {condModalMode === 'catalog' ? (
                <>
                  <input
                    type='text'
                    placeholder='Search conditions or effects...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={styles.input}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs)',
                      maxHeight: '320px',
                      overflowY: 'auto',
                    }}
                  >
                    {filteredCatalog.map((item, idx) => {
                      const isBuff = item.type === 'buff';
                      const badgeColor = isBuff
                        ? 'var(--color-buff, #27ae60)'
                        : 'var(--color-debuff, #e53935)';

                      return (
                        <div
                          key={item.id ?? item.name ?? idx}
                          style={{
                            padding: 'var(--spacing-sm) var(--spacing-md)',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-surface)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--spacing-xs)',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 'var(--spacing-sm)',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <strong style={{ color: badgeColor }}>{item.name}</strong>
                              {(item.effects || []).map((eff, i) => (
                                <span
                                  key={i}
                                  style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    padding: '1px 6px',
                                    borderRadius: 'var(--radius-sm)',
                                    backgroundColor: `${badgeColor}20`,
                                    color: badgeColor,
                                  }}
                                >
                                  {formatEffectBadge(eff)}
                                </span>
                              ))}
                            </div>

                            <button
                              type='button'
                              onClick={() => {
                                onAddCondition(item);
                                setIsConditionModalOpen(false);
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px var(--spacing-sm)',
                                borderRadius: 'var(--radius-sm)',
                                border: 'none',
                                backgroundColor: badgeColor,
                                color: '#fff',
                                fontWeight: 'bold',
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                                flexShrink: 0,
                              }}
                            >
                              <FiPlus size={14} />
                              Apply
                            </button>
                          </div>

                          {item.description && (
                            <div
                              style={{
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {item.description}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <form
                  onSubmit={handleCreateCustomCondition}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--spacing-sm)',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr',
                      gap: 'var(--spacing-sm)',
                    }}
                  >
                    <input
                      type='text'
                      required
                      placeholder='Condition Name (e.g., Blessed, Slowed)'
                      value={customCond.name}
                      onChange={(e) => setCustomCond((p) => ({ ...p, name: e.target.value }))}
                      style={styles.input}
                    />
                    <select
                      value={customCond.type}
                      onChange={(e) => setCustomCond((p) => ({ ...p, type: e.target.value }))}
                      style={styles.input}
                    >
                      <option value='debuff'>Debuff</option>
                      <option value='buff'>Buff</option>
                    </select>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr',
                      gap: 'var(--spacing-sm)',
                    }}
                  >
                    <select
                      value={customCond.targetType}
                      onChange={(e) =>
                        setCustomCond((p) => ({
                          ...p,
                          targetType: e.target.value,
                        }))
                      }
                      style={styles.input}
                    >
                      <option value='derivedStat'>Derived Stat</option>
                      <option value='attribute'>Attribute</option>
                      <option value='skill'>Specific Skill</option>
                      <option value='save'>Specific Save</option>
                      <option value='allSkills'>All Skills</option>
                      <option value='allSaves'>All Saves</option>
                    </select>

                    <input
                      type='text'
                      disabled={
                        customCond.targetType === 'allSkills' ||
                        customCond.targetType === 'allSaves'
                      }
                      placeholder='Target ID (e.g., ac, str)'
                      value={customCond.targetId}
                      onChange={(e) =>
                        setCustomCond((p) => ({
                          ...p,
                          targetId: e.target.value.toLowerCase(),
                        }))
                      }
                      style={styles.input}
                    />

                    <input
                      type='number'
                      placeholder='Modifier (e.g., -2, +4)'
                      value={customCond.value}
                      onChange={(e) => setCustomCond((p) => ({ ...p, value: e.target.value }))}
                      style={styles.input}
                    />
                  </div>

                  <textarea
                    rows='2'
                    placeholder='Condition rules / description...'
                    value={customCond.description}
                    onChange={(e) =>
                      setCustomCond((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />

                  <button type='submit' style={styles.primaryBtn}>
                    <FiAlertTriangle size={15} />
                    <span>Apply Custom Condition</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === GRANT RESISTANCE / IMMUNITY MODAL === */}
      {isDefenseModalOpen && (
        <div style={styles.overlay} onClick={() => setIsDefenseModalOpen(false)}>
          <div
            style={{ ...styles.modalCard, maxWidth: '440px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <h3
                style={{
                  margin: 0,
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-xs)',
                }}
              >
                <FiShield size={18} />
                Grant Resistance / Immunity
              </h3>
              <button
                type='button'
                onClick={() => setIsDefenseModalOpen(false)}
                aria-label='Close'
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

            <form onSubmit={handleGrantDefense} style={styles.modalBody}>
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                {['resistances', 'immunities'].map((cat) => (
                  <button
                    key={cat}
                    type='button'
                    onClick={() => setDefenseCategory(cat)}
                    style={{
                      flex: 1,
                      padding: 'var(--spacing-xs) var(--spacing-sm)',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${
                        defenseCategory === cat ? colorTheme : 'var(--border-color)'
                      }`,
                      backgroundColor: defenseCategory === cat ? colorTheme : 'var(--bg-surface)',
                      color: defenseCategory === cat ? '#fff' : 'var(--text-primary)',
                      fontWeight: 'bold',
                      textTransform: 'capitalize',
                      cursor: 'pointer',
                    }}
                  >
                    {cat === 'resistances' ? 'Resistance' : 'Immunity'}
                  </button>
                ))}
              </div>

              {damageTypes.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {damageTypes.map((dt) => (
                    <button
                      key={dt}
                      type='button'
                      onClick={() => setDefenseTypeInput(dt)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${
                          defenseTypeInput.toLowerCase() === dt.toLowerCase()
                            ? colorTheme
                            : 'var(--border-color)'
                        }`,
                        backgroundColor:
                          defenseTypeInput.toLowerCase() === dt.toLowerCase()
                            ? `${colorTheme}22`
                            : 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              )}

              <input
                type='text'
                required
                placeholder='Damage or Condition Type (e.g., Fire, Poisoned)'
                value={defenseTypeInput}
                onChange={(e) => setDefenseTypeInput(e.target.value)}
                style={styles.input}
              />

              <input
                type='text'
                placeholder='Source (optional, e.g., Tiefling, Ring of Warmth)'
                value={defenseSourceInput}
                onChange={(e) => setDefenseSourceInput(e.target.value)}
                style={styles.input}
              />

              <button
                type='submit'
                style={{
                  ...styles.primaryBtn,
                  backgroundColor: colorTheme || 'var(--accent)',
                  justifyContent: 'center',
                }}
              >
                <FiShield size={15} />
                <span>Grant {defenseCategory === 'resistances' ? 'Resistance' : 'Immunity'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
