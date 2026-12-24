import React, { useState, useRef } from 'react';

const ActionPillButton = ({ action, style }) => {
  const longPressTimerRef = useRef(null);
  const didLongPressRef = useRef(false);

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleTouchStart = () => {
    if (!action.onContextMenu) return;
    didLongPressRef.current = false;
    clearLongPress();
    longPressTimerRef.current = setTimeout(() => {
      didLongPressRef.current = true;
      action.onContextMenu();
    }, 500);
  };

  const handleClick = (e) => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false;
      e.preventDefault();
      return;
    }
    action.onClick?.(e);
  };

  const handleContextMenu = (e) => {
    if (!action.onContextMenu) return;
    e.preventDefault();
    action.onContextMenu();
  };

  return (
    <button
      type='button'
      style={style}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={handleTouchStart}
      onTouchEnd={clearLongPress}
      onTouchMove={clearLongPress}
      title={
        action.onContextMenu ? `${action.label} (Right-click or hold to customize)` : action.label
      }
    >
      {action.icon && <span>{action.icon}</span>}
      {action.label}
    </button>
  );
};

export const GlobalActionBar = ({ actions = [], colorTheme = 'var(--bg-surface)' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const styles = {
    wrapper: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      width: '100%',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      pointerEvents: 'none',
    },
    toggleTab: {
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-secondary, #aaa)',
      padding: 'var(--spacing-xs) var(--spacing-md)',
      textAlign: 'center',
      fontSize: '0.8rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      cursor: 'pointer',
      border: '1px solid var(--border-color)',
      borderBottom: 'none',
      borderRadius: '0',
      borderTopLeftRadius: 'var(--radius-md)',
      borderTopRightRadius: 'var(--radius-md)',
      alignSelf: 'center',
      marginBottom: '-1px',
      transition: 'color 0.2s',
      pointerEvents: 'auto',
    },
    barContainer: {
      backgroundColor: 'var(--bg-panel)',
      borderTop: '1px solid var(--border-color)',
      padding: 'var(--spacing-sm)',
      display: isExpanded ? 'flex' : 'none',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
      pointerEvents: 'auto',
    },
    actionGroup: {
      display: 'flex',
      gap: 'var(--spacing-md)',
      overflowX: 'auto',
      scrollbarWidth: 'none',
    },
    actionBtn: {
      backgroundColor: colorTheme || 'var(--accent)',
      color: 'var(--text-primary, #fff)',
      border: '1px solid var(--border-color)',
      borderRadius: '20px',
      padding: 'var(--spacing-sm) var(--spacing-md)',
      fontSize: '0.9rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
      userSelect: 'none',
      WebkitTouchCallout: 'none',
    },
  };

  return (
    <div style={styles.wrapper}>
      <button style={styles.toggleTab} onClick={() => setIsExpanded(!isExpanded)}>
        {isExpanded ? '▼ Close Actions' : '▲ Quick Actions'}
      </button>

      <div style={styles.barContainer}>
        <div style={styles.actionGroup}>
          {actions.map((action = [], idx) => (
            <ActionPillButton key={action.id ?? idx} action={action} style={styles.actionBtn} />
          ))}
        </div>
      </div>
    </div>
  );
};
