import React, { useState, useMemo, useContext } from 'react';
import {
  FiCrosshair,
  FiZap,
  FiPlus,
  FiTrash2,
  FiBookOpen,
  FiChevronDown,
  FiChevronUp,
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
  FiHelpCircle,
} from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';
import { evaluatePrerequisites, formatPrerequisiteSummary } from '../utils/prerequisiteUtils';

const SpellField = ({
  id,
  label,
  tooltip,
  required = false,
  activeTooltip,
  onToggleTooltip,
  colorTheme,
  children,
}) => {
  const isTipOpen = activeTooltip === id;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
        }}
      >
        <label
          htmlFor={`custom_spell_${id}`}
          style={{
            fontSize: '0.73rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: 'var(--text-secondary)',
          }}
        >
          {label}
          {required && (
            <span style={{ color: 'var(--color-debuff, #e53935)', marginLeft: '3px' }}>*</span>
          )}
        </label>

        {tooltip && (
          <button
            type='button'
            onClick={() => onToggleTooltip(isTipOpen ? null : id)}
            title={tooltip}
            aria-label={`Help for ${label}`}
            aria-expanded={isTipOpen}
            style={{
              background: isTipOpen ? `${colorTheme}22` : 'transparent',
              border: `1px solid ${isTipOpen ? colorTheme : 'transparent'}`,
              borderRadius: '999px',
              color: isTipOpen ? colorTheme : 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2px',
              lineHeight: 1,
            }}
          >
            <FiHelpCircle size={13} />
          </button>
        )}
      </div>

      {isTipOpen && tooltip && (
        <div
          style={{
            fontSize: '0.76rem',
            lineHeight: 1.4,
            padding: '6px 8px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-app)',
            border: `1px solid ${colorTheme}`,
            color: 'var(--text-primary)',
          }}
        >
          {tooltip}
        </div>
      )}

      {children}
    </div>
  );
};

const formatSpellLevel = (level) => {
  const num = Number(level) || 0;
  return num === 0 ? 'Cantrips / Tier 0' : `Tier ${num}`;
};

const SpellCard = ({
  spell,
  spellId,
  schoolLabel = 'School',
  isCompactMode,
  colorTheme,
  onTogglePrepared,
  onRemove,
  onTrigger,
}) => {
  const { openLedger } = useContext(ModalContext) || {};
  const [isExpanded, setIsExpanded] = useState(false);

  const isPrepared = spell.isPrepared ?? true;
  const isInnate = Boolean(spell.isForced);
  const castDisplay = spell.castDisplay || spell.rollFormula || 'Cast';

  const metaChips = [
    spell.school && { label: schoolLabel, value: spell.school },
    spell.dc && { label: 'Check', value: spell.dc },
    spell.range && { label: 'Range', value: spell.range },
    spell.castingTime && { label: 'Cast', value: spell.castingTime },
    spell.duration && { label: 'Duration', value: spell.duration },
    !spell.dc && !spell.duration && spell.costText && { label: 'Cost', value: spell.costText },
  ].filter(Boolean);

  const handleCastClick = (e) => {
    e.stopPropagation();
    if (!onTrigger) return;
    onTrigger({
      actionName: `${spell.name} (${formatSpellLevel(spell.level)})`,
      rollFormula: spell.rollFormula || '1d20',
    });
  };

  const handleCastInspect = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (openLedger && spell.castLedger?.length > 0) {
      openLedger({
        title: `${spell.name} — Spellcasting Check`,
        totalValue: castDisplay,
        ledger: spell.castLedger,
        colorTheme,
      });
    }
  };

  const handleEffectClick = (e) => {
    e.stopPropagation();
    if (!onTrigger || !spell.effectFormula) return;
    onTrigger({
      actionName: `${spell.name} — ${spell.effectLabel || 'Effect'}`,
      rollFormula: spell.effectFormula,
    });
  };

  return (
    <div
      style={{
        border: `1px solid ${isPrepared ? 'var(--border-color)' : 'var(--border-color)'}`,
        borderLeft: `4px solid ${isPrepared ? colorTheme : 'var(--border-color)'}`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: isPrepared ? `${colorTheme}10` : 'var(--bg-surface)',
        opacity: isPrepared ? 1 : 0.72,
        marginBottom: '8px',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => spell.description && setIsExpanded((prev) => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isCompactMode
            ? 'var(--spacing-xs) var(--spacing-sm)'
            : 'var(--spacing-sm) var(--spacing-md)',
          gap: 'var(--spacing-sm)',
          cursor: spell.description ? 'pointer' : 'default',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Ready Checkbox, Title, Badges & Structured Metadata Chips */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 'var(--spacing-sm)',
            flex: '1 1 240px',
            minWidth: 0,
          }}
        >
          {onTogglePrepared && (
            <input
              type='checkbox'
              checked={isPrepared}
              onChange={() => onTogglePrepared(spellId)}
              onClick={(e) => e.stopPropagation()}
              title={isPrepared ? 'Ready to Cast' : 'Expended / Unprepared'}
              aria-label={`Ready ${spell.name}`}
              style={{
                width: '18px',
                height: '18px',
                marginTop: '3px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
          )}

          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontSize: isCompactMode ? '0.98rem' : '1.1rem',
                  fontWeight: 'bold',
                  color: 'var(--text-primary)',
                }}
              >
                {spell.name}
              </span>

              {spell.hasAdvantage && (
                <span
                  title='Rolled with Advantage'
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--color-buff-bg, rgba(31, 139, 35, 0.16))',
                    border: '1px solid var(--color-buff, #1f8b23)',
                    color: 'var(--color-buff, #1f8b23)',
                    textTransform: 'uppercase',
                  }}
                >
                  ADV
                </span>
              )}

              {isInnate && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    backgroundColor: `${colorTheme}1A`,
                    border: `1px solid ${colorTheme}`,
                    color: colorTheme,
                    textTransform: 'uppercase',
                  }}
                >
                  Innate
                </span>
              )}

              {spell.description && (
                <span style={{ display: 'inline-flex', color: 'var(--text-secondary)' }}>
                  {isExpanded ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                </span>
              )}
            </div>

            {metaChips.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '6px',
                }}
              >
                {metaChips.map((chip) => (
                  <span
                    key={chip.label}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-app)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span>{chip.label}:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{chip.value}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Cast Check Button, Optional Effect Button & Delete (Non-Innate Only) */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type='button'
            className='interactive-item'
            onClick={handleCastClick}
            onContextMenu={handleCastInspect}
            title={
              spell.castLedger?.length > 0
                ? `Cast (${spell.rollFormula}) — Right-click for breakdown`
                : `Cast (${spell.rollFormula || '1d20'})`
            }
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '72px',
              padding: '5px 10px',
              borderRadius: 'var(--radius-sm)',
              border: `1.5px solid ${colorTheme}`,
              backgroundColor: 'var(--bg-panel)',
              color: colorTheme,
              fontWeight: 'bold',
              cursor: 'pointer',
              lineHeight: 1.15,
            }}
          >
            <span
              style={{
                fontSize: '0.65rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                opacity: 0.9,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              <FiCrosshair size={10} /> Cast
            </span>
            <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>{castDisplay}</span>
          </button>

          {spell.effectFormula && (
            <button
              type='button'
              className='interactive-item'
              onClick={handleEffectClick}
              title={`Roll ${spell.effectLabel || 'Effect'} (${spell.effectFormula})`}
              style={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '68px',
                padding: '5px 10px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: colorTheme || 'var(--accent)',

                fontWeight: 'bold',
                cursor: 'pointer',
                lineHeight: 1.15,
              }}
            >
              <span
                style={{
                  fontSize: '0.65rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  opacity: 0.85,
                }}
              >
                <FiZap size={10} /> {spell.effectLabel || 'Effect'}
              </span>

              <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>{spell.effectFormula}</span>
            </button>
          )}

          {!isInnate && onRemove && (
            <button
              type='button'
              className='interactive-item'
              onClick={() => onRemove(spellId)}
              title='Forget Spell'
              aria-label={`Remove ${spell.name}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '30px',
                height: '30px',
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

      {isExpanded && spell.description && (
        <div
          style={{
            padding: 'var(--spacing-sm) var(--spacing-md)',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-panel)',
            borderTop: '1px dashed var(--border-color)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {spell.description}
        </div>
      )}
    </div>
  );
};

export const Spells = ({
  data = [],
  characterData = {},
  systemConfig = {},
  colorTheme = null,
  onAddSpell,
  onToggleSpellPrepared,
  onRemoveSpell,
  onTrigger,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [preparedOnly, setPreparedOnly] = useState(false);
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [catalogClass, setCatalogClass] = useState('ALL');
  const [catalogSchool, setCatalogSchool] = useState('ALL');
  const [onlyQualified, setOnlyQualified] = useState(true);
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [customForm, setCustomForm] = useState({
    name: '',
    level: 1,
    school: '',
    castingTime: '1 Action',
    range: 'Near',
    duration: 'Instant',
    effectLabel: 'Damage',
    effectFormula: '',
    description: '',
  });

  const spells = Array.isArray(data)
    ? data
    : Object.entries(data || {}).map(([id, sp]) => ({ id, ...sp }));

  const catalogSpells = useMemo(() => systemConfig?.referenceData?.spells || [], [systemConfig]);
  const schoolLabel = systemConfig?.systemMetadata?.spellSchoolLabel || 'School';

  const ownedSchools = useMemo(() => {
    const set = new Set(spells.map((s) => s.school).filter(Boolean));
    return ['ALL', ...set];
  }, [spells]);

  const catalogSchools = useMemo(() => {
    const set = new Set(catalogSpells.map((s) => s.school).filter(Boolean));
    return ['ALL', ...set];
  }, [catalogSpells]);

  const catalogLevels = useMemo(() => {
    const set = new Set(catalogSpells.map((s) => Number(s.level) || 0));
    return ['ALL', ...[...set].sort((a, b) => a - b)];
  }, [catalogSpells]);

  // Group owned spells by level ascending
  const groupedSpells = useMemo(() => {
    const filtered = spells.filter((sp) => {
      if (preparedOnly && !(sp.isPrepared ?? true)) return false;
      if (schoolFilter !== 'ALL' && sp.school !== schoolFilter) return false;
      return true;
    });

    const groups = new Map();
    filtered.forEach((sp, idx) => {
      const lvl = Number(sp.level) || 0;
      if (!groups.has(lvl)) groups.set(lvl, []);
      groups.get(lvl).push({ ...sp, _fallbackIdx: idx });
    });

    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }, [spells, preparedOnly, schoolFilter]);

  const catalogClasses = useMemo(() => {
    const set = new Set();
    catalogSpells.forEach((s) => {
      const clsPrereq = s.prerequisites?.descriptors?.class;
      if (Array.isArray(clsPrereq)) {
        clsPrereq.forEach((c) => {
          if (c) set.add(String(c).trim());
        });
      } else if (clsPrereq) {
        set.add(String(clsPrereq).trim());
      }
    });
    return set.size > 0 ? ['ALL', ...[...set].sort((a, b) => a.localeCompare(b))] : [];
  }, [catalogSpells]);

  const filteredCatalog = useMemo(() => {
    return catalogSpells
      .map((item) => ({
        ...item,
        prereqStatus: evaluatePrerequisites(item.prerequisites, characterData, systemConfig),
      }))
      .filter((item) => {
        if (onlyQualified && !item.prereqStatus.met) return false;
        if (levelFilter !== 'ALL' && (Number(item.level) || 0) !== Number(levelFilter)) {
          return false;
        }
        if (catalogSchool !== 'ALL' && item.school !== catalogSchool) return false;
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          const matchName = item.name?.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) =>
        String(a.name || '').localeCompare(String(b.name || ''), undefined, {
          sensitivity: 'base',
        }),
      );
  }, [
    catalogSpells,
    characterData,
    systemConfig,
    onlyQualified,
    levelFilter,
    catalogSchool,
    searchTerm,
  ]);

  const preparedCount = useMemo(
    () => spells.filter((s) => (s.isPrepared ?? true) && (Number(s.level) || 0) > 0).length,
    [spells],
  );

  const openAddModal = () => {
    setModalMode(catalogSpells.length > 0 ? 'catalog' : 'custom');
    setSearchTerm('');
    setIsModalOpen(true);
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    if (!customForm.name.trim() || !onAddSpell) return;
    onAddSpell({
      ...customForm,
      name: customForm.name.trim(),
      level: Math.max(0, Number(customForm.level) || 0),
    });
    setCustomForm({
      name: '',
      level: 1,
      school: '',
      castingTime: '1 Action',
      range: 'Near',
      duration: 'Instant',
      effectLabel: 'Damage',
      effectFormula: '',
      description: '',
    });
    setActiveTooltip(null);
    setIsModalOpen(false);
  };

  const styles = {
    toolbar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 'var(--spacing-sm) var(--spacing-md)',
      borderBottom: '1px solid var(--border-color)',
      gap: 'var(--spacing-sm)',
      flexWrap: 'wrap',
    },
    pillBtn: (isSelected) => ({
      padding: '3px var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isSelected ? colorTheme : 'var(--border-color)'}`,
      backgroundColor: isSelected ? colorTheme : 'var(--bg-surface)',
      color: isSelected ? '#fff' : 'var(--text-secondary)',
      fontSize: '0.78rem',
      fontWeight: 'bold',
      cursor: 'pointer',
    }),
    addBtn: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      backgroundColor: colorTheme || 'var(--accent)',
      color: '#fff',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
      marginLeft: 'auto',
    },
    levelHeader: {
      padding: 'var(--spacing-xs) var(--spacing-md)',
      backgroundColor: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border-color)',
      fontSize: '0.8rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: colorTheme,
      letterSpacing: '0.04em',
    },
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
      maxWidth: '620px',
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Top Toolbar */}
      <div style={styles.toolbar}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-xs)',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.82rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
            Prepared: {preparedCount}
          </span>
          <button
            type='button'
            style={styles.pillBtn(preparedOnly)}
            onClick={() => setPreparedOnly((p) => !p)}
          >
            Prepared Only
          </button>
          {ownedSchools.length > 2 &&
            ownedSchools.map((sch) => (
              <button
                key={sch}
                type='button'
                style={styles.pillBtn(schoolFilter === sch)}
                onClick={() => setSchoolFilter(sch)}
              >
                {sch}
              </button>
            ))}
        </div>

        {onAddSpell && (
          <button
            type='button'
            className='interactive-item'
            style={styles.addBtn}
            onClick={openAddModal}
          >
            <FiPlus size={15} />
            <span>Learn Spell</span>
          </button>
        )}
      </div>

      {/* Grouped Spell Tiers */}
      {groupedSpells.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', padding: 'var(--spacing-md)' }}>
          No spells known or prepared.
        </div>
      ) : (
        groupedSpells.map(([level, tierSpells]) => (
          <div key={level}>
            <div style={styles.levelHeader}>{formatSpellLevel(level)}</div>
            {tierSpells.map((sp) => {
              const spellId = sp.id ?? sp.name ?? sp._fallbackIdx;
              return (
                <SpellCard
                  key={spellId}
                  spell={sp}
                  spellId={spellId}
                  schoolLabel={schoolLabel}
                  isCompactMode={isCompactMode}
                  colorTheme={colorTheme}
                  onTogglePrepared={onToggleSpellPrepared}
                  onRemove={onRemoveSpell}
                  onTrigger={onTrigger}
                />
              );
            })}
          </div>
        ))
      )}

      {/* Grimoire / Add Spell Modal */}
      {isModalOpen && (
        <div style={styles.overlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                {catalogSpells.length > 0 && (
                  <button
                    type='button'
                    style={styles.pillBtn(modalMode === 'catalog')}
                    onClick={() => setModalMode('catalog')}
                  >
                    <FiBookOpen size={13} style={{ marginRight: '4px' }} />
                    Grimoire
                  </button>
                )}
                <button
                  type='button'
                  style={styles.pillBtn(modalMode === 'custom')}
                  onClick={() => setModalMode('custom')}
                >
                  <FiPlus size={13} style={{ marginRight: '4px' }} />
                  Custom Spell
                </button>
              </div>
              <button
                type='button'
                onClick={() => setIsModalOpen(false)}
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
              {modalMode === 'catalog' ? (
                <>
                  <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                    <input
                      type='text'
                      placeholder='Search spells by name or effect...'
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ ...styles.input, flex: '1 1 200px' }}
                    />
                    <button
                      type='button'
                      onClick={() => {
                        setCatalogClass('ALL');
                        setOnlyQualified((q) => !q);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-xs)',
                        padding: 'var(--spacing-xs) var(--spacing-sm)',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${
                          onlyQualified && catalogClass === 'ALL'
                            ? 'var(--color-buff, #27ae60)'
                            : 'var(--border-color)'
                        }`,
                        backgroundColor:
                          onlyQualified && catalogClass === 'ALL'
                            ? 'rgba(39, 174, 96, 0.14)'
                            : 'var(--bg-surface)',
                        color:
                          onlyQualified && catalogClass === 'ALL'
                            ? 'var(--color-buff, #27ae60)'
                            : 'var(--text-primary)',
                        fontWeight: 'bold',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      <FiCheckCircle size={14} />
                      Qualified Only
                    </button>
                  </div>

                  {/* Level Filters */}
                  <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                    {catalogLevels.map((lvl) => (
                      <button
                        key={lvl}
                        type='button'
                        style={styles.pillBtn(levelFilter === lvl)}
                        onClick={() => setLevelFilter(lvl)}
                      >
                        {lvl === 'ALL' ? 'All Levels' : lvl === 0 ? 'Cantrip' : `Lvl ${lvl}`}
                      </button>
                    ))}
                  </div>

                  {/* Class Prerequisite Filters */}
                  {catalogClasses.length > 1 && (
                    <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                      {catalogClasses.map((cls) => (
                        <button
                          key={cls}
                          type='button'
                          style={styles.pillBtn(catalogClass === cls)}
                          onClick={() => setCatalogClass(cls)}
                        >
                          {cls === 'ALL' ? 'All Classes' : cls}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* School Filters (hidden when no schools are present in catalog) */}
                  {catalogSchools.length > 1 && (
                    <div style={{ display: 'flex', gap: 'var(--spacing-xs)', flexWrap: 'wrap' }}>
                      {catalogSchools.map((sch) => (
                        <button
                          key={sch}
                          type='button'
                          style={styles.pillBtn(catalogSchool === sch)}
                          onClick={() => setCatalogSchool(sch)}
                        >
                          {sch === 'ALL' ? `All ${schoolLabel}s` : sch}
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs)',
                      maxHeight: '320px',
                      overflowY: 'auto',
                    }}
                  >
                    {filteredCatalog.length === 0 ? (
                      <div
                        style={{
                          textAlign: 'center',
                          padding: 'var(--spacing-md)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        No matching spells found.
                      </div>
                    ) : (
                      filteredCatalog.map((item, idx) => {
                        const { met, reasons } = item.prereqStatus;
                        const prereqText = formatPrerequisiteSummary(item.prerequisites);
                        const tierNum = Number(item.level) || 0;
                        const metaParts = [
                          tierNum > 0 ? `DC ${10 + tierNum}` : null,
                          item.range ? `Range: ${item.range}` : null,
                          item.duration ? `Duration: ${item.duration}` : null,
                        ].filter(Boolean);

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
                              <div>
                                <strong style={{ color: 'var(--text-primary)' }}>
                                  {item.name}
                                </strong>
                                <span
                                  style={{
                                    marginLeft: 'var(--spacing-xs)',
                                    fontSize: '0.75rem',
                                    color: colorTheme,
                                    fontWeight: 'bold',
                                  }}
                                >
                                  ({formatSpellLevel(item.level)}
                                  {item.school ? ` • ${item.school}` : ''})
                                </span>
                                {metaParts.length > 0 && (
                                  <div
                                    style={{
                                      fontSize: '0.75rem',
                                      color: 'var(--text-secondary)',
                                      marginTop: '2px',
                                    }}
                                  >
                                    {metaParts.join(' • ')}
                                  </div>
                                )}
                              </div>

                              <button
                                type='button'
                                onClick={() => {
                                  onAddSpell(item);
                                  setIsModalOpen(false);
                                }}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '4px var(--spacing-sm)',
                                  borderRadius: 'var(--radius-sm)',
                                  border: 'none',
                                  backgroundColor: met ? colorTheme : 'var(--bg-panel)',
                                  color: met ? '#fff' : 'var(--text-secondary)',
                                  fontWeight: 'bold',
                                  fontSize: '0.8rem',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              >
                                <FiPlus size={14} />
                                {met ? 'Learn' : 'Override'}
                              </button>
                            </div>

                            {prereqText && (
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.78rem',
                                  color: met
                                    ? 'var(--color-buff, #27ae60)'
                                    : 'var(--color-warning, #f39c12)',
                                  fontWeight: 'bold',
                                }}
                              >
                                {met ? <FiCheckCircle size={13} /> : <FiAlertTriangle size={13} />}
                                <span>
                                  {met
                                    ? `Prereqs met (${prereqText})`
                                    : `Missing: ${reasons.join(', ')}`}
                                </span>
                              </div>
                            )}

                            {item.description && (
                              <div
                                style={{
                                  fontSize: '0.85rem',
                                  color: 'var(--text-secondary)',
                                  lineHeight: 1.4,
                                }}
                              >
                                {item.description}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              ) : (
                <form
                  onSubmit={handleCreateCustom}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  {/* Section 1: Identity & Tier */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <SpellField
                      id='name'
                      label='Spell Name'
                      required
                      tooltip='The name of your spell as it appears in your spellbook (e.g., Fireball, Eldritch Blast, or Shadow Hex).'
                      activeTooltip={activeTooltip}
                      onToggleTooltip={setActiveTooltip}
                      colorTheme={colorTheme}
                    >
                      <input
                        id='custom_spell_name'
                        type='text'
                        required
                        placeholder='e.g., Fireball, Shadow Hex'
                        value={customForm.name}
                        onChange={(e) => setCustomForm((p) => ({ ...p, name: e.target.value }))}
                        style={styles.input}
                      />
                    </SpellField>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: catalogSchools.length > 1 ? '1fr 1fr' : '1fr',
                        gap: '10px',
                      }}
                    >
                      <SpellField
                        id='level'
                        label='Spell Tier / Level'
                        tooltip='Enter 1–5 for tiered spells (automatically sets casting DC to 10 + Tier), or 0 for a cantrip / innate magic.'
                        activeTooltip={activeTooltip}
                        onToggleTooltip={setActiveTooltip}
                        colorTheme={colorTheme}
                      >
                        <input
                          id='custom_spell_level'
                          type='number'
                          min='0'
                          max='9'
                          value={customForm.level}
                          onChange={(e) => setCustomForm((p) => ({ ...p, level: e.target.value }))}
                          style={styles.input}
                        />
                      </SpellField>

                      {catalogSchools.length > 1 && (
                        <SpellField
                          id='school'
                          label={schoolLabel}
                          tooltip={`Optional ${schoolLabel.toLowerCase()} or tradition used to filter spells on your sheet.`}
                          activeTooltip={activeTooltip}
                          onToggleTooltip={setActiveTooltip}
                          colorTheme={colorTheme}
                        >
                          <input
                            id='custom_spell_school'
                            type='text'
                            placeholder={`e.g., Evocation, Arcane`}
                            value={customForm.school}
                            onChange={(e) =>
                              setCustomForm((p) => ({ ...p, school: e.target.value }))
                            }
                            style={styles.input}
                          />
                        </SpellField>
                      )}
                    </div>
                  </div>

                  {/* Section 2: Casting & Range */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                        gap: '10px',
                      }}
                    >
                      <SpellField
                        id='castingTime'
                        label='Casting Time'
                        tooltip='Action required to invoke the spell (e.g., 1 Action, 1 Action (Reaction), 1 Round).'
                        activeTooltip={activeTooltip}
                        onToggleTooltip={setActiveTooltip}
                        colorTheme={colorTheme}
                      >
                        <input
                          id='custom_spell_castingTime'
                          type='text'
                          placeholder='e.g., 1 Action'
                          value={customForm.castingTime}
                          onChange={(e) =>
                            setCustomForm((p) => ({ ...p, castingTime: e.target.value }))
                          }
                          style={styles.input}
                        />
                      </SpellField>

                      <SpellField
                        id='range'
                        label='Range'
                        tooltip='How far the spell reaches (e.g., Self, Close, Near, Far, or Unlimited).'
                        activeTooltip={activeTooltip}
                        onToggleTooltip={setActiveTooltip}
                        colorTheme={colorTheme}
                      >
                        <input
                          id='custom_spell_range'
                          type='text'
                          placeholder='e.g., Close, Near, Far'
                          value={customForm.range}
                          onChange={(e) => setCustomForm((p) => ({ ...p, range: e.target.value }))}
                          style={styles.input}
                        />
                      </SpellField>

                      <SpellField
                        id='duration'
                        label='Duration'
                        tooltip='How long the spell lasts once cast (e.g., Instant, Focus, 5 Rounds, 10 Rounds, 1 Day).'
                        activeTooltip={activeTooltip}
                        onToggleTooltip={setActiveTooltip}
                        colorTheme={colorTheme}
                      >
                        <input
                          id='custom_spell_duration'
                          type='text'
                          placeholder='e.g., Instant, Focus, 5 Rounds'
                          value={customForm.duration}
                          onChange={(e) =>
                            setCustomForm((p) => ({ ...p, duration: e.target.value }))
                          }
                          style={styles.input}
                        />
                      </SpellField>
                    </div>
                  </div>

                  {/* Section 3: Optional Effect Roll */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                    }}
                  >
                    <SpellField
                      id='effectLabel'
                      label='Effect Button Label'
                      tooltip='Label shown on the secondary roll button when Effect Dice is filled (e.g., Damage, Heal, or Duration).'
                      activeTooltip={activeTooltip}
                      onToggleTooltip={setActiveTooltip}
                      colorTheme={colorTheme}
                    >
                      <input
                        id='custom_spell_effectLabel'
                        type='text'
                        placeholder='e.g., Damage, Heal'
                        value={customForm.effectLabel}
                        onChange={(e) =>
                          setCustomForm((p) => ({ ...p, effectLabel: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </SpellField>

                    <SpellField
                      id='effectFormula'
                      label='Effect Dice (Optional)'
                      tooltip='Optional dice formula rolled when clicking the effect button (e.g., 3d6, 1d8+2, or 1d4). Leave blank for utility spells.'
                      activeTooltip={activeTooltip}
                      onToggleTooltip={setActiveTooltip}
                      colorTheme={colorTheme}
                    >
                      <input
                        id='custom_spell_effectFormula'
                        type='text'
                        placeholder='e.g., 3d6 or 1d8+2'
                        value={customForm.effectFormula}
                        onChange={(e) =>
                          setCustomForm((p) => ({ ...p, effectFormula: e.target.value }))
                        }
                        style={styles.input}
                      />
                    </SpellField>
                  </div>

                  {/* Section 4: Rules & Description */}
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                  >
                    <SpellField
                      id='description'
                      label='Rules & Description'
                      tooltip='Describe what the spell does, target limits, saving checks, and critical success or failure effects.'
                      activeTooltip={activeTooltip}
                      onToggleTooltip={setActiveTooltip}
                      colorTheme={colorTheme}
                    >
                      <textarea
                        id='custom_spell_description'
                        rows='3'
                        placeholder='Describe targets, checks, and spell effects...'
                        value={customForm.description}
                        onChange={(e) =>
                          setCustomForm((p) => ({ ...p, description: e.target.value }))
                        }
                        style={{ ...styles.input, resize: 'vertical', fontFamily: 'inherit' }}
                      />
                    </SpellField>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      type='button'
                      onClick={() => {
                        setActiveTooltip(null);
                        setIsModalOpen(false);
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-secondary)',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button type='submit' style={styles.addBtn}>
                      <FiPlus size={15} />
                      <span>Save Spell</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
