import React, { useContext } from 'react';
import { ModalContext } from '../contexts/ModalContext';
import { ThemeContext } from '../contexts/ThemeContext';

export const AttributeCard = ({
  attribute,
  name,
  abbreviation,
  score = null,
  modifier = null,
  colorTheme = null,
  ledger = [],
  onRoll,
}) => {
  const { openLedger, openDiceTray } = useContext(ModalContext);
  const { isCompactMode } = useContext(ThemeContext);

  const attrName = attribute?.name || name;
  const attrAbbr = attribute?.abbreviation || abbreviation || attrName;
  const hasScore = score !== null && score !== undefined;
  const hasModifier = modifier !== null && modifier !== undefined;

  const modDisplay = hasModifier ? (modifier >= 0 ? `${modifier}` : modifier) : null;

  const styles = {
    card: {
      backgroundColor: 'var(--bg-surface)',
      borderRadius: 'var(--radius-md)',
      padding: isCompactMode ? 'var(--spacing-xs) var(--spacing-sm)' : 'var(--spacing-xs)',
      textAlign: 'center',
      border: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: isCompactMode ? 'row' : 'column',
      justifyContent: isCompactMode ? 'space-between' : 'center',
      alignItems: 'center',
      gap: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-xs)',
      cursor: 'pointer',
      minWidth: isCompactMode ? '90px' : '90px',
      whiteSpace: 'nowrap',
      flexShrink: 0,

      lineHeight: isCompactMode ? '1.5rem' : '2rem',
    },
    attributeName: {
      fontWeight: '700',
      fontSize: isCompactMode ? '0.9rem' : '1.5rem',
      color: 'var(--text-secondary)',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      margin: 0,
    },
    compactValues: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
    },
    scoreDisplay: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
      margin: '0',
      display: isCompactMode ? 'none' : 'block', // Hidden in compact since it's displayedinline
    },
    modifierDisplay: {
      fontSize: isCompactMode ? '0.9rem' : '1rem',
      fontWeight: 'bold',
      color: isCompactMode ? colorTheme : '#fff',
      backgroundColor: isCompactMode ? 'transparent' : colorTheme,
      borderRadius: isCompactMode ? '0' : '50%',
      width: isCompactMode ? 'auto' : '1.8rem',
      height: isCompactMode ? 'auto' : '1.8rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: isCompactMode ? 0 : '0 auto',
    },
  };

  return (
    <div
      className='hover-lift'
      style={styles.card}
      onClick={() => {
        if (onRoll) {
          onRoll({ name: attrName, score, modifier });
        } else {
          openDiceTray({
            title: attrName,
            formula: hasModifier ? `1d20 + ${modifier}` : `1d20 + ${score}`,
            score,
            modifier,
          });
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        openLedger({
          title: attrName,
          totalValue: hasModifier ? modifier : score,
          ledger,
        });
      }}
    >
      <h2 style={styles.attributeName}>{attrAbbr}</h2>

      {/* Normal Multi-line Display */}
      {!isCompactMode && (
        <>
          {hasScore && <div style={styles.scoreDisplay}>{score}</div>}
          {modDisplay !== null && <div style={styles.modifierDisplay}>{modDisplay}</div>}
        </>
      )}

      {/* Condensed One-Line Display for Compact Mode */}
      {isCompactMode && (
        <div style={styles.compactValues}>
          {hasScore && <span>{score}</span>}
          {modDisplay !== null && <span style={styles.modifierDisplay}>({modDisplay})</span>}
        </div>
      )}
    </div>
  );
};
