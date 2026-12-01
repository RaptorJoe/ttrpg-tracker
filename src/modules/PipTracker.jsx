import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

export const PipTracker = ({
  label,
  currentValue,
  maxValue,
  colorTheme = 'var(--color-buff)',
  onValueChange,
}) => {
  const { isCompactMode } = useContext(ThemeContext);

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-md)',
      backgroundColor: 'var(--bg-panel)',
    },
    header: {
      fontSize: '0.9rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
    },
    pipGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: isCompactMode ? '4px' : '6px',
    },
    pip: (isFilled) => ({
      width: isCompactMode ? '10px' : '16px',
      height: isCompactMode ? '10px' : '16px',
      borderRadius: '50%',
      border: `2px solid ${colorTheme}`,
      backgroundColor: isFilled ? colorTheme : 'transparent',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    }),
  };

  const handlePipClick = (index) => {
    const newValue = index + 1 === currentValue ? index : index + 1;
    if (onValueChange) onValueChange(label, newValue);
  };

  const safeMax = Number(maxValue) || 0;

  return (
    <div style={styles.container}>
      <span style={styles.header}>{label}</span>
      <div style={styles.pipGrid}>
        {Array.from({ length: safeMax }).map((_, i) => (
          <div key={i} style={styles.pip(i < currentValue)} onClick={() => handlePipClick(i)} />
        ))}
      </div>
    </div>
  );
};
