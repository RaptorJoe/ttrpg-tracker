import React, { useState } from 'react';

export const SectionWrapper = ({
  title,
  isCollapsible = true,
  defaultExpanded = true,
  colorTheme = null,
  children,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const styles = {
    wrapper: {
      marginBottom: '16px',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 16px',
      backgroundColor: 'var(--bg-surface)',
      borderBottom: isExpanded ? `2px solid ${colorTheme}` : 'none',
      cursor: isCollapsible ? 'pointer' : 'default',
    },
    title: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
      margin: 0,
    },
    icon: {
      fontSize: '1.2rem',
      color: 'var(--text-secondary)',
      transform: isExpanded ? 'rotate(60deg)' : 'rotate(0deg)',
      transition: 'transform 0.2s ease',
    },
    content: {
      padding: '16px',
      backgroundColor: 'var(--bg-panel)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header} onClick={() => isCollapsible && setIsExpanded(!isExpanded)}>
        <h2 style={styles.title}>{title}</h2>
        {isCollapsible && <span style={styles.icon}>▼</span>}
      </div>
      {isExpanded && <div style={styles.content}>{children}</div>}
    </div>
  );
};
