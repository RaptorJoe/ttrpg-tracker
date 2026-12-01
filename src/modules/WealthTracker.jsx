import React, { useState, useMemo, useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { normalizeWealthMap } from '../utils/currencyUtils';

const STEP_VALUES = [-10, -1, 1, 10];

export const WealthTracker = ({
  data = {},
  currencies = [],
  onSetCurrency,
  onAdjustCurrency,
  onBulkAdjust,
  onSimplify,
}) => {
  const { isCompactMode } = useContext(ThemeContext) || {};
  const [selectedCurrencyId, setSelectedCurrencyId] = useState(null);
  const [selectionWarning, setSelectionWarning] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adjustments, setAdjustments] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  const sortedCurrencies = useMemo(
    () => [...currencies].sort((a, b) => (b.exchange || 1) - (a.exchange || 1)),
    [currencies],
  );

  const wealthMap = useMemo(() => normalizeWealthMap(data, currencies), [data, currencies]);

  const activeCurrency = useMemo(
    () => sortedCurrencies.find((c) => c.id === selectedCurrencyId) || null,
    [sortedCurrencies, selectedCurrencyId],
  );

  const handleSelectCurrency = (currencyId) => {
    setSelectionWarning('');
    setSelectedCurrencyId((prev) => (prev === currencyId ? null : currencyId));
  };

  const handleGlobalStep = (delta) => {
    if (!activeCurrency) {
      setSelectionWarning('Select a currency below first to adjust its value.');
      return;
    }
    setSelectionWarning('');
    if (onAdjustCurrency) {
      onAdjustCurrency(activeCurrency.id, delta);
    }
  };

  const openModal = () => {
    const emptyInputs = {};
    currencies.forEach((c) => {
      emptyInputs[c.id] = '';
    });
    setAdjustments(emptyInputs);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = (operation) => {
    if (!onBulkAdjust) return;
    const success = onBulkAdjust(adjustments, operation);
    if (success === false) {
      setErrorMsg("You don't have enough funds for that amount.");
      return;
    }
    setIsModalOpen(false);
  };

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
      flexWrap: 'wrap',
      gap: 'var(--spacing-sm)',
    },
    totalBadge: {
      fontSize: '0.9rem',
      color: 'var(--text-secondary)',
      fontWeight: 'bold',
    },
    toolbarActions: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 'var(--spacing-sm)',
      justifyContent: 'space-around',
    },
    globalStepGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--spacing-xs)',
    },
    globalStepBtn: (accentColor) => ({
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      fontSize: '0.85rem',
      fontWeight: 'bold',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${accentColor || 'var(--border-color)'}`,
      backgroundColor: accentColor ? `${accentColor}50` : 'var(--bg-surface)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
    }),
    actionBtn: {
      padding: 'var(--spacing-xs) var(--spacing-md)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      color: 'var(--text-primary)',
      fontWeight: 'bold',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    warningBanner: {
      fontSize: '0.85rem',
      fontWeight: 'bold',
      color: 'var(--color-debuff, #e53935)',
      backgroundColor: 'rgba(229, 57, 53, 0.12)',
      border: '1px solid var(--color-debuff, #e53935)',
      borderRadius: 'var(--radius-sm)',
      padding: 'var(--spacing-xs) var(--spacing-sm)',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: isCompactMode
        ? 'repeat(auto-fit, minmax(110px, 1fr))'
        : 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: isCompactMode ? 'var(--spacing-sm)' : 'var(--spacing-md)',
    },
    card: (color, isSelected) => {
      const accent = color || 'var(--accent, #fbc02d)';
      return {
        backgroundColor: isCompactMode && isSelected ? `${accent}80` : 'var(--bg-surface)',
        borderRadius: 'var(--radius-md)',
        border:
          isCompactMode && isSelected
            ? `2px solid ${accent}`
            : `1px solid ${color || 'var(--border-color)'}`,
        padding: isCompactMode ? 'var(--spacing-xs) var(--spacing-sm)' : 'var(--spacing-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: isCompactMode ? 'var(--spacing-xs)' : 'var(--spacing-sm)',
        cursor: isCompactMode ? 'pointer' : 'default',
        transition: 'background-color 0.15s ease, border-color 0.15s ease',
      };
    },
    cardHeader: (color, isSelected) => ({
      fontSize: isCompactMode ? '0.8rem' : '1.05rem',
      fontWeight: 'bold',
      color: isSelected ? 'var(--text-primary)' : color || 'var(--text-primary)',
      textAlign: 'center',
      textTransform: 'uppercase',
    }),
    valueInput: (color, isSelected) => ({
      fontSize: isCompactMode ? '1.35rem' : '2rem',
      fontWeight: 'bold',
      width: '100%',
      textAlign: 'center',
      background: 'transparent',
      border: 'none',
      color: isSelected ? 'var(--text-primary)' : color || 'var(--text-primary)',
      padding: 0,
    }),
    controlsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 'var(--spacing-xs)',
    },
    stepBtn: {
      padding: 'var(--spacing-xs)',
      fontSize: '0.95rem',
      fontWeight: 'bold',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-panel)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
    },
    // Modal styles
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: 'var(--spacing-md)',
    },
    modalCard: {
      backgroundColor: 'var(--bg-panel)',
      padding: 'var(--spacing-lg)',
      borderRadius: 'var(--radius-md)',
      width: '90%',
      maxWidth: '420px',
      border: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-md)',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid var(--border-color)',
      paddingBottom: 'var(--spacing-sm)',
    },
    modalGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: 'var(--spacing-md)',
    },
    modalInputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--spacing-xs)',
    },
    modalInput: (color) => ({
      padding: 'var(--spacing-sm)',
      fontSize: '1.1rem',
      fontWeight: 'bold',
      textAlign: 'center',
      borderRadius: 'var(--radius-sm)',
      border: `2px solid ${color || 'var(--border-color)'}`,
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
    }),
    modalBtnRow: {
      display: 'flex',
      gap: 'var(--spacing-md)',
    },
    submitBtn: (bg) => ({
      flex: 1,
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: 'none',
      backgroundColor: bg,
      color: '#fff',
      fontWeight: 'bold',
      fontSize: '1rem',
      cursor: 'pointer',
    }),
  };

  if (sortedCurrencies.length === 0) {
    return (
      <div style={{ color: 'var(--text-secondary)' }}>
        No currencies configured for this system.
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Top Toolbar */}

      <div style={styles.toolbar}>
        <div style={styles.toolbarActions}>
          {onBulkAdjust && (
            <button
              type='button'
              className='interactive-item'
              style={styles.actionBtn}
              onClick={openModal}
            >
              Adjust Wealth
            </button>
          )}
          {onSimplify && (
            <button
              type='button'
              className='interactive-item'
              style={styles.actionBtn}
              onClick={onSimplify}
            >
              Simplify Coins
            </button>
          )}
        </div>
        {/* Compact Mode: Global Step Controls inline with Adjust & Simplify */}
        {isCompactMode && onAdjustCurrency && (
          <div style={styles.globalStepGroup}>
            {STEP_VALUES.map((step) => (
              <button
                key={step}
                type='button'
                className='interactive-item'
                style={styles.globalStepBtn(activeCurrency?.color)}
                onClick={() => handleGlobalStep(step)}
              >
                {step > 0 ? `+${step}` : step}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Prompt when clicking global buttons without a currency selected */}
      {isCompactMode && selectionWarning && (
        <div role='status' style={styles.warningBanner}>
          {selectionWarning}
        </div>
      )}

      {/* Currency Cards */}
      <div style={styles.grid}>
        {sortedCurrencies.map((curr) => {
          const isSelected = isCompactMode && selectedCurrencyId === curr.id;

          return (
            <div
              key={curr.id}
              style={styles.card(curr.color, isSelected)}
              onClick={() => isCompactMode && handleSelectCurrency(curr.id)}
              aria-pressed={isCompactMode ? isSelected : undefined}
            >
              <div style={styles.cardHeader(curr.color, isSelected)}>
                {isCompactMode
                  ? curr.symbol || curr.name
                  : `${curr.name}${curr.symbol ? ` (${curr.symbol})` : ''}`}
              </div>

              <input
                type='text'
                inputMode='decimal'
                min='0'
                value={wealthMap[curr.id] ?? 0}
                style={styles.valueInput(curr.color, isSelected)}
                onClick={(e) => {
                  if (isCompactMode) {
                    e.stopPropagation();
                    setSelectionWarning('');
                    setSelectedCurrencyId(curr.id);
                  }
                }}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  if (onSetCurrency) {
                    onSetCurrency(curr.id, isNaN(parsed) ? 0 : Math.max(0, parsed));
                  }
                }}
              />

              {/* Standard Mode: Individual Per-Currency Step Controls */}
              {!isCompactMode && (
                <div style={styles.controlsGrid}>
                  {STEP_VALUES.map((step) => (
                    <button
                      key={step}
                      type='button'
                      className='interactive-item'
                      style={styles.stepBtn}
                      onClick={() => onAdjustCurrency && onAdjustCurrency(curr.id, step)}
                    >
                      {step > 0 ? `+${step}` : step}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Embedded Adjust Wealth Modal */}
      {isModalOpen && (
        <div style={styles.overlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, textTransform: 'uppercase', color: 'var(--text-primary)' }}>
                Adjust Wealth
              </h3>
              <button
                type='button'
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '1.3rem',
                  cursor: 'pointer',
                }}
              >
                ✖
              </button>
            </div>

            {errorMsg && (
              <div
                style={{
                  color: 'var(--color-debuff, #e53935)',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={styles.modalGrid}>
              {sortedCurrencies.map((curr) => (
                <div key={curr.id} style={styles.modalInputGroup}>
                  <label
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      color: curr.color || 'var(--text-secondary)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {curr.name}
                  </label>
                  <input
                    type='text'
                    inputMode='decimal'
                    min='0'
                    placeholder='0'
                    value={adjustments[curr.id] ?? ''}
                    style={styles.modalInput(curr.color)}
                    onChange={(e) => {
                      setErrorMsg('');
                      setAdjustments((prev) => ({ ...prev, [curr.id]: e.target.value }));
                    }}
                  />
                </div>
              ))}
            </div>

            <div style={styles.modalBtnRow}>
              <button
                type='button'
                style={styles.submitBtn('var(--color-debuff, #e53935)')}
                onClick={() => handleModalSubmit('lose')}
              >
                Lose / Spend
              </button>
              <button
                type='button'
                style={styles.submitBtn('var(--color-buff, #27ae60)')}
                onClick={() => handleModalSubmit('earn')}
              >
                Earn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
