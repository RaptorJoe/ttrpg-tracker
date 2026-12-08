import React, { useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { ModalContext } from '../contexts/ModalContext';

const formatSigned = (num) => {
  const n = Number(num) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
};

export const AttributeCard = ({
  attribute,
  id,
  name,
  abbreviation,
  score = null,
  baseScore = null,
  modifier = null,
  augmentValue = null,
  augmentType = null,
  rollMode = null,
  isOverridden = false,
  activeEffects = [],
  colorTheme = null,
  ledger = [],
  onRoll,
  onAddAttributeEffect,
  onRemoveAttributeEffect,
  onResetAttributeEffects,
}) => {
  const { openLedger, openDiceTray } = useContext(ModalContext) || {};
  const { isCompactMode } = useContext(ThemeContext) || {};

  const attrId = attribute?.id || id || (name || '').toLowerCase();
  const attrName = attribute?.name || name || attrId.toUpperCase();
  const attrAbbr = attribute?.abbreviation || abbreviation || attrName;
  const hasScore = score !== null && score !== undefined;
  const hasModifier = modifier !== null && modifier !== undefined;
  const modDisplay = hasModifier ? formatSigned(modifier) : null;

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Embedded Roller State
  const [rollAdvantage, setRollAdvantage] = useState('normal'); // 'normal' | 'advantage' | 'disadvantage'
  const [situationalBonus, setSituationalBonus] = useState(0);
  const [rollResult, setRollResult] = useState(null);

  // Temporary Boost / Reduction Form State
  const [deltaInput, setDeltaInput] = useState(0);
  const [effectRollMode, setEffectRollMode] = useState(''); // '' | 'advantage' | 'disadvantage'
  const [reasonInput, setReasonInput] = useState('');
  const [durationInput, setDurationInput] = useState('');

  useEffect(() => {
    if (!isModalOpen) return;
    setRollAdvantage(rollMode || 'normal');
    setSituationalBonus(0);
    setRollResult(null);
    setDeltaInput(0);
    setEffectRollMode('');
    setReasonInput('');
    setDurationInput('');
  }, [isModalOpen, rollMode]);

  const isBuff = augmentType === 'buff';
  const isDebuff = augmentType === 'debuff';
  const accentColor = colorTheme || attribute?.color || 'var(--accent, #3b82f6)';
  const statusColor = isBuff
    ? 'var(--color-buff, #27ae60)'
    : isDebuff
      ? 'var(--color-debuff, #e53935)'
      : rollMode === 'advantage'
        ? 'var(--color-buff, #27ae60)'
        : rollMode === 'disadvantage'
          ? 'var(--color-debuff, #e53935)'
          : accentColor;

  const hasAugment = Boolean(augmentType) || Boolean(rollMode) || isOverridden;

  const handleExecuteRoll = () => {
    const baseBonus = hasModifier ? Number(modifier) || 0 : Number(score) || 0;
    const totalBonus = baseBonus + (Number(situationalBonus) || 0);

    const d1 = Math.floor(Math.random() * 20) + 1;
    const d2 = rollAdvantage !== 'normal' ? Math.floor(Math.random() * 20) + 1 : null;
    const chosenDie =
      rollAdvantage === 'advantage'
        ? Math.max(d1, d2)
        : rollAdvantage === 'disadvantage'
          ? Math.min(d1, d2)
          : d1;

    const total = chosenDie + totalBonus;
    setRollResult({
      dice: d2 !== null ? [d1, d2] : [d1],
      chosenDie,
      totalBonus,
      total,
      isCrit: chosenDie === 20,
      isFumble: chosenDie === 1,
    });

    if (onRoll) {
      onRoll({ name: attrName, score, modifier, total, rollAdvantage });
    }
  };

  const handleApplyAdjustment = (e) => {
    e.preventDefault();
    const numericDelta = Number(deltaInput) || 0;
    if (numericDelta === 0 && !effectRollMode) return;

    if (onAddAttributeEffect) {
      onAddAttributeEffect({
        attributeId: attrId,
        delta: numericDelta,
        rollMode: effectRollMode || null,
        reason: reasonInput,
        duration: durationInput,
      });
    }

    setDeltaInput(0);
    setEffectRollMode('');
    setReasonInput('');
    setDurationInput('');
  };

  const styles = {
    card: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: isCompactMode ? 'var(--spacing-xs) var(--spacing-sm)' : 'var(--spacing-sm)',
      borderRadius: 'var(--radius-md)',
      border: `1.5px solid ${hasAugment ? statusColor : 'var(--border-color)'}`,
      backgroundColor: isBuff
        ? 'rgba(39, 174, 96, 0.1)'
        : isDebuff
          ? 'rgba(229, 57, 53, 0.1)'
          : 'var(--bg-surface)',
      cursor: 'pointer',
      userSelect: 'none',
      transition: 'border-color 0.15s ease, background-color 0.15s ease',
      minWidth: 0,
    },
    badgeRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
      marginTop: '3px',
      flexWrap: 'wrap',
    },
    augmentPill: (pillColor) => ({
      fontSize: '0.65rem',
      fontWeight: 800,
      padding: '1px 5px',
      borderRadius: '999px',
      backgroundColor: `${pillColor}22`,
      border: `1px solid ${pillColor}`,
      color: pillColor,
      lineHeight: 1.2,
    }),
    attributeName: {
      margin: 0,
      fontSize: isCompactMode ? '0.78rem' : '0.85rem',
      fontWeight: 800,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      color: hasAugment ? statusColor : 'var(--text-secondary)',
    },
    scoreDisplay: {
      fontSize: '1.55rem',
      fontWeight: 900,
      lineHeight: 1.1,
      color: hasAugment ? statusColor : 'var(--text-primary)',
      marginTop: '2px',
    },
    modifierDisplay: {
      fontSize: isCompactMode ? '0.88rem' : '0.95rem',
      fontWeight: 700,
      color: hasAugment ? statusColor : accentColor,
    },
    compactValues: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '4px',
      fontSize: '1.05rem',
      fontWeight: 800,
      color: hasAugment ? statusColor : 'var(--text-primary)',
    },
    // Modal styles
    overlay: {
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.68)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 3200,
      padding: 'var(--spacing-md)',
    },
    modal: {
      backgroundColor: 'var(--bg-panel)',
      border: `1.5px solid ${statusColor}`,
      borderRadius: 'var(--radius-md)',
      width: '100%',
      maxWidth: '480px',
      maxHeight: '90vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      color: 'var(--text-primary)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 16px',
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
    },
    modalBody: {
      padding: '14px 16px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
    },
    sectionBox: {
      padding: '10px 12px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-surface)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    sectionTitle: {
      fontSize: '0.74rem',
      fontWeight: 800,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      color: 'var(--text-secondary)',
    },
    pillBtn: (active, pillColor = accentColor) => ({
      padding: '5px 10px',
      borderRadius: '999px',
      border: `1.5px solid ${active ? pillColor : 'var(--border-color)'}`,
      backgroundColor: active ? pillColor : 'var(--bg-panel)',
      color: active ? '#fff' : 'var(--text-primary)',
      fontSize: '0.78rem',
      fontWeight: 700,
      cursor: 'pointer',
    }),
    stepBtn: {
      padding: '5px 10px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-panel)',
      color: 'var(--text-primary)',
      fontWeight: 800,
      cursor: 'pointer',
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '6px 8px',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-panel)',
      color: 'var(--text-primary)',
      fontSize: '0.85rem',
    },
    primaryBtn: (bg = accentColor) => ({
      padding: '8px 14px',
      borderRadius: 'var(--radius-sm)',
      border: 'none',
      backgroundColor: bg,
      color: '#fff',
      fontWeight: 800,
      fontSize: '0.85rem',
      cursor: 'pointer',
    }),
  };

  return (
    <>
      <div
        className='hover-lift'
        style={styles.card}
        onClick={() => setIsModalOpen(true)}
        onContextMenu={(e) => {
          if (!openLedger) return;
          e.preventDefault();
          openLedger({
            title: attrName,
            totalValue: hasModifier ? modDisplay : score,
            ledger,
          });
        }}
        role='button'
        tabIndex={0}
        aria-label={`${attrName} ${hasScore ? score : ''} ${modDisplay || ''}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsModalOpen(true);
          }
        }}
      >
        <h2 style={styles.attributeName}>{attrAbbr}</h2>

        {!isCompactMode && (
          <>
            {hasScore && <div style={styles.scoreDisplay}>{score}</div>}
            {modDisplay !== null && <div style={styles.modifierDisplay}>{modDisplay}</div>}
          </>
        )}

        {isCompactMode && (
          <div style={styles.compactValues}>
            {hasScore && <span>{score}</span>}
            {modDisplay !== null && <span style={styles.modifierDisplay}>({modDisplay})</span>}
          </div>
        )}

        {(augmentValue || rollMode || isOverridden) && (
          <div style={styles.badgeRow}>
            {augmentValue && (
              <span style={styles.augmentPill(statusColor)}>
                {isBuff ? '▲' : '▼'} {augmentValue}
              </span>
            )}
            {rollMode === 'advantage' && (
              <span style={styles.augmentPill('var(--color-buff, #27ae60)')}>ADV</span>
            )}
            {rollMode === 'disadvantage' && (
              <span style={styles.augmentPill('var(--color-debuff, #e53935)')}>DIS</span>
            )}
            {isOverridden && (
              <span style={styles.augmentPill('var(--color-warning, #f39c12)')}>OVR</span>
            )}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={styles.overlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                  {attrName} ({attrAbbr})
                </h3>
                <div
                  style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}
                >
                  {hasScore && (
                    <>
                      Score: <strong>{score}</strong>
                      {baseScore !== null && baseScore !== score && ` (Base ${baseScore})`}
                    </>
                  )}
                  {hasScore && modDisplay !== null && ' • '}
                  {modDisplay !== null && (
                    <>
                      Modifier: <strong>{modDisplay}</strong>
                    </>
                  )}
                </div>
              </div>
              {hasAugment && onResetAttributeEffects && (
                <button
                  type='button'
                  onClick={() => onResetAttributeEffects(attrId)}
                  style={{
                    padding: 'var(--radius-md) var(--radius-lg)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-debuff, #e53935)',
                    backgroundColor: 'var(--color-debuff, #e53935)',
                    color: 'var(--text-primary)',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  ↺ Reset {attrAbbr}
                </button>
              )}
              <button
                type='button'
                onClick={() => setIsModalOpen(false)}
                aria-label='Close'
                style={{
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  padding: '4px 9px',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            <div style={styles.modalBody}>
              {/* 1. Embedded Attribute Roller */}
              <div style={styles.sectionBox}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={styles.sectionTitle}>Attribute Check Roller</span>
                  {openDiceTray && (
                    <button
                      type='button'
                      onClick={() => {
                        setIsModalOpen(false);
                        openDiceTray({
                          title: `${attrName} Check`,
                          formula: hasModifier ? `1d20+${modifier}` : `1d20+${score}`,
                          score,
                          modifier,
                        });
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: accentColor,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Open Full Dice Tray ↗
                    </button>
                  )}
                </div>

                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}
                >
                  <button
                    type='button'
                    style={styles.pillBtn(rollAdvantage === 'normal')}
                    onClick={() => setRollAdvantage('normal')}
                  >
                    Normal
                  </button>
                  <button
                    type='button'
                    style={styles.pillBtn(
                      rollAdvantage === 'advantage',
                      'var(--color-buff, #27ae60)',
                    )}
                    onClick={() => setRollAdvantage('advantage')}
                  >
                    Advantage
                  </button>
                  <button
                    type='button'
                    style={styles.pillBtn(
                      rollAdvantage === 'disadvantage',
                      'var(--color-debuff, #e53935)',
                    )}
                    onClick={() => setRollAdvantage('disadvantage')}
                  >
                    Disadvantage
                  </button>

                  <div
                    style={{
                      marginLeft: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <button
                      type='button'
                      style={styles.stepBtn}
                      onClick={() => setSituationalBonus((b) => b - 1)}
                    >
                      -
                    </button>
                    <span
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        minWidth: '32px',
                        textAlign: 'center',
                      }}
                    >
                      {formatSigned(situationalBonus)}
                    </span>
                    <button
                      type='button'
                      style={styles.stepBtn}
                      onClick={() => setSituationalBonus((b) => b + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type='button'
                  onClick={handleExecuteRoll}
                  style={{ ...styles.primaryBtn(accentColor), width: '100%' }}
                >
                  🎲 Roll {attrAbbr} (1d20
                  {formatSigned(
                    (hasModifier ? Number(modifier) || 0 : Number(score) || 0) +
                      (Number(situationalBonus) || 0),
                  )}
                  )
                </button>

                {rollResult && (
                  <div
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${
                        rollResult.isCrit
                          ? 'var(--color-buff, #27ae60)'
                          : rollResult.isFumble
                            ? 'var(--color-debuff, #e53935)'
                            : accentColor
                      }`,
                      backgroundColor: 'var(--bg-panel)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Dice: [{rollResult.dice.join(', ')}] {formatSigned(rollResult.totalBonus)}
                      {rollResult.isCrit ? ' • CRITICAL!' : rollResult.isFumble ? ' • FUMBLE!' : ''}
                    </span>
                    <strong style={{ fontSize: '1.25rem' }}>{rollResult.total}</strong>
                  </div>
                )}
              </div>

              {/* 2. Temporary Boost / Reduction & Roll Mode */}
              <form onSubmit={handleApplyAdjustment} style={styles.sectionBox}>
                <span style={styles.sectionTitle}>
                  Temporary Boost / Reduction &amp; Roll Augment
                </span>

                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Score Delta:</span>
                  <button
                    type='button'
                    style={styles.stepBtn}
                    onClick={() => setDeltaInput((d) => (Number(d) || 0) - 1)}
                  >
                    -
                  </button>
                  <input
                    type='number'
                    value={deltaInput}
                    onChange={(e) => setDeltaInput(e.target.value)}
                    style={{ ...styles.input, width: '74px', textAlign: 'center', fontWeight: 700 }}
                  />
                  <button
                    type='button'
                    style={styles.stepBtn}
                    onClick={() => setDeltaInput((d) => (Number(d) || 0) + 1)}
                  >
                    +
                  </button>
                </div>

                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Check Augment:</span>
                  <button
                    type='button'
                    style={styles.pillBtn(effectRollMode === '')}
                    onClick={() => setEffectRollMode('')}
                  >
                    None
                  </button>
                  <button
                    type='button'
                    style={styles.pillBtn(
                      effectRollMode === 'advantage',
                      'var(--color-buff, #27ae60)',
                    )}
                    onClick={() => setEffectRollMode('advantage')}
                  >
                    Advantage
                  </button>
                  <button
                    type='button'
                    style={styles.pillBtn(
                      effectRollMode === 'disadvantage',
                      'var(--color-debuff, #e53935)',
                    )}
                    onClick={() => setEffectRollMode('disadvantage')}
                  >
                    Disadvantage
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '8px' }}>
                  <input
                    type='text'
                    placeholder='Reason (e.g., Shadow Drain, Bull Strength)'
                    value={reasonInput}
                    onChange={(e) => setReasonInput(e.target.value)}
                    style={styles.input}
                  />
                  <input
                    type='text'
                    placeholder='Duration (Optional)'
                    value={durationInput}
                    onChange={(e) => setDurationInput(e.target.value)}
                    style={styles.input}
                  />
                </div>

                <button
                  type='submit'
                  disabled={(Number(deltaInput) || 0) === 0 && !effectRollMode}
                  style={{
                    ...styles.primaryBtn(
                      (Number(deltaInput) || 0) < 0 || effectRollMode === 'disadvantage'
                        ? 'var(--color-debuff, #e53935)'
                        : 'var(--color-buff, #27ae60)',
                    ),
                    opacity: (Number(deltaInput) || 0) === 0 && !effectRollMode ? 0.5 : 1,
                  }}
                >
                  Apply Temporary Modifier
                </button>
              </form>

              {/* 3. Active Effects & Calculation Breakdown */}
              <div style={styles.sectionBox}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={styles.sectionTitle}>Active Modifiers &amp; Breakdown</span>
                </div>

                {activeEffects.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {activeEffects.map((eff, idx) => (
                      <div
                        key={eff.id || idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '5px 8px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-panel)',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.82rem',
                        }}
                      >
                        <span>
                          <strong>{eff.source}</strong>
                          {eff.value !== 0 && ` (${formatSigned(eff.value)})`}
                          {eff.rollMode === 'advantage' && ' • ADV'}
                          {eff.rollMode === 'disadvantage' && ' • DIS'}
                          {eff.duration && ` • ${eff.duration}`}
                        </span>
                        {eff.id && onRemoveAttributeEffect && (
                          <button
                            type='button'
                            onClick={() => onRemoveAttributeEffect(eff.id)}
                            aria-label={`Remove ${eff.source}`}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--color-debuff, #e53935)',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {ledger.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      borderTop:
                        activeEffects.length > 0 ? '1px dashed var(--border-color)' : 'none',
                      paddingTop: activeEffects.length > 0 ? '6px' : 0,
                    }}
                  >
                    {ledger.map((row, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{row.source}</span>
                        <strong>{row.value}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
