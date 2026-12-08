import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

export const CharacterHeader = ({
  characterName,
  portraitUrl = null,
  descriptorFields = [],
  colorTheme = 'var(--accent)',
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};

  const styles = {
    headerContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
      padding: isCompactMode ? 'var(--spacing-sm) var(--spacing-md)' : 'var(--spacing-md)',
      borderBottom: `var(--border-thk) solid ${colorTheme}`,
      backgroundColor: 'var(--bg-surface)',
      flexWrap: 'wrap',
    },
    portrait: {
      width: isCompactMode ? '44px' : '56px',
      height: isCompactMode ? '44px' : '56px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: `2px solid ${colorTheme}`,
      backgroundColor: 'var(--bg-app)',
      flexShrink: 0,
    },
    mainRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--spacing-sm) var(--spacing-lg)',
      flex: 1,
      minWidth: '220px',
      flexWrap: 'wrap',
    },
    charName: {
      fontSize: isCompactMode ? '1.75rem' : '2rem',
      fontWeight: 'bold',
      margin: 0,
      lineHeight: 1.15,
      color: 'var(--text-primary)',
    },
    fieldsRow: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: isCompactMode
        ? 'var(--spacing-sm) var(--spacing-md)'
        : 'var(--spacing-sm) var(--spacing-lg)',
    },
    fieldChip: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-xs)',
    },
    fieldLabel: {
      fontSize: '0.65rem',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      fontWeight: 'bold',
      letterSpacing: '0.5px',
      lineHeight: 1,
    },
    fieldValue: {
      fontSize: isCompactMode ? '0.88rem' : '0.95rem',
      fontWeight: 600,
      color: 'var(--text-primary)',
      lineHeight: 1.2,
    },
  };

  return (
    <div style={styles.headerContainer}>
      {portraitUrl && (
        <img src={portraitUrl} alt={`${characterName} portrait`} style={styles.portrait} />
      )}

      <div style={styles.mainRow}>
        <h1 style={styles.charName}>{characterName || 'Unnamed Character'}</h1>

        {descriptorFields.length > 0 && (
          <div style={styles.fieldsRow}>
            {descriptorFields.map((field, index) => (
              <div key={field.id || index} style={styles.fieldChip}>
                <span style={styles.fieldLabel}>{field.label}</span>
                <span style={styles.fieldValue}>{field.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
