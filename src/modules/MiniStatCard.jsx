import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';

export const MiniStatCard = ({
  id,
  name,
  abbreviation,
  value,
  augmentValue,
  augmentType,
  showProficiency = false,
  isProficient = false,
  onProficiencyToggle,
  onRoll,
  colorTheme = 'var(--border-color)',
  ledger = [],
}) => {
  const { isCompactMode } = useContext(ThemeContext);
  const { openDiceTray, openLedger } = useContext(ModalContext);

  const isBuff = augmentType === 'buff';
  const isDebuff = augmentType === 'debuff';

  const valueColor = isBuff
    ? 'var(--color-buff, #27ae60)'
    : isDebuff
      ? 'var(--color-debuff, #e74c3c)'
      : 'var(--text-primary)';

  const statusColor = isBuff
    ? 'var(--color-buff, #27ae60)'
    : isDebuff
      ? 'var(--color-debuff, #e74c3c)'
      : 'var(--accent, #3498db)';

  const compactLabel = abbreviation || id || name;

  const handleCardClick = (e) => {
    // If the user clicked the pip, don't trigger the dice roller
    if (e.target.dataset.isPip === 'true') return;

    if (onRoll) {
      onRoll({ name, value, id });
    } else {
      openDiceTray({
        title: name,
        formula: `1d20 + ${value}`,
        score: value,
        modifier: value,
      });
    }
  };

  // The CSS-drawn Pip (Guarantees identical size for filled vs empty)
  const renderPip = () => {
    if (!showProficiency) return null;

    const pipColor = isProficient ? `var(--accent, ${colorTheme})` : 'var(--text-secondary)';

    return (
      <span
        data-is-pip='true'
        onClick={(e) => {
          e.stopPropagation();
          if (onProficiencyToggle) onProficiencyToggle(id);
        }}
        style={{
          cursor: 'pointer',
          marginRight: '6px',
          display: 'inline-block',
          width: '10px', // Exact size of the pip
          height: '10px',
          borderRadius: '50%', // Makes it a perfect circle
          border: `2px solid ${pipColor}`,
          backgroundColor: isProficient ? pipColor : 'transparent',
          position: 'relative',
          top: '-1px', // Nudges it up to align perfectly with uppercase text
          flexShrink: 0,
        }}
      />
    );
  };

  const styles = {
    card: {
      backgroundColor: 'var(--bg-surface)',
      border: `1px solid var(--border-color)`,
      borderRadius: 'var(--radius-md)',
      padding: isCompactMode ? 'var(--spacing-xs) var(--spacing-sm)' : 'var(--spacing-md) 0',
      textAlign: 'center',

      // FLEX SIZING UPDATES
      flexGrow: 1,
      flexBasis: isCompactMode ? 'auto' : '100px',
      minWidth: isCompactMode ? 'auto' : '100px',
      minHeight: isCompactMode ? 'auto' : '80px',

      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: isCompactMode ? 'center' : 'flex-start',
      cursor: 'pointer',
    },
    // --- Standard Layout ---
    standardLabel: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: 'var(--text-secondary)',
      textTransform: 'uppercase',
      margin: '0 0 4px 0',
      lineHeight: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    standardValue: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: valueColor,
      lineHeight: 1.2,
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    // --- Compact Layout ---
    compactRow: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '6px',
    },
    compactLabel: {
      fontSize: '0.85rem',
      fontWeight: '600',
      color: 'var(--text-secondary)',
      textTransform: 'uppercase',
      display: 'flex',
      alignItems: 'center',
    },
    compactValue: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      color: valueColor,
    },
    // --- Shared Additions ---
    icon: {
      fontSize: '1.2rem',
      color: valueColor,
    },
    statusText: {
      fontSize: '0.7em',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      marginTop: '6px',
      padding: '2px 4px',
      borderRadius: '4px',
      lineHeight: 1.1,
      color: statusColor,
      maxWidth: '90%',
    },
  };

  return (
    <div
      className='hover-lift'
      style={styles.card}
      onClick={handleCardClick}
      onContextMenu={(e) => {
        e.preventDefault();
        openLedger({ title: name, totalValue: value, ledger });
      }}
    >
      {/* STANDARD MODE TOP */}
      {!isCompactMode && (
        <>
          <div style={styles.standardLabel}>
            {renderPip()}
            {name}
          </div>
          <div style={styles.standardValue}>
            {/* {icon && <span style={styles.icon}>{icon}</span>} */}
            {value}
          </div>
        </>
      )}

      {/* COMPACT MODE TOP */}
      {isCompactMode && (
        <div style={styles.compactRow}>
          <div style={styles.compactLabel}>
            {renderPip()}
            {compactLabel}
          </div>
          <span style={styles.compactValue}>{value}</span>
        </div>
      )}

      {/* SHARED BOTTOM AUGMENTS */}
      {augmentValue && <div style={styles.statusText}>{augmentValue}</div>}
    </div>
  );
};
