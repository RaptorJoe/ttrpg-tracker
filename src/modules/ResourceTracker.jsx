import React, { useState, useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';

export const ResourceTracker = ({
  label,
  currentValue,
  maxValue = null,
  tempValue = null,
  ledger = [],
  colorTheme = 'var(--accent)',
  onValueChange,
  onTempChange,
}) => {
  const { isCompactMode } = useContext(ThemeContext);
  const { openLedger } = useContext(ModalContext) || {};
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [baseInput, setBaseInput] = useState('');
  const [tempInput, setTempInput] = useState('');

  const hasMax = maxValue !== null && maxValue !== undefined;
  const hasTempSupport = tempValue !== null && tempValue !== undefined;
  const activeTemp = hasTempSupport && tempValue > 0;
  const tempColor = 'var(--color-debuff, #e53935)';

  // --- Card Action Handlers ---
  const handleAdjust = (amount) => {
    if (amount < 0) {
      if (activeTemp && onTempChange) {
        onTempChange(label, -1);
      } else if (onValueChange) {
        onValueChange(label, -1);
      }
    } else if (amount > 0) {
      if (hasMax && currentValue >= maxValue) return;
      if (onValueChange) onValueChange(label, 1);
    }
  };

  // Left-click on card opens the Adjustment Modal
  const handleOpenAdjustModal = () => {
    setIsModalOpen(true);
    setBaseInput('');
    setTempInput('');
  };

  // Right-click / long-press opens the Calculation Ledger Modal
  const handleContextMenu = (e) => {
    e.preventDefault();
    if (openLedger) {
      const totalDisplay = hasMax
        ? `${currentValue} / ${maxValue}${activeTemp ? ` (+${tempValue})` : ''}`
        : `${currentValue}`;

      openLedger({
        title: label,
        totalValue: totalDisplay,
        ledger,
      });
    }
  };

  // --- Modal Action Handlers ---
  const applyBaseAdjust = (multiplier) => {
    const val = parseInt(baseInput, 10);
    if (!isNaN(val) && val > 0 && onValueChange) {
      onValueChange(label, val * multiplier);
    }
    setBaseInput('');
  };

  const applyTempAdjust = (multiplier) => {
    const val = parseInt(tempInput, 10);
    if (!isNaN(val) && val > 0 && onTempChange) {
      onTempChange(label, val * multiplier);
    }
    setTempInput('');
  };

  // Progress Bar Math
  let basePercentage = 0;
  let tempPercentage = 0;
  if (hasMax) {
    basePercentage = maxValue > 0 ? Math.min(100, Math.max(0, (currentValue / maxValue) * 100)) : 0;
    tempPercentage = maxValue > 0 ? Math.max(0, (tempValue / maxValue) * 100) : 0;
  } else {
    basePercentage = currentValue > 0 ? 100 : 0;
  }

  const styles = {
    // --- Card Styles ---
    card: {
      backgroundColor: 'var(--bg-panel)',
      padding: isCompactMode ? '6px 8px' : 'var(--spacing-xs)',
      borderRadius: 'var(--radius-md)',
      flexGrow: 1,
      flexBasis: isCompactMode ? '160px' : '150px',
      maxWidth: '200px',
      display: 'flex',
      flexDirection: 'column',
      cursor: 'pointer',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },
    label: {
      textAlign: 'center',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      margin: '0 0 var(--spacing-sm) 0',
      fontSize: '1rem',
    },
    mainDisplay: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexGrow: 1,
    },
    valueContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      flexGrow: 1,
      gap: '8px',
    },
    currentValue: {
      fontSize: '4rem',
      fontWeight: 'bold',
      lineHeight: 1,
      color: 'var(--text-primary)',
    },
    rightValuesStack: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'flex-start',
      gap: '2px',
    },
    tempValueText: {
      fontSize: '1.2rem',
      fontWeight: '900',
      color: tempColor,
      display: activeTemp ? 'block' : 'none',
    },
    maxValueText: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      color: 'var(--text-secondary)',
    },
    modButtons: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },

    // --- Compact Mode Specific Layout ---
    compactRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    compactCenter: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flexGrow: 1,
    },
    compactLabel: {
      fontSize: '0.8rem',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      color: 'var(--text-secondary)',
      lineHeight: 1,
      marginBottom: '2px',
    },
    compactValues: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    compactTempText: {
      color: tempColor,
      fontWeight: '900',
      marginLeft: '4px',
    },

    // --- Shared Progress & Square Buttons ---
    squareBtn: {
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-color)',
      color: 'var(--text-primary)',
      borderRadius: '4px',
      padding: isCompactMode ? '2px' : 'var(--spacing-sm)',
      width: isCompactMode ? '1.5rem' : '1.8rem',
      height: isCompactMode ? '1.5rem' : '1.8rem',
      fontSize: isCompactMode ? '1.1rem' : '1.25rem',
      lineHeight: 1,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    progressTrack: {
      display: 'flex',
      width: '100%',
      backgroundColor: 'var(--bg-surface)',
      borderRadius: '6px',
      overflow: 'hidden',
      height: isCompactMode ? '4px' : '12px',
      marginTop: isCompactMode ? '6px' : '16px',
    },
    progressFillBase: {
      height: '100%',
      backgroundColor: colorTheme || 'var(--accent)',
      transition: 'width 0.3s ease-in-out',
      width: `${basePercentage}%`,
    },
    progressFillTemp: {
      height: '100%',
      backgroundColor: tempColor,
      transition: 'width 0.3s ease-in-out',
      width: `${tempPercentage}%`,
    },

    // --- Local Modal Styles ---
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
    },
    modalCard: {
      backgroundColor: 'var(--bg-panel)',
      padding: 'var(--spacing-lg)',
      borderRadius: 'var(--radius-md)',
      width: '90%',
      maxWidth: '340px',
      border: `1px solid ${colorTheme}`,
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid var(--border-color)',
      paddingBottom: 'var(--spacing-md)',
      marginBottom: 'var(--spacing-md)',
    },
    modalTitle: {
      margin: 0,
      color: 'var(--text-primary)',
      textTransform: 'uppercase',
      fontSize: '1.2rem',
    },
    closeBtn: {
      background: 'transparent',
      border: 'none',
      color: 'var(--text-secondary)',
      fontSize: '1.5rem',
      cursor: 'pointer',
    },
    sectionLabel: {
      fontSize: '0.85rem',
      fontWeight: 'bold',
      color: 'var(--text-secondary)',
      textTransform: 'uppercase',
      marginBottom: '8px',
      display: 'block',
    },
    quickBtnRow: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '12px',
    },
    quickBtn: {
      flex: 1,
      padding: 'var(--spacing-xs)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      fontWeight: 'bold',
      fontSize: '0.9rem',
    },
    inputRow: {
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
      justifyContent: 'center',
    },
    numberInput: {
      flex: 1,
      maxWidth: '100px',
      padding: 'var(--spacing-sm)',
      fontSize: '1.2rem',
      textAlign: 'center',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
    },
    adjustBtn: {
      width: '1.8rem',
      height: '1.8rem',
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-color)',
      fontSize: '1.25rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  };

  return (
    <>
      <div
        style={styles.card}
        onClick={handleOpenAdjustModal}
        onContextMenu={handleContextMenu}
        title='Click to adjust • Right-click / long-press for calculation details'
      >
        {/* === STANDARD LAYOUT === */}
        {!isCompactMode && (
          <>
            <h2 style={styles.label}>{label}</h2>
            <div style={styles.mainDisplay}>
              <div style={styles.valueContainer}>
                <div style={styles.currentValue}>{currentValue}</div>
                <div style={styles.rightValuesStack}>
                  <span style={styles.tempValueText}>+{tempValue}</span>
                  {hasMax && <span style={styles.maxValueText}>/ {maxValue}</span>}
                </div>
              </div>

              <div style={styles.modButtons}>
                <button
                  style={styles.squareBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAdjust(1);
                  }}
                >
                  +
                </button>
                <button
                  style={styles.squareBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAdjust(-1);
                  }}
                >
                  −
                </button>
              </div>
            </div>
          </>
        )}

        {/* === COMPACT LAYOUT === */}
        {isCompactMode && (
          <div style={styles.compactRow}>
            <button
              style={styles.squareBtn}
              onClick={(e) => {
                e.stopPropagation();
                handleAdjust(-1);
              }}
            >
              −
            </button>

            <div style={styles.compactCenter}>
              <span style={styles.compactLabel}>{label}</span>
              <div style={styles.compactValues}>
                <span>{currentValue}</span>
                {hasMax && <span style={{ color: 'var(--text-secondary)' }}>/ {maxValue}</span>}
                {activeTemp && <span style={styles.compactTempText}>+{tempValue}</span>}
              </div>
            </div>

            <button
              style={styles.squareBtn}
              onClick={(e) => {
                e.stopPropagation();
                handleAdjust(1);
              }}
            >
              +
            </button>
          </div>
        )}

        <div style={styles.progressTrack}>
          <div style={styles.progressFillBase} />
          {activeTemp && <div style={styles.progressFillTemp} />}
        </div>
      </div>

      {/* Embedded Click-Triggered Adjustment Modal */}
      {isModalOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Manage {label}</h3>
              <button style={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                ✖
              </button>
            </div>

            {/* BASE VALUE CONTROLS */}
            <div style={{ marginBottom: hasTempSupport ? '24px' : 0 }}>
              <span style={styles.sectionLabel}>Base Value (Current: {currentValue})</span>

              <div style={styles.quickBtnRow}>
                <button
                  style={styles.quickBtn}
                  onClick={() => {
                    if (onValueChange) onValueChange(label, -currentValue);
                    setIsModalOpen(false);
                  }}
                >
                  0 (Empty)
                </button>

                {hasMax && (
                  <button
                    style={styles.quickBtn}
                    onClick={() => {
                      if (onValueChange) onValueChange(label, maxValue - currentValue);
                      setIsModalOpen(false);
                    }}
                  >
                    Full
                  </button>
                )}
              </div>

              <div style={styles.inputRow}>
                <button style={styles.adjustBtn} onClick={() => applyBaseAdjust(-1)}>
                  −
                </button>
                <input
                  type='number'
                  style={styles.numberInput}
                  placeholder='0'
                  value={baseInput}
                  onChange={(e) => setBaseInput(e.target.value)}
                />
                <button style={styles.adjustBtn} onClick={() => applyBaseAdjust(1)}>
                  +
                </button>
              </div>
            </div>

            {/* TEMP VALUE CONTROLS */}
            {hasTempSupport && (
              <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ ...styles.sectionLabel, color: tempColor }}>
                  Temp Value (Current: {tempValue})
                </span>

                <div style={styles.quickBtnRow}>
                  <button
                    style={styles.quickBtn}
                    onClick={() => {
                      if (onTempChange) onTempChange(label, -tempValue);
                      setIsModalOpen(false);
                    }}
                  >
                    Clear Temp
                  </button>
                </div>

                <div style={styles.inputRow}>
                  <button style={styles.adjustBtn} onClick={() => applyTempAdjust(-1)}>
                    −
                  </button>
                  <input
                    type='number'
                    style={styles.numberInput}
                    placeholder='0'
                    value={tempInput}
                    onChange={(e) => setTempInput(e.target.value)}
                  />
                  <button style={styles.adjustBtn} onClick={() => applyTempAdjust(1)}>
                    +
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
