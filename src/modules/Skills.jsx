import React, { useState, useMemo, useContext } from 'react';
import { FiList, FiLayers } from 'react-icons/fi';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';

/**
 * Formats a numeric or string skill bonus with an explicit sign for non-negative numbers.
 *
 * @param {number|string|null} bonus - Raw or preformatted skill modifier.
 * @returns {string} Formatted bonus string (e.g., "+5", "-1", "45%").
 */
const formatSkillBonus = (bonus) => {
  if (bonus === null || bonus === undefined) return '';
  if (typeof bonus === 'number') {
    return bonus >= 0 ? `+${bonus}` : `${bonus}`;
  }
  return String(bonus);
};

/**
 * Renders a single skill tile inside SkillGrid.
 * Uses circular PipTracker-style proficiency nodes and uppercase skill labels.
 */
const SkillTile = ({
  skillId,
  skillName,
  linkedAttribute = null,
  totalBonus = null,
  proficiencyStatus = null,
  maxProficiencyPips = 1,
  augmentValue = null,
  augmentType = null,
  isOverridden = false,
  isCompactMode = false,
  colorTheme = null,
  ledger = [],
  onToggleProficiency,
  onRoll,
}) => {
  const { openLedger } = useContext(ModalContext) || {};

  const filledPips = useMemo(() => {
    if (typeof proficiencyStatus === 'number') {
      return Math.max(0, proficiencyStatus);
    }
    if (typeof proficiencyStatus === 'string') {
      const lower = proficiencyStatus.toLowerCase();
      if (lower === 'master' || lower === 'legendary') return Math.max(2, maxProficiencyPips);
      if (lower === 'expert') return 2;
      if (lower && lower !== 'untrained' && lower !== 'none') return 1;
      return 0;
    }
    return proficiencyStatus ? 1 : 0;
  }, [proficiencyStatus, maxProficiencyPips]);

  const pipCount = Math.max(1, Number(maxProficiencyPips) || 1, filledPips);
  const isProficient = filledPips > 0;

  const isBuff = augmentType === 'buff';
  const isDebuff = augmentType === 'debuff';
  const activeColor = isBuff
    ? 'var(--color-buff, #27ae60)'
    : isDebuff
      ? 'var(--color-debuff, #e53935)'
      : colorTheme;
  const augmentIcon = isBuff ? '▲' : isDebuff ? '▼' : '';

  const handleTileClick = () => {
    if (onRoll) {
      onRoll({ skillId, skillName, linkedAttribute, totalBonus });
    }
  };

  const handleProfClick = (e) => {
    e.stopPropagation();
    if (onToggleProficiency) {
      onToggleProficiency(skillId);
    }
  };

  const handleContextMenu = (e) => {
    if (!openLedger) return;
    e.preventDefault();
    openLedger({
      title: skillName.toUpperCase(),
      totalValue: formatSkillBonus(totalBonus),
      ledger,
    });
  };

  const pipSize = isCompactMode ? '13px' : '16px';

  const styles = {
    tile: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-sm)',
      padding: isCompactMode
        ? 'var(--spacing-xs) var(--spacing-sm)'
        : 'var(--spacing-sm) var(--spacing-md)',
      borderRadius: 'var(--radius-md)',
      border: `1px solid ${augmentType ? activeColor : 'var(--border-color)'}`,
      backgroundColor: isBuff
        ? 'rgba(39, 174, 96, 0.1)'
        : isDebuff
          ? 'rgba(229, 57, 53, 0.1)'
          : isProficient
            ? `${colorTheme}0D`
            : 'var(--bg-surface)',
      cursor: onRoll ? 'pointer' : 'default',
      minWidth: 0,
      transition: 'border-color 0.15s ease, background-color 0.15s ease',
    },
    leftGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-sm)',
      minWidth: 0,
      flex: 1,
    },
    pipGroup: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      flexShrink: 0,
    },
    pip: (isFilled) => ({
      width: pipSize,
      height: pipSize,
      borderRadius: '50%',
      border: '2px solid var(--border-color)',
      backgroundColor: isFilled ? colorTheme || 'var(--accent)' : 'transparent',
      cursor: onToggleProficiency ? 'pointer' : 'default',
      transition: 'background-color 0.2s ease, border-color 0.2s ease',
      padding: 0,
      flexShrink: 0,
    }),
    labelStack: {
      display: 'flex',
      flexDirection: isCompactMode ? 'row' : 'column',
      alignItems: isCompactMode ? 'baseline' : 'flex-start',
      gap: isCompactMode ? '4px' : '1px',
      minWidth: 0,
      flex: 1,
    },
    nameRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      minWidth: 0,
      maxWidth: '100%',
    },
    nameText: {
      fontSize: isCompactMode ? '0.88rem' : '0.98rem',
      fontWeight: isProficient ? 'bold' : '600',
      textTransform: 'uppercase',
      letterSpacing: '0.02em',
      color: 'var(--text-primary)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    attrTag: {
      fontSize: isCompactMode ? '0.72rem' : '0.76rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      flexShrink: 0,
    },
    overrideBadge: {
      fontSize: '0.62rem',
      backgroundColor: 'var(--color-warning, #f39c12)',
      color: '#fff',
      padding: '1px 4px',
      borderRadius: '4px',
      fontWeight: 'bold',
      flexShrink: 0,
    },
    rightGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      flexShrink: 0,
    },
    augmentTag: {
      fontSize: isCompactMode ? '0.75rem' : '0.82rem',
      fontWeight: 'bold',
      color: activeColor,
    },
    bonusPill: {
      fontSize: isCompactMode ? '0.95rem' : '1.1rem',
      fontWeight: 'bold',
      color: augmentType ? activeColor : isProficient ? colorTheme : 'var(--text-primary)',
      minWidth: isCompactMode ? '28px' : '34px',
      textAlign: 'right',
    },
  };

  return (
    <div
      className='interactive-item'
      style={styles.tile}
      onClick={handleTileClick}
      onContextMenu={handleContextMenu}
      role='button'
      tabIndex={0}
      aria-label={`Roll ${skillName}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTileClick();
        }
      }}
    >
      <div style={styles.leftGroup}>
        <div
          style={styles.pipGroup}
          onClick={handleProfClick}
          role='button'
          tabIndex={0}
          title={isProficient ? 'Toggle Proficiency (Trained)' : 'Toggle Proficiency (Untrained)'}
          aria-label={`Toggle ${skillName} proficiency`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleProfClick(e);
            }
          }}
        >
          {Array.from({ length: pipCount }).map((_, idx) => (
            <span key={idx} style={styles.pip(idx < filledPips)} />
          ))}
        </div>

        <div style={styles.labelStack}>
          <div style={styles.nameRow}>
            <span style={styles.nameText} title={skillName.toUpperCase()}>
              {skillName}
            </span>
            {isOverridden && <span style={styles.overrideBadge}>MANUAL</span>}
          </div>
          {linkedAttribute && (
            <span style={styles.attrTag}>
              {isCompactMode ? `(${linkedAttribute})` : linkedAttribute}
            </span>
          )}
        </div>
      </div>

      <div style={styles.rightGroup}>
        {augmentValue && (
          <span style={styles.augmentTag}>
            {augmentIcon}
            {augmentValue}
          </span>
        )}
        {totalBonus !== null && totalBonus !== undefined && (
          <span style={styles.bonusPill}>{formatSkillBonus(totalBonus)}</span>
        )}
      </div>
    </div>
  );
};

/**
 * Renders the character's skills in a responsive grid with PipTracker-style
 * proficiency pips, uppercase skill names, Compact Mode density adaptation,
 * and an optional sort toggle between Skill Name and Linked Attribute.
 *
 * @param {Object} props
 * @param {Array|Object} props.data - Processed or raw skills collection.
 * @param {Object} props.systemConfig - Active system config (used for attribute ordering/labels).
 * @param {string} props.colorTheme - Theme accent color.
 * @param {Function} props.onSkillToggle - Callback `(skillId)` to toggle proficiency.
 * @param {Function} props.onRoll - Direct roll callback `({ skillName, linkedAttribute, totalBonus })`.
 * @param {Function} props.onTrigger - Generic WidgetRouter action trigger `({ actionName, rollFormula })`.
 */
export const SkillGrid = ({
  data = {},
  systemConfig = {},
  colorTheme = null,
  onSkillToggle,
  onRoll,
  onTrigger,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'attribute'

  // Normalize dictionary or array data into a uniform list
  const normalizedSkills = useMemo(() => {
    const list = Array.isArray(data)
      ? data.map((s, idx) => ({
          id: s.id ?? s.skillName ?? idx,
          name: s.skillName ?? s.name ?? String(s.id ?? idx),
          linkedAttribute: s.linkedAttribute ?? s.attribute ?? null,
          totalBonus: s.totalBonus ?? s.bonus ?? 0,
          proficiencyStatus: s.proficiencyStatus ?? s.profLevel ?? s.proficient ?? false,
          maxProficiencyPips: s.maxProficiencyPips ?? s.maxPips ?? 1,
          augmentValue: s.augmentValue ?? null,
          augmentType: s.augmentType ?? null,
          isOverridden: Boolean(s.isOverridden),
          ledger: s.ledger ?? [],
        }))
      : Object.entries(data || {}).map(([key, s]) => ({
          id: key,
          name: s.skillName ?? s.name ?? key,
          linkedAttribute: s.linkedAttribute ?? s.attribute ?? null,
          totalBonus: s.totalBonus ?? s.bonus ?? 0,
          proficiencyStatus: s.proficiencyStatus ?? s.profLevel ?? s.proficient ?? false,
          maxProficiencyPips: s.maxProficiencyPips ?? s.maxPips ?? 1,
          augmentValue: s.augmentValue ?? null,
          augmentType: s.augmentType ?? null,
          isOverridden: Boolean(s.isOverridden),
          ledger: s.ledger ?? [],
        }));

    return list;
  }, [data]);

  const hasLinkedAttributes = useMemo(
    () => normalizedSkills.some((s) => Boolean(s.linkedAttribute)),
    [normalizedSkills],
  );

  const attributeMetaMap = useMemo(() => {
    const map = new Map();
    (systemConfig?.attributes || []).forEach((attr, index) => {
      const abbr = (attr.abbreviation || attr.id || '').toUpperCase();
      map.set(abbr, {
        order: index,
        label: `${attr.name} (${abbr})`,
        color: attr.color || colorTheme,
      });
      if (attr.id) {
        map.set(attr.id.toUpperCase(), {
          order: index,
          label: `${attr.name} (${abbr})`,
          color: attr.color || colorTheme,
        });
      }
    });
    return map;
  }, [systemConfig, colorTheme]);

  const alphabeticalSkills = useMemo(
    () => [...normalizedSkills].sort((a, b) => a.name.localeCompare(b.name)),
    [normalizedSkills],
  );

  const groupedByAttribute = useMemo(() => {
    const groups = new Map();

    normalizedSkills.forEach((skill) => {
      const rawAttr = (skill.linkedAttribute || 'OTHER').toUpperCase();
      if (!groups.has(rawAttr)) {
        groups.set(rawAttr, []);
      }
      groups.get(rawAttr).push(skill);
    });

    groups.forEach((list) => list.sort((a, b) => a.name.localeCompare(b.name)));

    return [...groups.entries()].sort(([attrA], [attrB]) => {
      if (attrA === 'OTHER') return 1;
      if (attrB === 'OTHER') return -1;
      const orderA = attributeMetaMap.get(attrA)?.order ?? 999;
      const orderB = attributeMetaMap.get(attrB)?.order ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      return attrA.localeCompare(attrB);
    });
  }, [normalizedSkills, attributeMetaMap]);

  const handleSkillRoll = (payload) => {
    if (onRoll) {
      onRoll(payload);
      return;
    }
    if (onTrigger) {
      const bonusNum = Number(payload.totalBonus);
      const modifierPart = !isNaN(bonusNum)
        ? bonusNum >= 0
          ? `+${bonusNum}`
          : `${bonusNum}`
        : payload.totalBonus
          ? `+${payload.totalBonus}`
          : '';
      const displayTitle = payload.skillName.toUpperCase();
      onTrigger({
        actionName: payload.linkedAttribute
          ? `${displayTitle} (${payload.linkedAttribute})`
          : displayTitle,
        rollFormula: `1d20${modifierPart}`,
      });
    }
  };

  const effectiveSort = hasLinkedAttributes ? sortBy : 'name';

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
      flexWrap: 'wrap',
    },
    countLabel: {
      fontSize: '0.82rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
    },
    sortGroup: {
      display: 'inline-flex',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      overflow: 'hidden',
      marginLeft: 'auto',
    },
    sortBtn: (isActive) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      border: 'none',
      backgroundColor: isActive ? colorTheme : 'var(--bg-surface)',
      color: isActive ? '#fff' : 'var(--text-secondary)',
      fontSize: '0.78rem',
      fontWeight: 'bold',
      cursor: 'pointer',
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: isCompactMode
        ? 'repeat(auto-fill, minmax(160px, 1fr))'
        : 'repeat(auto-fill, minmax(220px, 1fr))',
      gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-sm)',
    },
    groupSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-sm)',
    },
    groupHeader: (accentColor) => ({
      fontSize: '0.78rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      color: accentColor,
      borderBottom: `1px solid ${accentColor}55`,
      paddingBottom: '2px',
    }),
  };

  if (normalizedSkills.length === 0) {
    return (
      <div style={{ color: 'var(--text-secondary)', padding: 'var(--spacing-md)' }}>
        No skills configured for this system.
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Toolbar (Sort Toggle rendered only when attributes are linked) */}
      <div style={styles.toolbar}>
        <span style={styles.countLabel}>Skills ({normalizedSkills.length})</span>

        {hasLinkedAttributes && (
          <div style={styles.sortGroup} role='group' aria-label='Sort skills by'>
            <button
              type='button'
              style={styles.sortBtn(effectiveSort === 'name')}
              onClick={() => setSortBy('name')}
            >
              <FiList size={13} />
              <span>Skill Name</span>
            </button>
            <button
              type='button'
              style={styles.sortBtn(effectiveSort === 'attribute')}
              onClick={() => setSortBy('attribute')}
            >
              <FiLayers size={13} />
              <span>Attribute</span>
            </button>
          </div>
        )}
      </div>

      {/* Flat Alphabetical Grid vs. Attribute-Grouped Grid */}
      {effectiveSort === 'name' ? (
        <div style={styles.grid}>
          {alphabeticalSkills.map((skill) => (
            <SkillTile
              key={skill.id}
              skillId={skill.id}
              skillName={skill.name}
              linkedAttribute={skill.linkedAttribute}
              totalBonus={skill.totalBonus}
              proficiencyStatus={skill.proficiencyStatus}
              maxProficiencyPips={skill.maxProficiencyPips}
              augmentValue={skill.augmentValue}
              augmentType={skill.augmentType}
              isOverridden={skill.isOverridden}
              isCompactMode={isCompactMode}
              colorTheme={colorTheme}
              ledger={skill.ledger}
              onToggleProficiency={onSkillToggle}
              onRoll={handleSkillRoll}
            />
          ))}
        </div>
      ) : (
        groupedByAttribute.map(([attrKey, groupSkills]) => {
          const meta = attributeMetaMap.get(attrKey);
          const groupLabel = attrKey === 'OTHER' ? 'General / Unlinked' : meta?.label || attrKey;
          const groupColor = meta?.color || colorTheme;

          return (
            <div key={attrKey} style={styles.groupSection}>
              <div style={styles.groupHeader(groupColor)}>{groupLabel}</div>
              <div style={styles.grid}>
                {groupSkills.map((skill) => (
                  <SkillTile
                    key={skill.id}
                    skillId={skill.id}
                    skillName={skill.name}
                    linkedAttribute={skill.linkedAttribute}
                    totalBonus={skill.totalBonus}
                    proficiencyStatus={skill.proficiencyStatus}
                    maxProficiencyPips={skill.maxProficiencyPips}
                    augmentValue={skill.augmentValue}
                    augmentType={skill.augmentType}
                    isOverridden={skill.isOverridden}
                    isCompactMode={isCompactMode}
                    colorTheme={groupColor}
                    ledger={skill.ledger}
                    onToggleProficiency={onSkillToggle}
                    onRoll={handleSkillRoll}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
