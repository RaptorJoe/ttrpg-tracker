import React from 'react';
import { MiniStatCard, ResourceTracker } from '../../modules'; // Assuming your UI exports are bundled
import { FiAlertCircle } from 'react-icons/fi';

export const TabNavigator = ({
  tabs = [],
  activeTabId,
  onTabChange,
  widgetData = {}, // A dictionary containing the actual values for the header widgets
  colorTheme = 'var(--accent)',
  children, // The active tab's content (the mapped SectionWrappers)
}) => {
  // Find the currently selected tab schema to know what widgets to render
  const activeTabSchema = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
    },
    navBar: {
      display: 'flex',
      overflowX: 'auto',
      backgroundColor: 'var(--bg-surface)',
      scrollbarWidth: 'none', // Hides scrollbar on Firefox
    },
    tabBtn: (isActive) => ({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      padding: '12px 24px',
      border: 'none',
      borderRadius: 0,
      backgroundColor: 'transparent',
      borderBottom: isActive ? `3px solid ${colorTheme}` : '3px solid transparent',
      color: isActive ? colorTheme : 'var(--text-secondary)',
      fontWeight: isActive ? 'bold' : 'normal',
      fontSize: '1rem',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      transition: 'all 0.2s ease',
    }),
    atAGlanceHeader: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      padding: '16px',
      backgroundColor: 'var(--bg-panel)',
      borderBottom: '1px solid var(--border-color)',
    },
    contentArea: {
      padding: '16px',
    },
  };

  return (
    <div style={styles.container}>
      {/* 1. The Scrollable Tab Navigation */}
      <div style={styles.navBar}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            style={styles.tabBtn(activeTabId === tab.id)}
            onClick={() => onTabChange && onTabChange(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.hasAlert && (
              <FiAlertCircle
                size={15}
                title='Pending advancement choices'
                style={{
                  color: 'var(--color-debuff, #e53935)',
                  flexShrink: 0,
                }}
              />
            )}
          </button>
        ))}
      </div>

      {/* 2. The Dynamic At-A-Glance Header */}
      {activeTabSchema?.headerWidgets && activeTabSchema.headerWidgets.length > 0 && (
        <div style={styles.atAGlanceHeader}>
          {activeTabSchema.headerWidgets.map((widget, idx) => {
            const data = widgetData[widget.id];
            if (!data) return null;

            if (widget.type === 'SummaryPill') {
              return (
                <div
                  key={widget.id || idx}
                  style={{
                    flex: '1 1 240px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: colorTheme,
                    }}
                  >
                    {widget.label || data.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      lineHeight: 1.35,
                    }}
                  >
                    {data.value}
                  </span>
                </div>
              );
            }

            if (widget.type === 'MiniStat') {
              return (
                <MiniStatCard
                  key={widget.id || idx}
                  statName={data.name}
                  value={data.value}
                  icon={data.icon}
                  augmentValue={data.augmentValue}
                  augmentType={data.augmentType}
                />
              );
            }

            if (widget.type === 'Resource') {
              return (
                <ResourceTracker
                  key={widget.id || idx}
                  label={data.label}
                  currentValue={data.currentValue}
                  maxValue={data.maxValue}
                  tempValue={data.tempValue}
                  onValueChange={data.onValueChange}
                />
              );
            }

            return null;
          })}
        </div>
      )}
      {/* 3. The Main Tab Content */}
      <div style={styles.contentArea}>{children}</div>
    </div>
  );
};
