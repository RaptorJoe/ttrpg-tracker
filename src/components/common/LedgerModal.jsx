import React from 'react';
import { FiX } from 'react-icons/fi';

export const LedgerModal = ({
  isOpen,
  title = 'Calculation Breakdown',
  totalValue,
  ledger = [],
  colorTheme = 'var(--theme-color)',
  onClose,
}) => {
  if (!isOpen) return null;

  const formatEntryValue = (val, index) => {
    if (typeof val === 'number') {
      if (index === 0) return `${val}`;
      return val >= 0 ? `+${val}` : `${val}`;
    }
    return String(val ?? '');
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3100,
        padding: 'var(--spacing-md)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: `1px solid ${colorTheme}`,
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '380px',
          padding: 'var(--spacing-lg)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 'var(--spacing-sm)',
            marginBottom: 'var(--spacing-md)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.72rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                color: colorTheme,
                letterSpacing: '0.5px',
              }}
            >
              Calculation Ledger
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
              {title}
            </h3>
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label='Close Ledger'
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
              padding: '4px',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Line-by-Line Sources */}
        {ledger.length === 0 ? (
          <div
            style={{
              color: 'var(--text-secondary)',
              fontStyle: 'italic',
              fontSize: '0.9rem',
              padding: 'var(--spacing-sm) 0',
            }}
          >
            No calculation breakdown recorded for this value.
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: 'var(--spacing-md)',
            }}
          >
            {ledger.map((item, idx) => {
              const isNegative = typeof item.value === 'number' && item.value < 0;
              return (
                <div
                  key={`${item.source}_${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.92rem',
                  }}
                >
                  <span style={{ color: 'var(--text-primary)' }}>{item.source}</span>
                  <strong
                    style={{
                      color: isNegative ? 'var(--color-debuff, #e53935)' : colorTheme,
                      fontFamily: 'var(--font-mono, monospace)',
                    }}
                  >
                    {formatEntryValue(item.value, idx)}
                  </strong>
                </div>
              );
            })}
          </div>
        )}

        {/* Final Total Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 'var(--spacing-sm)',
            borderTop: '2px solid var(--border-color)',
            fontSize: '1.05rem',
            fontWeight: 'bold',
          }}
        >
          <span
            style={{
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              fontSize: '0.85rem',
            }}
          >
            Final Total
          </span>
          <span style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>{totalValue}</span>
        </div>
      </div>
    </div>
  );
};
