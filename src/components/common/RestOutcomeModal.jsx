import React from 'react';
import { FiX, FiHeart, FiStar, FiBookOpen, FiZap, FiCheckCircle } from 'react-icons/fi';

export const RestOutcomeModal = ({
  isOpen,
  summary = null,
  colorTheme = 'var(--theme-color)',
  onClose,
}) => {
  if (!isOpen || !summary) return null;

  const { hp, luck, spells, abilities } = summary;
  const buffGreen = 'var(--color-buff, #1f8b23)';

  const sectionCard = {
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-surface)',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  };

  const dieBadge = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 8px',
    borderRadius: '999px',
    backgroundColor: `${colorTheme}20`,
    border: `1px solid ${colorTheme}`,
    color: colorTheme,
    fontSize: '0.75rem',
    fontWeight: 800,
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.68)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3300,
        padding: 'var(--spacing-md)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-panel)',
          border: `1.5px solid ${colorTheme}`,
          borderRadius: 'var(--radius-md)',
          width: '100%',
          maxWidth: '460px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--spacing-md)',
            borderBottom: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>{summary.icon || '🌙'}</span>
              <span>{summary.title || 'Night of Rest'}</span>
            </h3>
            {summary.subtitle && (
              <p
                style={{
                  margin: '3px 0 0',
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {summary.subtitle}
              </p>
            )}
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label='Close'
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Body */}
        <div
          style={{
            padding: 'var(--spacing-md)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* 1. Hit Points Rerolled */}
          {hp && (
            <div style={sectionCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.88rem',
                  }}
                >
                  <FiHeart size={15} style={{ color: 'var(--color-debuff, #e53935)' }} />
                  <span>Hit Points Rerolled</span>
                </span>

                <span style={{ fontSize: '0.95rem', fontWeight: 900, color: buffGreen }}>
                  {hp.previousCurrent}/{hp.previousMax} → {hp.newMax}/{hp.newMax} HP
                </span>
              </div>

              {Array.isArray(hp.breakdown) && hp.breakdown.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginTop: '2px',
                  }}
                >
                  {hp.breakdown.map((entry, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.75rem',
                        padding: '2px 7px',
                        borderRadius: '4px',
                        backgroundColor: 'var(--bg-app)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {entry.label}:{' '}
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {Array.isArray(entry.rolls) && entry.rolls.length > 1
                          ? `[${entry.rolls.join(', ')}] → ${entry.total}`
                          : entry.total}
                      </strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. Luck Tokens (1d4) */}
          {luck && (
            <div style={sectionCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.88rem',
                  }}
                >
                  <FiStar size={15} style={{ color: '#ffb300' }} />
                  <span>Luck Tokens</span>
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={dieBadge}>
                    1d{luck.dieSides}: {luck.roll}
                  </span>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                    {luck.previous} → {luck.current} / {luck.max}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* 3. Unprepared Spells Returned (1d4) */}
          {spells && (
            <div style={sectionCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.88rem',
                  }}
                >
                  <FiBookOpen size={15} style={{ color: colorTheme }} />
                  <span>Spells Returned</span>
                </span>

                {spells.dieSides && (
                  <span style={dieBadge}>
                    1d{spells.dieSides}: {spells.roll}
                  </span>
                )}
              </div>

              {spells.recovered?.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {spells.recovered.map((spellName, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(31, 139, 35, 0.14)',
                        border: `1px solid ${buffGreen}`,
                        color: buffGreen,
                      }}
                    >
                      ✓ {spellName}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {spells.totalUnpreparedBefore === 0
                    ? 'No unprepared spells needed recovery.'
                    : '0 spells returned.'}
                </div>
              )}
            </div>
          )}

          {/* 4. Recovered Ability Uses */}
          {abilities && (
            <div style={sectionCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.88rem',
                  }}
                >
                  <FiZap size={15} style={{ color: colorTheme }} />
                  <span>Ability Uses Restored</span>
                </span>
              </div>

              {abilities.recovered?.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {abilities.recovered.map((abName, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(31, 139, 35, 0.14)',
                        border: `1px solid ${buffGreen}`,
                        color: buffGreen,
                      }}
                    >
                      ✓ {abName}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  All abilities were already ready.
                </div>
              )}
            </div>
          )}

          {/* Dismiss Button */}
          <button
            type='button'
            onClick={onClose}
            style={{
              marginTop: '4px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: colorTheme,
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '0.92rem',
              cursor: 'pointer',
            }}
          >
            <FiCheckCircle size={16} />
            <span>Continue Adventure</span>
          </button>
        </div>
      </div>
    </div>
  );
};
